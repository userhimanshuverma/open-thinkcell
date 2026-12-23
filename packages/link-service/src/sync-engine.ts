import {
  type ChartLink,
  type WaterfallSpec,
  type WaterfallStep,
  ChartLinkSchema,
  WaterfallSpecSchema,
} from "@open-thinkcell/contracts";

export type SyncClassification =
  | "synced"
  | "stale"
  | "modified_downstream"
  | "conflict"
  | "missing_source"
  | "detached";

export type ResolutionStrategy =
  | "keep_presentation"
  | "accept_source"
  | "merge_preserving_theme";

export interface SyncInspectionInput {
  link: ChartLink;
  currentSourceHash?: string;
  isSourceAvailable?: boolean;
  downstreamSpec?: WaterfallSpec;
}

export interface SyncInspectionResult {
  linkId: string;
  chartId: string;
  classification: SyncClassification;
  sourceChanged: boolean;
  downstreamChanged: boolean;
  sourceHashStored?: string;
  sourceHashCurrent?: string;
  diffSummary?: {
    sourceDiff?: string;
    downstreamDiff?: string;
  };
  canAutoResolve: boolean;
  recommendedStrategy: ResolutionStrategy;
  offlineReconstructedSpec?: WaterfallSpec;
}

export function reconstructSpecFromSnapshot(link: ChartLink): WaterfallSpec {
  const snapshot = link.chart.specSnapshot;
  return WaterfallSpecSchema.parse({
    ...snapshot,
    metadata: {
      ...snapshot.metadata,
      reconstructedOffline: true,
      reconstructedAt: new Date().toISOString(),
      originalLinkId: link.id,
    },
  });
}

function normalizeSpecForComparison(spec: WaterfallSpec): string {
  return JSON.stringify({
    title: spec.title,
    totalMode: spec.totalMode,
    steps: spec.steps.map((s) => ({
      id: s.id,
      label: s.label,
      kind: s.kind,
      value: s.value,
    })),
    annotations: spec.annotations,
  });
}

export function inspectSyncState(
  input: SyncInspectionInput
): SyncInspectionResult {
  const { link, currentSourceHash, isSourceAvailable = true, downstreamSpec } = input;
  const chartId = link.chart.specSnapshot.id;

  // 1. Detached / manual / snapshot mode
  if (
    link.source.type === "manual" ||
    link.source.type === "excel_snapshot" ||
    link.sync.status === "detached"
  ) {
    return {
      linkId: link.id,
      chartId,
      classification: "detached",
      sourceChanged: false,
      downstreamChanged: false,
      canAutoResolve: true,
      recommendedStrategy: "keep_presentation",
    };
  }

  // 2. Source workbook unavailable
  if (!isSourceAvailable) {
    const offlineSpec = reconstructSpecFromSnapshot(link);
    return {
      linkId: link.id,
      chartId,
      classification: "missing_source",
      sourceChanged: false,
      downstreamChanged: false,
      sourceHashStored: link.source.dataHash,
      canAutoResolve: false,
      recommendedStrategy: "keep_presentation",
      offlineReconstructedSpec: offlineSpec,
    };
  }

  // 3. Compare source hash
  const sourceHashStored = link.source.dataHash;
  const sourceChanged = Boolean(
    currentSourceHash && sourceHashStored && currentSourceHash !== sourceHashStored
  );

  // 4. Compare downstream spec
  let downstreamChanged = false;
  if (downstreamSpec) {
    const normDownstream = normalizeSpecForComparison(downstreamSpec);
    const normSnapshot = normalizeSpecForComparison(link.chart.specSnapshot);
    downstreamChanged = normDownstream !== normSnapshot;
  }

  // 5. Classify state
  let classification: SyncClassification = "synced";
  let recommendedStrategy: ResolutionStrategy = "keep_presentation";
  let canAutoResolve = true;

  if (sourceChanged && downstreamChanged) {
    classification = "conflict";
    recommendedStrategy = "merge_preserving_theme";
    canAutoResolve = false; // requires explicit user confirmation
  } else if (sourceChanged) {
    classification = "stale";
    recommendedStrategy = "accept_source";
  } else if (downstreamChanged) {
    classification = "modified_downstream";
    recommendedStrategy = "keep_presentation";
  }

  return {
    linkId: link.id,
    chartId,
    classification,
    sourceChanged,
    downstreamChanged,
    sourceHashStored,
    sourceHashCurrent: currentSourceHash,
    diffSummary: {
      sourceDiff: sourceChanged
        ? `Source hash changed from ${sourceHashStored ?? "none"} to ${currentSourceHash}`
        : undefined,
      downstreamDiff: downstreamChanged
        ? "Presentation chart spec diverged from stored snapshot"
        : undefined,
    },
    canAutoResolve,
    recommendedStrategy,
  };
}

export interface ReconciliationInput {
  link: ChartLink;
  strategy: ResolutionStrategy;
  freshSourceSpec?: WaterfallSpec;
  freshSourceHash?: string;
  downstreamSpec?: WaterfallSpec;
}

export interface ReconciliationResult {
  strategy: ResolutionStrategy;
  resolvedSpec: WaterfallSpec;
  updatedLink: ChartLink;
  message: string;
}

export function resolveSyncConflict(
  input: ReconciliationInput
): ReconciliationResult {
  const { link, strategy, freshSourceSpec, freshSourceHash, downstreamSpec } = input;
  const now = new Date().toISOString();

  switch (strategy) {
    case "keep_presentation": {
      const activeSpec = downstreamSpec ?? link.chart.specSnapshot;
      const updatedLink: ChartLink = ChartLinkSchema.parse({
        ...link,
        chart: {
          ...link.chart,
          specSnapshot: activeSpec,
          version: link.chart.version + 1,
        },
        sync: {
          ...link.sync,
          status: "in_sync",
          lastSyncedAt: now,
          pendingChanges: false,
        },
        updatedAt: now,
      });

      return {
        strategy,
        resolvedSpec: activeSpec,
        updatedLink,
        message: "Accepted presentation edits as truth; updated snapshot.",
      };
    }

    case "accept_source": {
      if (!freshSourceSpec) {
        throw new Error("freshSourceSpec is required for 'accept_source' resolution strategy");
      }

      const updatedLink: ChartLink = ChartLinkSchema.parse({
        ...link,
        source: {
          ...link.source,
          dataHash: freshSourceHash ?? link.source.dataHash,
          lastExtractedAt: now,
        },
        chart: {
          ...link.chart,
          specSnapshot: freshSourceSpec,
          version: link.chart.version + 1,
        },
        sync: {
          ...link.sync,
          status: "in_sync",
          lastSyncedAt: now,
          pendingChanges: false,
        },
        updatedAt: now,
      });

      return {
        strategy,
        resolvedSpec: freshSourceSpec,
        updatedLink,
        message: "Overwrote presentation with fresh source data from Excel.",
      };
    }

    case "merge_preserving_theme": {
      if (!freshSourceSpec) {
        throw new Error(
          "freshSourceSpec is required for 'merge_preserving_theme' resolution strategy"
        );
      }

      const basePresentation = downstreamSpec ?? link.chart.specSnapshot;

      // Map downstream styling per step
      const downstreamStepMap = new Map<string, WaterfallStep>();
      basePresentation.steps.forEach((s) => downstreamStepMap.set(s.id, s));

      // Merge steps: source values/labels take precedence, downstream colorToken/format are preserved
      const mergedSteps: WaterfallStep[] = freshSourceSpec.steps.map((sourceStep) => {
        const downstreamStep = downstreamStepMap.get(sourceStep.id);
        return {
          ...sourceStep,
          colorToken: downstreamStep?.colorToken ?? sourceStep.colorToken,
          format: downstreamStep?.format ?? sourceStep.format,
          metadata: {
            ...sourceStep.metadata,
            ...downstreamStep?.metadata,
          },
        };
      });

      // Retain manual downstream annotations
      const mergedAnnotations = [
        ...freshSourceSpec.annotations,
        ...basePresentation.annotations.filter(
          (ann) => !freshSourceSpec.annotations.some((sAnn) => sAnn.id === ann.id)
        ),
      ];

      const resolvedSpec: WaterfallSpec = WaterfallSpecSchema.parse({
        ...freshSourceSpec,
        title: basePresentation.title ?? freshSourceSpec.title,
        subtitle: basePresentation.subtitle ?? freshSourceSpec.subtitle,
        options: {
          ...freshSourceSpec.options,
          ...basePresentation.options,
        },
        steps: mergedSteps,
        annotations: mergedAnnotations,
        metadata: {
          ...freshSourceSpec.metadata,
          reconciledAt: now,
          reconciliationStrategy: "merge_preserving_theme",
        },
      });

      const updatedLink: ChartLink = ChartLinkSchema.parse({
        ...link,
        source: {
          ...link.source,
          dataHash: freshSourceHash ?? link.source.dataHash,
          lastExtractedAt: now,
        },
        chart: {
          ...link.chart,
          specSnapshot: resolvedSpec,
          version: link.chart.version + 1,
        },
        sync: {
          ...link.sync,
          status: "in_sync",
          lastSyncedAt: now,
          pendingChanges: false,
        },
        updatedAt: now,
      });

      return {
        strategy,
        resolvedSpec,
        updatedLink,
        message:
          "Merged source Excel values while preserving presentation theme, colors, and manual annotations.",
      };
    }
  }
}

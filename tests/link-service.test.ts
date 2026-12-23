import { describe, it, expect } from "vitest";
import {
  type ChartLink,
  type WaterfallSpec,
  ChartLinkSchema,
  WaterfallSpecSchema,
} from "@open-thinkcell/contracts";
import {
  inspectSyncState,
  resolveSyncConflict,
  reconstructSpecFromSnapshot,
} from "@open-thinkcell/link-service";

const baseSpec: WaterfallSpec = WaterfallSpecSchema.parse({
  id: "chart-finance-01",
  title: "Q3 Revenue Bridge",
  totalMode: "calculated",
  steps: [
    { id: "s1", label: "2022 Base", kind: "start", value: 100, colorToken: "#2563EB" },
    { id: "s2", label: "Volume Growth", kind: "delta", value: 25, colorToken: "#16A34A" },
    { id: "s3", label: "Price Impact", kind: "delta", value: 10, colorToken: "#16A34A" },
    { id: "s4", label: "2023 Result", kind: "total" },
  ],
  annotations: [],
  options: {
    orientation: "vertical",
    showConnectors: true,
    showZeroLine: true,
    barPadding: 0.25,
  },
});

const baseLink: ChartLink = ChartLinkSchema.parse({
  id: "link-001",
  source: {
    type: "linked_excel",
    workbookName: "financials.xlsx",
    worksheet: "Revenue",
    range: "A1:C5",
    dataHash: "hash-initial-111",
  },
  presentation: {
    presentationId: "presentation.pptx",
    slideId: "slide-1",
    shapeId: "open-thinkcell:chart:chart-finance-01",
  },
  chart: {
    chartType: "waterfall",
    specSnapshot: baseSpec,
    version: 1,
  },
  sync: {
    status: "in_sync",
    lastSyncedAt: "2026-12-20T10:00:00.000Z",
  },
});

describe("Link Service: State Classification", () => {
  it("should classify as 'synced' when source hash and downstream match snapshot", () => {
    const res = inspectSyncState({
      link: baseLink,
      currentSourceHash: "hash-initial-111",
      downstreamSpec: baseSpec,
      isSourceAvailable: true,
    });

    expect(res.classification).toBe("synced");
    expect(res.sourceChanged).toBe(false);
    expect(res.downstreamChanged).toBe(false);
    expect(res.canAutoResolve).toBe(true);
  });

  it("should classify as 'stale' when source dataHash has changed but downstream has not", () => {
    const res = inspectSyncState({
      link: baseLink,
      currentSourceHash: "hash-updated-222",
      downstreamSpec: baseSpec,
      isSourceAvailable: true,
    });

    expect(res.classification).toBe("stale");
    expect(res.sourceChanged).toBe(true);
    expect(res.downstreamChanged).toBe(false);
    expect(res.recommendedStrategy).toBe("accept_source");
  });

  it("should classify as 'modified_downstream' when downstream spec diverged but source is unchanged", () => {
    const editedDownstream: WaterfallSpec = {
      ...baseSpec,
      title: "Custom Executive Title",
      steps: [
        ...baseSpec.steps.slice(0, 2),
        { id: "s3", label: "Price Realization", kind: "delta", value: 15 },
        baseSpec.steps[3],
      ],
    };

    const res = inspectSyncState({
      link: baseLink,
      currentSourceHash: "hash-initial-111",
      downstreamSpec: editedDownstream,
      isSourceAvailable: true,
    });

    expect(res.classification).toBe("modified_downstream");
    expect(res.sourceChanged).toBe(false);
    expect(res.downstreamChanged).toBe(true);
    expect(res.recommendedStrategy).toBe("keep_presentation");
  });

  it("should classify as 'conflict' when BOTH source dataHash and downstream spec changed", () => {
    const editedDownstream: WaterfallSpec = {
      ...baseSpec,
      title: "Modified Presentation Walk",
    };

    const res = inspectSyncState({
      link: baseLink,
      currentSourceHash: "hash-updated-222",
      downstreamSpec: editedDownstream,
      isSourceAvailable: true,
    });

    expect(res.classification).toBe("conflict");
    expect(res.sourceChanged).toBe(true);
    expect(res.downstreamChanged).toBe(true);
    expect(res.canAutoResolve).toBe(false);
    expect(res.recommendedStrategy).toBe("merge_preserving_theme");
  });

  it("should classify as 'missing_source' when workbook cannot be reached and reconstruct offline snapshot", () => {
    const res = inspectSyncState({
      link: baseLink,
      isSourceAvailable: false,
    });

    expect(res.classification).toBe("missing_source");
    expect(res.offlineReconstructedSpec).toBeDefined();
    expect(res.offlineReconstructedSpec?.id).toBe("chart-finance-01");
    expect(res.offlineReconstructedSpec?.metadata?.reconstructedOffline).toBe(true);
  });

  it("should classify as 'detached' when link is manual or snapshot mode", () => {
    const snapshotLink: ChartLink = {
      ...baseLink,
      source: {
        ...baseLink.source,
        type: "excel_snapshot",
      },
    };

    const res = inspectSyncState({
      link: snapshotLink,
      currentSourceHash: "different-hash",
      isSourceAvailable: true,
    });

    expect(res.classification).toBe("detached");
  });
});

describe("Link Service: Conflict Resolution Strategies", () => {
  const freshSourceSpec: WaterfallSpec = WaterfallSpecSchema.parse({
    id: "chart-finance-01",
    title: "Excel Sheet Revenue",
    totalMode: "calculated",
    steps: [
      { id: "s1", label: "2022 Base", kind: "start", value: 110 },
      { id: "s2", label: "Volume Growth", kind: "delta", value: 30 },
      { id: "s3", label: "Price Impact", kind: "delta", value: 12 },
      { id: "s4", label: "2023 Result", kind: "total" },
    ],
    annotations: [],
    options: {
      orientation: "vertical",
      showConnectors: true,
      showZeroLine: true,
      barPadding: 0.25,
    },
  });

  const downstreamWithTheme: WaterfallSpec = WaterfallSpecSchema.parse({
    ...baseSpec,
    title: "Executive Board Bridge (Branded)",
    options: {
      orientation: "vertical",
      showConnectors: false,
      showZeroLine: true,
      barPadding: 0.3,
    },
    steps: [
      { id: "s1", label: "2022 Base", kind: "start", value: 100, colorToken: "#0284C7" },
      { id: "s2", label: "Volume Growth", kind: "delta", value: 25, colorToken: "#059669" },
      { id: "s3", label: "Price Impact", kind: "delta", value: 10, colorToken: "#D97706" },
      { id: "s4", label: "2023 Result", kind: "total", colorToken: "#0F172A" },
    ],
    annotations: [
      { id: "ann-board", kind: "cagr_arrow", fromStepId: "s1", toStepId: "s4", periods: 1 },
    ],
  });

  it("should apply 'keep_presentation' strategy without altering presentation edits", () => {
    const result = resolveSyncConflict({
      link: baseLink,
      strategy: "keep_presentation",
      downstreamSpec: downstreamWithTheme,
    });

    expect(result.strategy).toBe("keep_presentation");
    expect(result.resolvedSpec.title).toBe("Executive Board Bridge (Branded)");
    expect(result.updatedLink.chart.version).toBe(2);
    expect(result.updatedLink.sync.status).toBe("synced");
  });

  it("should apply 'accept_source' strategy and overwrite with fresh Excel numbers", () => {
    const result = resolveSyncConflict({
      link: baseLink,
      strategy: "accept_source",
      freshSourceSpec,
      freshSourceHash: "hash-fresh-333",
    });

    expect(result.strategy).toBe("accept_source");
    const resolvedWaterfall = result.resolvedSpec as WaterfallSpec;
    expect(resolvedWaterfall.steps[0].value).toBe(110);
    expect(result.updatedLink.source.dataHash).toBe("hash-fresh-333");
    expect(result.updatedLink.sync.status).toBe("synced");
  });

  it("should apply 'merge_preserving_theme' strategy: source values + downstream styling & annotations", () => {
    const result = resolveSyncConflict({
      link: baseLink,
      strategy: "merge_preserving_theme",
      freshSourceSpec,
      freshSourceHash: "hash-fresh-333",
      downstreamSpec: downstreamWithTheme,
    });

    expect(result.strategy).toBe("merge_preserving_theme");
    const merged = result.resolvedSpec as WaterfallSpec;

    // Values should be taken from fresh source
    expect(merged.steps[0].value).toBe(110);
    expect(merged.steps[1].value).toBe(30);

    // Color tokens should be preserved from downstream presentation
    expect(merged.steps[0].colorToken).toBe("#0284C7");
    expect(merged.steps[1].colorToken).toBe("#059669");

    // Downstream options and annotations preserved
    expect(merged.title).toBe("Executive Board Bridge (Branded)");
    expect(merged.options.showConnectors).toBe(false);
    expect(merged.annotations.length).toBe(1);
    expect(merged.annotations[0].id).toBe("ann-board");

    expect(result.updatedLink.source.dataHash).toBe("hash-fresh-333");
    expect(result.updatedLink.sync.status).toBe("synced");
  });
});

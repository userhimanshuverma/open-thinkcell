import type {
  AnnotationSpec,
  CagrArrowAnnotation,
  LevelDiffAnnotation,
} from "@open-thinkcell/contracts";
import type { CalculatedWaterfallStep } from "./waterfall.js";

export interface CagrResult {
  cagr: number | null;
  displayLabel: string;
  isValid: boolean;
  reason?: string;
}

export function calculateCagr(
  startValue: number,
  endValue: number,
  periods: number,
  format?: string
): CagrResult {
  if (periods <= 0) {
    return {
      cagr: null,
      displayLabel: "N/A",
      isValid: false,
      reason: "Periods must be greater than zero",
    };
  }

  if (startValue <= 0 || endValue <= 0) {
    return {
      cagr: null,
      displayLabel: "N/A",
      isValid: false,
      reason: "Start and end values must be positive for CAGR",
    };
  }

  const cagr = Math.pow(endValue / startValue, 1 / periods) - 1;
  const pct = (cagr * 100).toFixed(1);
  const sign = cagr > 0 ? "+" : "";
  const displayLabel = format
    ? format.replace("{val}", `${sign}${pct}%`)
    : `${sign}${pct}% p.a.`;

  return {
    cagr,
    displayLabel,
    isValid: true,
  };
}

export interface LevelDiffResult {
  absDiff: number;
  pctDiff: number | null;
  displayLabel: string;
}

export function calculateLevelDiff(
  startValue: number,
  endValue: number,
  mode: "abs" | "pct" | "both",
  customLabel?: string,
  format?: string
): LevelDiffResult {
  const absDiff = endValue - startValue;
  const pctDiff =
    startValue !== 0 ? (endValue - startValue) / Math.abs(startValue) : null;

  if (customLabel) {
    return { absDiff, pctDiff, displayLabel: customLabel };
  }

  const signAbs = absDiff > 0 ? "+" : "";
  const absFormatted = `${signAbs}${absDiff.toLocaleString("en-US", {
    maximumFractionDigits: 1,
  })}`;

  let pctFormatted = "N/A";
  if (pctDiff !== null) {
    const signPct = pctDiff > 0 ? "+" : "";
    pctFormatted = `${signPct}${(pctDiff * 100).toFixed(1)}%`;
  }

  let displayLabel = "";
  switch (mode) {
    case "abs":
      displayLabel = absFormatted;
      break;
    case "pct":
      displayLabel = pctFormatted;
      break;
    case "both":
      displayLabel = `${absFormatted} (${pctFormatted})`;
      break;
  }

  if (format) {
    displayLabel = format.replace("{val}", displayLabel);
  }

  return {
    absDiff,
    pctDiff,
    displayLabel,
  };
}

export interface ResolvedCagrAnnotation {
  id: string;
  kind: "cagr_arrow";
  fromStep: CalculatedWaterfallStep;
  toStep: CalculatedWaterfallStep;
  fromIndex: number;
  toIndex: number;
  periods: number;
  cagr: number | null;
  displayLabel: string;
  isValid: boolean;
  colorToken?: string;
  metadata?: Record<string, unknown>;
}

export interface ResolvedLevelDiffAnnotation {
  id: string;
  kind: "level_diff";
  fromStep: CalculatedWaterfallStep;
  toStep: CalculatedWaterfallStep;
  fromIndex: number;
  toIndex: number;
  mode: "abs" | "pct" | "both";
  absDiff: number;
  pctDiff: number | null;
  displayLabel: string;
  colorToken?: string;
  metadata?: Record<string, unknown>;
}

export type ResolvedAnnotation =
  | ResolvedCagrAnnotation
  | ResolvedLevelDiffAnnotation;

export function resolveAnnotations(
  annotations: AnnotationSpec[],
  steps: CalculatedWaterfallStep[]
): ResolvedAnnotation[] {
  const stepMap = new Map<string, { step: CalculatedWaterfallStep; index: number }>();
  steps.forEach((step, index) => {
    stepMap.set(step.id, { step, index });
  });

  const resolved: ResolvedAnnotation[] = [];

  for (const ann of annotations) {
    const from = stepMap.get(ann.fromStepId);
    const to = stepMap.get(ann.toStepId);

    if (!from || !to) {
      continue;
    }

    if (ann.kind === "cagr_arrow") {
      const cagrRes = calculateCagr(
        from.step.endValue,
        to.step.endValue,
        ann.periods,
        ann.format
      );

      resolved.push({
        id: ann.id,
        kind: "cagr_arrow",
        fromStep: from.step,
        toStep: to.step,
        fromIndex: from.index,
        toIndex: to.index,
        periods: ann.periods,
        cagr: cagrRes.cagr,
        displayLabel: ann.label ?? cagrRes.displayLabel,
        isValid: cagrRes.isValid,
        colorToken: ann.colorToken,
        metadata: ann.metadata,
      });
    } else if (ann.kind === "level_diff") {
      const diffRes = calculateLevelDiff(
        from.step.endValue,
        to.step.endValue,
        ann.mode,
        ann.label,
        ann.format
      );

      resolved.push({
        id: ann.id,
        kind: "level_diff",
        fromStep: from.step,
        toStep: to.step,
        fromIndex: from.index,
        toIndex: to.index,
        mode: ann.mode,
        absDiff: diffRes.absDiff,
        pctDiff: diffRes.pctDiff,
        displayLabel: diffRes.displayLabel,
        colorToken: ann.colorToken,
        metadata: ann.metadata,
      });
    }
  }

  return resolved;
}

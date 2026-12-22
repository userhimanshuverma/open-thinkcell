import type {
  WaterfallSpec,
  WaterfallStep,
  WaterfallStepKind,
  TotalMode,
} from "@open-thinkcell/contracts";

export interface CalculatedWaterfallStep {
  id: string;
  label: string;
  kind: WaterfallStepKind;
  rawValue?: number;
  value: number;
  startValue: number;
  endValue: number;
  runningTotal: number;
  isTotal: boolean;
  isSubtotal: boolean;
  isPositive: boolean;
  discrepancy?: number;
  format?: string;
  colorToken?: string;
  metadata?: Record<string, unknown>;
}

export interface StepDiscrepancy {
  stepId: string;
  expected: number;
  actual: number;
  diff: number;
}

export interface WaterfallCalculationResult {
  steps: CalculatedWaterfallStep[];
  totalMode: TotalMode;
  finalTotal: number;
  minYValue: number;
  maxYValue: number;
  discrepancies: StepDiscrepancy[];
}

const EPSILON = 1e-6;

export function calculateWaterfall(
  spec: WaterfallSpec
): WaterfallCalculationResult {
  const { totalMode, steps } = spec;
  const calculatedSteps: CalculatedWaterfallStep[] = [];
  const discrepancies: StepDiscrepancy[] = [];

  let runningTotal = 0;
  let minY = 0;
  let maxY = 0;

  for (let i = 0; i < steps.length; i++) {
    const step: WaterfallStep = steps[i];
    let startVal = 0;
    let endVal = 0;
    let effectiveValue = 0;
    let stepDiscrepancy: number | undefined;

    switch (step.kind) {
      case "start": {
        startVal = 0;
        effectiveValue = step.value;
        endVal = effectiveValue;
        runningTotal = endVal;
        break;
      }
      case "delta": {
        startVal = runningTotal;
        effectiveValue = step.value;
        endVal = startVal + effectiveValue;
        runningTotal = endVal;
        break;
      }
      case "subtotal": {
        startVal = 0;
        if (totalMode === "checkpoint" && step.value !== undefined) {
          effectiveValue = step.value;
          const diff = runningTotal - step.value;
          if (Math.abs(diff) > EPSILON) {
            stepDiscrepancy = diff;
            discrepancies.push({
              stepId: step.id,
              expected: step.value,
              actual: runningTotal,
              diff,
            });
          }
          endVal = step.value;
          runningTotal = step.value;
        } else {
          effectiveValue = runningTotal;
          endVal = runningTotal;
        }
        break;
      }
      case "total": {
        startVal = 0;
        if (totalMode === "checkpoint") {
          const checkpointValue = step.value ?? runningTotal;
          effectiveValue = checkpointValue;
          const diff = runningTotal - checkpointValue;
          if (Math.abs(diff) > EPSILON) {
            stepDiscrepancy = diff;
            discrepancies.push({
              stepId: step.id,
              expected: checkpointValue,
              actual: runningTotal,
              diff,
            });
          }
          endVal = checkpointValue;
          runningTotal = checkpointValue;
        } else {
          effectiveValue = runningTotal;
          endVal = runningTotal;
        }
        break;
      }
    }

    minY = Math.min(minY, startVal, endVal);
    maxY = Math.max(maxY, startVal, endVal);

    calculatedSteps.push({
      id: step.id,
      label: step.label,
      kind: step.kind,
      rawValue: step.value,
      value: effectiveValue,
      startValue: startVal,
      endValue: endVal,
      runningTotal,
      isTotal: step.kind === "total",
      isSubtotal: step.kind === "subtotal",
      isPositive: effectiveValue >= 0,
      discrepancy: stepDiscrepancy,
      format: step.format,
      colorToken: step.colorToken,
      metadata: step.metadata,
    });
  }

  return {
    steps: calculatedSteps,
    totalMode,
    finalTotal: runningTotal,
    minYValue: minY,
    maxYValue: maxY,
    discrepancies,
  };
}

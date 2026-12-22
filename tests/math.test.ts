import { describe, it, expect } from "vitest";
import {
  calculateWaterfall,
  calculateCagr,
  calculateLevelDiff,
  resolveAnnotations,
} from "@open-thinkcell/core";
import type { WaterfallSpec } from "@open-thinkcell/contracts";

describe("Math: calculateWaterfall", () => {
  it("should calculate correct running totals, subtotals, and totals in calculated mode", () => {
    const spec: WaterfallSpec = {
      id: "test-calc",
      totalMode: "calculated",
      steps: [
        { id: "s1", label: "Start", kind: "start", value: 100 },
        { id: "d1", label: "Volume", kind: "delta", value: 30 },
        { id: "d2", label: "Price", kind: "delta", value: -10 },
        { id: "sub1", label: "Gross Subtotal", kind: "subtotal" },
        { id: "d3", label: "Overhead", kind: "delta", value: -20 },
        { id: "tot1", label: "Final Total", kind: "total" },
      ],
      annotations: [],
      options: {
        orientation: "vertical",
        showConnectors: true,
        showZeroLine: true,
        barPadding: 0.25,
        valueLabelPosition: "auto",
        categoryLabelRotation: 0,
      },
    };

    const res = calculateWaterfall(spec);
    expect(res.steps.length).toBe(6);

    // Start
    expect(res.steps[0].startValue).toBe(0);
    expect(res.steps[0].endValue).toBe(100);
    expect(res.steps[0].runningTotal).toBe(100);

    // Delta 1 (+30)
    expect(res.steps[1].startValue).toBe(100);
    expect(res.steps[1].endValue).toBe(130);
    expect(res.steps[1].runningTotal).toBe(130);

    // Delta 2 (-10)
    expect(res.steps[2].startValue).toBe(130);
    expect(res.steps[2].endValue).toBe(120);
    expect(res.steps[2].runningTotal).toBe(120);

    // Subtotal (grounded at 0, goes to 120)
    expect(res.steps[3].startValue).toBe(0);
    expect(res.steps[3].endValue).toBe(120);
    expect(res.steps[3].value).toBe(120);
    expect(res.steps[3].runningTotal).toBe(120);

    // Delta 3 (-20)
    expect(res.steps[4].startValue).toBe(120);
    expect(res.steps[4].endValue).toBe(100);
    expect(res.steps[4].runningTotal).toBe(100);

    // Total (grounded at 0, goes to 100)
    expect(res.steps[5].startValue).toBe(0);
    expect(res.steps[5].endValue).toBe(100);
    expect(res.steps[5].value).toBe(100);
    expect(res.finalTotal).toBe(100);
    expect(res.discrepancies.length).toBe(0);
  });

  it("should detect and record discrepancy in checkpoint mode when checkpoint differs from running total", () => {
    const spec: WaterfallSpec = {
      id: "test-checkpoint-disc",
      totalMode: "checkpoint",
      steps: [
        { id: "s1", label: "Start", kind: "start", value: 100 },
        { id: "d1", label: "Delta", kind: "delta", value: 50 },
        { id: "tot1", label: "Reported Total", kind: "total", value: 140 }, // math is 150, stated is 140
      ],
      annotations: [],
      options: {
        orientation: "vertical",
        showConnectors: true,
        showZeroLine: true,
        barPadding: 0.25,
        valueLabelPosition: "auto",
        categoryLabelRotation: 0,
      },
    };

    const res = calculateWaterfall(spec);
    expect(res.discrepancies.length).toBe(1);
    expect(res.discrepancies[0]).toEqual({
      stepId: "tot1",
      expected: 140,
      actual: 150,
      diff: 10,
    });
    expect(res.steps[2].discrepancy).toBe(10);
  });
});

describe("Math: calculateCagr", () => {
  it("should calculate correct CAGR for positive values", () => {
    // 100 -> 133.1 over 3 periods = 10%
    const res = calculateCagr(100, 133.1, 3);
    expect(res.isValid).toBe(true);
    expect(res.cagr).toBeCloseTo(0.1, 3);
    expect(res.displayLabel).toContain("+10.0% p.a.");
  });

  it("should return invalid when start or end value is negative or zero", () => {
    const resZero = calculateCagr(0, 100, 2);
    expect(resZero.isValid).toBe(false);
    expect(resZero.cagr).toBeNull();

    const resNeg = calculateCagr(-50, 100, 2);
    expect(resNeg.isValid).toBe(false);
  });
});

describe("Math: calculateLevelDiff", () => {
  it("should compute absolute, percentage, and combined level differences", () => {
    const absRes = calculateLevelDiff(100, 125, "abs");
    expect(absRes.absDiff).toBe(25);
    expect(absRes.displayLabel).toBe("+25");

    const pctRes = calculateLevelDiff(100, 125, "pct");
    expect(pctRes.pctDiff).toBeCloseTo(0.25);
    expect(pctRes.displayLabel).toBe("+25.0%");

    const bothRes = calculateLevelDiff(100, 125, "both");
    expect(bothRes.displayLabel).toBe("+25 (+25.0%)");
  });
});

describe("Math: resolveAnnotations", () => {
  it("should resolve CAGR and level diff annotations against calculated steps", () => {
    const calc = calculateWaterfall({
      id: "walk",
      totalMode: "calculated",
      steps: [
        { id: "s1", label: "2020", kind: "start", value: 100 },
        { id: "d1", label: "Growth", kind: "delta", value: 44 },
        { id: "tot", label: "2022", kind: "total" },
      ],
      annotations: [
        { id: "cagr-1", kind: "cagr_arrow", fromStepId: "s1", toStepId: "tot", periods: 2 },
        { id: "diff-1", kind: "level_diff", fromStepId: "s1", toStepId: "tot", mode: "abs" },
      ],
      options: {
        orientation: "vertical",
        showConnectors: true,
        showZeroLine: true,
        barPadding: 0.25,
        valueLabelPosition: "auto",
        categoryLabelRotation: 0,
      },
    });

    const resolved = resolveAnnotations(
      [
        { id: "cagr-1", kind: "cagr_arrow", fromStepId: "s1", toStepId: "tot", periods: 2 },
        { id: "diff-1", kind: "level_diff", fromStepId: "s1", toStepId: "tot", mode: "abs" },
      ],
      calc.steps
    );

    expect(resolved.length).toBe(2);
    expect(resolved[0].kind).toBe("cagr_arrow");
    if (resolved[0].kind === "cagr_arrow") {
      expect(resolved[0].cagr).toBeCloseTo(0.2, 2); // sqrt(144/100) - 1 = 1.2 - 1 = 0.20
    }
    expect(resolved[1].kind).toBe("level_diff");
    if (resolved[1].kind === "level_diff") {
      expect(resolved[1].absDiff).toBe(44);
    }
  });
});

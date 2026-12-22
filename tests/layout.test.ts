import { describe, it, expect } from "vitest";
import {
  calculateWaterfall,
  computeWaterfallLayout,
  placeLabels,
  checkIntersection,
  formatStepValue,
} from "@open-thinkcell/core";
import type { WaterfallSpec } from "@open-thinkcell/contracts";

describe("Layout: computeWaterfallLayout", () => {
  const spec: WaterfallSpec = {
    id: "layout-test",
    totalMode: "calculated",
    steps: [
      { id: "s1", label: "Start", kind: "start", value: 100 },
      { id: "d1", label: "Delta", kind: "delta", value: 20 },
      { id: "t1", label: "Total", kind: "total" },
    ],
    annotations: [],
    options: {
      orientation: "vertical",
      showConnectors: true,
      showZeroLine: true,
      barPadding: 0.2,
      valueLabelPosition: "auto",
      categoryLabelRotation: 0,
    },
  };

  const canvas = { width: 720, height: 405, unit: "points" as const };

  it("should calculate correct plot area and column placements", () => {
    const calc = calculateWaterfall(spec);
    const layout = computeWaterfallLayout(calc, canvas, spec.options);

    expect(layout.plotArea.left).toBe(40);
    expect(layout.plotArea.top).toBe(60);
    expect(layout.plotArea.right).toBe(680);
    expect(layout.plotArea.bottom).toBe(355);

    expect(layout.columns.length).toBe(3);

    // Columns should be spaced from left to right monotonically
    expect(layout.columns[0].x).toBeLessThan(layout.columns[1].x);
    expect(layout.columns[1].x).toBeLessThan(layout.columns[2].x);

    // All columns should have positive height and width
    layout.columns.forEach((col) => {
      expect(col.width).toBeGreaterThan(0);
      expect(col.height).toBeGreaterThan(0);
      expect(col.y).toBeGreaterThanOrEqual(layout.plotArea.top);
      expect(col.y + col.height).toBeLessThanOrEqual(layout.plotArea.bottom + 50);
    });

    // Connectors count: 2 connectors between 3 columns
    expect(layout.connectors.length).toBe(2);
    expect(layout.connectors[0].x1).toBe(layout.columns[0].x + layout.columns[0].width);
    expect(layout.connectors[0].x2).toBe(layout.columns[1].x);
  });

  it("should map zero baseline correctly", () => {
    const calc = calculateWaterfall(spec);
    const layout = computeWaterfallLayout(calc, canvas, spec.options);

    const zeroY = layout.valueToY(0);
    expect(zeroY).toBeGreaterThan(layout.plotArea.top);
    expect(zeroY).toBeLessThanOrEqual(layout.plotArea.bottom);
  });
});

describe("Layout: Labels & Collision", () => {
  it("should detect intersecting bounding boxes", () => {
    const boxA = { x: 10, y: 10, width: 40, height: 20 };
    const boxB = { x: 30, y: 15, width: 40, height: 20 };
    const boxC = { x: 100, y: 100, width: 20, height: 20 };

    expect(checkIntersection(boxA, boxB)).toBe(true);
    expect(checkIntersection(boxA, boxC)).toBe(false);
  });

  it("should place value labels and category labels for all columns", () => {
    const spec: WaterfallSpec = {
      id: "label-test",
      totalMode: "calculated",
      steps: [
        { id: "s1", label: "Start Rev", kind: "start", value: 100 },
        { id: "d1", label: "Expansion", kind: "delta", value: 40 },
        { id: "t1", label: "Total Rev", kind: "total" },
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

    const calc = calculateWaterfall(spec);
    const layout = computeWaterfallLayout(calc, { width: 720, height: 405, unit: "points" });
    const labels = placeLabels(layout);

    const valueLabels = labels.filter((l) => l.role === "value_label");
    const categoryLabels = labels.filter((l) => l.role === "category_label");

    expect(valueLabels.length).toBe(3);
    expect(categoryLabels.length).toBe(3);

    expect(valueLabels[0].text).toBe("100");
    expect(valueLabels[1].text).toBe("+40");
    expect(valueLabels[2].text).toBe("140");
  });

  it("should not double-minus format when custom template contains a minus sign", () => {
    expect(formatStepValue(-14.2, "delta", "-${val}M")).toBe("-$14.2M");
    expect(formatStepValue(-45.0, "delta", "-€{val}k")).toBe("-€45k");
    expect(formatStepValue(35.5, "delta", "+${val}M")).toBe("+$35.5M");
  });
});

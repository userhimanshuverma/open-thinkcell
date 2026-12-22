import { describe, it, expect } from "vitest";
import {
  WaterfallSpecSchema,
  ChartLinkSchema,
  SceneGraphSchema,
} from "@open-thinkcell/contracts";

describe("Contracts: WaterfallSpecSchema", () => {
  it("should validate a valid calculated waterfall spec", () => {
    const spec = {
      id: "test-calc",
      totalMode: "calculated" as const,
      steps: [
        { id: "s1", label: "Start", kind: "start" as const, value: 100 },
        { id: "d1", label: "Delta 1", kind: "delta" as const, value: 20 },
        { id: "sub1", label: "Subtotal", kind: "subtotal" as const },
        { id: "d2", label: "Delta 2", kind: "delta" as const, value: -10 },
        { id: "tot1", label: "Total", kind: "total" as const },
      ],
      annotations: [],
    };

    const parsed = WaterfallSpecSchema.parse(spec);
    expect(parsed.id).toBe("test-calc");
    expect(parsed.steps.length).toBe(5);
  });

  it("should reject a checkpoint spec when total step has no value", () => {
    const spec = {
      id: "test-checkpoint-fail",
      totalMode: "checkpoint" as const,
      steps: [
        { id: "s1", label: "Start", kind: "start" as const, value: 100 },
        { id: "d1", label: "Delta", kind: "delta" as const, value: 50 },
        { id: "tot1", label: "Total", kind: "total" as const }, // missing value
      ],
      annotations: [],
    };

    expect(() => WaterfallSpecSchema.parse(spec)).toThrowError(
      /must specify an explicit 'value' in 'checkpoint' totalMode/
    );
  });

  it("should accept a checkpoint spec when total step has an explicit value", () => {
    const spec = {
      id: "test-checkpoint-pass",
      totalMode: "checkpoint" as const,
      steps: [
        { id: "s1", label: "Start", kind: "start" as const, value: 100 },
        { id: "d1", label: "Delta", kind: "delta" as const, value: 50 },
        { id: "tot1", label: "Total", kind: "total" as const, value: 150 },
      ],
      annotations: [],
    };

    const parsed = WaterfallSpecSchema.parse(spec);
    expect(parsed.totalMode).toBe("checkpoint");
  });

  it("should reject duplicate step IDs", () => {
    const spec = {
      id: "test-dup-id",
      totalMode: "calculated" as const,
      steps: [
        { id: "step-1", label: "Start", kind: "start" as const, value: 100 },
        { id: "step-1", label: "Delta", kind: "delta" as const, value: 50 },
      ],
      annotations: [],
    };

    expect(() => WaterfallSpecSchema.parse(spec)).toThrowError(/Duplicate step id/);
  });

  it("should reject annotations with unknown step IDs", () => {
    const spec = {
      id: "test-ann-unknown",
      totalMode: "calculated" as const,
      steps: [
        { id: "s1", label: "Start", kind: "start" as const, value: 100 },
        { id: "d1", label: "Delta", kind: "delta" as const, value: 50 },
      ],
      annotations: [
        {
          id: "ann-1",
          kind: "level_diff" as const,
          fromStepId: "s1",
          toStepId: "unknown-step",
          mode: "abs" as const,
        },
      ],
    };

    expect(() => WaterfallSpecSchema.parse(spec)).toThrowError(/unknown toStepId/);
  });
});

describe("Contracts: ChartLinkSchema", () => {
  it("should parse a valid chart link with defaults", () => {
    const link = {
      id: "link-001",
      source: {
        type: "linked_excel" as const,
        workbookName: "Financials.xlsx",
        range: "Sheet1!B2:D8",
        dataHash: "a1b2c3d4",
      },
      presentation: {
        presentationId: "pres-123",
        slideId: "slide-4",
      },
      chart: {
        specSnapshot: {
          id: "chart-snap-1",
          totalMode: "calculated" as const,
          steps: [
            { id: "st-1", label: "Rev", kind: "start" as const, value: 500 },
          ],
        },
      },
      sync: {
        status: "in_sync" as const,
      },
    };

    const parsed = ChartLinkSchema.parse(link);
    expect(parsed.source.type).toBe("linked_excel");
    expect(parsed.chart.chartType).toBe("waterfall");
    expect(parsed.sync.autoSync).toBe(false);
  });
});

describe("Contracts: SceneGraphSchema", () => {
  it("should parse a valid scene graph tree", () => {
    const scene = {
      version: "1.0" as const,
      canvas: { width: 720, height: 405, unit: "points" as const },
      root: {
        id: "root-group",
        role: "container" as const,
        type: "group" as const,
        children: [
          {
            id: "rect-1",
            role: "column" as const,
            type: "rect" as const,
            geometry: { x: 10, y: 20, width: 40, height: 80 },
          },
        ],
      },
    };

    const parsed = SceneGraphSchema.parse(scene);
    expect(parsed.canvas.unit).toBe("points");
    expect(parsed.root.children.length).toBe(1);
  });
});

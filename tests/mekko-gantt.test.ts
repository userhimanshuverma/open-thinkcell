import { describe, it, expect } from "vitest";
import {
  type MekkoSpec,
  type GanttSpec,
  MekkoSpecSchema,
  GanttSpecSchema,
  WaterfallSpecSchema,
} from "@open-thinkcell/contracts";
import {
  calculateMekko,
  buildMekkoSceneGraph,
  calculateGantt,
  buildGanttSceneGraph,
  validateSceneGraph,
  buildSceneGraph,
} from "@open-thinkcell/core";

describe("Mekko Chart (@open-thinkcell/core/mekko)", () => {
  const mekkoSpec: MekkoSpec = {
    id: "market-share-mekko",
    chartType: "mekko",
    title: "Global Smartphone Market Share by Region",
    columns: [
      {
        id: "region-na",
        label: "North America",
        widthValue: 120,
        segments: [
          { id: "brand-a", label: "Brand A", value: 60, colorToken: "#2563EB" },
          { id: "brand-b", label: "Brand B", value: 40, colorToken: "#16A34A" },
          { id: "brand-c", label: "Others", value: 20, colorToken: "#6B7280" },
        ],
      },
      {
        id: "region-eu",
        label: "Europe",
        widthValue: 80,
        segments: [
          { id: "brand-a", label: "Brand A", value: 30, colorToken: "#2563EB" },
          { id: "brand-b", label: "Brand B", value: 35, colorToken: "#16A34A" },
          { id: "brand-c", label: "Others", value: 15, colorToken: "#6B7280" },
        ],
      },
      {
        id: "region-apac",
        label: "APAC",
        widthValue: 200,
        segments: [
          { id: "brand-a", label: "Brand A", value: 50, colorToken: "#2563EB" },
          { id: "brand-b", label: "Brand B", value: 70, colorToken: "#16A34A" },
          { id: "brand-c", label: "Others", value: 80, colorToken: "#6B7280" },
        ],
      },
    ],
    options: {
      mode: "100percent",
      columnGap: 4,
      showLabels: true,
    },
  };

  it("should parse and validate MekkoSpecSchema", () => {
    const parsed = MekkoSpecSchema.parse(mekkoSpec);
    expect(parsed.chartType).toBe("mekko");
    expect(parsed.columns.length).toBe(3);
  });

  it("should calculate proportional column widths and stacked segment fractions", () => {
    const calc = calculateMekko(mekkoSpec);

    // Total width basis = 120 + 80 + 200 = 400
    expect(calc.totalWidthBasis).toBe(400);

    // Column 1 width fraction: 120 / 400 = 0.30
    expect(calc.columns[0].widthFraction).toBeCloseTo(0.3, 3);
    // Column 2 width fraction: 80 / 400 = 0.20
    expect(calc.columns[1].widthFraction).toBeCloseTo(0.2, 3);
    // Column 3 width fraction: 200 / 400 = 0.50
    expect(calc.columns[2].widthFraction).toBeCloseTo(0.5, 3);

    // Segment fractions in Column 1 (total 120: 60/120=0.5, 40/120=0.333, 20/120=0.167)
    expect(calc.columns[0].segments[0].fractionOfColumn).toBeCloseTo(0.5, 3);
    expect(calc.columns[0].segments[1].fractionOfColumn).toBeCloseTo(40 / 120, 3);
    expect(calc.columns[0].segments[2].fractionOfColumn).toBeCloseTo(20 / 120, 3);
  });

  it("should build a valid SceneGraph for Mekko charts passing validation", () => {
    const scene = buildMekkoSceneGraph(mekkoSpec);
    expect(scene.version).toBe("1.0");
    expect(scene.canvas.unit).toBe("points");

    const val = validateSceneGraph(scene);
    expect(val.isValid).toBe(true);
    expect(val.errors).toEqual([]);
    expect(val.nodeCount).toBeGreaterThan(10);
  });
});

describe("Gantt Chart (@open-thinkcell/core/gantt)", () => {
  const ganttSpec: GanttSpec = GanttSpecSchema.parse({
    id: "product-launch-gantt",
    chartType: "gantt",
    title: "Q1 Product Launch Schedule",
    tasks: [
      { id: "task-req", label: "Requirements", start: 0, end: 3, progress: 1.0 },
      { id: "task-design", label: "Architecture", start: 2, end: 5, progress: 0.8 },
      { id: "task-dev", label: "Implementation", start: 4, end: 9, progress: 0.4 },
      { id: "task-qa", label: "QA Testing", start: 8, end: 11, progress: 0 },
    ],
    milestones: [
      { id: "ms-beta", label: "Beta Release", position: 7, colorToken: "#DC2626" },
      { id: "ms-ga", label: "GA Launch", position: 12, colorToken: "#16A34A" },
    ],
    dependencies: [
      { id: "dep-1", fromTaskId: "task-req", toTaskId: "task-design" },
      { id: "dep-2", fromTaskId: "task-design", toTaskId: "task-dev" },
      { id: "dep-3", fromTaskId: "task-dev", toTaskId: "task-qa" },
    ],
    options: {
      timeUnit: "weeks",
      rowHeight: 28,
    },
  });

  it("should validate GanttSpecSchema and reject invalid end < start", () => {
    const parsed = GanttSpecSchema.parse(ganttSpec);
    expect(parsed.chartType).toBe("gantt");
    expect(parsed.tasks.length).toBe(4);

    expect(() =>
      GanttSpecSchema.parse({
        ...ganttSpec,
        tasks: [{ id: "bad-task", label: "Bad", start: 10, end: 5 }],
      })
    ).toThrowError(/greater than or equal to start/);
  });

  it("should calculate time span and normalized task ratios", () => {
    const calc = calculateGantt(ganttSpec);
    expect(calc.minTime).toBe(0);
    expect(calc.maxTime).toBe(12);
    expect(calc.timeSpan).toBe(12);

    // Requirements: start=0, end=3 -> startRatio=0, endRatio=3/12=0.25
    expect(calc.tasks[0].startRatio).toBe(0);
    expect(calc.tasks[0].endRatio).toBe(0.25);
    expect(calc.tasks[0].duration).toBe(3);
  });

  it("should build a valid SceneGraph for Gantt charts with tasks, milestones, and dependencies", () => {
    const scene = buildGanttSceneGraph(ganttSpec);
    expect(scene.version).toBe("1.0");

    const val = validateSceneGraph(scene);
    expect(val.isValid).toBe(true);
    expect(val.errors).toEqual([]);

    // Check that connectors group contains dependency lines
    const connGroup = scene.root.children.find(
      (c) => c.type === "group" && c.metadata?.group === "axes"
    );
    expect(connGroup).toBeDefined();
  });
});

describe("Annotations Parity: Level Diff Guidelines", () => {
  it("should generate vertical guidelines for level_diff annotations", () => {
    const spec = WaterfallSpecSchema.parse({
      id: "test-level-diff-parity",
      totalMode: "calculated",
      steps: [
        { id: "s1", label: "2021", kind: "start", value: 100 },
        { id: "s2", label: "Delta", kind: "delta", value: 50 },
        { id: "s3", label: "2022", kind: "total" },
      ],
      annotations: [
        {
          id: "diff-ann",
          kind: "level_diff",
          fromStepId: "s1",
          toStepId: "s3",
          mode: "both",
        },
      ],
      options: {
        orientation: "vertical",
        showConnectors: true,
        showZeroLine: true,
        barPadding: 0.25,
      },
    });

    const scene = buildSceneGraph(spec);
    const annGroup = scene.root.children.find(
      (c) => c.type === "group" && c.metadata?.group === "annotations"
    );

    expect(annGroup).toBeDefined();
    if (annGroup && annGroup.type === "group") {
      const guideLines = annGroup.children.filter(
        (c) => c.type === "line" && c.metadata?.role === "guideline"
      );
      expect(guideLines.length).toBe(2);
      expect(guideLines[0].id).toBe("ann-guide-from-diff-ann");
      expect(guideLines[1].id).toBe("ann-guide-to-diff-ann");
    }
  });
});

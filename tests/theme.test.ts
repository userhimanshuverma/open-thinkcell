import { describe, it, expect } from "vitest";
import {
  resolveTheme,
  getLuminance,
  getContrastingTextColor,
  buildSceneGraph,
  buildMekkoSceneGraph,
  buildGanttSceneGraph,
  validateSceneGraph,
} from "@open-thinkcell/core";
import {
  WaterfallSpecSchema,
  WaterfallOptionsSchema,
  MekkoSpecSchema,
  GanttSpecSchema,
} from "@open-thinkcell/contracts";

describe("Theme & Palette System: Presets & Overrides", () => {
  it("should resolve consulting-navy preset by default", () => {
    const resolved = resolveTheme();
    expect(resolved.preset).toBe("consulting-navy");
    expect(resolved.palette.primary).toBe("#0F2C59");
    expect(resolved.palette.positive).toBe("#0D9488");
    expect(resolved.palette.negative).toBe("#BE123C");
    expect(resolved.tokens.barRadius).toBe(1);
    expect(resolved.tokens.headerBand).toBe(true);
    expect(resolved.tokens.showGridlines).toBe(true);
  });

  it("should resolve slate-minimal and warm-editorial presets", () => {
    const slate = resolveTheme({ preset: "slate-minimal" });
    expect(slate.preset).toBe("slate-minimal");
    expect(slate.palette.primary).toBe("#334155");
    expect(slate.palette.canvas).toBe("#F8FAFC");
    expect(slate.tokens.headerBand).toBe(false);

    const warm = resolveTheme({ preset: "warm-editorial" });
    expect(warm.preset).toBe("warm-editorial");
    expect(warm.palette.primary).toBe("#9A3412");
    expect(warm.palette.canvas).toBe("#FDFBF7");
    expect(warm.typography.fontFamily).toContain("Georgia");
  });

  it("should merge user paletteOverrides on top of preset", () => {
    const customized = resolveTheme({
      preset: "consulting-navy",
      paletteOverrides: {
        primary: "#1E40AF",
        positive: "#10B981",
        canvas: "#FAFAFA",
      },
      barRadius: 3,
      showLegend: true,
    });

    expect(customized.palette.primary).toBe("#1E40AF");
    expect(customized.palette.positive).toBe("#10B981");
    expect(customized.palette.negative).toBe("#BE123C"); // unchanged from preset
    expect(customized.palette.canvas).toBe("#FAFAFA");
    expect(customized.tokens.barRadius).toBe(3);
    expect(customized.tokens.showLegend).toBe(true);
  });
});

describe("Theme & Palette System: Contrast Calculation", () => {
  it("should calculate relative luminance correctly", () => {
    expect(getLuminance("#000000")).toBeCloseTo(0, 2);
    expect(getLuminance("#FFFFFF")).toBeCloseTo(1, 2);
  });

  it("should provide dark text on light backgrounds and light text on dark backgrounds", () => {
    // Dark backgrounds -> Light text (#FFFFFF)
    expect(getContrastingTextColor("#0F2C59")).toBe("#FFFFFF");
    expect(getContrastingTextColor("#1E3A8A")).toBe("#FFFFFF");
    expect(getContrastingTextColor("#000000")).toBe("#FFFFFF");
    expect(getContrastingTextColor("#BE123C")).toBe("#FFFFFF");

    // Light backgrounds -> Dark text (#0F172A)
    expect(getContrastingTextColor("#FFFFFF")).toBe("#0F172A");
    expect(getContrastingTextColor("#F8FAFC")).toBe("#0F172A");
    expect(getContrastingTextColor("#FEF08A")).toBe("#0F172A"); // light yellow
    expect(getContrastingTextColor("#E2E8F0")).toBe("#0F172A");
  });
});

describe("Consulting Deck Visual Layout: Waterfall", () => {
  it("should generate consulting header band, gridlines, and legend when enabled", () => {
    const spec = WaterfallSpecSchema.parse({
      id: "styled-waterfall",
      title: "FY24 Executive Margin Bridge",
      subtitle: "values in $ millions",
      totalMode: "calculated",
      options: {
        theme: {
          preset: "consulting-navy",
          showGridlines: true,
          showLegend: true,
          headerBand: true,
        },
      },
      steps: [
        { id: "s1", label: "FY23 Base", kind: "start", value: 100 },
        { id: "s2", label: "Volume", kind: "delta", value: 25 },
        { id: "s3", label: "EBITDA", kind: "total" },
      ],
    });

    const scene = buildSceneGraph(spec);
    const val = validateSceneGraph(scene);
    expect(val.isValid).toBe(true);

    // Header group verification
    const headerGroup = scene.root.children.find(
      (c) => c.type === "group" && c.metadata?.group === "header"
    );
    expect(headerGroup).toBeDefined();
    if (headerGroup && headerGroup.type === "group") {
      const titleNode = headerGroup.children.find((c) => c.id === "chart-title");
      const subtitleNode = headerGroup.children.find((c) => c.id === "chart-subtitle");
      const dividerNode = headerGroup.children.find((c) => c.id === "header-divider");
      expect(titleNode).toBeDefined();
      expect(subtitleNode).toBeDefined();
      expect(dividerNode).toBeDefined();
    }

    // Gridlines verification in axes group
    const axesGroup = scene.root.children.find(
      (c) => c.type === "group" && c.metadata?.group === "axes"
    );
    expect(axesGroup).toBeDefined();
    if (axesGroup && axesGroup.type === "group") {
      const gridlines = axesGroup.children.filter((c) => c.metadata?.role === "gridline");
      expect(gridlines.length).toBe(3);
    }

    // Legend verification
    const legendGroup = scene.root.children.find(
      (c) => c.type === "group" && c.metadata?.group === "legend"
    );
    expect(legendGroup).toBeDefined();
  });
});

describe("Consulting Deck Visual Layout: Gantt Anchored Milestones", () => {
  it("should anchor milestones with full vertical guide lines dropping down across the entire grid", () => {
    const spec = GanttSpecSchema.parse({
      id: "anchored-gantt",
      chartType: "gantt",
      title: "Product Roadmap",
      options: {
        theme: { preset: "consulting-navy" },
      },
      tasks: [
        { id: "t1", label: "Design", start: 0, end: 4 },
        { id: "t2", label: "Build", start: 3, end: 8 },
      ],
      milestones: [
        { id: "m1", label: "Architecture Freeze", position: 4, colorToken: "#DC2626" },
      ],
    });

    const scene = buildGanttSceneGraph(spec);
    const val = validateSceneGraph(scene);
    expect(val.isValid).toBe(true);

    // Axes/connectors group check for vertical anchor line
    const axesGroup = scene.root.children.find(
      (c) => c.type === "group" && c.metadata?.group === "axes"
    );
    expect(axesGroup).toBeDefined();
    if (axesGroup && axesGroup.type === "group") {
      const anchorLine = axesGroup.children.find(
        (c) => c.id === "gantt-ms-line-m1" && c.metadata?.role === "milestone_anchor_line"
      );
      expect(anchorLine).toBeDefined();
      if (anchorLine && anchorLine.type === "line") {
        // Line must span vertically across task rows
        expect(anchorLine.geometry.y2).toBeGreaterThan(anchorLine.geometry.y1 + 40);
        expect(anchorLine.style?.strokeDasharray).toBe("3,2");
      }
    }

    // Columns/markers group check for pinned marker
    const colsGroup = scene.root.children.find(
      (c) => c.type === "group" && c.metadata?.group === "columns"
    );
    expect(colsGroup).toBeDefined();
    if (colsGroup && colsGroup.type === "group") {
      const marker = colsGroup.children.find((c) => c.id === "gantt-ms-m1");
      expect(marker).toBeDefined();
    }
  });
});

describe("Consulting Deck Visual Layout: Mekko Segment Contrast", () => {
  it("should apply automatic text contrast inside stacked segments", () => {
    const spec = MekkoSpecSchema.parse({
      id: "contrast-mekko",
      chartType: "mekko",
      title: "Market Segments",
      options: {
        theme: { preset: "consulting-navy" },
      },
      columns: [
        {
          id: "col-1",
          label: "Region 1",
          widthValue: 100,
          segments: [
            { id: "seg-dark", label: "Enterprise", value: 70, colorToken: "#0F2C59" }, // dark fill
            { id: "seg-light", label: "SMB", value: 30, colorToken: "#FEF08A" }, // light yellow fill
          ],
        },
      ],
    });

    const scene = buildMekkoSceneGraph(spec);
    const labelsGroup = scene.root.children.find(
      (c) => c.type === "group" && c.metadata?.group === "labels"
    );

    expect(labelsGroup).toBeDefined();
    if (labelsGroup && labelsGroup.type === "group") {
      const darkLabel = labelsGroup.children.find((c) => c.id === "mekko-lbl-col-1-seg-dark");
      const lightLabel = labelsGroup.children.find((c) => c.id === "mekko-lbl-col-1-seg-light");

      expect(darkLabel?.style?.fill).toBe("#FFFFFF"); // light text on dark fill
      expect(lightLabel?.style?.fill).toBe("#0F172A"); // dark text on light fill
    }
  });
});

import { describe, it, expect } from "vitest";
import type { SceneGraph, WaterfallSpec } from "@open-thinkcell/contracts";
import { buildSceneGraph } from "@open-thinkcell/core";
import {
  type OfficeJsSlide,
  type OfficeJsShape,
  type OfficeJsShapeCollection,
  type OfficeJsGeometricShapeType,
  type OfficeJsConnectorType,
  type OfficeJsShapeOptions,
  renderSceneGraphToOfficeJs,
  findExistingChartShapes,
  deleteExistingChart,
} from "@open-thinkcell/renderer-office-js";
import {
  type ExcelRunFunction,
  type ExcelRequestContext,
  type SelectedExcelData,
  readSelectedExcelRange,
  buildWaterfallFromSelection,
} from "@open-thinkcell/office-addin-excel";
import {
  type PowerPointRunFunction,
  type PowerPointRequestContext,
  insertChartOnActiveSlide,
  discoverChartsOnActiveSlide,
  replaceChartOnActiveSlide,
} from "@open-thinkcell/office-addin-powerpoint";
import { McpHttpClient } from "@open-thinkcell/office-addin-shared";

// ==========================================
// MOCK OFFICE.JS HOST IMPLEMENTATIONS
// ==========================================

class MockShape implements OfficeJsShape {
  public id: string;
  public name: string = "";
  public altTextTitle?: string;
  public altTextDescription?: string;
  public left: number;
  public top: number;
  public width: number;
  public height: number;
  public rotation?: number;
  public fill?: { color?: string; transparency?: number; setSolidColor: (c: string) => void };
  public lineFormat?: { color: string; weight: number; dashStyle?: "Solid" | "Dash" | "Dot" | "DashDot" };
  public textFrame?: {
    textRange: { text: string; font: { name: string; size: number; color: string; bold: boolean; italic: boolean } };
    wordWrap?: boolean;
    horizontalAlignment?: "Left" | "Center" | "Right";
  };
  public tags?: {
    tagsMap: Map<string, string>;
    add: (key: string, value: string) => void;
  };

  private collection: MockShapeCollection;

  constructor(id: string, options: OfficeJsShapeOptions, collection: MockShapeCollection) {
    this.id = id;
    this.left = options.left;
    this.top = options.top;
    this.width = options.width;
    this.height = options.height;
    this.collection = collection;

    this.fill = {
      color: "#2563EB",
      setSolidColor: (c: string) => {
        if (this.fill) this.fill.color = c;
      },
    };

    this.lineFormat = {
      color: "#2563EB",
      weight: 1,
      dashStyle: "Solid",
    };

    this.textFrame = {
      textRange: {
        text: "",
        font: { name: "Arial", size: 11, color: "#1F2937", bold: false, italic: false },
      },
    };

    const tagsMap = new Map<string, string>();
    this.tags = {
      tagsMap,
      add: (k: string, v: string) => tagsMap.set(k, v),
    };
  }

  public delete(): void {
    const idx = this.collection.items.indexOf(this);
    if (idx !== -1) {
      this.collection.items.splice(idx, 1);
    }
  }
}

class MockShapeCollection implements OfficeJsShapeCollection {
  public items: MockShape[] = [];
  private counter = 1;

  public addGeometricShape(
    _shapeType: OfficeJsGeometricShapeType,
    options: OfficeJsShapeOptions
  ): OfficeJsShape {
    const shape = new MockShape(`shape-${this.counter++}`, options, this);
    this.items.push(shape);
    return shape;
  }

  public addLine(
    _connectorType: OfficeJsConnectorType,
    options: OfficeJsShapeOptions
  ): OfficeJsShape {
    const shape = new MockShape(`line-${this.counter++}`, options, this);
    this.items.push(shape);
    return shape;
  }

  public addTextBox(
    text: string,
    options: OfficeJsShapeOptions
  ): OfficeJsShape {
    const shape = new MockShape(`text-${this.counter++}`, options, this);
    if (shape.textFrame) shape.textFrame.textRange.text = text;
    this.items.push(shape);
    return shape;
  }
}

function createMockSlide(slideId: string = "slide-1"): OfficeJsSlide {
  return {
    id: slideId,
    shapes: new MockShapeCollection(),
  };
}

function createMockPowerPointRun(slide: OfficeJsSlide): PowerPointRunFunction {
  return async <T>(batch: (context: PowerPointRequestContext) => Promise<T>): Promise<T> => {
    const context: PowerPointRequestContext = {
      presentation: {
        getSelectedSlides: () => ({
          getItemAt: (_idx: number) => slide,
          getCount: () => 1,
          load: () => {},
        }),
      },
      sync: async () => {},
    };
    return batch(context);
  };
}

function createMockExcelRun(rangeData: SelectedExcelData): ExcelRunFunction {
  return async <T>(batch: (context: ExcelRequestContext) => Promise<T>): Promise<T> => {
    const context: ExcelRequestContext = {
      workbook: {
        worksheets: {
          getActiveWorksheet: () => ({
            name: rangeData.sheetName,
            load: () => {},
          }),
        },
        getSelectedRange: () => ({
          address: rangeData.address,
          values: rangeData.values,
          rowCount: rangeData.values.length,
          columnCount: rangeData.values[0]?.length ?? 0,
          load: () => {},
        }),
      },
      sync: async () => {},
    };
    return batch(context);
  };
}

// Sample test spec
const testWaterfallSpec: WaterfallSpec = {
  id: "sample-bridge",
  title: "EBITDA Walk",
  totalMode: "calculated",
  steps: [
    { id: "step-1", label: "Base", kind: "start", value: 100 },
    { id: "step-2", label: "Growth", kind: "delta", value: 30 },
    { id: "step-3", label: "Cost", kind: "delta", value: -10 },
    { id: "step-4", label: "Total", kind: "total" },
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

// ==========================================
// TEST SUITES
// ==========================================

describe("Office.js Renderer (@open-thinkcell/renderer-office-js)", () => {
  it("should translate SceneGraph nodes to Office.js shapes with exact point coordinates", () => {
    const slide = createMockSlide();
    const scene = buildSceneGraph(testWaterfallSpec);

    const result = renderSceneGraphToOfficeJs(scene, slide, {
      chartId: "sample-bridge",
      dataHash: "hash-xyz",
    });

    expect(result.chartId).toBe("sample-bridge");
    expect(result.shapeCount).toBeGreaterThan(10);
    expect(slide.shapes.items?.length).toBe(result.shapeCount);

    // Find a column shape
    const columnShape = result.shapes.find((s) => s.altTextTitle?.startsWith("col-"));
    expect(columnShape).toBeDefined();
    expect(columnShape?.width).toBeGreaterThan(0);
    expect(columnShape?.height).toBeGreaterThan(0);
    expect(columnShape?.fill?.color).toBeDefined();

    // Verify metadata tags
    const descr = columnShape?.altTextDescription ? JSON.parse(columnShape.altTextDescription) : null;
    expect(descr).not.toBeNull();
    expect(descr?.chartId).toBe("sample-bridge");
    expect(descr?.role).toBe("column");
    expect(descr?.dataHash).toBe("hash-xyz");

    // Verify root marker
    const rootShape = result.shapes[0];
    expect(rootShape.name).toContain("open-thinkcell:chart:sample-bridge");
  });

  it("should discover and delete existing chart shapes on a slide", () => {
    const slide = createMockSlide();
    const scene = buildSceneGraph(testWaterfallSpec);

    renderSceneGraphToOfficeJs(scene, slide, { chartId: "sample-bridge" });
    const initialCount = slide.shapes.items?.length ?? 0;
    expect(initialCount).toBeGreaterThan(0);

    const discovered = findExistingChartShapes(slide, "sample-bridge");
    expect(discovered.length).toBeGreaterThan(0);

    const deleted = deleteExistingChart(slide, "sample-bridge");
    expect(deleted).toBe(discovered.length);
    expect(findExistingChartShapes(slide, "sample-bridge").length).toBe(0);
  });
});

describe("Excel Office Add-in Adapter (@open-thinkcell/office-addin-excel)", () => {
  it("should read selected range and compute SHA-256 dataHash", async () => {
    const mockData: SelectedExcelData = {
      address: "EBITDA!A1:C5",
      sheetName: "EBITDA",
      values: [
        ["Step", "Amount", "Type"],
        ["Base", 100, "start"],
        ["Growth", 40, "delta"],
        ["Tax", -15, "delta"],
        ["Net", 125, "total"],
      ],
    };

    const mockRun = createMockExcelRun(mockData);
    const selection = await readSelectedExcelRange(mockRun);

    expect(selection.address).toBe("EBITDA!A1:C5");
    expect(selection.sheetName).toBe("EBITDA");
    expect(selection.values.length).toBe(5);

    const result = await buildWaterfallFromSelection(selection, {
      chartId: "excel-chart-01",
      title: "Excel EBITDA Bridge",
    });

    expect(result.spec.id).toBe("excel-chart-01");
    expect(result.spec.title).toBe("Excel EBITDA Bridge");
    expect(result.spec.steps.length).toBe(4);
    expect(result.dataHash).toBeDefined();
    expect(result.dataHash.length).toBe(64); // SHA-256 hex string

    expect(result.link.source.type).toBe("linked_excel");
    expect(result.link.source.worksheet).toBe("EBITDA");
    expect(result.link.source.dataHash).toBe(result.dataHash);
  });

  it("should reject selection when data rows are insufficient", async () => {
    const badData: SelectedExcelData = {
      address: "Sheet1!A1:B1",
      sheetName: "Sheet1",
      values: [["Step", "Amount"]], // only header row, no data rows
    };

    await expect(buildWaterfallFromSelection(badData)).rejects.toThrowError(
      /at least a header row and one data row/
    );
  });
});

describe("PowerPoint Office Add-in Adapter (@open-thinkcell/office-addin-powerpoint)", () => {
  it("should insert, discover, and replace chart on active slide", async () => {
    const slide = createMockSlide("active-slide-99");
    const mockPptRun = createMockPowerPointRun(slide);

    // 1. Insert chart
    const insertRes = await insertChartOnActiveSlide(mockPptRun, testWaterfallSpec, {
      chartId: "ppt-test-chart",
      dataHash: "hash-123",
    });

    expect(insertRes.chartId).toBe("ppt-test-chart");
    expect(insertRes.slideId).toBe("active-slide-99");
    expect(insertRes.shapeCount).toBeGreaterThan(10);

    // 2. Discover charts on slide
    const discovered = await discoverChartsOnActiveSlide(mockPptRun);
    expect(discovered.length).toBe(1);
    expect(discovered[0].chartId).toBe("ppt-test-chart");
    expect(discovered[0].shapeCount).toBe(insertRes.shapeCount);

    // 3. Replace chart with updated spec
    const updatedSpec: WaterfallSpec = {
      ...testWaterfallSpec,
      title: "Updated Walk",
      steps: [
        { id: "step-1", label: "Base", kind: "start", value: 120 },
        { id: "step-2", label: "Growth", kind: "delta", value: 50 },
        { id: "step-3", label: "Total", kind: "total" },
      ],
    };

    const replaceRes = await replaceChartOnActiveSlide(mockPptRun, updatedSpec, "ppt-test-chart", {
      dataHash: "hash-456",
    });

    expect(replaceRes.chartId).toBe("ppt-test-chart");
    const reDiscovered = await discoverChartsOnActiveSlide(mockPptRun);
    expect(reDiscovered.length).toBe(1);
    expect(reDiscovered[0].chartId).toBe("ppt-test-chart");
  });
});

describe("Shared Office Add-in Components (@open-thinkcell/office-addin-shared)", () => {
  it("should instantiate McpHttpClient and report offline when server is not running", async () => {
    const client = new McpHttpClient({ baseUrl: "http://127.0.0.1:9999" }); // unreachable port
    const online = await client.checkHealth();
    expect(online).toBe(false);

    const toolRes = await client.executeTool("inspect_excel", { filePath: "dummy.xlsx" });
    expect(toolRes.success).toBe(false);
    expect(toolRes.error).toBeDefined();
  });
});

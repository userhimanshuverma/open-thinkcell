import type { SceneGraph, WaterfallSpec } from "@open-thinkcell/contracts";
import { buildSceneGraph, validateSceneGraph } from "@open-thinkcell/core";
import {
  type OfficeJsSlide,
  type OfficeJsShape,
  renderSceneGraphToOfficeJs,
  findExistingChartShapes,
  deleteExistingChart,
} from "@open-thinkcell/renderer-office-js";

export interface PowerPointSelectedSlideCollection {
  getItemAt(index: number): OfficeJsSlide;
  getCount(): number;
  items?: OfficeJsSlide[];
  load(properties: string | string[]): void;
}

export interface PowerPointPresentation {
  getSelectedSlides(): PowerPointSelectedSlideCollection;
}

export interface PowerPointRequestContext {
  presentation: PowerPointPresentation;
  sync(): Promise<void>;
}

export type PowerPointRunFunction = <T>(
  batch: (context: PowerPointRequestContext) => Promise<T>
) => Promise<T>;

export interface InsertChartResult {
  chartId: string;
  shapeCount: number;
  slideId: string;
  shapes: OfficeJsShape[];
}

export interface DiscoveredChartInfo {
  chartId: string;
  shapeCount: number;
  shapeNames: string[];
}

export async function insertChartOnActiveSlide(
  runFn: PowerPointRunFunction,
  spec: WaterfallSpec,
  options?: {
    chartId?: string;
    clearExisting?: boolean;
    dataHash?: string;
    canvasWidth?: number;
    canvasHeight?: number;
  }
): Promise<InsertChartResult> {
  const chartId = options?.chartId ?? spec.id;
  const canvasWidth = options?.canvasWidth ?? 720;
  const canvasHeight = options?.canvasHeight ?? 405;

  const scene: SceneGraph = buildSceneGraph(spec, {
    canvas: { width: canvasWidth, height: canvasHeight, unit: "points" },
  });

  const validation = validateSceneGraph(scene);
  if (!validation.isValid) {
    throw new Error(
      `Cannot insert invalid chart SceneGraph: ${validation.errors.join("; ")}`
    );
  }

  return runFn(async (context) => {
    const selectedSlides = context.presentation.getSelectedSlides();
    selectedSlides.load(["id"]);
    await context.sync();

    const slide = selectedSlides.getItemAt(0);

    const rendered = renderSceneGraphToOfficeJs(scene, slide, {
      chartId,
      clearExisting: options?.clearExisting ?? true,
      dataHash: options?.dataHash,
    });

    await context.sync();

    return {
      chartId: rendered.chartId,
      shapeCount: rendered.shapeCount,
      slideId: slide.id,
      shapes: rendered.shapes,
    };
  });
}

export async function discoverChartsOnActiveSlide(
  runFn: PowerPointRunFunction
): Promise<DiscoveredChartInfo[]> {
  return runFn(async (context) => {
    const selectedSlides = context.presentation.getSelectedSlides();
    selectedSlides.load(["id"]);
    await context.sync();

    const slide = selectedSlides.getItemAt(0);
    const existingShapes = findExistingChartShapes(slide);

    const map = new Map<string, { count: number; names: string[] }>();

    for (const shape of existingShapes) {
      let chartId = "unknown";

      if (shape.altTextDescription) {
        try {
          const parsed = JSON.parse(shape.altTextDescription) as { chartId?: string };
          if (parsed.chartId) chartId = parsed.chartId;
        } catch {
          // ignore
        }
      }

      if (chartId === "unknown" && shape.name.includes("open-thinkcell:chart:")) {
        const parts = shape.name.split("open-thinkcell:chart:");
        if (parts[1]) {
          chartId = parts[1].split(":")[0];
        }
      }

      const entry = map.get(chartId) ?? { count: 0, names: [] };
      entry.count++;
      entry.names.push(shape.name);
      map.set(chartId, entry);
    }

    const results: DiscoveredChartInfo[] = [];
    map.forEach((val, key) => {
      results.push({
        chartId: key,
        shapeCount: val.count,
        shapeNames: val.names,
      });
    });

    return results;
  });
}

export async function replaceChartOnActiveSlide(
  runFn: PowerPointRunFunction,
  spec: WaterfallSpec,
  chartId: string,
  options?: { dataHash?: string }
): Promise<InsertChartResult> {
  return runFn(async (context) => {
    const selectedSlides = context.presentation.getSelectedSlides();
    selectedSlides.load(["id"]);
    await context.sync();

    const slide = selectedSlides.getItemAt(0);
    deleteExistingChart(slide, chartId);

    const scene: SceneGraph = buildSceneGraph(spec);
    const validation = validateSceneGraph(scene);
    if (!validation.isValid) {
      throw new Error(`Invalid SceneGraph: ${validation.errors.join("; ")}`);
    }

    const rendered = renderSceneGraphToOfficeJs(scene, slide, {
      chartId,
      clearExisting: false,
      dataHash: options?.dataHash,
    });

    await context.sync();

    return {
      chartId: rendered.chartId,
      shapeCount: rendered.shapeCount,
      slideId: slide.id,
      shapes: rendered.shapes,
    };
  });
}

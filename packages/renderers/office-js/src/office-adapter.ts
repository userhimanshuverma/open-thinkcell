import type {
  SceneGraph,
  SceneNode,
  RectNode,
  LineNode,
  TextNode,
  ArrowNode,
  GroupNode,
} from "@open-thinkcell/contracts";

export type OfficeJsGeometricShapeType =
  | "Rectangle"
  | "RoundRectangle"
  | "RightArrow"
  | "LeftRightArrow";

export type OfficeJsConnectorType = "Straight";

export interface OfficeJsFill {
  color?: string;
  transparency?: number;
  setSolidColor(hexColor: string): void;
}

export interface OfficeJsLineFormat {
  color: string;
  weight: number;
  dashStyle?: "Solid" | "Dash" | "Dot" | "DashDot";
}

export interface OfficeJsFont {
  name: string;
  size: number;
  color: string;
  bold: boolean;
  italic: boolean;
}

export interface OfficeJsTextRange {
  text: string;
  font: OfficeJsFont;
}

export interface OfficeJsTextFrame {
  textRange: OfficeJsTextRange;
  wordWrap?: boolean;
  verticalAlignment?: "Top" | "Middle" | "Bottom";
  horizontalAlignment?: "Left" | "Center" | "Right";
}

export interface OfficeJsTags {
  add(key: string, value: string): void;
  getItemOrNullObject?(key: string): { key: string; value: string; isNullObject?: boolean };
}

export interface OfficeJsShape {
  id: string;
  name: string;
  altTextTitle?: string;
  altTextDescription?: string;
  left: number;
  top: number;
  width: number;
  height: number;
  rotation?: number;
  fill?: OfficeJsFill;
  lineFormat?: OfficeJsLineFormat;
  textFrame?: OfficeJsTextFrame;
  tags?: OfficeJsTags;
  delete?(): void;
}

export interface OfficeJsShapeOptions {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface OfficeJsShapeCollection {
  addGeometricShape(
    geometricShapeType: OfficeJsGeometricShapeType,
    options: OfficeJsShapeOptions
  ): OfficeJsShape;
  addLine(
    connectorType: OfficeJsConnectorType,
    options: OfficeJsShapeOptions
  ): OfficeJsShape;
  addTextBox(
    text: string,
    options: OfficeJsShapeOptions
  ): OfficeJsShape;
  getItem?(id: string): OfficeJsShape;
  items?: OfficeJsShape[];
}

export interface OfficeJsSlide {
  id: string;
  shapes: OfficeJsShapeCollection;
}

export interface OfficeJsRenderOptions {
  chartId?: string;
  schemaVersion?: string;
  dataHash?: string;
  clearExisting?: boolean;
}

export interface RenderedOfficeJsChart {
  chartId: string;
  shapeCount: number;
  shapes: OfficeJsShape[];
}

export function toHexColor(color?: string): string {
  if (!color) return "#2563EB";
  const trimmed = color.trim();
  return trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
}

export function findExistingChartShapes(
  slide: OfficeJsSlide,
  chartId?: string
): OfficeJsShape[] {
  const allShapes = slide.shapes.items ?? [];
  return allShapes.filter((shape) => {
    if (chartId) {
      if (shape.name.includes(`open-thinkcell:chart:${chartId}`)) return true;
      if (shape.altTextDescription?.includes(`"chartId":"${chartId}"`)) return true;
      return false;
    }
    return (
      shape.name.includes("open-thinkcell:chart:") ||
      shape.altTextDescription?.includes('"chartId"') ||
      false
    );
  });
}

export function deleteExistingChart(
  slide: OfficeJsSlide,
  chartId: string
): number {
  const matching = findExistingChartShapes(slide, chartId);
  let deletedCount = 0;
  for (const shape of matching) {
    if (typeof shape.delete === "function") {
      shape.delete();
      deletedCount++;
    }
  }
  return deletedCount;
}

export function renderSceneGraphToOfficeJs(
  scene: SceneGraph,
  slide: OfficeJsSlide,
  options?: OfficeJsRenderOptions
): RenderedOfficeJsChart {
  const chartId =
    options?.chartId ??
    (typeof scene.metadata?.chartId === "string"
      ? (scene.metadata.chartId as string)
      : typeof scene.root.metadata?.chartId === "string"
        ? (scene.root.metadata.chartId as string)
        : "open-thinkcell-chart");

  if (options?.clearExisting) {
    deleteExistingChart(slide, chartId);
  }

  const createdShapes: OfficeJsShape[] = [];

  function tagShape(shape: OfficeJsShape, node: SceneNode): void {
    const stepId =
      typeof node.metadata?.stepId === "string"
        ? (node.metadata.stepId as string)
        : typeof node.metadata?.targetStepId === "string"
          ? (node.metadata.targetStepId as string)
          : undefined;

    const annotationId =
      typeof node.metadata?.annotationId === "string"
        ? (node.metadata.annotationId as string)
        : undefined;

    const meta = {
      chartId,
      id: node.id,
      role: node.role,
      stepId,
      annotationId,
      schemaVersion: options?.schemaVersion ?? "1.0",
      dataHash: options?.dataHash,
    };

    shape.altTextTitle = node.id;
    shape.altTextDescription = JSON.stringify(meta);

    if (shape.tags) {
      shape.tags.add("open-thinkcell:chartId", chartId);
      shape.tags.add("open-thinkcell:nodeId", node.id);
      shape.tags.add("open-thinkcell:role", node.role);
      if (stepId) shape.tags.add("open-thinkcell:stepId", stepId);
      if (annotationId) shape.tags.add("open-thinkcell:annotationId", annotationId);
    }
  }

  function renderRect(node: RectNode): OfficeJsShape {
    const isRound = node.geometry.rx !== undefined && node.geometry.rx > 0;
    const shapeType: OfficeJsGeometricShapeType = isRound
      ? "RoundRectangle"
      : "Rectangle";

    const shape = slide.shapes.addGeometricShape(shapeType, {
      left: node.geometry.x,
      top: node.geometry.y,
      width: Math.max(1, node.geometry.width),
      height: Math.max(1, node.geometry.height),
    });

    shape.name = node.id;

    if (shape.fill) {
      shape.fill.setSolidColor(toHexColor(node.style?.fill ?? "#2563EB"));
    }

    if (shape.lineFormat) {
      shape.lineFormat.color = toHexColor(node.style?.stroke ?? node.style?.fill ?? "#2563EB");
      shape.lineFormat.weight = node.style?.strokeWidth ?? 1;
    }

    tagShape(shape, node);
    return shape;
  }

  function renderLine(node: LineNode): OfficeJsShape {
    const { x1, y1, x2, y2 } = node.geometry;
    const left = Math.min(x1, x2);
    const top = Math.min(y1, y2);
    const width = Math.max(0.1, Math.abs(x2 - x1));
    const height = Math.max(0.1, Math.abs(y2 - y1));

    const shape = slide.shapes.addLine("Straight", {
      left,
      top,
      width,
      height,
    });

    shape.name = node.id;

    if (shape.lineFormat) {
      shape.lineFormat.color = toHexColor(node.style?.stroke ?? "#9CA3AF");
      shape.lineFormat.weight = node.style?.strokeWidth ?? 1;
      shape.lineFormat.dashStyle = node.style?.strokeDasharray ? "Dash" : "Solid";
    }

    tagShape(shape, node);
    return shape;
  }

  function renderText(node: TextNode): OfficeJsShape {
    const fontSize = node.style?.fontSize ?? 11;
    const defaultWidth = Math.max(60, node.text.length * fontSize * 0.65);
    const defaultHeight = fontSize * 1.5;

    const width = node.geometry.width ?? defaultWidth;
    const height = node.geometry.height ?? defaultHeight;

    let left = node.geometry.x;
    let top = node.geometry.y;

    if (node.style?.textAlign === "center") {
      left = node.geometry.x - width / 2;
    } else if (node.style?.textAlign === "right") {
      left = node.geometry.x - width;
    }

    if (node.style?.textBaseline === "bottom") {
      top = node.geometry.y - height;
    } else if (node.style?.textBaseline === "middle") {
      top = node.geometry.y - height / 2;
    }

    const shape = slide.shapes.addTextBox(node.text, {
      left,
      top,
      width,
      height,
    });

    shape.name = node.id;
    if (node.rotation) {
      shape.rotation = node.rotation;
    }

    if (shape.textFrame) {
      shape.textFrame.wordWrap = false;
      shape.textFrame.textRange.text = node.text;

      const font = shape.textFrame.textRange.font;
      if (font) {
        font.size = fontSize;
        font.name = node.style?.fontFamily?.split(",")[0]?.trim() ?? "Arial";
        font.color = toHexColor(node.style?.fill ?? "#1F2937");
        font.bold = node.style?.fontWeight === "bold";
        font.italic = node.style?.fontStyle === "italic";
      }

      if (node.style?.textAlign === "center") {
        shape.textFrame.horizontalAlignment = "Center";
      } else if (node.style?.textAlign === "right") {
        shape.textFrame.horizontalAlignment = "Right";
      } else {
        shape.textFrame.horizontalAlignment = "Left";
      }
    }

    tagShape(shape, node);
    return shape;
  }

  function renderArrow(node: ArrowNode): OfficeJsShape {
    const { x1, y1, x2, y2, arrowStyle = "single" } = node.geometry;
    const left = Math.min(x1, x2);
    const top = Math.min(y1, y2);
    const width = Math.max(0.1, Math.abs(x2 - x1));
    const height = Math.max(0.1, Math.abs(y2 - y1));

    const shapeType: OfficeJsGeometricShapeType =
      arrowStyle === "double" ? "LeftRightArrow" : "RightArrow";

    const shape = slide.shapes.addGeometricShape(shapeType, {
      left,
      top,
      width,
      height: Math.max(8, height),
    });

    shape.name = node.id;

    if (shape.fill) {
      shape.fill.setSolidColor(toHexColor(node.style?.stroke ?? "#2563EB"));
    }

    tagShape(shape, node);
    return shape;
  }

  function traverse(node: SceneNode): void {
    let created: OfficeJsShape | undefined;
    switch (node.type) {
      case "rect":
        created = renderRect(node);
        break;
      case "line":
        created = renderLine(node);
        break;
      case "text":
        created = renderText(node);
        break;
      case "arrow":
        created = renderArrow(node);
        break;
      case "group":
        node.children.forEach(traverse);
        break;
    }

    if (created) {
      createdShapes.push(created);
    }
  }

  traverse(scene.root);

  // Tag first shape with chart identifier header for top-level search
  if (createdShapes.length > 0) {
    const rootMarker = createdShapes[0];
    rootMarker.name = `open-thinkcell:chart:${chartId}:${rootMarker.name}`;
    if (rootMarker.tags) {
      rootMarker.tags.add("open-thinkcell:root", "true");
      rootMarker.tags.add("open-thinkcell:chartRootId", chartId);
    }
  }

  return {
    chartId,
    shapeCount: createdShapes.length,
    shapes: createdShapes,
  };
}

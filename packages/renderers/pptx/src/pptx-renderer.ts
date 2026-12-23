import pptxgen from "pptxgenjs";
import type {
  SceneGraph,
  SceneNode,
  RectNode,
  LineNode,
  TextNode,
  ArrowNode,
  GroupNode,
} from "@open-thinkcell/contracts";
import {
  postProcessPptxBuffer,
  type PptxChartMetadata,
  type PptxNodeMetadataEntry,
} from "./ooxml-postprocessor.js";

export interface PptxShapeOptions {
  x: number;
  y: number;
  w: number;
  h: number;
  flipH?: boolean;
  flipV?: boolean;
  fill?: { color: string; transparency?: number };
  line?: {
    color: string;
    width: number;
    dashType?: "solid" | "dash";
    beginArrowType?: "triangle" | "none";
    endArrowType?: "triangle" | "none";
  };
}

export interface PptxTextOptions {
  x: number;
  y: number;
  w: number;
  h: number;
  fontSize: number;
  fontFace: string;
  color: string;
  bold: boolean;
  italic: boolean;
  align: "left" | "center" | "right";
  valign: "top" | "middle" | "bottom";
  rotate: number;
  margin: number;
}

export interface PptxSlide {
  addShape(shapeName: string, options?: PptxShapeOptions): PptxSlide;
  addText(text: string, options?: PptxTextOptions): PptxSlide;
}

export interface PptxPresentation {
  ShapeType: {
    rect: string;
    roundRect: string;
    line: string;
  };
  defineLayout(layout: { name: string; width: number; height: number }): void;
  layout: string;
  addSlide(): PptxSlide;
  write(options: { outputType: "nodebuffer" }): Promise<Buffer>;
}

const PptxConstructor = pptxgen as unknown as new () => PptxPresentation;

export interface PptxRenderOptions {
  chartId?: string;
  schemaVersion?: string;
  dataHash?: string;
  slideTitle?: string;
}

export function ptToIn(pt: number): number {
  return Number((pt / 72).toFixed(4));
}

export function toPptxColor(color?: string): string {
  if (!color) return "2563EB";
  const trimmed = color.trim();
  if (trimmed.startsWith("#")) {
    return trimmed.slice(1);
  }
  return trimmed;
}

function extractNodeMetadata(node: SceneNode): PptxNodeMetadataEntry {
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

  const group =
    typeof node.metadata?.group === "string"
      ? (node.metadata.group as string)
      : undefined;

  return {
    id: node.id,
    role: node.role,
    stepId,
    annotationId,
    group,
  };
}

function addRectShape(
  slide: PptxSlide,
  pres: PptxPresentation,
  node: RectNode
): void {
  const isRound = node.geometry.rx !== undefined && node.geometry.rx > 0;
  const shapeType = isRound ? pres.ShapeType.roundRect : pres.ShapeType.rect;

  const x = ptToIn(node.geometry.x);
  const y = ptToIn(node.geometry.y);
  const w = Math.max(0.01, ptToIn(node.geometry.width));
  const h = Math.max(0.01, ptToIn(node.geometry.height));

  const fillColor = toPptxColor(node.style?.fill ?? "2563EB");
  const strokeColor = toPptxColor(node.style?.stroke ?? node.style?.fill ?? "2563EB");
  const strokeWidth = node.style?.strokeWidth ?? 1;
  const transparency =
    node.style?.opacity !== undefined
      ? Math.max(0, Math.min(100, Math.round((1 - node.style.opacity) * 100)))
      : 0;

  slide.addShape(shapeType, {
    x,
    y,
    w,
    h,
    fill: { color: fillColor, transparency },
    line: { color: strokeColor, width: strokeWidth },
  });
}

function addLineShape(
  slide: PptxSlide,
  pres: PptxPresentation,
  node: LineNode
): void {
  const { x1, y1, x2, y2 } = node.geometry;
  const minX = Math.min(x1, x2);
  const minY = Math.min(y1, y2);
  const dx = Math.abs(x2 - x1);
  const dy = Math.abs(y2 - y1);

  const x = ptToIn(minX);
  const y = ptToIn(minY);
  const w = Math.max(0.001, ptToIn(dx));
  const h = Math.max(0.001, ptToIn(dy));

  const strokeColor = toPptxColor(node.style?.stroke ?? "9CA3AF");
  const strokeWidth = node.style?.strokeWidth ?? 1;
  const isDashed = Boolean(node.style?.strokeDasharray);

  slide.addShape(pres.ShapeType.line, {
    x,
    y,
    w,
    h,
    flipH: x1 > x2,
    flipV: y1 > y2,
    line: {
      color: strokeColor,
      width: strokeWidth,
      dashType: isDashed ? "dash" : "solid",
    },
  });
}

function addTextShape(slide: PptxSlide, node: TextNode): void {
  const fontSize = node.style?.fontSize ?? 11;
  const fontFace = node.style?.fontFamily?.split(",")[0]?.trim() ?? "Arial";
  const color = toPptxColor(node.style?.fill ?? "1F2937");
  const bold = node.style?.fontWeight === "bold";
  const italic = node.style?.fontStyle === "italic";

  let align: "left" | "center" | "right" = "left";
  if (node.style?.textAlign === "center") align = "center";
  else if (node.style?.textAlign === "right") align = "right";

  let valign: "top" | "middle" | "bottom" = "top";
  if (node.style?.textBaseline === "middle") valign = "middle";
  else if (node.style?.textBaseline === "bottom") valign = "bottom";

  const defaultWidth = Math.max(60, node.text.length * fontSize * 0.65);
  const defaultHeight = fontSize * 1.5;

  const wPt = node.geometry.width ?? defaultWidth;
  const hPt = node.geometry.height ?? defaultHeight;

  let xPt = node.geometry.x;
  let yPt = node.geometry.y;

  if (align === "center") {
    xPt = node.geometry.x - wPt / 2;
  } else if (align === "right") {
    xPt = node.geometry.x - wPt;
  }

  if (valign === "bottom") {
    yPt = node.geometry.y - hPt;
  } else if (valign === "middle") {
    yPt = node.geometry.y - hPt / 2;
  }

  const x = ptToIn(xPt);
  const y = ptToIn(yPt);
  const w = ptToIn(wPt);
  const h = ptToIn(hPt);

  slide.addText(node.text, {
    x,
    y,
    w,
    h,
    fontSize,
    fontFace,
    color,
    bold,
    italic,
    align,
    valign,
    rotate: node.rotation ?? 0,
    margin: 0,
  });
}

function addArrowShape(
  slide: PptxSlide,
  pres: PptxPresentation,
  node: ArrowNode
): void {
  const { x1, y1, x2, y2, arrowStyle = "single" } = node.geometry;
  const minX = Math.min(x1, x2);
  const minY = Math.min(y1, y2);
  const dx = Math.abs(x2 - x1);
  const dy = Math.abs(y2 - y1);

  const x = ptToIn(minX);
  const y = ptToIn(minY);
  const w = Math.max(0.001, ptToIn(dx));
  const h = Math.max(0.001, ptToIn(dy));

  const strokeColor = toPptxColor(node.style?.stroke ?? "2563EB");
  const strokeWidth = node.style?.strokeWidth ?? 1.5;

  slide.addShape(pres.ShapeType.line, {
    x,
    y,
    w,
    h,
    flipH: x1 > x2,
    flipV: y1 > y2,
    line: {
      color: strokeColor,
      width: strokeWidth,
      endArrowType: "triangle",
      beginArrowType: arrowStyle === "double" ? "triangle" : "none",
    },
  });
}

export async function renderSceneGraphToPptxBuffer(
  scene: SceneGraph,
  options?: PptxRenderOptions
): Promise<Buffer> {
  const pres = new PptxConstructor();

  const widthInches = scene.canvas.width / 72;
  const heightInches = scene.canvas.height / 72;

  pres.defineLayout({
    name: "OPEN_THINKCELL_CUSTOM",
    width: widthInches,
    height: heightInches,
  });
  pres.layout = "OPEN_THINKCELL_CUSTOM";

  const slide = pres.addSlide();

  const shapeMetadataList: PptxNodeMetadataEntry[] = [];

  function traverseNode(node: SceneNode): void {
    switch (node.type) {
      case "rect":
        shapeMetadataList.push(extractNodeMetadata(node));
        addRectShape(slide, pres, node);
        break;
      case "line":
        shapeMetadataList.push(extractNodeMetadata(node));
        addLineShape(slide, pres, node);
        break;
      case "text":
        shapeMetadataList.push(extractNodeMetadata(node));
        addTextShape(slide, node);
        break;
      case "arrow":
        shapeMetadataList.push(extractNodeMetadata(node));
        addArrowShape(slide, pres, node);
        break;
      case "group":
        node.children.forEach(traverseNode);
        break;
    }
  }

  traverseNode(scene.root);

  const rawBuffer = await pres.write({ outputType: "nodebuffer" });

  const chartId =
    options?.chartId ??
    (typeof scene.metadata?.chartId === "string"
      ? (scene.metadata.chartId as string)
      : typeof scene.root.metadata?.chartId === "string"
        ? (scene.root.metadata.chartId as string)
        : "open-thinkcell-chart");

  const metadata: PptxChartMetadata = {
    chartId,
    schemaVersion: options?.schemaVersion ?? "1.0",
    dataHash: options?.dataHash,
    generatedAt: new Date().toISOString(),
    canvas: {
      width: scene.canvas.width,
      height: scene.canvas.height,
      unit: "points",
    },
    nodeCount: shapeMetadataList.length,
    shapes: shapeMetadataList,
  };

  return postProcessPptxBuffer(rawBuffer, metadata);
}

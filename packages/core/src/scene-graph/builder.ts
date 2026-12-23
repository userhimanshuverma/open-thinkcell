import type {
  CanvasDimensions,
  SceneGraph,
  GroupNode,
  RectNode,
  LineNode,
  TextNode,
  ArrowNode,
  SceneNode,
  WaterfallSpec,
} from "@open-thinkcell/contracts";
import { calculateWaterfall } from "../math/waterfall.js";
import { resolveAnnotations } from "../math/annotations.js";
import { computeWaterfallLayout } from "../layout/waterfall.js";
import { placeLabels } from "../layout/labels.js";

const DEFAULT_CANVAS: CanvasDimensions = {
  width: 720,
  height: 405,
  unit: "points",
};

export interface SceneGraphBuilderOptions {
  canvas?: CanvasDimensions;
  margins?: {
    top?: number;
    bottom?: number;
    left?: number;
    right?: number;
  };
  theme?: {
    startFill?: string;
    positiveFill?: string;
    negativeFill?: string;
    subtotalFill?: string;
    totalFill?: string;
    connectorStroke?: string;
    axisStroke?: string;
    fontFamily?: string;
  };
}

export function buildSceneGraph(
  spec: WaterfallSpec,
  options?: SceneGraphBuilderOptions
): SceneGraph {
  const canvas = options?.canvas ?? DEFAULT_CANVAS;
  const theme = {
    startFill: options?.theme?.startFill ?? "#2563EB",
    positiveFill: options?.theme?.positiveFill ?? "#16A34A",
    negativeFill: options?.theme?.negativeFill ?? "#DC2626",
    subtotalFill: options?.theme?.subtotalFill ?? "#4B5563",
    totalFill: options?.theme?.totalFill ?? "#1E40AF",
    connectorStroke: options?.theme?.connectorStroke ?? "#9CA3AF",
    axisStroke: options?.theme?.axisStroke ?? "#D1D5DB",
    fontFamily: options?.theme?.fontFamily ?? "Arial, sans-serif",
  };

  const calcResult = calculateWaterfall(spec);
  const resolvedAnnotations = resolveAnnotations(spec.annotations, calcResult.steps);
  const layout = computeWaterfallLayout(calcResult, canvas, spec.options, {
    margins: options?.margins,
  });
  const labels = placeLabels(layout, resolvedAnnotations);

  const columnNodes: RectNode[] = layout.columns.map((col) => {
    let fill = theme.startFill;
    if (col.step.kind === "delta") {
      fill = col.step.value >= 0 ? theme.positiveFill : theme.negativeFill;
    } else if (col.step.kind === "subtotal") {
      fill = theme.subtotalFill;
    } else if (col.step.kind === "total") {
      fill = theme.totalFill;
    }

    if (col.step.colorToken) {
      fill = col.step.colorToken;
    }

    return {
      id: `col-${col.step.id}`,
      role: "column",
      type: "rect",
      geometry: {
        x: col.x,
        y: col.y,
        width: col.width,
        height: col.height,
        rx: 1,
        ry: 1,
      },
      style: {
        fill,
        stroke: fill,
        strokeWidth: 1,
      },
      metadata: {
        stepId: col.step.id,
        label: col.step.label,
        kind: col.step.kind,
        value: col.step.value,
        startValue: col.step.startValue,
        endValue: col.step.endValue,
        runningTotal: col.step.runningTotal,
      },
    };
  });

  const connectorNodes: LineNode[] = layout.connectors.map((conn) => ({
    id: `conn-${conn.fromStepId}-${conn.toStepId}`,
    role: "connector",
    type: "line",
    geometry: {
      x1: conn.x1,
      y1: conn.y1,
      x2: conn.x2,
      y2: conn.y2,
    },
    style: {
      stroke: theme.connectorStroke,
      strokeWidth: 1,
      strokeDasharray: "3,3",
    },
    metadata: {
      fromStepId: conn.fromStepId,
      toStepId: conn.toStepId,
    },
  }));

  const axisNodes: LineNode[] = [
    {
      id: "axis-zero",
      role: "axis",
      type: "line",
      geometry: {
        x1: layout.zeroLine.x1,
        y1: layout.zeroLine.y1,
        x2: layout.zeroLine.x2,
        y2: layout.zeroLine.y2,
      },
      style: {
        stroke: theme.axisStroke,
        strokeWidth: 1,
      },
      metadata: { role: "zero_baseline" },
    },
    {
      id: "axis-category",
      role: "axis",
      type: "line",
      geometry: {
        x1: layout.categoryAxis.x1,
        y1: layout.categoryAxis.y1,
        x2: layout.categoryAxis.x2,
        y2: layout.categoryAxis.y2,
      },
      style: {
        stroke: "#9CA3AF",
        strokeWidth: 1,
      },
      metadata: { role: "category_axis" },
    },
  ];

  const labelNodes: TextNode[] = labels.map((lbl) => ({
    id: lbl.id,
    role: "label",
    type: "text",
    text: lbl.text,
    geometry: {
      x: lbl.x,
      y: lbl.y,
      width: lbl.width,
      height: lbl.height,
    },
    rotation: lbl.rotation ?? 0,
    style: {
      ...lbl.style,
      fontFamily: theme.fontFamily,
      textAlign: lbl.textAlign,
      textBaseline: lbl.textBaseline,
    },
    metadata: {
      labelRole: lbl.role,
      targetStepId: lbl.targetStepId,
    },
  }));

  const annotationNodes: SceneNode[] = [];
  const colMap = new Map(layout.columns.map((c) => [c.step.id, c]));

  for (const ann of resolvedAnnotations) {
    const fromCol = colMap.get(ann.fromStep.id);
    const toCol = colMap.get(ann.toStep.id);
    if (!fromCol || !toCol) continue;

    const minIdx = Math.min(ann.fromIndex, ann.toIndex);
    const maxIdx = Math.max(ann.fromIndex, ann.toIndex);
    const inBetweenCols = layout.columns.slice(minIdx, maxIdx + 1);
    const highestY = Math.min(...inBetweenCols.map((c) => c.y));
    const arrowY = Math.max(15, highestY - 24);

    const x1 = fromCol.centerX;
    const x2 = toCol.centerX;
    const strokeColor = ann.colorToken ?? "#2563EB";

    const arrowNode: ArrowNode = {
      id: `ann-arrow-${ann.id}`,
      role: "annotation",
      type: "arrow",
      geometry: {
        x1,
        y1: arrowY,
        x2,
        y2: arrowY,
        headSize: 5,
        arrowStyle: "single",
      },
      style: {
        stroke: strokeColor,
        strokeWidth: 1.5,
      },
      annotationText: ann.displayLabel,
      metadata: {
        annotationId: ann.id,
        kind: ann.kind,
      },
    };

    const textNode: TextNode = {
      id: `ann-text-${ann.id}`,
      role: "annotation",
      type: "text",
      text: ann.displayLabel,
      geometry: {
        x: (x1 + x2) / 2,
        y: arrowY - 4,
      },
      rotation: 0,
      style: {
        fontSize: 10,
        fontWeight: "bold",
        fill: strokeColor,
        textAlign: "center",
        textBaseline: "bottom",
        fontFamily: theme.fontFamily,
      },
      metadata: {
        annotationId: ann.id,
        kind: ann.kind,
      },
    };

    if (ann.kind === "level_diff") {
      annotationNodes.push(
        {
          id: `ann-guide-from-${ann.id}`,
          role: "annotation",
          type: "line",
          geometry: { x1, y1: fromCol.y, x2: x1, y2: arrowY },
          style: { stroke: "#9CA3AF", strokeWidth: 1, strokeDasharray: "2,2" },
          metadata: { annotationId: ann.id, role: "guideline" },
        },
        {
          id: `ann-guide-to-${ann.id}`,
          role: "annotation",
          type: "line",
          geometry: { x1: x2, y1: toCol.y, x2, y2: arrowY },
          style: { stroke: "#9CA3AF", strokeWidth: 1, strokeDasharray: "2,2" },
          metadata: { annotationId: ann.id, role: "guideline" },
        }
      );
    }

    annotationNodes.push(arrowNode, textNode);
  }

  const rootChildren: SceneNode[] = [
    {
      id: "group-axes",
      role: "container",
      type: "group",
      children: axisNodes,
      geometry: {
        x: layout.plotArea.left,
        y: layout.plotArea.top,
        width: layout.plotArea.width,
        height: layout.plotArea.height,
      },
      metadata: { group: "axes" },
    },
    {
      id: "group-connectors",
      role: "container",
      type: "group",
      children: connectorNodes,
      geometry: {
        x: layout.plotArea.left,
        y: layout.plotArea.top,
        width: layout.plotArea.width,
        height: layout.plotArea.height,
      },
      metadata: { group: "connectors" },
    },
    {
      id: "group-columns",
      role: "container",
      type: "group",
      children: columnNodes,
      geometry: {
        x: layout.plotArea.left,
        y: layout.plotArea.top,
        width: layout.plotArea.width,
        height: layout.plotArea.height,
      },
      metadata: { group: "columns" },
    },
    {
      id: "group-annotations",
      role: "container",
      type: "group",
      children: annotationNodes,
      geometry: {
        x: layout.plotArea.left,
        y: layout.plotArea.top,
        width: layout.plotArea.width,
        height: layout.plotArea.height,
      },
      metadata: { group: "annotations" },
    },
    {
      id: "group-labels",
      role: "container",
      type: "group",
      children: labelNodes,
      geometry: {
        x: layout.plotArea.left,
        y: layout.plotArea.top,
        width: layout.plotArea.width,
        height: layout.plotArea.height,
      },
      metadata: { group: "labels" },
    },
  ];

  const rootGroup: GroupNode = {
    id: "scene-root",
    role: "container",
    type: "group",
    children: rootChildren,
    geometry: {
      x: 0,
      y: 0,
      width: canvas.width,
      height: canvas.height,
    },
    metadata: {
      chartId: spec.id,
      title: spec.title,
    },
  };

  return {
    version: "1.0",
    canvas,
    root: rootGroup,
    metadata: {
      builtAt: new Date().toISOString(),
      chartId: spec.id,
      totalMode: spec.totalMode,
      stepCount: spec.steps.length,
    },
  };
}

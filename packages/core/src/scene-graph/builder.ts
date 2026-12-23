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
  ChartTheme,
} from "@open-thinkcell/contracts";
import { calculateWaterfall } from "../math/waterfall.js";
import { resolveAnnotations } from "../math/annotations.js";
import { computeWaterfallLayout } from "../layout/waterfall.js";
import { placeLabels } from "../layout/labels.js";
import { resolveTheme } from "../theme/index.js";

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
  const userTheme = spec.options?.theme ?? (spec as { theme?: ChartTheme }).theme;
  const resolvedTheme = resolveTheme(userTheme);

  const theme = {
    startFill: options?.theme?.startFill ?? resolvedTheme.palette.primary,
    positiveFill: options?.theme?.positiveFill ?? resolvedTheme.palette.positive,
    negativeFill: options?.theme?.negativeFill ?? resolvedTheme.palette.negative,
    subtotalFill: options?.theme?.subtotalFill ?? resolvedTheme.palette.muted,
    totalFill: options?.theme?.totalFill ?? resolvedTheme.palette.primary,
    connectorStroke: options?.theme?.connectorStroke ?? resolvedTheme.palette.textMuted,
    axisStroke: options?.theme?.axisStroke ?? resolvedTheme.palette.gridline,
    fontFamily: options?.theme?.fontFamily ?? resolvedTheme.typography.fontFamily,
  };

  const calcResult = calculateWaterfall(spec);
  const resolvedAnnotations = resolveAnnotations(spec.annotations, calcResult.steps);
  const layout = computeWaterfallLayout(calcResult, canvas, spec.options, {
    margins: options?.margins,
  });

  const columnFills = new Map<string, string>();
  layout.columns.forEach((col) => {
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
    columnFills.set(col.step.id, fill);
  });

  const labels = placeLabels(layout, resolvedAnnotations, {
    theme: resolvedTheme,
    columnFills,
  });

  const columnNodes: RectNode[] = layout.columns.map((col) => {
    const fill = columnFills.get(col.step.id) ?? theme.startFill;

    return {
      id: `col-${col.step.id}`,
      role: "column",
      type: "rect",
      geometry: {
        x: col.x,
        y: col.y,
        width: col.width,
        height: col.height,
        rx: resolvedTheme.tokens.barRadius,
        ry: resolvedTheme.tokens.barRadius,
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
      strokeDasharray: "2,2",
    },
    metadata: {
      fromStepId: conn.fromStepId,
      toStepId: conn.toStepId,
    },
  }));

  const axisNodes: LineNode[] = [];

  // Subtle background gridlines
  if (resolvedTheme.tokens.showGridlines) {
    const fractions = [0.25, 0.5, 0.75];
    fractions.forEach((frac, idx) => {
      const gridY = layout.plotArea.top + frac * layout.plotArea.height;
      axisNodes.push({
        id: `axis-grid-${idx + 1}`,
        role: "axis",
        type: "line",
        geometry: {
          x1: layout.plotArea.left,
          y1: gridY,
          x2: layout.plotArea.right,
          y2: gridY,
        },
        style: {
          stroke: resolvedTheme.palette.gridline,
          strokeWidth: 0.8,
          strokeDasharray: "3,3",
        },
        metadata: { role: "gridline" },
      });
    });
  }

  axisNodes.push(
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
        stroke: resolvedTheme.palette.textMuted,
        strokeWidth: 1.2,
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
        stroke: resolvedTheme.palette.gridline,
        strokeWidth: 1,
      },
      metadata: { role: "category_axis" },
    }
  );

  const headerNodes: SceneNode[] = [];
  if (spec.title) {
    headerNodes.push({
      id: "chart-title",
      role: "label",
      type: "text",
      text: spec.title,
      geometry: {
        x: layout.plotArea.left,
        y: 20,
      },
      rotation: 0,
      style: {
        fontSize: resolvedTheme.typography.titleSize,
        fontWeight: "bold",
        fill: resolvedTheme.palette.text,
        fontFamily: theme.fontFamily,
        textBaseline: "top",
      },
      metadata: { role: "title" },
    });

    if (spec.subtitle) {
      headerNodes.push({
        id: "chart-subtitle",
        role: "label",
        type: "text",
        text: spec.subtitle,
        geometry: {
          x: layout.plotArea.left,
          y: 38,
        },
        rotation: 0,
        style: {
          fontSize: resolvedTheme.typography.subtitleSize,
          fill: resolvedTheme.palette.textMuted,
          fontFamily: theme.fontFamily,
          textBaseline: "top",
        },
        metadata: { role: "subtitle" },
      });
    }

    if (resolvedTheme.tokens.headerBand) {
      headerNodes.push({
        id: "header-divider",
        role: "axis",
        type: "line",
        geometry: {
          x1: layout.plotArea.left,
          y1: 52,
          x2: layout.plotArea.right,
          y2: 52,
        },
        style: {
          stroke: resolvedTheme.palette.gridline,
          strokeWidth: 1,
        },
        metadata: { role: "header_divider" },
      });
    }
  }

  const legendNodes: SceneNode[] = [];
  if (resolvedTheme.tokens.showLegend) {
    const legendItems = [
      { label: "Base / Total", color: resolvedTheme.palette.primary },
      { label: "Increase", color: resolvedTheme.palette.positive },
      { label: "Decrease", color: resolvedTheme.palette.negative },
    ];
    let legX = layout.plotArea.right - 230;
    legendItems.forEach((item, lIdx) => {
      legendNodes.push({
        id: `legend-swatch-${lIdx}`,
        role: "legend",
        type: "rect",
        geometry: { x: legX, y: 22, width: 8, height: 8, rx: 1, ry: 1 },
        style: { fill: item.color },
        metadata: {},
      });
      legendNodes.push({
        id: `legend-text-${lIdx}`,
        role: "legend",
        type: "text",
        text: item.label,
        geometry: { x: legX + 12, y: 26 },
        rotation: 0,
        style: {
          fontSize: 9,
          fill: resolvedTheme.palette.textMuted,
          fontFamily: theme.fontFamily,
          textAlign: "left",
          textBaseline: "middle",
        },
        metadata: {},
      });
      legX += 78;
    });
  }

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
    const strokeColor = ann.colorToken ?? resolvedTheme.palette.accent;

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
          style: { stroke: resolvedTheme.palette.textMuted, strokeWidth: 1, strokeDasharray: "2,2" },
          metadata: { annotationId: ann.id, role: "guideline" },
        },
        {
          id: `ann-guide-to-${ann.id}`,
          role: "annotation",
          type: "line",
          geometry: { x1: x2, y1: toCol.y, x2, y2: arrowY },
          style: { stroke: resolvedTheme.palette.textMuted, strokeWidth: 1, strokeDasharray: "2,2" },
          metadata: { annotationId: ann.id, role: "guideline" },
        }
      );
    }

    annotationNodes.push(arrowNode, textNode);
  }

  const rootChildren: SceneNode[] = [];

  // Optional canvas background
  if (resolvedTheme.palette.canvas && resolvedTheme.palette.canvas.toUpperCase() !== "#FFFFFF") {
    rootChildren.push({
      id: "group-background",
      role: "container",
      type: "group",
      geometry: { x: 0, y: 0, width: canvas.width, height: canvas.height },
      metadata: { group: "background" },
      children: [
        {
          id: "canvas-bg",
          role: "background",
          type: "rect",
          geometry: { x: 0, y: 0, width: canvas.width, height: canvas.height },
          style: { fill: resolvedTheme.palette.canvas },
          metadata: { role: "canvas_background" },
        },
      ],
    });
  }

  if (headerNodes.length > 0) {
    rootChildren.push({
      id: "group-header",
      role: "container",
      type: "group",
      children: headerNodes,
      geometry: { x: layout.plotArea.left, y: 16, width: layout.plotArea.width, height: 40 },
      metadata: { group: "header" },
    });
  }

  if (legendNodes.length > 0) {
    rootChildren.push({
      id: "group-legend",
      role: "container",
      type: "group",
      children: legendNodes,
      geometry: { x: layout.plotArea.right - 240, y: 20, width: 240, height: 20 },
      metadata: { group: "legend" },
    });
  }

  rootChildren.push(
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
    }
  );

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
      themePreset: resolvedTheme.preset,
    },
  };
}

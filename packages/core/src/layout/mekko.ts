import type {
  CanvasDimensions,
  SceneGraph,
  GroupNode,
  RectNode,
  LineNode,
  TextNode,
  SceneNode,
  MekkoSpec,
  ChartTheme,
} from "@open-thinkcell/contracts";
import { calculateMekko } from "../math/mekko.js";
import { resolveTheme, getContrastingTextColor } from "../theme/index.js";

const DEFAULT_CANVAS: CanvasDimensions = {
  width: 720,
  height: 405,
  unit: "points",
};

export function buildMekkoSceneGraph(
  spec: MekkoSpec,
  options?: { canvas?: CanvasDimensions }
): SceneGraph {
  const canvas = options?.canvas ?? DEFAULT_CANVAS;
  const resolvedTheme = resolveTheme(
    spec.options?.theme ?? (spec as { theme?: ChartTheme }).theme
  );
  const calc = calculateMekko(spec);

  const topMargin = 55;
  const bottomMargin = 45;
  const leftMargin = 40;
  const rightMargin = 40;

  const plotArea = {
    left: leftMargin,
    top: topMargin,
    width: Math.max(10, canvas.width - leftMargin - rightMargin),
    height: Math.max(10, canvas.height - topMargin - bottomMargin),
    right: canvas.width - rightMargin,
    bottom: canvas.height - bottomMargin,
  };

  const gap = spec.options?.columnGap ?? 4;
  const totalGaps = Math.max(0, calc.columns.length - 1) * gap;
  const availableWidth = Math.max(10, plotArea.width - totalGaps);

  const rectNodes: RectNode[] = [];
  const lineNodes: LineNode[] = [];
  const labelNodes: TextNode[] = [];

  // Subtle gridlines at 25%, 50%, 75% height
  if (resolvedTheme.tokens.showGridlines) {
    const fractions = [0.25, 0.5, 0.75];
    fractions.forEach((frac, idx) => {
      const y = plotArea.top + frac * plotArea.height;
      lineNodes.push({
        id: `mekko-grid-${idx + 1}`,
        role: "axis",
        type: "line",
        geometry: {
          x1: plotArea.left,
          y1: y,
          x2: plotArea.right,
          y2: y,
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

  // Base axis line
  lineNodes.push({
    id: "mekko-axis-base",
    role: "axis",
    type: "line",
    geometry: {
      x1: plotArea.left,
      y1: plotArea.bottom,
      x2: plotArea.right,
      y2: plotArea.bottom,
    },
    style: {
      stroke: resolvedTheme.palette.textMuted,
      strokeWidth: 1.2,
    },
    metadata: { role: "baseline" },
  });

  const seriesColors = resolvedTheme.palette.series;
  let currentX = plotArea.left;

  for (const col of calc.columns) {
    const colWidth = Math.max(4, col.widthFraction * availableWidth);

    for (let sIdx = 0; sIdx < col.segments.length; sIdx++) {
      const seg = col.segments[sIdx];
      const segH = seg.fractionOfColumn * plotArea.height;
      const segY = plotArea.bottom - seg.endRatio * plotArea.height;

      const fill = seg.colorToken ?? seriesColors[sIdx % seriesColors.length];
      const contrastText = getContrastingTextColor(
        fill,
        "#FFFFFF",
        resolvedTheme.palette.text
      );

      rectNodes.push({
        id: `mekko-seg-${col.id}-${seg.id}`,
        role: "column",
        type: "rect",
        geometry: {
          x: currentX,
          y: segY,
          width: colWidth,
          height: Math.max(1, segH),
          rx: resolvedTheme.tokens.barRadius,
          ry: resolvedTheme.tokens.barRadius,
        },
        style: {
          fill,
          stroke: resolvedTheme.palette.canvas,
          strokeWidth: 1,
        },
        metadata: {
          columnId: col.id,
          segmentId: seg.id,
          value: seg.value,
          fraction: seg.fractionOfColumn,
        },
      });

      // Segment value label inside bar
      if (segH >= 15 && colWidth >= 22) {
        const pctText = `${(seg.fractionOfColumn * 100).toFixed(0)}%`;
        labelNodes.push({
          id: `mekko-lbl-${col.id}-${seg.id}`,
          role: "label",
          type: "text",
          text: pctText,
          geometry: {
            x: currentX + colWidth / 2,
            y: segY + segH / 2,
          },
          rotation: 0,
          style: {
            fontSize: resolvedTheme.typography.axisSize,
            fontWeight: "bold",
            fill: contrastText,
            fontFamily: resolvedTheme.typography.fontFamily,
            textAlign: "center",
            textBaseline: "middle",
          },
          metadata: {
            columnId: col.id,
            segmentId: seg.id,
          },
        });
      }
    }

    // Column category label below column
    labelNodes.push({
      id: `mekko-col-lbl-${col.id}`,
      role: "label",
      type: "text",
      text: col.label,
      geometry: {
        x: currentX + colWidth / 2,
        y: plotArea.bottom + 12,
      },
      rotation: 0,
      style: {
        fontSize: resolvedTheme.typography.labelSize,
        fill: resolvedTheme.palette.text,
        fontFamily: resolvedTheme.typography.fontFamily,
        textAlign: "center",
        textBaseline: "top",
      },
      metadata: {
        columnId: col.id,
      },
    });

    currentX += colWidth + gap;
  }

  const headerNodes: SceneNode[] = [];
  if (spec.title) {
    headerNodes.push({
      id: "chart-title",
      role: "label",
      type: "text",
      text: spec.title,
      geometry: {
        x: plotArea.left,
        y: 20,
      },
      rotation: 0,
      style: {
        fontSize: resolvedTheme.typography.titleSize,
        fontWeight: "bold",
        fill: resolvedTheme.palette.text,
        fontFamily: resolvedTheme.typography.fontFamily,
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
          x: plotArea.left,
          y: 38,
        },
        rotation: 0,
        style: {
          fontSize: resolvedTheme.typography.subtitleSize,
          fill: resolvedTheme.palette.textMuted,
          fontFamily: resolvedTheme.typography.fontFamily,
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
          x1: plotArea.left,
          y1: 52,
          x2: plotArea.right,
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

  const rootChildren: SceneNode[] = [];

  // Canvas background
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
      geometry: { x: plotArea.left, y: 16, width: plotArea.width, height: 40 },
      metadata: { group: "header" },
    });
  }

  rootChildren.push(
    {
      id: "group-axes",
      role: "container",
      type: "group",
      geometry: { x: plotArea.left, y: plotArea.top, width: plotArea.width, height: plotArea.height },
      metadata: { group: "axes" },
      children: lineNodes,
    },
    {
      id: "group-columns",
      role: "container",
      type: "group",
      geometry: { x: plotArea.left, y: plotArea.top, width: plotArea.width, height: plotArea.height },
      metadata: { group: "columns" },
      children: rectNodes,
    },
    {
      id: "group-labels",
      role: "container",
      type: "group",
      geometry: { x: plotArea.left, y: plotArea.top, width: plotArea.width, height: plotArea.height },
      metadata: { group: "labels" },
      children: labelNodes,
    }
  );

  const rootGroup: GroupNode = {
    id: "scene-root",
    role: "container",
    type: "group",
    geometry: { x: 0, y: 0, width: canvas.width, height: canvas.height },
    metadata: { chartId: spec.id, chartType: "mekko" },
    children: rootChildren,
  };

  return {
    version: "1.0",
    canvas,
    root: rootGroup,
    metadata: {
      chartId: spec.id,
      chartType: "mekko",
      builtAt: new Date().toISOString(),
      themePreset: resolvedTheme.preset,
    },
  };
}

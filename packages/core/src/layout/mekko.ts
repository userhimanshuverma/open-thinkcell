import type {
  CanvasDimensions,
  SceneGraph,
  GroupNode,
  RectNode,
  TextNode,
  SceneNode,
  MekkoSpec,
} from "@open-thinkcell/contracts";
import { calculateMekko } from "../math/mekko.js";

const DEFAULT_CANVAS: CanvasDimensions = {
  width: 720,
  height: 405,
  unit: "points",
};

const DEFAULT_SEGMENT_COLORS = [
  "#2563EB",
  "#16A34A",
  "#F59E0B",
  "#DC2626",
  "#8B5CF6",
  "#06B6D4",
  "#EC4899",
  "#6B7280",
];

export function buildMekkoSceneGraph(
  spec: MekkoSpec,
  options?: { canvas?: CanvasDimensions }
): SceneGraph {
  const canvas = options?.canvas ?? DEFAULT_CANVAS;
  const calc = calculateMekko(spec);

  const topMargin = 50;
  const bottomMargin = 50;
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
  const labelNodes: TextNode[] = [];

  let currentX = plotArea.left;

  for (const col of calc.columns) {
    const colWidth = Math.max(4, col.widthFraction * availableWidth);

    for (let sIdx = 0; sIdx < col.segments.length; sIdx++) {
      const seg = col.segments[sIdx];
      const segH = seg.fractionOfColumn * plotArea.height;
      const segY = plotArea.bottom - seg.endRatio * plotArea.height;

      const fill =
        seg.colorToken ??
        DEFAULT_SEGMENT_COLORS[sIdx % DEFAULT_SEGMENT_COLORS.length];

      rectNodes.push({
        id: `mekko-seg-${col.id}-${seg.id}`,
        role: "column",
        type: "rect",
        geometry: {
          x: currentX,
          y: segY,
          width: colWidth,
          height: Math.max(1, segH),
          rx: 1,
          ry: 1,
        },
        style: {
          fill,
          stroke: "#FFFFFF",
          strokeWidth: 1,
        },
        metadata: {
          columnId: col.id,
          segmentId: seg.id,
          value: seg.value,
          fraction: seg.fractionOfColumn,
        },
      });

      // Add segment label if height and width allow
      if (segH >= 16 && colWidth >= 24) {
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
            fontSize: 10,
            fontWeight: "bold",
            fill: "#FFFFFF",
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
        fontSize: 11,
        fill: "#374151",
        textAlign: "center",
        textBaseline: "top",
      },
      metadata: {
        columnId: col.id,
      },
    });

    currentX += colWidth + gap;
  }

  const rootGroup: GroupNode = {
    id: "scene-root",
    role: "container",
    type: "group",
    geometry: { x: 0, y: 0, width: canvas.width, height: canvas.height },
    metadata: { chartId: spec.id, chartType: "mekko" },
    children: [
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
      },
    ],
  };

  return {
    version: "1.0",
    canvas,
    root: rootGroup,
    metadata: {
      chartId: spec.id,
      chartType: "mekko",
      builtAt: new Date().toISOString(),
    },
  };
}

import type {
  CanvasDimensions,
  SceneGraph,
  GroupNode,
  RectNode,
  LineNode,
  TextNode,
  SceneNode,
  GanttSpec,
} from "@open-thinkcell/contracts";
import { calculateGantt } from "../math/gantt.js";

const DEFAULT_CANVAS: CanvasDimensions = {
  width: 720,
  height: 405,
  unit: "points",
};

export function buildGanttSceneGraph(
  spec: GanttSpec,
  options?: { canvas?: CanvasDimensions }
): SceneGraph {
  const canvas = options?.canvas ?? DEFAULT_CANVAS;
  const calc = calculateGantt(spec);

  const topMargin = 50;
  const bottomMargin = 40;
  const leftMargin = 30;
  const rightMargin = 30;
  const labelWidth = 130;

  const timelineLeft = leftMargin + labelWidth;
  const timelineWidth = Math.max(10, canvas.width - rightMargin - timelineLeft);
  const rowHeight = spec.options?.rowHeight ?? 28;

  const rectNodes: RectNode[] = [];
  const lineNodes: LineNode[] = [];
  const textNodes: TextNode[] = [];

  const taskYMap = new Map<string, { endX: number; y: number; startX: number }>();

  // Background grid line for each row
  for (let i = 0; i <= calc.tasks.length; i++) {
    const y = topMargin + i * rowHeight;
    lineNodes.push({
      id: `gantt-grid-${i}`,
      role: "axis",
      type: "line",
      geometry: {
        x1: leftMargin,
        y1: y,
        x2: canvas.width - rightMargin,
        y2: y,
      },
      style: {
        stroke: "#E5E7EB",
        strokeWidth: 1,
      },
      metadata: {},
    });
  }

  // Vertical timeline division line
  lineNodes.push({
    id: "gantt-divider",
    role: "axis",
    type: "line",
    geometry: {
      x1: timelineLeft,
      y1: topMargin,
      x2: timelineLeft,
      y2: topMargin + calc.tasks.length * rowHeight,
    },
    style: {
      stroke: "#D1D5DB",
      strokeWidth: 1,
    },
    metadata: {},
  });

  for (let i = 0; i < calc.tasks.length; i++) {
    const task = calc.tasks[i];
    const rowY = topMargin + i * rowHeight;
    const barH = rowHeight * 0.55;
    const barY = rowY + (rowHeight - barH) / 2;

    const startX = timelineLeft + task.startRatio * timelineWidth;
    const endX = timelineLeft + task.endRatio * timelineWidth;
    const barW = Math.max(4, endX - startX);

    taskYMap.set(task.id, { startX, endX, y: barY + barH / 2 });

    // Task label
    textNodes.push({
      id: `gantt-lbl-${task.id}`,
      role: "label",
      type: "text",
      text: task.label,
      geometry: {
        x: leftMargin + 6,
        y: rowY + rowHeight / 2,
      },
      rotation: 0,
      style: {
        fontSize: 11,
        fill: "#1F2937",
        textAlign: "left",
        textBaseline: "middle",
      },
      metadata: { taskId: task.id },
    });

    // Task bar
    const barFill = task.colorToken ?? "#2563EB";
    rectNodes.push({
      id: `gantt-bar-${task.id}`,
      role: "column",
      type: "rect",
      geometry: {
        x: startX,
        y: barY,
        width: barW,
        height: barH,
        rx: 2,
        ry: 2,
      },
      style: {
        fill: barFill,
        stroke: barFill,
        strokeWidth: 1,
      },
      metadata: {
        taskId: task.id,
        start: task.start,
        end: task.end,
      },
    });

    // Progress bar inside
    if (task.progress !== undefined && task.progress > 0) {
      const progW = barW * Math.min(1, task.progress);
      rectNodes.push({
        id: `gantt-prog-${task.id}`,
        role: "column",
        type: "rect",
        geometry: {
          x: startX,
          y: barY,
          width: progW,
          height: barH,
          rx: 2,
          ry: 2,
        },
        style: {
          fill: "#1E40AF",
          stroke: "#1E40AF",
          strokeWidth: 1,
        },
        metadata: {
          taskId: task.id,
          progress: task.progress,
        },
      });
    }
  }

  // Milestones
  for (const ms of calc.milestones) {
    const msX = timelineLeft + ms.ratio * timelineWidth;
    const msY = topMargin - 8;

    rectNodes.push({
      id: `gantt-ms-${ms.id}`,
      role: "annotation",
      type: "rect",
      geometry: {
        x: msX - 5,
        y: msY - 5,
        width: 10,
        height: 10,
      },
      style: {
        fill: ms.colorToken ?? "#DC2626",
        stroke: "#FFFFFF",
        strokeWidth: 1,
      },
      metadata: { milestoneId: ms.id },
    });

    textNodes.push({
      id: `gantt-ms-lbl-${ms.id}`,
      role: "label",
      type: "text",
      text: ms.label,
      geometry: {
        x: msX,
        y: msY - 8,
      },
      rotation: 0,
      style: {
        fontSize: 9,
        fontWeight: "bold",
        fill: ms.colorToken ?? "#DC2626",
        textAlign: "center",
        textBaseline: "bottom",
      },
      metadata: { milestoneId: ms.id },
    });
  }

  // Dependencies
  for (const dep of spec.dependencies ?? []) {
    const from = taskYMap.get(dep.fromTaskId);
    const to = taskYMap.get(dep.toTaskId);

    if (from && to) {
      lineNodes.push({
        id: `gantt-dep-${dep.id}`,
        role: "connector",
        type: "line",
        geometry: {
          x1: from.endX,
          y1: from.y,
          x2: to.startX,
          y2: to.y,
        },
        style: {
          stroke: "#4B5563",
          strokeWidth: 1.2,
          strokeDasharray: "2,2",
        },
        metadata: { fromTaskId: dep.fromTaskId, toTaskId: dep.toTaskId },
      });
    }
  }

  const rootGroup: GroupNode = {
    id: "scene-root",
    role: "container",
    type: "group",
    geometry: { x: 0, y: 0, width: canvas.width, height: canvas.height },
    metadata: { chartId: spec.id, chartType: "gantt" },
    children: [
      {
        id: "group-axes",
        role: "container",
        type: "group",
        geometry: { x: leftMargin, y: topMargin, width: canvas.width, height: canvas.height },
        metadata: { group: "axes" },
        children: lineNodes,
      },
      {
        id: "group-columns",
        role: "container",
        type: "group",
        geometry: { x: leftMargin, y: topMargin, width: canvas.width, height: canvas.height },
        metadata: { group: "columns" },
        children: rectNodes,
      },
      {
        id: "group-labels",
        role: "container",
        type: "group",
        geometry: { x: leftMargin, y: topMargin, width: canvas.width, height: canvas.height },
        metadata: { group: "labels" },
        children: textNodes,
      },
    ],
  };

  return {
    version: "1.0",
    canvas,
    root: rootGroup,
    metadata: {
      chartId: spec.id,
      chartType: "gantt",
      builtAt: new Date().toISOString(),
    },
  };
}

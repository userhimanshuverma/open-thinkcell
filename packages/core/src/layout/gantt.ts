import type {
  CanvasDimensions,
  SceneGraph,
  GroupNode,
  RectNode,
  LineNode,
  TextNode,
  SceneNode,
  GanttSpec,
  ChartTheme,
} from "@open-thinkcell/contracts";
import { calculateGantt } from "../math/gantt.js";
import { resolveTheme } from "../theme/index.js";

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
  const resolvedTheme = resolveTheme(
    spec.options?.theme ?? (spec as { theme?: ChartTheme }).theme
  );
  const calc = calculateGantt(spec);

  const topMargin = 60;
  const bottomMargin = 30;
  const leftMargin = 30;
  const rightMargin = 30;
  const labelWidth = 140;

  const timelineLeft = leftMargin + labelWidth;
  const timelineWidth = Math.max(10, canvas.width - rightMargin - timelineLeft);
  const rowHeight = spec.options?.rowHeight ?? 28;

  const rectNodes: RectNode[] = [];
  const lineNodes: LineNode[] = [];
  const textNodes: TextNode[] = [];

  const taskYMap = new Map<string, { endX: number; y: number; startX: number }>();

  // Background grid lines for each task row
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
        stroke: resolvedTheme.palette.gridline,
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
      stroke: resolvedTheme.palette.textMuted,
      strokeWidth: 1.2,
    },
    metadata: {},
  });

  // Timeline Header Unit Label (e.g. Weeks / Months)
  textNodes.push({
    id: "gantt-time-header",
    role: "label",
    type: "text",
    text: `Timeline (${spec.options?.timeUnit ?? "months"})`,
    geometry: {
      x: timelineLeft + 6,
      y: topMargin - 8,
    },
    rotation: 0,
    style: {
      fontSize: 10,
      fontWeight: "bold",
      fill: resolvedTheme.palette.textMuted,
      fontFamily: resolvedTheme.typography.fontFamily,
      textAlign: "left",
      textBaseline: "bottom",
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

    // Task label in category column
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
        fontSize: resolvedTheme.typography.labelSize,
        fill: resolvedTheme.palette.text,
        fontFamily: resolvedTheme.typography.fontFamily,
        textAlign: "left",
        textBaseline: "middle",
      },
      metadata: { taskId: task.id },
    });

    // Task bar
    const barFill = task.colorToken ?? resolvedTheme.palette.primary;
    rectNodes.push({
      id: `gantt-bar-${task.id}`,
      role: "column",
      type: "rect",
      geometry: {
        x: startX,
        y: barY,
        width: barW,
        height: barH,
        rx: Math.max(1, resolvedTheme.tokens.barRadius),
        ry: Math.max(1, resolvedTheme.tokens.barRadius),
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
          rx: Math.max(1, resolvedTheme.tokens.barRadius),
          ry: Math.max(1, resolvedTheme.tokens.barRadius),
        },
        style: {
          fill: resolvedTheme.palette.accent,
          stroke: resolvedTheme.palette.accent,
          strokeWidth: 1,
        },
        metadata: {
          taskId: task.id,
          progress: task.progress,
        },
      });
    }
  }

  // Milestones: Anchored with full vertical guide lines dropping down across the entire grid
  for (const ms of calc.milestones) {
    const msX = timelineLeft + ms.ratio * timelineWidth;
    const msColor = ms.colorToken ?? resolvedTheme.palette.negative;

    // 1. Full vertical anchor guide line
    lineNodes.push({
      id: `gantt-ms-line-${ms.id}`,
      role: "annotation",
      type: "line",
      geometry: {
        x1: msX,
        y1: topMargin - 10,
        x2: msX,
        y2: topMargin + calc.tasks.length * rowHeight,
      },
      style: {
        stroke: msColor,
        strokeWidth: 1.2,
        strokeDasharray: "3,2",
      },
      metadata: { milestoneId: ms.id, role: "milestone_anchor_line" },
    });

    // 2. Anchored pin / marker at timeline boundary
    rectNodes.push({
      id: `gantt-ms-${ms.id}`,
      role: "annotation",
      type: "rect",
      geometry: {
        x: msX - 4,
        y: topMargin - 4,
        width: 8,
        height: 8,
        rx: 1,
        ry: 1,
      },
      style: {
        fill: msColor,
        stroke: "#FFFFFF",
        strokeWidth: 1,
      },
      metadata: { milestoneId: ms.id, role: "milestone_pin" },
    });

    // 3. Anchored milestone callout label
    textNodes.push({
      id: `gantt-ms-lbl-${ms.id}`,
      role: "label",
      type: "text",
      text: `◆ ${ms.label}`,
      geometry: {
        x: msX,
        y: topMargin - 12,
      },
      rotation: 0,
      style: {
        fontSize: 9.5,
        fontWeight: "bold",
        fill: msColor,
        fontFamily: resolvedTheme.typography.fontFamily,
        textAlign: "center",
        textBaseline: "bottom",
      },
      metadata: { milestoneId: ms.id },
    });
  }

  // Dependencies (finish-to-start connectors)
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
          stroke: resolvedTheme.palette.textMuted,
          strokeWidth: 1.2,
          strokeDasharray: "2,2",
        },
        metadata: { fromTaskId: dep.fromTaskId, toTaskId: dep.toTaskId },
      });
    }
  }

  // Header band
  const headerNodes: SceneNode[] = [];
  if (spec.title) {
    headerNodes.push({
      id: "chart-title",
      role: "label",
      type: "text",
      text: spec.title,
      geometry: {
        x: leftMargin,
        y: 18,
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
          x: leftMargin,
          y: 36,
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
          x1: leftMargin,
          y1: 52,
          x2: canvas.width - rightMargin,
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
      geometry: { x: leftMargin, y: 16, width: canvas.width - leftMargin - rightMargin, height: 40 },
      metadata: { group: "header" },
    });
  }

  rootChildren.push(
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
    }
  );

  const rootGroup: GroupNode = {
    id: "scene-root",
    role: "container",
    type: "group",
    geometry: { x: 0, y: 0, width: canvas.width, height: canvas.height },
    metadata: { chartId: spec.id, chartType: "gantt" },
    children: rootChildren,
  };

  return {
    version: "1.0",
    canvas,
    root: rootGroup,
    metadata: {
      chartId: spec.id,
      chartType: "gantt",
      builtAt: new Date().toISOString(),
      themePreset: resolvedTheme.preset,
    },
  };
}

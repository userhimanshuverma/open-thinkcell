import type { GanttSpec, GanttTask, GanttMilestone } from "@open-thinkcell/contracts";

export interface CalculatedGanttTask {
  id: string;
  label: string;
  start: number;
  end: number;
  progress?: number;
  startRatio: number;
  endRatio: number;
  duration: number;
  category?: string;
  colorToken?: string;
}

export interface CalculatedGanttMilestone {
  id: string;
  label: string;
  position: number;
  ratio: number;
  colorToken?: string;
}

export interface GanttCalculationResult {
  spec: GanttSpec;
  minTime: number;
  maxTime: number;
  timeSpan: number;
  tasks: CalculatedGanttTask[];
  milestones: CalculatedGanttMilestone[];
}

export function calculateGantt(spec: GanttSpec): GanttCalculationResult {
  let min = spec.options?.startRange ?? Infinity;
  let max = spec.options?.endRange ?? -Infinity;

  for (const task of spec.tasks) {
    min = Math.min(min, task.start);
    max = Math.max(max, task.end);
  }

  for (const ms of spec.milestones ?? []) {
    min = Math.min(min, ms.position);
    max = Math.max(max, ms.position);
  }

  if (!Number.isFinite(min)) min = 0;
  if (!Number.isFinite(max) || max <= min) max = min + 10;

  const timeSpan = max - min || 1;

  const tasks: CalculatedGanttTask[] = spec.tasks.map((task) => ({
    id: task.id,
    label: task.label,
    start: task.start,
    end: task.end,
    progress: task.progress,
    duration: task.end - task.start,
    startRatio: (task.start - min) / timeSpan,
    endRatio: (task.end - min) / timeSpan,
    category: task.category,
    colorToken: task.colorToken,
  }));

  const milestones: CalculatedGanttMilestone[] = (spec.milestones ?? []).map(
    (ms) => ({
      id: ms.id,
      label: ms.label,
      position: ms.position,
      ratio: (ms.position - min) / timeSpan,
      colorToken: ms.colorToken,
    })
  );

  return {
    spec,
    minTime: min,
    maxTime: max,
    timeSpan,
    tasks,
    milestones,
  };
}

import { z } from "zod";
import { ChartThemeSchema } from "./theme.js";

export const GanttTaskSchema = z.object({
  id: z.string().min(1),
  label: z.string(),
  start: z.number().nonnegative(),
  end: z.number().nonnegative(),
  progress: z.number().min(0).max(1).optional(),
  category: z.string().optional(),
  colorToken: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
}).refine((task) => task.end >= task.start, {
  message: "Task end must be greater than or equal to start",
  path: ["end"],
});
export type GanttTask = z.infer<typeof GanttTaskSchema>;

export const GanttMilestoneSchema = z.object({
  id: z.string().min(1),
  label: z.string(),
  position: z.number().nonnegative(),
  colorToken: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});
export type GanttMilestone = z.infer<typeof GanttMilestoneSchema>;

export const GanttDependencySchema = z.object({
  id: z.string().min(1),
  fromTaskId: z.string().min(1),
  toTaskId: z.string().min(1),
  type: z.enum(["finish_to_start", "start_to_start"]).default("finish_to_start"),
});
export type GanttDependency = z.infer<typeof GanttDependencySchema>;

export const GanttOptionsSchema = z.object({
  timeUnit: z.enum(["days", "weeks", "months", "quarters"]).default("months"),
  startRange: z.number().optional(),
  endRange: z.number().optional(),
  rowHeight: z.number().positive().default(28),
  theme: ChartThemeSchema.optional(),
  metadata: z.record(z.unknown()).optional(),
});
export type GanttOptions = z.infer<typeof GanttOptionsSchema>;

export const GanttSpecSchema = z.object({
  id: z.string().min(1),
  chartType: z.literal("gantt").default("gantt"),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  tasks: z.array(GanttTaskSchema).min(1),
  milestones: z.array(GanttMilestoneSchema).default([]),
  dependencies: z.array(GanttDependencySchema).default([]),
  options: GanttOptionsSchema.default({}),
  theme: ChartThemeSchema.optional(),
  metadata: z.record(z.unknown()).optional(),
});
export type GanttSpec = z.infer<typeof GanttSpecSchema>;

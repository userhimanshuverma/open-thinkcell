import { z } from "zod";
import { WaterfallSpecSchema } from "./chart-spec.js";
import { MekkoSpecSchema } from "./mekko-spec.js";
import { GanttSpecSchema } from "./gantt-spec.js";

export const ChartLinkSourceTypeSchema = z.enum([
  "linked_excel",
  "excel_snapshot",
  "manual",
]);
export type ChartLinkSourceType = z.infer<typeof ChartLinkSourceTypeSchema>;

export const ChartLinkSourceSchema = z.object({
  type: ChartLinkSourceTypeSchema,
  workbookId: z.string().optional(),
  workbookName: z.string().optional(),
  worksheet: z.string().optional(),
  range: z.string().optional(),
  dataHash: z.string().optional(),
  lastExtractedAt: z.string().datetime().optional(),
  metadata: z.record(z.unknown()).optional(),
});
export type ChartLinkSource = z.infer<typeof ChartLinkSourceSchema>;

export const ChartLinkPresentationSchema = z.object({
  presentationId: z.string().optional(),
  slideId: z.string().optional(),
  shapeId: z.string().optional(),
  placeholderName: z.string().optional(),
  slideIndex: z.number().int().nonnegative().optional(),
  metadata: z.record(z.unknown()).optional(),
});
export type ChartLinkPresentation = z.infer<typeof ChartLinkPresentationSchema>;

export const ChartSpecSnapshotSchema = z.union([
  WaterfallSpecSchema,
  MekkoSpecSchema,
  GanttSpecSchema,
]);
export type ChartSpecSnapshot = z.infer<typeof ChartSpecSnapshotSchema>;

export const ChartLinkChartSchema = z.object({
  chartType: z.enum(["waterfall", "mekko", "gantt"]).default("waterfall"),
  specSnapshot: ChartSpecSnapshotSchema,
  version: z.number().int().nonnegative().default(1),
  metadata: z.record(z.unknown()).optional(),
});
export type ChartLinkChart = z.infer<typeof ChartLinkChartSchema>;

export const ChartLinkSyncStatusSchema = z.enum([
  "synced",
  "stale",
  "modified_downstream",
  "conflict",
  "missing_source",
  "detached",
  "in_sync",
  "out_of_sync",
]);
export type ChartLinkSyncStatus = z.infer<typeof ChartLinkSyncStatusSchema>;

export function normalizeSyncStatus(
  status: string
): "synced" | "stale" | "modified_downstream" | "conflict" | "missing_source" | "detached" {
  if (status === "in_sync") return "synced";
  if (status === "out_of_sync") return "stale";
  return status as "synced" | "stale" | "modified_downstream" | "conflict" | "missing_source" | "detached";
}

export const ChartLinkSyncSchema = z.object({
  status: ChartLinkSyncStatusSchema.default("synced"),
  autoSync: z.boolean().default(false),
  lastSyncedAt: z.string().datetime().optional(),
  pendingChanges: z.boolean().default(false),
  error: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});
export type ChartLinkSync = z.infer<typeof ChartLinkSyncSchema>;

export const ChartLinkSchema = z.object({
  id: z.string().min(1),
  source: ChartLinkSourceSchema,
  presentation: ChartLinkPresentationSchema,
  chart: ChartLinkChartSchema,
  sync: ChartLinkSyncSchema,
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
  metadata: z.record(z.unknown()).optional(),
});
export type ChartLink = z.infer<typeof ChartLinkSchema>;

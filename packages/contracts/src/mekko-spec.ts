import { z } from "zod";
import { ChartThemeSchema } from "./theme.js";

export const MekkoSegmentSchema = z.object({
  id: z.string().min(1),
  label: z.string(),
  value: z.number().nonnegative(),
  colorToken: z.string().optional(),
  format: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});
export type MekkoSegment = z.infer<typeof MekkoSegmentSchema>;

export const MekkoColumnSchema = z.object({
  id: z.string().min(1),
  label: z.string(),
  widthValue: z.number().positive(),
  segments: z.array(MekkoSegmentSchema).min(1),
  metadata: z.record(z.unknown()).optional(),
});
export type MekkoColumn = z.infer<typeof MekkoColumnSchema>;

export const MekkoOptionsSchema = z.object({
  mode: z.enum(["100percent", "absolute"]).default("100percent"),
  columnGap: z.number().nonnegative().default(4),
  showLabels: z.boolean().default(true),
  theme: ChartThemeSchema.optional(),
  metadata: z.record(z.unknown()).optional(),
});
export type MekkoOptions = z.infer<typeof MekkoOptionsSchema>;

export const MekkoSpecSchema = z.object({
  id: z.string().min(1),
  chartType: z.literal("mekko").default("mekko"),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  columns: z.array(MekkoColumnSchema).min(1),
  options: MekkoOptionsSchema.default({}),
  theme: ChartThemeSchema.optional(),
  metadata: z.record(z.unknown()).optional(),
});
export type MekkoSpec = z.infer<typeof MekkoSpecSchema>;

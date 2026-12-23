import { z } from "zod";
import { ChartThemeSchema } from "./theme.js";

export const WaterfallStepKindSchema = z.enum([
  "start",
  "delta",
  "subtotal",
  "total",
]);
export type WaterfallStepKind = z.infer<typeof WaterfallStepKindSchema>;

export const BaseWaterfallStepSchema = z.object({
  id: z.string().min(1),
  label: z.string(),
  format: z.string().optional(),
  colorToken: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const StartStepSchema = BaseWaterfallStepSchema.extend({
  kind: z.literal("start"),
  value: z.number(),
});
export type StartStep = z.infer<typeof StartStepSchema>;

export const DeltaStepSchema = BaseWaterfallStepSchema.extend({
  kind: z.literal("delta"),
  value: z.number(),
});
export type DeltaStep = z.infer<typeof DeltaStepSchema>;

export const SubtotalStepSchema = BaseWaterfallStepSchema.extend({
  kind: z.literal("subtotal"),
  value: z.number().optional(),
});
export type SubtotalStep = z.infer<typeof SubtotalStepSchema>;

export const TotalStepSchema = BaseWaterfallStepSchema.extend({
  kind: z.literal("total"),
  value: z.number().optional(),
});
export type TotalStep = z.infer<typeof TotalStepSchema>;

export const WaterfallStepSchema = z.discriminatedUnion("kind", [
  StartStepSchema,
  DeltaStepSchema,
  SubtotalStepSchema,
  TotalStepSchema,
]);
export type WaterfallStep = z.infer<typeof WaterfallStepSchema>;

export const TotalModeSchema = z.enum(["checkpoint", "calculated"]);
export type TotalMode = z.infer<typeof TotalModeSchema>;

export const CagrArrowAnnotationSchema = z.object({
  id: z.string().min(1),
  kind: z.literal("cagr_arrow"),
  fromStepId: z.string().min(1),
  toStepId: z.string().min(1),
  periods: z.number().positive(),
  label: z.string().optional(),
  format: z.string().optional(),
  colorToken: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});
export type CagrArrowAnnotation = z.infer<typeof CagrArrowAnnotationSchema>;

export const LevelDiffAnnotationSchema = z.object({
  id: z.string().min(1),
  kind: z.literal("level_diff"),
  fromStepId: z.string().min(1),
  toStepId: z.string().min(1),
  mode: z.enum(["abs", "pct", "both"]),
  label: z.string().optional(),
  format: z.string().optional(),
  colorToken: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});
export type LevelDiffAnnotation = z.infer<typeof LevelDiffAnnotationSchema>;

export const AnnotationSpecSchema = z.discriminatedUnion("kind", [
  CagrArrowAnnotationSchema,
  LevelDiffAnnotationSchema,
]);
export type AnnotationSpec = z.infer<typeof AnnotationSpecSchema>;

export const WaterfallOptionsSchema = z.object({
  orientation: z.enum(["vertical", "horizontal"]).default("vertical"),
  showConnectors: z.boolean().default(true),
  showZeroLine: z.boolean().default(true),
  barPadding: z.number().min(0).max(0.8).default(0.25),
  columnWidth: z.number().positive().optional(),
  gap: z.number().nonnegative().optional(),
  valueLabelPosition: z.enum(["outside", "inside", "auto"]).default("auto"),
  categoryLabelRotation: z.number().default(0),
  theme: ChartThemeSchema.optional(),
  metadata: z.record(z.unknown()).optional(),
});
export type WaterfallOptions = z.infer<typeof WaterfallOptionsSchema>;

export const RawWaterfallSpecSchema = z.object({
  id: z.string().min(1),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  totalMode: TotalModeSchema,
  steps: z.array(WaterfallStepSchema).min(1),
  annotations: z.array(AnnotationSpecSchema).default([]),
  options: WaterfallOptionsSchema.default({}),
  theme: ChartThemeSchema.optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const WaterfallSpecSchema = RawWaterfallSpecSchema.superRefine(
  (spec, ctx) => {
    if (spec.theme && !spec.options.theme) {
      spec.options.theme = spec.theme;
    }

    const stepIds = new Set<string>();
    const stepIndexMap = new Map<string, number>();

    spec.steps.forEach((step, index) => {
      if (stepIds.has(step.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Duplicate step id '${step.id}' at index ${index}`,
          path: ["steps", index, "id"],
        });
      }
      stepIds.add(step.id);
      stepIndexMap.set(step.id, index);

      if (spec.totalMode === "checkpoint" && step.kind === "total") {
        if (step.value === undefined || step.value === null) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Step '${step.id}' of kind 'total' must specify an explicit 'value' in 'checkpoint' totalMode.`,
            path: ["steps", index, "value"],
          });
        }
      }
    });

    spec.annotations.forEach((annotation, aIndex) => {
      const fromIdx = stepIndexMap.get(annotation.fromStepId);
      const toIdx = stepIndexMap.get(annotation.toStepId);

      if (fromIdx === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Annotation '${annotation.id}' references unknown fromStepId '${annotation.fromStepId}'`,
          path: ["annotations", aIndex, "fromStepId"],
        });
      }

      if (toIdx === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Annotation '${annotation.id}' references unknown toStepId '${annotation.toStepId}'`,
          path: ["annotations", aIndex, "toStepId"],
        });
      }

      if (fromIdx !== undefined && toIdx !== undefined) {
        if (annotation.kind === "cagr_arrow" && fromIdx >= toIdx) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `CAGR annotation '${annotation.id}' requires fromStepId to precede toStepId in steps sequence`,
            path: ["annotations", aIndex, "fromStepId"],
          });
        }
      }
    });
  }
);

export type WaterfallSpec = z.infer<typeof WaterfallSpecSchema>;

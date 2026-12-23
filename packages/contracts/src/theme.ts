import { z } from "zod";

export const ThemePresetNameSchema = z.enum([
  "consulting-navy",
  "slate-minimal",
  "warm-editorial",
]);
export type ThemePresetName = z.infer<typeof ThemePresetNameSchema>;

export const PaletteOverridesSchema = z.object({
  primary: z.string().optional(),
  accent: z.string().optional(),
  positive: z.string().optional(),
  negative: z.string().optional(),
  muted: z.string().optional(),
  canvas: z.string().optional(),
  text: z.string().optional(),
  textMuted: z.string().optional(),
  gridline: z.string().optional(),
  series: z.array(z.string()).optional(),
});
export type PaletteOverrides = z.infer<typeof PaletteOverridesSchema>;

export const ChartThemeSchema = z.object({
  preset: ThemePresetNameSchema.default("consulting-navy"),
  paletteOverrides: PaletteOverridesSchema.optional(),
  barRadius: z.number().nonnegative().optional(),
  showGridlines: z.boolean().optional(),
  showLegend: z.boolean().optional(),
  labelPlacement: z.enum(["auto", "inside", "outside"]).optional(),
  fontFamily: z.string().optional(),
  headerBand: z.boolean().optional(),
  metadata: z.record(z.unknown()).optional(),
});
export type ChartTheme = z.infer<typeof ChartThemeSchema>;

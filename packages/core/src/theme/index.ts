import type {
  ChartTheme,
  ThemePresetName,
  PaletteOverrides,
} from "@open-thinkcell/contracts";

export interface ResolvedPalette {
  primary: string;
  accent: string;
  positive: string;
  negative: string;
  muted: string;
  canvas: string;
  text: string;
  textMuted: string;
  gridline: string;
  series: string[];
}

export interface ResolvedTypography {
  fontFamily: string;
  titleSize: number;
  subtitleSize: number;
  labelSize: number;
  axisSize: number;
}

export interface ResolvedTokens {
  barRadius: number;
  showGridlines: boolean;
  showLegend: boolean;
  labelPlacement: "auto" | "inside" | "outside";
  headerBand: boolean;
}

export interface ResolvedTheme {
  preset: ThemePresetName;
  palette: ResolvedPalette;
  typography: ResolvedTypography;
  tokens: ResolvedTokens;
}

export const CONSULTING_NAVY_THEME: ResolvedTheme = {
  preset: "consulting-navy",
  palette: {
    primary: "#0F2C59",
    accent: "#0284C7",
    positive: "#0D9488",
    negative: "#BE123C",
    muted: "#475569",
    canvas: "#FFFFFF",
    text: "#0F172A",
    textMuted: "#64748B",
    gridline: "#E2E8F0",
    series: [
      "#0F2C59",
      "#0D9488",
      "#D97706",
      "#7C3AED",
      "#0284C7",
      "#BE123C",
      "#475569",
    ],
  },
  typography: {
    fontFamily: "Segoe UI, -apple-system, BlinkMacSystemFont, Roboto, sans-serif",
    titleSize: 15,
    subtitleSize: 11,
    labelSize: 10.5,
    axisSize: 10,
  },
  tokens: {
    barRadius: 1,
    showGridlines: true,
    showLegend: false,
    labelPlacement: "auto",
    headerBand: true,
  },
};

export const SLATE_MINIMAL_THEME: ResolvedTheme = {
  preset: "slate-minimal",
  palette: {
    primary: "#334155",
    accent: "#475569",
    positive: "#10B981",
    negative: "#F43F5E",
    muted: "#94A3B8",
    canvas: "#F8FAFC",
    text: "#1E293B",
    textMuted: "#64748B",
    gridline: "#CBD5E1",
    series: [
      "#334155",
      "#10B981",
      "#F43F5E",
      "#0284C7",
      "#64748B",
      "#F59E0B",
    ],
  },
  typography: {
    fontFamily: "Segoe UI, -apple-system, BlinkMacSystemFont, Roboto, sans-serif",
    titleSize: 15,
    subtitleSize: 11,
    labelSize: 10.5,
    axisSize: 10,
  },
  tokens: {
    barRadius: 2,
    showGridlines: true,
    showLegend: false,
    labelPlacement: "auto",
    headerBand: false,
  },
};

export const WARM_EDITORIAL_THEME: ResolvedTheme = {
  preset: "warm-editorial",
  palette: {
    primary: "#9A3412",
    accent: "#C2410C",
    positive: "#15803D",
    negative: "#B91C1C",
    muted: "#78716C",
    canvas: "#FDFBF7",
    text: "#1C1917",
    textMuted: "#78716C",
    gridline: "#E7E5E4",
    series: [
      "#9A3412",
      "#15803D",
      "#C2410C",
      "#0369A1",
      "#78716C",
      "#B91C1C",
    ],
  },
  typography: {
    fontFamily: "Georgia, Cambria, 'Times New Roman', Times, serif",
    titleSize: 16,
    subtitleSize: 11,
    labelSize: 10.5,
    axisSize: 10,
  },
  tokens: {
    barRadius: 0,
    showGridlines: true,
    showLegend: false,
    labelPlacement: "auto",
    headerBand: true,
  },
};

const THEME_PRESETS: Record<ThemePresetName, ResolvedTheme> = {
  "consulting-navy": CONSULTING_NAVY_THEME,
  "slate-minimal": SLATE_MINIMAL_THEME,
  "warm-editorial": WARM_EDITORIAL_THEME,
};

export function resolveTheme(userTheme?: ChartTheme): ResolvedTheme {
  const presetKey: ThemePresetName = userTheme?.preset ?? "consulting-navy";
  const base = THEME_PRESETS[presetKey] ?? CONSULTING_NAVY_THEME;

  const overrides: PaletteOverrides | undefined = userTheme?.paletteOverrides;

  const palette: ResolvedPalette = {
    primary: overrides?.primary ?? base.palette.primary,
    accent: overrides?.accent ?? base.palette.accent,
    positive: overrides?.positive ?? base.palette.positive,
    negative: overrides?.negative ?? base.palette.negative,
    muted: overrides?.muted ?? base.palette.muted,
    canvas: overrides?.canvas ?? base.palette.canvas,
    text: overrides?.text ?? base.palette.text,
    textMuted: overrides?.textMuted ?? base.palette.textMuted,
    gridline: overrides?.gridline ?? base.palette.gridline,
    series: overrides?.series ?? [...base.palette.series],
  };

  const typography: ResolvedTypography = {
    fontFamily: userTheme?.fontFamily ?? base.typography.fontFamily,
    titleSize: base.typography.titleSize,
    subtitleSize: base.typography.subtitleSize,
    labelSize: base.typography.labelSize,
    axisSize: base.typography.axisSize,
  };

  const tokens: ResolvedTokens = {
    barRadius: userTheme?.barRadius ?? base.tokens.barRadius,
    showGridlines: userTheme?.showGridlines ?? base.tokens.showGridlines,
    showLegend: userTheme?.showLegend ?? base.tokens.showLegend,
    labelPlacement: userTheme?.labelPlacement ?? base.tokens.labelPlacement,
    headerBand: userTheme?.headerBand ?? base.tokens.headerBand,
  };

  return {
    preset: presetKey,
    palette,
    typography,
    tokens,
  };
}

export function parseHexColor(hex: string): { r: number; g: number; b: number } {
  let clean = hex.replace(/^#/, "").trim();
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map((ch) => ch + ch)
      .join("");
  }
  const num = parseInt(clean, 16);
  if (Number.isNaN(num) || clean.length !== 6) {
    return { r: 37, g: 99, b: 235 }; // default fallback
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function getLuminance(hexColor: string): number {
  const { r, g, b } = parseHexColor(hexColor);
  const sRGB = [r, g, b].map((val) => {
    const v = val / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * sRGB[0] + 0.7152 * sRGB[1] + 0.0722 * sRGB[2];
}

export function getContrastingTextColor(
  backgroundHex: string,
  lightText: string = "#FFFFFF",
  darkText: string = "#0F172A"
): string {
  const luminance = getLuminance(backgroundHex);
  return luminance <= 0.42 ? lightText : darkText;
}

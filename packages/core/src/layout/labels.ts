import type { StyleTokens } from "@open-thinkcell/contracts";
import type { ColumnLayout, WaterfallLayoutResult } from "./waterfall.js";
import type { ResolvedAnnotation } from "../math/annotations.js";
import { getContrastingTextColor, type ResolvedTheme } from "../theme/index.js";

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LabelPlacement {
  id: string;
  role: "value_label" | "category_label" | "annotation_label" | "discrepancy_badge";
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  textAlign: "left" | "center" | "right";
  textBaseline: "top" | "middle" | "bottom";
  rotation?: number;
  style?: StyleTokens;
  targetStepId?: string;
}

export function checkIntersection(a: BoundingBox, b: BoundingBox): boolean {
  return !(
    a.x + a.width <= b.x ||
    b.x + b.width <= a.x ||
    a.y + a.height <= b.y ||
    b.y + b.height <= a.y
  );
}

function estimateTextSize(
  text: string,
  fontSize: number
): { width: number; height: number } {
  const avgCharWidth = fontSize * 0.58;
  return {
    width: Math.max(8, text.length * avgCharWidth),
    height: fontSize * 1.2,
  };
}

export function formatStepValue(
  value: number,
  kind: string,
  customFormat?: string
): string {
  if (customFormat) {
    const valString =
      value < 0 && customFormat.includes("-")
        ? Math.abs(value).toString()
        : value.toString();
    return customFormat.replace("{val}", valString);
  }

  const absVal = Math.abs(value);
  const formattedAbs = absVal.toLocaleString("en-US", {
    maximumFractionDigits: 1,
  });

  if (kind === "delta") {
    return value >= 0 ? `+${formattedAbs}` : `-${formattedAbs}`;
  }

  return value < 0 ? `-${formattedAbs}` : formattedAbs;
}

export function placeLabels(
  layout: WaterfallLayoutResult,
  annotations: ResolvedAnnotation[] = [],
  options?: {
    fontSize?: number;
    categoryFontSize?: number;
    theme?: ResolvedTheme;
    columnFills?: Map<string, string>;
  }
): LabelPlacement[] {
  const valueFontSize = options?.fontSize ?? options?.theme?.typography.labelSize ?? 10.5;
  const catFontSize = options?.categoryFontSize ?? options?.theme?.typography.axisSize ?? 10;
  const labels: LabelPlacement[] = [];

  const { columns, plotArea, canvas } = layout;

  for (const col of columns) {
    const text = formatStepValue(col.step.value, col.step.kind, col.step.format);
    const size = estimateTextSize(text, valueFontSize);

    let x = col.centerX;
    let y = col.y - 4;
    let baseline: "top" | "middle" | "bottom" = "bottom";

    if (col.step.kind === "delta" && col.step.value < 0) {
      y = col.y + col.height + 4;
      baseline = "top";
    }

    if (y - size.height < plotArea.top && col.height > size.height + 6) {
      y = col.y + col.height / 2;
      baseline = "middle";
    }

    const boxX = x - size.width / 2;
    const boxY = baseline === "bottom" ? y - size.height : baseline === "middle" ? y - size.height / 2 : y;

    const colFill = options?.columnFills?.get(col.step.id) ?? "#2563EB";
    const valueColor =
      baseline === "middle"
        ? getContrastingTextColor(colFill, "#FFFFFF", options?.theme?.palette.text ?? "#0F172A")
        : options?.theme?.palette.text ?? "#0F172A";

    labels.push({
      id: `label-value-${col.step.id}`,
      role: "value_label",
      text,
      x,
      y,
      width: size.width,
      height: size.height,
      textAlign: "center",
      textBaseline: baseline,
      targetStepId: col.step.id,
      style: {
        fontSize: valueFontSize,
        fontWeight: "bold",
        fill: valueColor,
      },
    });

    const catText = col.step.label;
    const catSize = estimateTextSize(catText, catFontSize);
    const catY = plotArea.bottom + 14;

    labels.push({
      id: `label-cat-${col.step.id}`,
      role: "category_label",
      text: catText,
      x: col.centerX,
      y: catY,
      width: catSize.width,
      height: catSize.height,
      textAlign: "center",
      textBaseline: "top",
      targetStepId: col.step.id,
      style: {
        fontSize: catFontSize,
        fill: options?.theme?.palette.textMuted ?? "#64748B",
      },
    });

    if (col.step.discrepancy !== undefined && Math.abs(col.step.discrepancy) > 1e-6) {
      const discText = `diff: ${col.step.discrepancy > 0 ? "+" : ""}${col.step.discrepancy.toFixed(1)}`;
      const discSize = estimateTextSize(discText, 9);
      labels.push({
        id: `badge-disc-${col.step.id}`,
        role: "discrepancy_badge",
        text: discText,
        x: col.centerX,
        y: Math.max(10, col.y - 18),
        width: discSize.width,
        height: discSize.height,
        textAlign: "center",
        textBaseline: "bottom",
        targetStepId: col.step.id,
        style: {
          fontSize: 9,
          fontWeight: "bold",
          fill: "#DC2626",
        },
      });
    }
  }

  resolveValueLabelCollisions(labels.filter((l) => l.role === "value_label"), columns);

  return labels;
}

function resolveValueLabelCollisions(
  valueLabels: LabelPlacement[],
  columns: ColumnLayout[]
): void {
  const colMap = new Map<string, ColumnLayout>();
  columns.forEach((c) => colMap.set(c.step.id, c));

  for (let i = 0; i < valueLabels.length - 1; i++) {
    const curr = valueLabels[i];
    const next = valueLabels[i + 1];

    const currBox: BoundingBox = {
      x: curr.x - curr.width / 2,
      y: curr.textBaseline === "bottom" ? curr.y - curr.height : curr.y,
      width: curr.width,
      height: curr.height,
    };

    const nextBox: BoundingBox = {
      x: next.x - next.width / 2,
      y: next.textBaseline === "bottom" ? next.y - next.height : next.y,
      width: next.width,
      height: next.height,
    };

    if (checkIntersection(currBox, nextBox)) {
      const nextCol = next.targetStepId ? colMap.get(next.targetStepId) : undefined;
      if (nextCol && nextCol.height > next.height + 8) {
        next.y = nextCol.y + nextCol.height / 2;
        next.textBaseline = "middle";
        if (next.style) {
          next.style.fill = "#FFFFFF";
        }
      } else {
        next.y = curr.y - next.height - 3;
        next.textBaseline = "bottom";
      }
    }
  }
}

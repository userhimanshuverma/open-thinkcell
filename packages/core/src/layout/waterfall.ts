import type {
  CanvasDimensions,
  WaterfallOptions,
} from "@open-thinkcell/contracts";
import type {
  CalculatedWaterfallStep,
  WaterfallCalculationResult,
} from "../math/waterfall.js";

export interface PlotArea {
  left: number;
  top: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

export interface ColumnLayout {
  step: CalculatedWaterfallStep;
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
  startY: number;
  endY: number;
  centerX: number;
}

export interface ConnectorLayout {
  fromStepId: string;
  toStepId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface AxisLayout {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface WaterfallLayoutResult {
  canvas: CanvasDimensions;
  plotArea: PlotArea;
  columns: ColumnLayout[];
  connectors: ConnectorLayout[];
  zeroLine: AxisLayout;
  categoryAxis: AxisLayout;
  valueToY: (value: number) => number;
  yToValue: (y: number) => number;
  minScaleValue: number;
  maxScaleValue: number;
}

export interface LayoutOptions {
  margins?: {
    top?: number;
    bottom?: number;
    left?: number;
    right?: number;
  };
}

export function computeWaterfallLayout(
  calcResult: WaterfallCalculationResult,
  canvas: CanvasDimensions,
  chartOptions?: WaterfallOptions,
  layoutOptions?: LayoutOptions
): WaterfallLayoutResult {
  const { steps, minYValue, maxYValue } = calcResult;
  const padding = chartOptions?.barPadding ?? 0.25;

  const topMargin = layoutOptions?.margins?.top ?? 60;
  const bottomMargin = layoutOptions?.margins?.bottom ?? 50;
  const leftMargin = layoutOptions?.margins?.left ?? 40;
  const rightMargin = layoutOptions?.margins?.right ?? 40;

  const plotArea: PlotArea = {
    left: leftMargin,
    top: topMargin,
    width: Math.max(10, canvas.width - leftMargin - rightMargin),
    height: Math.max(10, canvas.height - topMargin - bottomMargin),
    right: canvas.width - rightMargin,
    bottom: canvas.height - bottomMargin,
  };

  const rawMin = Math.min(0, minYValue);
  const rawMax = Math.max(0, maxYValue);
  const span = rawMax - rawMin || 1;
  const headroom = span * 0.12;

  const minScaleValue = rawMin < 0 ? rawMin - headroom : 0;
  const maxScaleValue = rawMax + headroom;
  const scaleSpan = maxScaleValue - minScaleValue || 1;

  const valueToY = (val: number): number => {
    const fraction = (maxScaleValue - val) / scaleSpan;
    return plotArea.top + fraction * plotArea.height;
  };

  const yToValue = (y: number): number => {
    const fraction = (y - plotArea.top) / plotArea.height;
    return maxScaleValue - fraction * scaleSpan;
  };

  const n = Math.max(1, steps.length);
  const slotWidth = plotArea.width / n;
  const columnWidth =
    chartOptions?.columnWidth ?? slotWidth * (1 - Math.min(0.8, Math.max(0.05, padding)));
  const barGap = (slotWidth - columnWidth) / 2;

  const columns: ColumnLayout[] = [];
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    const x = plotArea.left + i * slotWidth + barGap;
    const startY = valueToY(step.startValue);
    const endY = valueToY(step.endValue);
    const y = Math.min(startY, endY);
    const height = Math.max(1, Math.abs(startY - endY));

    columns.push({
      step,
      index: i,
      x,
      y,
      width: columnWidth,
      height,
      startY,
      endY,
      centerX: x + columnWidth / 2,
    });
  }

  const connectors: ConnectorLayout[] = [];
  const showConnectors = chartOptions?.showConnectors ?? true;

  if (showConnectors) {
    for (let i = 0; i < columns.length - 1; i++) {
      const curr = columns[i];
      const next = columns[i + 1];

      const connectY = valueToY(curr.step.endValue);
      connectors.push({
        fromStepId: curr.step.id,
        toStepId: next.step.id,
        x1: curr.x + curr.width,
        y1: connectY,
        x2: next.x,
        y2: connectY,
      });
    }
  }

  const zeroY = valueToY(0);
  const zeroLine: AxisLayout = {
    x1: plotArea.left,
    y1: zeroY,
    x2: plotArea.right,
    y2: zeroY,
  };

  const categoryAxisY = plotArea.bottom;
  const categoryAxis: AxisLayout = {
    x1: plotArea.left,
    y1: categoryAxisY,
    x2: plotArea.right,
    y2: categoryAxisY,
  };

  return {
    canvas,
    plotArea,
    columns,
    connectors,
    zeroLine,
    categoryAxis,
    valueToY,
    yToValue,
    minScaleValue,
    maxScaleValue,
  };
}

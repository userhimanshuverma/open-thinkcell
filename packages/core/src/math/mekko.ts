import type {
  MekkoSpec,
  MekkoColumn,
  MekkoSegment,
} from "@open-thinkcell/contracts";

export interface CalculatedMekkoSegment {
  id: string;
  label: string;
  value: number;
  fractionOfColumn: number;
  startRatio: number;
  endRatio: number;
  colorToken?: string;
  format?: string;
}

export interface CalculatedMekkoColumn {
  id: string;
  label: string;
  widthValue: number;
  widthFraction: number;
  totalValue: number;
  startWidthFraction: number;
  endWidthFraction: number;
  segments: CalculatedMekkoSegment[];
}

export interface MekkoCalculationResult {
  spec: MekkoSpec;
  totalWidthBasis: number;
  columns: CalculatedMekkoColumn[];
}

export function calculateMekko(spec: MekkoSpec): MekkoCalculationResult {
  const totalWidthBasis = spec.columns.reduce(
    (sum, col) => sum + col.widthValue,
    0
  ) || 1;

  let cumWidth = 0;
  const calculatedColumns: CalculatedMekkoColumn[] = [];

  for (const col of spec.columns) {
    const widthFraction = col.widthValue / totalWidthBasis;
    const startWidthFraction = cumWidth;
    cumWidth += widthFraction;
    const endWidthFraction = cumWidth;

    const colTotal = col.segments.reduce((sum, seg) => sum + seg.value, 0) || 1;

    let cumY = 0;
    const segments: CalculatedMekkoSegment[] = [];

    for (const seg of col.segments) {
      const fractionOfColumn = seg.value / colTotal;
      const startRatio = cumY / colTotal;
      cumY += seg.value;
      const endRatio = cumY / colTotal;

      segments.push({
        id: seg.id,
        label: seg.label,
        value: seg.value,
        fractionOfColumn,
        startRatio,
        endRatio,
        colorToken: seg.colorToken,
        format: seg.format,
      });
    }

    calculatedColumns.push({
      id: col.id,
      label: col.label,
      widthValue: col.widthValue,
      widthFraction,
      totalValue: colTotal,
      startWidthFraction,
      endWidthFraction,
      segments,
    });
  }

  return {
    spec,
    totalWidthBasis,
    columns: calculatedColumns,
  };
}

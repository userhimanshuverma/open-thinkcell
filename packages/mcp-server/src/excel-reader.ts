import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import ExcelJS from "exceljs";
import {
  type WaterfallSpec,
  type WaterfallStep,
  WaterfallSpecSchema,
  type MekkoSpec,
  MekkoSpecSchema,
  type GanttSpec,
  GanttSpecSchema,
} from "@open-thinkcell/contracts";

export interface ParsedA1Range {
  sheet?: string;
  startCol: number;
  startRow: number;
  endCol: number;
  endRow: number;
}

export function colLetterToNumber(col: string): number {
  let result = 0;
  const upper = col.toUpperCase();
  for (let i = 0; i < upper.length; i++) {
    result = result * 26 + (upper.charCodeAt(i) - 64);
  }
  return result;
}

export function colNumberToLetter(num: number): string {
  let temp = num;
  let letter = "";
  while (temp > 0) {
    const rem = (temp - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    temp = Math.floor((temp - 1) / 26);
  }
  return letter;
}

export function parseA1Range(a1: string): ParsedA1Range {
  let sheet: string | undefined;
  let rangePart = a1.trim();

  if (rangePart.includes("!")) {
    const parts = rangePart.split("!");
    sheet = parts[0].replace(/^['"]|['"]$/g, "");
    rangePart = parts[1];
  }

  const match = rangePart.match(/^([A-Za-z]+)(\d+)(?::([A-Za-z]+)(\d+))?$/);
  if (!match) {
    throw new Error(`Invalid A1 range format: "${a1}"`);
  }

  const startCol = colLetterToNumber(match[1]);
  const startRow = parseInt(match[2], 10);
  const endCol = match[3] ? colLetterToNumber(match[3]) : startCol;
  const endRow = match[4] ? parseInt(match[4], 10) : startRow;

  return {
    sheet,
    startCol: Math.min(startCol, endCol),
    startRow: Math.min(startRow, endRow),
    endCol: Math.max(startCol, endCol),
    endRow: Math.max(startRow, endRow),
  };
}

export function resolveCellValue(cell: ExcelJS.Cell): string | number | boolean | null {
  const val = cell.value;
  if (val === null || val === undefined) {
    return null;
  }

  if (typeof val === "object") {
    // Formula cell: { formula: string, result: any }
    if ("result" in val && val.result !== undefined && val.result !== null) {
      if (typeof val.result === "number" || typeof val.result === "string" || typeof val.result === "boolean") {
        return val.result;
      }
      return String(val.result);
    }
    // Rich text: { richText: [{ text: string }] }
    if ("richText" in val && Array.isArray(val.richText)) {
      return val.richText.map((rt) => rt.text).join("");
    }
    // Date:
    if (val instanceof Date) {
      return val.toISOString();
    }
    // Hyperlink or other object
    if ("text" in val && typeof val.text === "string") {
      return val.text;
    }
    return String(val);
  }

  return val;
}

export interface SheetInspection {
  name: string;
  id: number;
  rowCount: number;
  columnCount: number;
  headers: string[];
  previewRows: Array<Array<string | number | boolean | null>>;
}

export interface ExcelInspectionResult {
  filePath: string;
  sheets: SheetInspection[];
}

export async function inspectExcelWorkbook(
  filePath: string
): Promise<ExcelInspectionResult> {
  if (!existsSync(filePath)) {
    throw new Error(`Excel file not found at path: ${filePath}`);
  }

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);

  const sheets: SheetInspection[] = [];

  workbook.eachSheet((worksheet) => {
    const rowCount = worksheet.rowCount;
    const columnCount = worksheet.columnCount;
    const headers: string[] = [];
    const previewRows: Array<Array<string | number | boolean | null>> = [];

    if (rowCount > 0) {
      const firstRow = worksheet.getRow(1);
      firstRow.eachCell({ includeEmpty: true }, (cell) => {
        const val = resolveCellValue(cell);
        headers.push(val !== null ? String(val) : "");
      });
    }

    const maxPreview = Math.min(6, rowCount);
    for (let r = 2; r <= maxPreview; r++) {
      const row = worksheet.getRow(r);
      const rowVals: Array<string | number | boolean | null> = [];
      for (let c = 1; c <= Math.max(1, columnCount); c++) {
        rowVals.push(resolveCellValue(row.getCell(c)));
      }
      previewRows.push(rowVals);
    }

    sheets.push({
      name: worksheet.name,
      id: Number(worksheet.id),
      rowCount,
      columnCount,
      headers,
      previewRows,
    });
  });

  return {
    filePath,
    sheets,
  };
}

export interface ExcelRangeData {
  filePath: string;
  sheet: string;
  range: string;
  headers: string[];
  rows: Array<Array<string | number | boolean | null>>;
  dataHash: string;
}

export function computeRangeDataHash(
  sheet: string,
  range: string,
  headers: string[],
  rows: Array<Array<string | number | boolean | null>>
): string {
  const canonical = JSON.stringify({ sheet, range, headers, rows });
  return createHash("sha256").update(canonical).digest("hex");
}

export async function readExcelRange(
  filePath: string,
  sheetName: string,
  rangeA1: string
): Promise<ExcelRangeData> {
  if (!existsSync(filePath)) {
    throw new Error(`Excel file not found at path: ${filePath}`);
  }

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);

  const parsed = parseA1Range(rangeA1);
  const targetSheetName = parsed.sheet ?? sheetName;
  const worksheet = workbook.getWorksheet(targetSheetName);

  if (!worksheet) {
    throw new Error(`Worksheet "${targetSheetName}" not found in ${filePath}`);
  }

  const headers: string[] = [];
  const rows: Array<Array<string | number | boolean | null>> = [];

  const startRow = parsed.startRow;
  const endRow = parsed.endRow;
  const startCol = parsed.startCol;
  const endCol = parsed.endCol;

  // First row of range treated as headers
  const headerRow = worksheet.getRow(startRow);
  for (let c = startCol; c <= endCol; c++) {
    const val = resolveCellValue(headerRow.getCell(c));
    headers.push(val !== null ? String(val) : `Col_${c}`);
  }

  // Subsequent rows treated as data
  for (let r = startRow + 1; r <= endRow; r++) {
    const dataRow = worksheet.getRow(r);
    const rowVals: Array<string | number | boolean | null> = [];
    for (let c = startCol; c <= endCol; c++) {
      rowVals.push(resolveCellValue(dataRow.getCell(c)));
    }
    // Skip completely empty rows
    if (rowVals.some((v) => v !== null && v !== "")) {
      rows.push(rowVals);
    }
  }

  const dataHash = computeRangeDataHash(targetSheetName, rangeA1, headers, rows);

  return {
    filePath,
    sheet: targetSheetName,
    range: rangeA1,
    headers,
    rows,
    dataHash,
  };
}

export function buildWaterfallSpecFromRange(
  rangeData: ExcelRangeData,
  chartId?: string,
  overrides?: Partial<WaterfallSpec>
): WaterfallSpec {
  const steps: WaterfallStep[] = [];
  const { rows } = rangeData;

  if (rows.length === 0) {
    throw new Error(`No data rows found in range ${rangeData.range}`);
  }

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const label = String(row[0] ?? `Step ${i + 1}`);
    const rawVal = row[1];
    const numVal = typeof rawVal === "number" ? rawVal : parseFloat(String(rawVal ?? 0)) || 0;

    let kind: "start" | "delta" | "subtotal" | "total" = "delta";

    if (row[2] && typeof row[2] === "string") {
      const explicitKind = (row[2] as string).toLowerCase().trim();
      if (["start", "delta", "subtotal", "total"].includes(explicitKind)) {
        kind = explicitKind as "start" | "delta" | "subtotal" | "total";
      }
    } else if (i === 0) {
      kind = "start";
    } else if (i === rows.length - 1) {
      kind = "total";
    } else if (/subtotal|gross\s*profit|operating\s*income|ebitda|adj/i.test(label)) {
      kind = "subtotal";
    }

    const stepId = `step-${i + 1}-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

    if (kind === "start" || kind === "delta") {
      steps.push({
        id: stepId,
        label,
        kind,
        value: numVal,
      });
    } else {
      steps.push({
        id: stepId,
        label,
        kind,
        value: numVal,
      });
    }
  }

  const totalMode = overrides?.totalMode ?? "calculated";

  const rawSpec = {
    id: chartId ?? overrides?.id ?? `waterfall-${Date.now()}`,
    title: overrides?.title ?? `${rangeData.sheet} Waterfall`,
    subtitle: overrides?.subtitle,
    totalMode,
    steps: overrides?.steps ?? steps,
    annotations: overrides?.annotations ?? [],
    options: overrides?.options ?? {},
    metadata: {
      sourceSheet: rangeData.sheet,
      sourceRange: rangeData.range,
      dataHash: rangeData.dataHash,
      ...overrides?.metadata,
    },
  };

  return WaterfallSpecSchema.parse(rawSpec);
}

export function buildMekkoSpecFromRange(
  rangeData: ExcelRangeData,
  chartId?: string,
  overrides?: Partial<MekkoSpec>
): MekkoSpec {
  const { headers, rows } = rangeData;
  if (rows.length === 0 || headers.length < 2) {
    throw new Error(`Insufficient matrix data in range ${rangeData.range} for Mekko chart`);
  }

  // Column headers start from index 1 (index 0 is row category label e.g. "Segment")
  const columnLabels = headers.slice(1);
  const columnCount = columnLabels.length;

  // Initialize columns
  const columns = columnLabels.map((colLabel, cIdx) => {
    const colId = `col-${cIdx + 1}-${colLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    return {
      id: colId,
      label: colLabel,
      widthValue: 0,
      segments: [] as Array<{ id: string; label: string; value: number }>,
    };
  });

  for (let rIdx = 0; rIdx < rows.length; rIdx++) {
    const row = rows[rIdx];
    const segLabel = String(row[0] ?? `Segment ${rIdx + 1}`);

    for (let cIdx = 0; cIdx < columnCount; cIdx++) {
      const rawVal = row[cIdx + 1];
      const numVal = Math.max(0, typeof rawVal === "number" ? rawVal : parseFloat(String(rawVal ?? 0)) || 0);

      columns[cIdx].segments.push({
        id: `seg-${rIdx + 1}-${segLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        label: segLabel,
        value: numVal,
      });
      columns[cIdx].widthValue += numVal;
    }
  }

  // Ensure positive widthValue
  columns.forEach((col) => {
    if (col.widthValue <= 0) col.widthValue = 100;
  });

  const rawSpec = {
    id: chartId ?? overrides?.id ?? `mekko-${Date.now()}`,
    chartType: "mekko" as const,
    title: overrides?.title ?? `${rangeData.sheet} Market Share`,
    subtitle: overrides?.subtitle,
    columns: overrides?.columns ?? columns,
    options: overrides?.options ?? { mode: "100percent", columnGap: 4, showLabels: true },
    theme: overrides?.theme,
    metadata: {
      sourceSheet: rangeData.sheet,
      sourceRange: rangeData.range,
      dataHash: rangeData.dataHash,
      ...overrides?.metadata,
    },
  };

  return MekkoSpecSchema.parse(rawSpec);
}

export function buildGanttSpecFromRange(
  rangeData: ExcelRangeData,
  chartId?: string,
  overrides?: Partial<GanttSpec>
): GanttSpec {
  const { rows } = rangeData;
  if (rows.length === 0) {
    throw new Error(`No task rows found in range ${rangeData.range} for Gantt chart`);
  }

  const tasks: Array<{ id: string; label: string; start: number; end: number; progress?: number; category?: string }> = [];
  const milestones: Array<{ id: string; label: string; position: number }> = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rawLabel = String(row[0] ?? `Task ${i + 1}`);
    const startVal = Math.max(0, parseFloat(String(row[1] ?? 0)) || 0);
    const endVal = Math.max(startVal, parseFloat(String(row[2] ?? startVal)) || startVal);
    const progressVal = row[3] !== null && row[3] !== undefined ? parseFloat(String(row[3])) : undefined;
    const categoryVal = row[4] ? String(row[4]) : undefined;

    const isMilestone =
      /\[milestone\]|^ms-|^milestone/i.test(rawLabel) ||
      (startVal === endVal && (row[2] === null || row[2] === undefined));

    const cleanLabel = rawLabel.replace(/^\[milestone\]\s*/i, "");
    const id = `item-${i + 1}-${cleanLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

    if (isMilestone) {
      milestones.push({
        id,
        label: cleanLabel,
        position: startVal,
      });
    } else {
      tasks.push({
        id,
        label: cleanLabel,
        start: startVal,
        end: endVal,
        progress: typeof progressVal === "number" && !Number.isNaN(progressVal) ? Math.min(1, Math.max(0, progressVal)) : undefined,
        category: categoryVal,
      });
    }
  }

  // Ensure at least one task
  if (tasks.length === 0) {
    tasks.push({
      id: "task-1",
      label: "Initial Phase",
      start: 0,
      end: 10,
    });
  }

  const rawSpec = {
    id: chartId ?? overrides?.id ?? `gantt-${Date.now()}`,
    chartType: "gantt" as const,
    title: overrides?.title ?? `${rangeData.sheet} Schedule`,
    subtitle: overrides?.subtitle,
    tasks: overrides?.tasks ?? tasks,
    milestones: overrides?.milestones ?? milestones,
    dependencies: overrides?.dependencies ?? [],
    options: overrides?.options ?? { timeUnit: "weeks", rowHeight: 28 },
    theme: overrides?.theme,
    metadata: {
      sourceSheet: rangeData.sheet,
      sourceRange: rangeData.range,
      dataHash: rangeData.dataHash,
      ...overrides?.metadata,
    },
  };

  return GanttSpecSchema.parse(rawSpec);
}

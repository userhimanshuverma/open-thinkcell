import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import ExcelJS from "exceljs";
import {
  type WaterfallSpec,
  type WaterfallStep,
  WaterfallSpecSchema,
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

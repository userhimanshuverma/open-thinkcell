import {
  type WaterfallSpec,
  type WaterfallStep,
  type ChartLink,
  WaterfallSpecSchema,
  ChartLinkSchema,
} from "@open-thinkcell/contracts";

export type ExcelCellValue = string | number | boolean | null;

export interface ExcelRange {
  address: string;
  values: ExcelCellValue[][];
  rowCount: number;
  columnCount: number;
  load(properties: string | string[]): void;
}

export interface ExcelWorksheet {
  name: string;
  load(properties: string | string[]): void;
}

export interface ExcelWorkbook {
  worksheets?: {
    getActiveWorksheet(): ExcelWorksheet;
  };
  getSelectedRange(): ExcelRange;
}

export interface ExcelRequestContext {
  workbook: ExcelWorkbook;
  sync(): Promise<void>;
}

export type ExcelRunFunction = <T>(
  batch: (context: ExcelRequestContext) => Promise<T>
) => Promise<T>;

export interface SelectedExcelData {
  address: string;
  sheetName: string;
  values: ExcelCellValue[][];
}

export async function computeSha256(data: string): Promise<string> {
  // Uses Web Crypto API if available (browser / Office.js taskpane)
  if (typeof globalThis.crypto?.subtle?.digest === "function") {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const hashBuffer = await globalThis.crypto.subtle.digest("SHA-256", dataBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  // Fallback to node:crypto
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(data).digest("hex");
}

export async function readSelectedExcelRange(
  runFn: ExcelRunFunction
): Promise<SelectedExcelData> {
  return runFn(async (context) => {
    const range = context.workbook.getSelectedRange();
    range.load(["address", "values", "rowCount", "columnCount"]);

    let sheetName = "Sheet1";
    if (context.workbook.worksheets) {
      const activeWs = context.workbook.worksheets.getActiveWorksheet();
      activeWs.load(["name"]);
      await context.sync();
      sheetName = activeWs.name;
    } else {
      await context.sync();
    }

    return {
      address: range.address,
      sheetName,
      values: range.values,
    };
  });
}

export interface ExcelWaterfallResult {
  spec: WaterfallSpec;
  dataHash: string;
  link: ChartLink;
}

export async function buildWaterfallFromSelection(
  selection: SelectedExcelData,
  options?: {
    chartId?: string;
    title?: string;
    presentationPath?: string;
    slideId?: string;
  }
): Promise<ExcelWaterfallResult> {
  const { values, sheetName, address } = selection;

  if (!values || values.length < 2) {
    throw new Error(
      "Selected range must contain at least a header row and one data row."
    );
  }

  const canonicalData = JSON.stringify({ sheet: sheetName, range: address, values });
  const dataHash = await computeSha256(canonicalData);

  const steps: WaterfallStep[] = [];
  const dataRows = values.slice(1);

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i];
    const label = String(row[0] ?? `Step ${i + 1}`);
    const rawVal = row[1];
    const numVal =
      typeof rawVal === "number" ? rawVal : parseFloat(String(rawVal ?? 0)) || 0;

    let kind: "start" | "delta" | "subtotal" | "total" = "delta";

    if (row[2] && typeof row[2] === "string") {
      const explicit = (row[2] as string).toLowerCase().trim();
      if (["start", "delta", "subtotal", "total"].includes(explicit)) {
        kind = explicit as "start" | "delta" | "subtotal" | "total";
      }
    } else if (i === 0) {
      kind = "start";
    } else if (i === dataRows.length - 1) {
      kind = "total";
    } else if (/subtotal|gross\s*profit|operating\s*income|ebitda/i.test(label)) {
      kind = "subtotal";
    }

    const stepId = `step-${i + 1}-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    steps.push({
      id: stepId,
      label,
      kind,
      value: numVal,
    });
  }

  const chartId = options?.chartId ?? `waterfall-excel-${Date.now().toString(36)}`;
  const title = options?.title ?? `${sheetName} Waterfall`;

  const spec = WaterfallSpecSchema.parse({
    id: chartId,
    title,
    totalMode: "calculated",
    steps,
    annotations: [],
    options: {
      orientation: "vertical",
      showConnectors: true,
      showZeroLine: true,
      barPadding: 0.25,
    },
    metadata: {
      sourceSheet: sheetName,
      sourceRange: address,
      dataHash,
    },
  });

  const link = ChartLinkSchema.parse({
    id: `link-${chartId}`,
    source: {
      type: "linked_excel",
      worksheet: sheetName,
      range: address,
      dataHash,
      lastExtractedAt: new Date().toISOString(),
    },
    presentation: {
      presentationId: options?.presentationPath,
      slideId: options?.slideId,
      shapeId: `open-thinkcell:chart:${chartId}`,
    },
    chart: {
      chartType: "waterfall",
      specSnapshot: spec,
      version: 1,
    },
    sync: {
      status: "in_sync",
      autoSync: false,
      lastSyncedAt: new Date().toISOString(),
      pendingChanges: false,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  return {
    spec,
    dataHash,
    link,
  };
}

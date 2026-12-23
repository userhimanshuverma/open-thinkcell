import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { resolve } from "node:path";
import {
  copyFileSync,
  unlinkSync,
  existsSync,
  mkdirSync,
  rmSync,
} from "node:fs";
import ExcelJS from "exceljs";
import { ChartLinkSchema } from "@open-thinkcell/contracts";
import {
  parseA1Range,
  colLetterToNumber,
  colNumberToLetter,
  inspectExcelWorkbook,
  readExcelRange,
  buildWaterfallSpecFromRange,
  LinkCatalog,
  McpToolHandlers,
} from "@open-thinkcell/mcp-server";

describe("MCP Server: A1 Notation and Excel Utilities", () => {
  it("should convert column letters to numbers and back", () => {
    expect(colLetterToNumber("A")).toBe(1);
    expect(colLetterToNumber("Z")).toBe(26);
    expect(colLetterToNumber("AA")).toBe(27);
    expect(colNumberToLetter(1)).toBe("A");
    expect(colNumberToLetter(26)).toBe("Z");
    expect(colNumberToLetter(27)).toBe("AA");
  });

  it("should parse various A1 range formats correctly", () => {
    const r1 = parseA1Range("A1:C10");
    expect(r1.startCol).toBe(1);
    expect(r1.startRow).toBe(1);
    expect(r1.endCol).toBe(3);
    expect(r1.endRow).toBe(10);
    expect(r1.sheet).toBeUndefined();

    const r2 = parseA1Range("EBITDA!B2:D8");
    expect(r2.sheet).toBe("EBITDA");
    expect(r2.startCol).toBe(2);
    expect(r2.startRow).toBe(2);
    expect(r2.endCol).toBe(4);
    expect(r2.endRow).toBe(8);

    const r3 = parseA1Range("B5");
    expect(r3.startCol).toBe(2);
    expect(r3.startRow).toBe(5);
    expect(r3.endCol).toBe(2);
    expect(r3.endRow).toBe(5);
  });
});

describe("MCP Server: LinkCatalog (SQLite)", () => {
  it("should persist, query, and update ChartLink records in SQLite", () => {
    const catalog = new LinkCatalog({ dbPath: ":memory:" });

    const dummyLink = ChartLinkSchema.parse({
      id: "link-ebitda-01",
      source: {
        type: "linked_excel",
        workbookName: "financial-bridge.xlsx",
        worksheet: "EBITDA",
        range: "A1:C8",
        dataHash: "abc123hash",
      },
      presentation: {
        presentationId: "/path/to/board.pptx",
        slideId: "slide-1",
        shapeId: "open-thinkcell:chart:ebitda-chart",
      },
      chart: {
        chartType: "waterfall",
        version: 1,
        specSnapshot: {
          id: "ebitda-chart",
          totalMode: "calculated",
          steps: [
            { id: "s1", label: "Base", kind: "start", value: 100 },
          ],
        },
      },
      sync: {
        status: "in_sync",
      },
    });

    catalog.upsertLink(dummyLink, "/path/to/board.pptx");

    const retrieved = catalog.getLinkById("link-ebitda-01");
    expect(retrieved).not.toBeNull();
    expect(retrieved?.id).toBe("link-ebitda-01");
    expect(retrieved?.source.worksheet).toBe("EBITDA");

    const list = catalog.listLinks("/path/to/board.pptx");
    expect(list.length).toBe(1);

    catalog.updateSyncStatus("link-ebitda-01", "out_of_sync", "newHash789");
    const updated = catalog.getLinkById("link-ebitda-01");
    expect(updated?.sync.status).toBe("out_of_sync");
    expect(updated?.source.dataHash).toBe("newHash789");

    catalog.close();
  });
});

describe("MCP Server: Tool Handlers Integration", () => {
  const tempDir = resolve(__dirname, "../test-temp-mcp");
  const xlsxFixture = resolve(__dirname, "../fixtures/financial-bridge.xlsx");
  const tempXlsx = resolve(tempDir, "temp-financial-bridge.xlsx");
  const tempPptx = resolve(tempDir, "output-slide.pptx");
  let catalog: LinkCatalog;
  let handlers: McpToolHandlers;

  beforeEach(() => {
    mkdirSync(tempDir, { recursive: true });
    copyFileSync(xlsxFixture, tempXlsx);
    catalog = new LinkCatalog({ dbPath: ":memory:" });
    handlers = new McpToolHandlers(catalog);
  });

  afterEach(() => {
    catalog.close();
    if (existsSync(tempDir)) {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it("inspect_excel should inspect sheets, dimensions, headers, and preview rows", async () => {
    const res = await handlers.inspectExcel({ filePath: tempXlsx });
    expect(res.isError).toBe(false);
    if (!res.isError && "data" in res && res.data) {
      expect(res.data.sheets.length).toBe(2);
      const ebitdaSheet = res.data.sheets.find((s) => s.name === "EBITDA");
      expect(ebitdaSheet).toBeDefined();
      expect(ebitdaSheet?.headers).toEqual(["Step", "Amount", "Type"]);
      expect(ebitdaSheet?.rowCount).toBeGreaterThanOrEqual(8);
      expect(ebitdaSheet?.previewRows.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("inspect_excel should return structured error on missing file", async () => {
    const res = await handlers.inspectExcel({ filePath: resolve(tempDir, "non-existent.xlsx") });
    expect(res.isError).toBe(true);
    if (res.isError && "error" in res) {
      expect(res.error).toBe("FILE_NOT_FOUND");
    }
  });

  it("create_waterfall_slide should read range, generate PPTX, and store link", async () => {
    const res = await handlers.createWaterfallSlide({
      xlsxPath: tempXlsx,
      sheet: "EBITDA",
      range: "A1:C8",
      pptxPath: tempPptx,
      slideIndex: 0,
      specOverrides: {
        title: "Q4 EBITDA Bridge",
      },
    });

    expect(res.isError).toBe(false);
    if (!res.isError && "data" in res && res.data) {
      expect(res.data.success).toBe(true);
      expect(res.data.stepCount).toBe(7);
      expect(res.data.title).toBe("Q4 EBITDA Bridge");
      expect(res.data.dataHash).toBeDefined();

      expect(existsSync(tempPptx)).toBe(true);

      const links = handlers.listLinks({ pptxPath: tempPptx });
      expect(links.isError).toBe(false);
      if (!links.isError && "data" in links && links.data) {
        expect(links.data.length).toBe(1);
        expect(links.data[0].source.worksheet).toBe("EBITDA");
      }
    }
  });

  it("refresh_presentation should detect synced status and stale status upon Excel modification", async () => {
    // 1. Create slide first
    const createRes = await handlers.createWaterfallSlide({
      xlsxPath: tempXlsx,
      sheet: "EBITDA",
      range: "A1:C8",
      pptxPath: tempPptx,
    });
    expect(createRes.isError).toBe(false);

    // 2. Refresh immediately without edits -> status: "synced"
    const freshSync = await handlers.refreshPresentation({ pptxPath: tempPptx });
    expect(freshSync.isError).toBe(false);
    if (!freshSync.isError && "data" in freshSync && freshSync.data) {
      expect(freshSync.data.status).toBe("synced");
    }

    // 3. Mutate Excel workbook (simulate user updating numbers in Excel)
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(tempXlsx);
    const ws = wb.getWorksheet("EBITDA")!;
    ws.getCell("B3").value = 99.9; // update Volume Growth from 35.5 to 99.9
    await wb.xlsx.writeFile(tempXlsx);

    // 4. Refresh again -> status: "stale" (detects hash change)
    const staleSync = await handlers.refreshPresentation({ pptxPath: tempPptx });
    expect(staleSync.isError).toBe(false);
    if (!staleSync.isError && "data" in staleSync && staleSync.data) {
      expect(staleSync.data.status).toBe("stale");
      if ("previousHash" in staleSync.data && "currentHash" in staleSync.data) {
        expect(staleSync.data.previousHash).not.toBe(staleSync.data.currentHash);
      }
    }

    // 5. Delete Excel file -> status: "missing_source"
    unlinkSync(tempXlsx);
    const missingSync = await handlers.refreshPresentation({ pptxPath: tempPptx });
    expect(missingSync.isError).toBe(false);
    if (!missingSync.isError && "data" in missingSync && missingSync.data) {
      expect(missingSync.data.status).toBe("missing_source");
    }

    // 6. List links and verify normalized sync status
    const listRes = handlers.listLinks({ pptxPath: tempPptx });
    expect(listRes.isError).toBe(false);
    if (!listRes.isError && "data" in listRes && listRes.data) {
      expect(listRes.data[0].sync.status).toBe("missing_source");
    }
  });

  it("create_mekko_slide should read matrix range, render PPTX, and store ChartLink", async () => {
    // Write sample Mekko matrix to temporary Excel sheet
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(tempXlsx);
    const wsMekko = wb.addWorksheet("MekkoData");
    wsMekko.addRow(["Segment", "North America", "Europe", "APAC"]);
    wsMekko.addRow(["Enterprise", 60, 30, 50]);
    wsMekko.addRow(["MidMarket", 40, 35, 70]);
    wsMekko.addRow(["SMB", 20, 15, 80]);
    await wb.xlsx.writeFile(tempXlsx);

    const pptxMekko = resolve(tempDir, "mekko-slide.pptx");
    const res = await handlers.createMekkoSlide({
      xlsxPath: tempXlsx,
      sheet: "MekkoData",
      range: "A1:D4",
      pptxPath: pptxMekko,
      theme: "consulting-navy",
    });

    expect(res.isError).toBe(false);
    if (!res.isError && "data" in res && res.data) {
      expect(res.data.success).toBe(true);
      expect(res.data.chartType).toBe("mekko");
      expect(res.data.columnsCount).toBe(3);
      expect(existsSync(pptxMekko)).toBe(true);

      const links = handlers.listLinks({ pptxPath: pptxMekko });
      expect(links.isError).toBe(false);
      if (!links.isError && "data" in links && links.data) {
        expect(links.data[0].chart.chartType).toBe("mekko");
        expect(links.data[0].sync.status).toBe("synced");
      }
    }
  });

  it("create_gantt_slide should read task table, render PPTX with anchored milestones, and store ChartLink", async () => {
    // Write sample Gantt task table to temporary Excel sheet
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(tempXlsx);
    const wsGantt = wb.addWorksheet("GanttData");
    wsGantt.addRow(["Task", "Start", "End", "Progress", "Category"]);
    wsGantt.addRow(["Planning", 0, 3, 1.0, "Design"]);
    wsGantt.addRow(["Execution", 2, 8, 0.5, "Dev"]);
    wsGantt.addRow(["[Milestone] Launch Freeze", 8, 8, null, "Release"]);
    await wb.xlsx.writeFile(tempXlsx);

    const pptxGantt = resolve(tempDir, "gantt-slide.pptx");
    const res = await handlers.createGanttSlide({
      xlsxPath: tempXlsx,
      sheet: "GanttData",
      range: "A1:E4",
      pptxPath: pptxGantt,
      theme: "consulting-navy",
    });

    expect(res.isError).toBe(false);
    if (!res.isError && "data" in res && res.data) {
      expect(res.data.success).toBe(true);
      expect(res.data.chartType).toBe("gantt");
      expect(res.data.tasksCount).toBe(2);
      expect(res.data.milestonesCount).toBe(1);
      expect(existsSync(pptxGantt)).toBe(true);

      const links = handlers.listLinks({ pptxPath: pptxGantt });
      expect(links.isError).toBe(false);
      if (!links.isError && "data" in links && links.data) {
        expect(links.data[0].chart.chartType).toBe("gantt");
        expect(links.data[0].sync.status).toBe("synced");
      }
    }
  });
});

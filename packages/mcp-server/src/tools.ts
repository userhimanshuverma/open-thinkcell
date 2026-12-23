import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, dirname } from "node:path";
import { z } from "zod";
import {
  type ChartLink,
  type WaterfallSpec,
  type MekkoSpec,
  type GanttSpec,
  ChartLinkSchema,
  ThemePresetNameSchema,
  PaletteOverridesSchema,
  normalizeSyncStatus,
} from "@open-thinkcell/contracts";
import {
  buildSceneGraph,
  validateSceneGraph,
  buildMekkoSceneGraph,
  buildGanttSceneGraph,
} from "@open-thinkcell/core";
import {
  renderSceneGraphToPptxBuffer,
  extractPptxMetadata,
} from "@open-thinkcell/renderer-pptx";
import {
  inspectExcelWorkbook,
  readExcelRange,
  buildWaterfallSpecFromRange,
  buildMekkoSpecFromRange,
  buildGanttSpecFromRange,
} from "./excel-reader.js";
import { LinkCatalog } from "./link-catalog.js";

export const InspectExcelInputSchema = z.object({
  filePath: z.string().min(1).describe("Absolute or relative path to the .xlsx workbook"),
});
export type InspectExcelInput = z.infer<typeof InspectExcelInputSchema>;

export const CreateWaterfallSlideInputSchema = z.object({
  xlsxPath: z.string().min(1).describe("Path to the source Excel workbook (.xlsx)"),
  sheet: z.string().min(1).describe("Name of the worksheet containing the waterfall table"),
  range: z.string().min(1).describe("A1 range of the waterfall table (e.g. 'A1:C8')"),
  pptxPath: z.string().min(1).describe("Path where the presentation (.pptx) will be written"),
  slideIndex: z.number().int().nonnegative().optional().describe("0-based slide index"),
  theme: ThemePresetNameSchema.optional().describe("Named consulting theme preset: 'consulting-navy' | 'slate-minimal' | 'warm-editorial'"),
  paletteOverrides: PaletteOverridesSchema.optional().describe("Custom hex color overrides for primary, accent, positive, negative, etc."),
  showLegend: z.boolean().optional().describe("Toggle display of chart legend"),
  showGridlines: z.boolean().optional().describe("Toggle display of background gridlines"),
  barRadius: z.number().optional().describe("Corner radius of bars in points"),
  headerBand: z.boolean().optional().describe("Toggle consulting header band divider"),
  specOverrides: z.record(z.unknown()).optional().describe("Optional overrides for WaterfallSpec"),
});
export type CreateWaterfallSlideInput = z.infer<typeof CreateWaterfallSlideInputSchema>;

export const CreateMekkoSlideInputSchema = z.object({
  xlsxPath: z.string().min(1).describe("Path to source Excel (.xlsx) file"),
  sheet: z.string().min(1).describe("Worksheet name"),
  range: z.string().min(1).describe("A1 range of the market share matrix"),
  pptxPath: z.string().min(1).describe("Output .pptx presentation path"),
  slideIndex: z.number().int().nonnegative().optional().describe("0-based slide index"),
  theme: ThemePresetNameSchema.optional().describe("Named consulting theme preset"),
  paletteOverrides: PaletteOverridesSchema.optional().describe("Custom hex color overrides"),
});
export type CreateMekkoSlideInput = z.infer<typeof CreateMekkoSlideInputSchema>;

export const CreateGanttSlideInputSchema = z.object({
  xlsxPath: z.string().min(1).describe("Path to source Excel (.xlsx) file"),
  sheet: z.string().min(1).describe("Worksheet name"),
  range: z.string().min(1).describe("A1 range of the task timeline table"),
  pptxPath: z.string().min(1).describe("Output .pptx presentation path"),
  slideIndex: z.number().int().nonnegative().optional().describe("0-based slide index"),
  theme: ThemePresetNameSchema.optional().describe("Named consulting theme preset"),
  paletteOverrides: PaletteOverridesSchema.optional().describe("Custom hex color overrides"),
});
export type CreateGanttSlideInput = z.infer<typeof CreateGanttSlideInputSchema>;

export const RefreshPresentationInputSchema = z.object({
  pptxPath: z.string().min(1).describe("Path to the .pptx presentation to inspect and refresh"),
});
export type RefreshPresentationInput = z.infer<typeof RefreshPresentationInputSchema>;

export const ListLinksInputSchema = z.object({
  pptxPath: z.string().optional().describe("Optional path to filter links by presentation"),
});
export type ListLinksInput = z.infer<typeof ListLinksInputSchema>;

export class McpToolHandlers {
  constructor(private catalog: LinkCatalog) {}

  public async inspectExcel(input: InspectExcelInput) {
    if (!existsSync(input.filePath)) {
      return {
        isError: true,
        error: "FILE_NOT_FOUND",
        message: `Workbook not found at ${input.filePath}`,
      };
    }

    try {
      const result = await inspectExcelWorkbook(input.filePath);
      return {
        isError: false,
        data: result,
      };
    } catch (err) {
      return {
        isError: true,
        error: "WORKBOOK_READ_ERROR",
        message: err instanceof Error ? err.message : String(err),
      };
    }
  }

  public async createWaterfallSlide(input: CreateWaterfallSlideInput) {
    if (!existsSync(input.xlsxPath)) {
      return {
        isError: true,
        error: "FILE_NOT_FOUND",
        message: `Source Excel file not found at ${input.xlsxPath}`,
      };
    }

    try {
      const rangeData = await readExcelRange(input.xlsxPath, input.sheet, input.range);

      const themeConfig = {
        preset: input.theme ?? "consulting-navy",
        paletteOverrides: input.paletteOverrides,
        showLegend: input.showLegend,
        showGridlines: input.showGridlines,
        barRadius: input.barRadius,
        headerBand: input.headerBand,
      };

      const mergedOverrides = {
        ...input.specOverrides,
        options: {
          ...(input.specOverrides?.options as Record<string, unknown> | undefined),
          theme: themeConfig,
        },
      };

      const spec = buildWaterfallSpecFromRange(
        rangeData,
        typeof input.specOverrides?.id === "string" ? input.specOverrides.id : undefined,
        mergedOverrides as Partial<WaterfallSpec>
      );

      const scene = buildSceneGraph(spec);
      const validation = validateSceneGraph(scene);

      if (!validation.isValid) {
        return {
          isError: true,
          error: "SCENE_GRAPH_INVALID",
          message: `Scene graph validation failed: ${validation.errors.join("; ")}`,
        };
      }

      const pptxBuffer = await renderSceneGraphToPptxBuffer(scene, {
        chartId: spec.id,
        schemaVersion: "1.0",
        dataHash: rangeData.dataHash,
      });

      const pptxDir = dirname(input.pptxPath);
      if (!existsSync(pptxDir)) {
        mkdirSync(pptxDir, { recursive: true });
      }

      writeFileSync(input.pptxPath, pptxBuffer);

      const linkId = `link-${spec.id}`;
      const chartLink: ChartLink = ChartLinkSchema.parse({
        id: linkId,
        source: {
          type: "linked_excel",
          workbookName: input.xlsxPath,
          worksheet: input.sheet,
          range: input.range,
          dataHash: rangeData.dataHash,
          lastExtractedAt: new Date().toISOString(),
        },
        presentation: {
          presentationId: input.pptxPath,
          slideId: `slide-${(input.slideIndex ?? 0) + 1}`,
          shapeId: `open-thinkcell:chart:${spec.id}`,
          slideIndex: input.slideIndex ?? 0,
        },
        chart: {
          chartType: "waterfall",
          specSnapshot: spec,
          version: 1,
        },
        sync: {
          status: "synced",
          autoSync: false,
          lastSyncedAt: new Date().toISOString(),
          pendingChanges: false,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      this.catalog.upsertLink(chartLink, input.pptxPath);

      return {
        isError: false,
        data: {
          success: true,
          linkId,
          chartId: spec.id,
          chartType: "waterfall",
          pptxPath: input.pptxPath,
          dataHash: rangeData.dataHash,
          stepCount: spec.steps.length,
          title: spec.title,
        },
      };
    } catch (err) {
      return {
        isError: true,
        error: "CREATE_SLIDE_ERROR",
        message: err instanceof Error ? err.message : String(err),
      };
    }
  }

  public async createMekkoSlide(input: CreateMekkoSlideInput) {
    if (!existsSync(input.xlsxPath)) {
      return {
        isError: true,
        error: "FILE_NOT_FOUND",
        message: `Source Excel file not found at ${input.xlsxPath}`,
      };
    }

    try {
      const rangeData = await readExcelRange(input.xlsxPath, input.sheet, input.range);
      const spec = buildMekkoSpecFromRange(rangeData, undefined, {
        theme: {
          preset: input.theme ?? "consulting-navy",
          paletteOverrides: input.paletteOverrides,
        },
      });

      const scene = buildMekkoSceneGraph(spec);
      const validation = validateSceneGraph(scene);

      if (!validation.isValid) {
        return {
          isError: true,
          error: "SCENE_GRAPH_INVALID",
          message: `Mekko scene graph validation failed: ${validation.errors.join("; ")}`,
        };
      }

      const pptxBuffer = await renderSceneGraphToPptxBuffer(scene, {
        chartId: spec.id,
        schemaVersion: "1.0",
        dataHash: rangeData.dataHash,
      });

      const pptxDir = dirname(input.pptxPath);
      if (!existsSync(pptxDir)) {
        mkdirSync(pptxDir, { recursive: true });
      }

      writeFileSync(input.pptxPath, pptxBuffer);

      const linkId = `link-${spec.id}`;
      const chartLink: ChartLink = ChartLinkSchema.parse({
        id: linkId,
        source: {
          type: "linked_excel",
          workbookName: input.xlsxPath,
          worksheet: input.sheet,
          range: input.range,
          dataHash: rangeData.dataHash,
          lastExtractedAt: new Date().toISOString(),
        },
        presentation: {
          presentationId: input.pptxPath,
          slideId: `slide-${(input.slideIndex ?? 0) + 1}`,
          shapeId: `open-thinkcell:chart:${spec.id}`,
          slideIndex: input.slideIndex ?? 0,
        },
        chart: {
          chartType: "mekko",
          specSnapshot: spec,
          version: 1,
        },
        sync: {
          status: "synced",
          autoSync: false,
          lastSyncedAt: new Date().toISOString(),
          pendingChanges: false,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      this.catalog.upsertLink(chartLink, input.pptxPath);

      return {
        isError: false,
        data: {
          success: true,
          linkId,
          chartId: spec.id,
          chartType: "mekko",
          pptxPath: input.pptxPath,
          dataHash: rangeData.dataHash,
          columnsCount: spec.columns.length,
          title: spec.title,
        },
      };
    } catch (err) {
      return {
        isError: true,
        error: "CREATE_MEKKO_ERROR",
        message: err instanceof Error ? err.message : String(err),
      };
    }
  }

  public async createGanttSlide(input: CreateGanttSlideInput) {
    if (!existsSync(input.xlsxPath)) {
      return {
        isError: true,
        error: "FILE_NOT_FOUND",
        message: `Source Excel file not found at ${input.xlsxPath}`,
      };
    }

    try {
      const rangeData = await readExcelRange(input.xlsxPath, input.sheet, input.range);
      const spec = buildGanttSpecFromRange(rangeData, undefined, {
        theme: {
          preset: input.theme ?? "consulting-navy",
          paletteOverrides: input.paletteOverrides,
        },
      });

      const scene = buildGanttSceneGraph(spec);
      const validation = validateSceneGraph(scene);

      if (!validation.isValid) {
        return {
          isError: true,
          error: "SCENE_GRAPH_INVALID",
          message: `Gantt scene graph validation failed: ${validation.errors.join("; ")}`,
        };
      }

      const pptxBuffer = await renderSceneGraphToPptxBuffer(scene, {
        chartId: spec.id,
        schemaVersion: "1.0",
        dataHash: rangeData.dataHash,
      });

      const pptxDir = dirname(input.pptxPath);
      if (!existsSync(pptxDir)) {
        mkdirSync(pptxDir, { recursive: true });
      }

      writeFileSync(input.pptxPath, pptxBuffer);

      const linkId = `link-${spec.id}`;
      const chartLink: ChartLink = ChartLinkSchema.parse({
        id: linkId,
        source: {
          type: "linked_excel",
          workbookName: input.xlsxPath,
          worksheet: input.sheet,
          range: input.range,
          dataHash: rangeData.dataHash,
          lastExtractedAt: new Date().toISOString(),
        },
        presentation: {
          presentationId: input.pptxPath,
          slideId: `slide-${(input.slideIndex ?? 0) + 1}`,
          shapeId: `open-thinkcell:chart:${spec.id}`,
          slideIndex: input.slideIndex ?? 0,
        },
        chart: {
          chartType: "gantt",
          specSnapshot: spec,
          version: 1,
        },
        sync: {
          status: "synced",
          autoSync: false,
          lastSyncedAt: new Date().toISOString(),
          pendingChanges: false,
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      this.catalog.upsertLink(chartLink, input.pptxPath);

      return {
        isError: false,
        data: {
          success: true,
          linkId,
          chartId: spec.id,
          chartType: "gantt",
          pptxPath: input.pptxPath,
          dataHash: rangeData.dataHash,
          tasksCount: spec.tasks.length,
          milestonesCount: spec.milestones.length,
          title: spec.title,
        },
      };
    } catch (err) {
      return {
        isError: true,
        error: "CREATE_GANTT_ERROR",
        message: err instanceof Error ? err.message : String(err),
      };
    }
  }

  public async refreshPresentation(input: RefreshPresentationInput) {
    if (!existsSync(input.pptxPath)) {
      return {
        isError: true,
        error: "FILE_NOT_FOUND",
        message: `Presentation file not found at ${input.pptxPath}`,
      };
    }

    try {
      const pptxBuffer = readFileSync(input.pptxPath);
      const meta = await extractPptxMetadata(pptxBuffer);

      if (!meta) {
        return {
          isError: false,
          data: {
            status: "no_linked_charts",
            pptxPath: input.pptxPath,
            message: "No embedded open-thinkcell chart metadata found in presentation",
          },
        };
      }

      const link =
        this.catalog.getLinkByChartId(meta.chartId, input.pptxPath) ??
        this.catalog.getLinkByChartId(meta.chartId);

      if (!link) {
        return {
          isError: false,
          data: {
            status: "untracked_link",
            chartId: meta.chartId,
            pptxPath: input.pptxPath,
            message: "Chart is tagged in PPTX but has no local link catalog entry",
          },
        };
      }

      if (link.source.type === "manual" || link.source.type === "excel_snapshot") {
        return {
          isError: false,
          data: {
            status: "detached",
            chartId: meta.chartId,
            sourceType: link.source.type,
            message: `Chart is in ${link.source.type} mode and does not track live changes.`,
          },
        };
      }

      const workbookPath = link.source.workbookName;
      if (!workbookPath || !existsSync(workbookPath)) {
        this.catalog.updateSyncStatus(link.id, "missing_source");
        return {
          isError: false,
          data: {
            status: "missing_source",
            chartId: meta.chartId,
            workbookPath,
            message: `Linked workbook "${workbookPath}" cannot be accessed or does not exist`,
          },
        };
      }

      const sheet = link.source.worksheet ?? "Sheet1";
      const range = link.source.range ?? "A1:C10";
      const currentRangeData = await readExcelRange(workbookPath, sheet, range);

      const previousHash = link.source.dataHash;
      const currentHash = currentRangeData.dataHash;

      if (previousHash === currentHash) {
        this.catalog.updateSyncStatus(link.id, "synced");
        return {
          isError: false,
          data: {
            status: "synced",
            chartId: meta.chartId,
            dataHash: currentHash,
            message: "Chart is up to date with Excel source data.",
          },
        };
      }

      this.catalog.updateSyncStatus(link.id, "stale");
      return {
        isError: false,
        data: {
          status: "stale",
          chartId: meta.chartId,
          previousHash,
          currentHash,
          message: "Excel source data has changed. Presentation chart is stale.",
        },
      };
    } catch (err) {
      return {
        isError: true,
        error: "REFRESH_ERROR",
        message: err instanceof Error ? err.message : String(err),
      };
    }
  }

  public listLinks(input: ListLinksInput) {
    try {
      const links = this.catalog.listLinks(input.pptxPath);
      const normalized = links.map((link) => ({
        ...link,
        sync: {
          ...link.sync,
          status: normalizeSyncStatus(link.sync.status),
        },
      }));
      return {
        isError: false,
        data: normalized,
      };
    } catch (err) {
      return {
        isError: true,
        error: "LIST_LINKS_ERROR",
        message: err instanceof Error ? err.message : String(err),
      };
    }
  }
}

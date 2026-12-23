import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { LinkCatalog } from "./link-catalog.js";
import { McpToolHandlers } from "./tools.js";

export function createOpenThinkCellMcpServer(options?: { catalog?: LinkCatalog }) {
  const catalog = options?.catalog ?? new LinkCatalog();
  const handlers = new McpToolHandlers(catalog);

  const server = new McpServer({
    name: "open-thinkcell",
    version: "0.1.0",
  });

  server.tool(
    "inspect_excel",
    "Inspect sheets, dimensions, headers, and preview data rows of an Excel workbook (.xlsx)",
    {
      filePath: z.string().describe("Path to the Excel workbook (.xlsx)"),
    },
    async ({ filePath }) => {
      const result = await handlers.inspectExcel({ filePath });
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        isError: result.isError,
      };
    }
  );

  server.tool(
    "create_waterfall_slide",
    "Read an Excel range, build a waterfall chart, validate SceneGraph, render PowerPoint slide (.pptx), and register link",
    {
      xlsxPath: z.string().describe("Path to source Excel (.xlsx) file"),
      sheet: z.string().describe("Sheet name"),
      range: z.string().describe("Cell range in A1 notation (e.g. 'A1:C8')"),
      pptxPath: z.string().describe("Output .pptx presentation path"),
      slideIndex: z.number().optional().describe("0-based slide index"),
      specOverrides: z.record(z.unknown()).optional().describe("Optional WaterfallSpec overrides"),
    },
    async (args) => {
      const result = await handlers.createWaterfallSlide(args);
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        isError: result.isError,
      };
    }
  );

  server.tool(
    "refresh_presentation",
    "Check linked charts in a PowerPoint presentation (.pptx) against current Excel source dataHash",
    {
      pptxPath: z.string().describe("Path to the .pptx presentation to refresh"),
    },
    async ({ pptxPath }) => {
      const result = await handlers.refreshPresentation({ pptxPath });
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        isError: result.isError,
      };
    }
  );

  server.tool(
    "list_links",
    "List stored ChartLink records tracking Excel source ranges and PowerPoint chart targets",
    {
      pptxPath: z.string().optional().describe("Optional path to filter by presentation"),
    },
    async ({ pptxPath }) => {
      const result = handlers.listLinks({ pptxPath });
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        isError: result.isError,
      };
    }
  );

  return { server, catalog, handlers };
}

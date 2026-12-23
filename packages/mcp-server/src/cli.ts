#!/usr/bin/env node
import { fileURLToPath } from "node:url";
import { createOpenThinkCellMcpServer } from "./server.js";
import { startStdioServer } from "./transports/stdio.js";
import { startHttpServer } from "./transports/http.js";

export async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const transportArg =
    args.find((a) => a.startsWith("--transport="))?.split("=")[1] ??
    (args.includes("--http") ? "http" : "stdio");

  const portArg = args.find((a) => a.startsWith("--port="))?.split("=")[1] ?? "3100";
  const port = parseInt(portArg, 10) || 3100;

  const { server } = createOpenThinkCellMcpServer();

  if (transportArg === "http") {
    await startHttpServer(server, { port });
  } else {
    await startStdioServer(server);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((err) => {
    console.error("Fatal error in Open-ThinkCell MCP server:", err);
    process.exit(1);
  });
}

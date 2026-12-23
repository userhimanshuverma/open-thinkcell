import { defineConfig } from "vitest/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@open-thinkcell/contracts": path.resolve(__dirname, "packages/contracts/src/index.ts"),
      "@open-thinkcell/core": path.resolve(__dirname, "packages/core/src/index.ts"),
      "@open-thinkcell/renderer-svg": path.resolve(__dirname, "packages/renderers/svg/src/index.ts"),
      "@open-thinkcell/renderer-pptx": path.resolve(__dirname, "packages/renderers/pptx/src/index.ts"),
      "@open-thinkcell/mcp-server": path.resolve(__dirname, "packages/mcp-server/src/index.ts"),
    },
  },
  test: {
    globals: true,
    environment: "node",
    include: ["tests/**/*.test.ts", "packages/**/*.test.ts"],
  },
});

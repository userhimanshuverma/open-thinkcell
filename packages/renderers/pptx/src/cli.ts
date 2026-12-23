import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { resolve, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import {
  WaterfallSpecSchema,
  MekkoSpecSchema,
  GanttSpecSchema,
  type SceneGraph,
} from "@open-thinkcell/contracts";
import {
  buildSceneGraph,
  buildMekkoSceneGraph,
  buildGanttSceneGraph,
  validateSceneGraph,
} from "@open-thinkcell/core";
import { renderSceneGraphToPptxBuffer } from "./pptx-renderer.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export async function renderPptxFixtures(
  fixturesDir?: string,
  outputDir?: string
): Promise<{ fixture: string; outputPath: string; sizeBytes: number }[]> {
  const resolvedFixtures =
    fixturesDir ?? resolve(__dirname, "../../../../fixtures");
  const resolvedOutput =
    outputDir ?? resolve(__dirname, "../../../../artifacts/pptx");

  mkdirSync(resolvedOutput, { recursive: true });

  const files = readdirSync(resolvedFixtures).filter((f) => f.endsWith(".json"));
  const results: { fixture: string; outputPath: string; sizeBytes: number }[] = [];

  for (const file of files) {
    const inputPath = resolve(resolvedFixtures, file);
    const raw = JSON.parse(readFileSync(inputPath, "utf-8")) as { chartType?: string; id: string };

    let scene: SceneGraph;
    let chartId = raw.id;

    if (raw.chartType === "mekko") {
      const spec = MekkoSpecSchema.parse(raw);
      chartId = spec.id;
      scene = buildMekkoSceneGraph(spec);
    } else if (raw.chartType === "gantt") {
      const spec = GanttSpecSchema.parse(raw);
      chartId = spec.id;
      scene = buildGanttSceneGraph(spec);
    } else {
      const spec = WaterfallSpecSchema.parse(raw);
      chartId = spec.id;
      scene = buildSceneGraph(spec);
    }

    const validation = validateSceneGraph(scene);
    if (!validation.isValid) {
      throw new Error(
        `Validation failed for fixture ${file}: ${validation.errors.join(", ")}`
      );
    }

    const pptxBuffer = await renderSceneGraphToPptxBuffer(scene, {
      chartId,
      schemaVersion: "1.0",
      dataHash: `hash-${chartId}`,
    });

    const outFile = `${basename(file, ".json")}.pptx`;
    const outputPath = resolve(resolvedOutput, outFile);

    writeFileSync(outputPath, pptxBuffer);
    results.push({
      fixture: file,
      outputPath,
      sizeBytes: pptxBuffer.length,
    });
  }

  return results;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  console.log("Rendering waterfall fixtures to PPTX...");
  renderPptxFixtures()
    .then((rendered) => {
      for (const r of rendered) {
        console.log(`Rendered ${r.fixture} -> ${r.outputPath} (${r.sizeBytes} bytes)`);
      }
      console.log("PPTX rendering complete.");
    })
    .catch((err) => {
      console.error("Error rendering PPTX fixtures:", err);
      process.exit(1);
    });
}

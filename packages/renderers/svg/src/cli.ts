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
import { renderSceneGraphToSvg } from "./svg-renderer.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export function renderFixtures(
  fixturesDir?: string,
  outputDir?: string
): { fixture: string; outputPath: string; sizeBytes: number }[] {
  const resolvedFixtures =
    fixturesDir ?? resolve(__dirname, "../../../../fixtures");
  const resolvedOutput =
    outputDir ?? resolve(__dirname, "../../../../artifacts/svg");

  mkdirSync(resolvedOutput, { recursive: true });

  const files = readdirSync(resolvedFixtures).filter((f) => f.endsWith(".json"));
  const results: { fixture: string; outputPath: string; sizeBytes: number }[] = [];

  for (const file of files) {
    const inputPath = resolve(resolvedFixtures, file);
    const raw = JSON.parse(readFileSync(inputPath, "utf-8")) as { chartType?: string };

    let scene: SceneGraph;

    if (raw.chartType === "mekko") {
      const spec = MekkoSpecSchema.parse(raw);
      scene = buildMekkoSceneGraph(spec);
    } else if (raw.chartType === "gantt") {
      const spec = GanttSpecSchema.parse(raw);
      scene = buildGanttSceneGraph(spec);
    } else {
      const spec = WaterfallSpecSchema.parse(raw);
      scene = buildSceneGraph(spec);
    }

    const validation = validateSceneGraph(scene);
    if (!validation.isValid) {
      throw new Error(
        `Validation failed for fixture ${file}: ${validation.errors.join(", ")}`
      );
    }

    const svg = renderSceneGraphToSvg(scene, { pretty: true, includeXmlHeader: true });
    const outFile = `${basename(file, ".json")}.svg`;
    const outputPath = resolve(resolvedOutput, outFile);

    writeFileSync(outputPath, svg, "utf-8");
    results.push({
      fixture: file,
      outputPath,
      sizeBytes: Buffer.byteLength(svg, "utf-8"),
    });
  }

  return results;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  console.log("Rendering waterfall fixtures to SVG...");
  const rendered = renderFixtures();
  for (const r of rendered) {
    console.log(`Rendered ${r.fixture} -> ${r.outputPath} (${r.sizeBytes} bytes)`);
  }
  console.log("Rendering complete.");
}

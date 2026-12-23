import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import JSZip from "jszip";
import {
  WaterfallSpecSchema,
  type SceneGraph,
} from "@open-thinkcell/contracts";
import { buildSceneGraph } from "@open-thinkcell/core";
import {
  renderSceneGraphToPptxBuffer,
  extractPptxMetadata,
  ptToIn,
  toPptxColor,
  escapeXmlAttribute,
  renderPptxFixtures,
} from "@open-thinkcell/renderer-pptx";

describe("PPTX Renderer: Utilities", () => {
  it("should accurately convert points to inches (1 pt = 1/72 in)", () => {
    expect(ptToIn(72)).toBe(1);
    expect(ptToIn(720)).toBe(10);
    expect(ptToIn(405)).toBe(5.625);
    expect(ptToIn(0)).toBe(0);
  });

  it("should normalize color strings for PPTX", () => {
    expect(toPptxColor("#2563EB")).toBe("2563EB");
    expect(toPptxColor("16A34A")).toBe("16A34A");
    expect(toPptxColor("  #DC2626  ")).toBe("DC2626");
    expect(toPptxColor()).toBe("2563EB");
  });

  it("should escape XML attribute values", () => {
    expect(escapeXmlAttribute('chart "A" & \'B\' <C>')).toBe(
      "chart &quot;A&quot; &amp; &apos;B&apos; &lt;C&gt;"
    );
  });
});

describe("PPTX Renderer: Buffer Generation & OOXML Post-Processing", () => {
  it("should generate a valid PPTX zip archive with OOXML metadata", async () => {
    const scene: SceneGraph = {
      version: "1.0",
      canvas: { width: 720, height: 405, unit: "points" },
      root: {
        id: "root-group",
        role: "container",
        type: "group",
        geometry: {},
        style: {},
        metadata: { chartId: "test-pptx-chart" },
        children: [
          {
            id: "rect-1",
            role: "column",
            type: "rect",
            geometry: { x: 50, y: 100, width: 80, height: 200, rx: 2 },
            style: { fill: "#2563EB" },
            metadata: { stepId: "step-start" },
          },
          {
            id: "line-1",
            role: "connector",
            type: "line",
            geometry: { x1: 130, y1: 100, x2: 170, y2: 100 },
            style: { stroke: "#9CA3AF", strokeDasharray: "3,3" },
            metadata: {},
          },
          {
            id: "text-1",
            role: "label",
            type: "text",
            text: "Revenue Walk",
            geometry: { x: 90, y: 80 },
            style: { fontSize: 14, fontWeight: "bold", fill: "#1F2937" },
            metadata: { targetStepId: "step-start" },
          },
          {
            id: "arrow-1",
            role: "annotation",
            type: "arrow",
            geometry: { x1: 50, y1: 50, x2: 250, y2: 50, arrowStyle: "single" },
            style: { stroke: "#2563EB" },
            metadata: { annotationId: "ann-cagr" },
          },
        ],
      },
      metadata: { chartId: "test-pptx-chart" },
    };

    const buffer = await renderSceneGraphToPptxBuffer(scene, {
      chartId: "test-pptx-chart",
      schemaVersion: "1.0",
      dataHash: "hash-123456",
    });

    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(buffer.length).toBeGreaterThan(5000);

    // ZIP magic bytes: PK\x03\x04
    expect(buffer[0]).toBe(0x50);
    expect(buffer[1]).toBe(0x4b);
    expect(buffer[2]).toBe(0x03);
    expect(buffer[3]).toBe(0x04);

    const zip = await JSZip.loadAsync(buffer);
    expect(zip.file("[Content_Types].xml")).toBeDefined();
    expect(zip.file("ppt/presentation.xml")).toBeDefined();
    expect(zip.file("ppt/slides/slide1.xml")).toBeDefined();

    // Verify dedicated metadata manifest injected into the ZIP archive
    const manifestFile = zip.file("ppt/open-thinkcell/metadata.json");
    expect(manifestFile).toBeDefined();

    if (manifestFile) {
      const manifest = JSON.parse(await manifestFile.async("string"));
      expect(manifest.chartId).toBe("test-pptx-chart");
      expect(manifest.schemaVersion).toBe("1.0");
      expect(manifest.dataHash).toBe("hash-123456");
      expect(manifest.canvas.width).toBe(720);
      expect(manifest.canvas.height).toBe(405);
      expect(manifest.shapes.length).toBeGreaterThanOrEqual(4);
    }

    // Verify slide1.xml contains shape tagging
    const slideXml = await zip.file("ppt/slides/slide1.xml")!.async("string");
    expect(slideXml).toContain("open-thinkcell:chart:test-pptx-chart");
    expect(slideXml).toContain("step-start");

    // Verify [Content_Types].xml registers json extension
    const ctXml = await zip.file("[Content_Types].xml")!.async("string");
    expect(ctXml).toContain('Extension="json"');
    expect(ctXml).toContain('ContentType="application/json"');

    // Round-trip metadata extraction check
    const extracted = await extractPptxMetadata(buffer);
    expect(extracted).not.toBeNull();
    expect(extracted?.chartId).toBe("test-pptx-chart");
    expect(extracted?.dataHash).toBe("hash-123456");
  });

  it("should ensure all p:cNvPr tags are strictly valid OOXML without duplicate or broken attributes", async () => {
    const scene: SceneGraph = {
      version: "1.0",
      canvas: { width: 720, height: 405, unit: "points" },
      root: {
        id: "root-group",
        role: "container",
        type: "group",
        geometry: {},
        style: {},
        metadata: { chartId: "schema-test-chart" },
        children: [
          {
            id: "col-rect-1",
            role: "column",
            type: "rect",
            geometry: { x: 40, y: 50, width: 60, height: 100 },
            style: { fill: "#2563EB" },
            metadata: { stepId: "step-1" },
          },
          {
            id: "label-text-1",
            role: "label",
            type: "text",
            text: "Sales & EBITDA Walk",
            geometry: { x: 70, y: 40 },
            style: { fontSize: 11, fill: "#1F2937" },
            metadata: { targetStepId: "step-1" },
          },
        ],
      },
      metadata: { chartId: "schema-test-chart" },
    };

    const buffer = await renderSceneGraphToPptxBuffer(scene, {
      chartId: "schema-test-chart",
      schemaVersion: "1.0",
      dataHash: "hash-strict-ooxml",
    });

    const zip = await JSZip.loadAsync(buffer);
    const slideXml = await zip.file("ppt/slides/slide1.xml")!.async("string");

    // Extract all p:cNvPr tags
    const cNvPrTags = slideXml.match(/<p:cNvPr[^>]*>/g) ?? [];
    expect(cNvPrTags.length).toBeGreaterThan(0);

    for (const tag of cNvPrTags) {
      // 1. Must have exactly one id="..." attribute
      const idMatches = tag.match(/\bid="[^"]*"/g) ?? [];
      expect(idMatches.length).toBe(1);

      // 2. Must have at most one name="..." attribute
      const nameMatches = tag.match(/\bname="[^"]*"/g) ?? [];
      expect(nameMatches.length).toBeLessThanOrEqual(1);

      // 3. Must have at most one descr="..." attribute
      const descrMatches = tag.match(/\bdescr="[^"]*"/g) ?? [];
      expect(descrMatches.length).toBeLessThanOrEqual(1);

      // 4. No unescaped angle brackets inside attribute values
      expect(tag).not.toMatch(/="[^"]*<[^"]*"/);
      expect(tag).not.toMatch(/="[^"]*>[^"]*"/);

      // 5. No unescaped double quotes inside attribute values
      const withoutEscapedQuotes = tag.replace(/&quot;/g, "");
      const quoteCount = (withoutEscapedQuotes.match(/"/g) ?? []).length;
      expect(quoteCount % 2).toBe(0); // All attribute quotes must be balanced pairs
    }
  });

  it("should render all waterfall fixtures to PPTX artifacts with correct metadata", async () => {
    const fixturesDir = resolve(__dirname, "../fixtures");
    const artifactsDir = resolve(__dirname, "../artifacts/pptx");

    const results = await renderPptxFixtures(fixturesDir, artifactsDir);
    expect(results.length).toBe(3);

    for (const res of results) {
      expect(existsSync(res.outputPath)).toBe(true);
      expect(res.sizeBytes).toBeGreaterThan(10000);

      const buffer = readFileSync(res.outputPath);
      const meta = await extractPptxMetadata(buffer);
      expect(meta).not.toBeNull();
      expect(meta?.chartId).toBeDefined();
      expect(meta?.shapes.length).toBeGreaterThan(10);

      const zip = await JSZip.loadAsync(buffer);
      const slideXml = await zip.file("ppt/slides/slide1.xml")!.async("string");
      expect(slideXml).toContain(`open-thinkcell:chart:${meta?.chartId}`);
    }
  });
});

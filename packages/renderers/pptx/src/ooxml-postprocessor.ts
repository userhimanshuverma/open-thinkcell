import JSZip from "jszip";

export interface PptxNodeMetadataEntry {
  id: string;
  role: string;
  stepId?: string;
  annotationId?: string;
  group?: string;
}

export interface PptxChartMetadata {
  chartId: string;
  schemaVersion: string;
  dataHash?: string;
  generatedAt: string;
  canvas: { width: number; height: number; unit: "points" };
  nodeCount: number;
  shapes: PptxNodeMetadataEntry[];
}

export function escapeXmlAttribute(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function postProcessPptxBuffer(
  pptxBuffer: Buffer | Uint8Array,
  metadata: PptxChartMetadata
): Promise<Buffer> {
  const zip = await JSZip.loadAsync(pptxBuffer);

  // 1. Inject dedicated Open-ThinkCell manifest in the zip archive
  const manifestJson = JSON.stringify(metadata, null, 2);
  zip.file("ppt/open-thinkcell/metadata.json", manifestJson);

  // 2. Locate slide XML files (e.g. ppt/slides/slide1.xml) and tag root and shapes
  const slideFile = zip.file("ppt/slides/slide1.xml");
  if (slideFile) {
    let slideXml = await slideFile.async("string");

    // Tag the root group container / slide shape tree non-visual properties
    const rootMetadataJson = JSON.stringify({
      chartId: metadata.chartId,
      schemaVersion: metadata.schemaVersion,
      dataHash: metadata.dataHash,
      generator: "open-thinkcell",
    });
    const rootDescr = escapeXmlAttribute(rootMetadataJson);
    const rootName = escapeXmlAttribute(`open-thinkcell:chart:${metadata.chartId}`);

    // Replace slide root group cNvPr
    slideXml = slideXml.replace(
      /<p:cNvPr id="1" name="[^"]*"\/>/,
      `<p:cNvPr id="1" name="${rootName}" descr="${rootDescr}"/>`
    );

    // Also update individual shape cNvPr elements if matching shapes exist
    // pptxgenjs produces `<p:cNvPr id="X" name="Shape Y">` or similar
    let shapeIndex = 0;
    slideXml = slideXml.replace(
      /<p:cNvPr id="(\d+)" name="([^"]*)"([^>]*)>/g,
      (match, id, oldName, rest) => {
        if (id === "1") return match; // skip slide root

        const nodeMeta = metadata.shapes[shapeIndex];
        shapeIndex++;

        if (!nodeMeta) return match;

        const nodeDescr = escapeXmlAttribute(
          JSON.stringify({
            id: nodeMeta.id,
            role: nodeMeta.role,
            stepId: nodeMeta.stepId,
            annotationId: nodeMeta.annotationId,
          })
        );
        const nodeName = escapeXmlAttribute(nodeMeta.id);

        return `<p:cNvPr id="${id}" name="${nodeName}" descr="${nodeDescr}"${rest}>`;
      }
    );

    zip.file("ppt/slides/slide1.xml", slideXml);
  }

  const outputUint8Array = await zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });

  return Buffer.from(outputUint8Array);
}

export async function extractPptxMetadata(
  pptxBuffer: Buffer | Uint8Array
): Promise<PptxChartMetadata | null> {
  try {
    const zip = await JSZip.loadAsync(pptxBuffer);

    // Try reading dedicated manifest first
    const manifestFile = zip.file("ppt/open-thinkcell/metadata.json");
    if (manifestFile) {
      const content = await manifestFile.async("string");
      return JSON.parse(content) as PptxChartMetadata;
    }

    // Fallback: parse slide1.xml root cNvPr
    const slideFile = zip.file("ppt/slides/slide1.xml");
    if (slideFile) {
      const slideXml = await slideFile.async("string");
      const match = slideXml.match(/<p:cNvPr id="1" [^>]*descr="([^"]*)"/);
      if (match && match[1]) {
        const decoded = match[1]
          .replace(/&quot;/g, '"')
          .replace(/&apos;/g, "'")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&amp;/g, "&");
        const parsed = JSON.parse(decoded) as { chartId: string; schemaVersion: string; dataHash?: string };
        return {
          chartId: parsed.chartId,
          schemaVersion: parsed.schemaVersion,
          dataHash: parsed.dataHash,
          generatedAt: "",
          canvas: { width: 720, height: 405, unit: "points" },
          nodeCount: 0,
          shapes: [],
        };
      }
    }

    return null;
  } catch {
    return null;
  }
}

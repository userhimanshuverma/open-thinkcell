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
    .replace(/'/g, "&apos;")
    .replace(/\r/g, "&#13;")
    .replace(/\n/g, "&#10;")
    .replace(/\t/g, "&#9;");
}

export async function postProcessPptxBuffer(
  pptxBuffer: Buffer | Uint8Array,
  metadata: PptxChartMetadata
): Promise<Buffer> {
  const zip = await JSZip.loadAsync(pptxBuffer);

  // 1. Inject dedicated Open-ThinkCell manifest in the zip archive
  const manifestJson = JSON.stringify(metadata, null, 2);
  zip.file("ppt/open-thinkcell/metadata.json", manifestJson);

  // 2. Ensure [Content_Types].xml registers the json extension so OPC packages pass strict validation
  const contentTypesFile = zip.file("[Content_Types].xml");
  if (contentTypesFile) {
    let ctXml = await contentTypesFile.async("string");
    if (!ctXml.includes('Extension="json"')) {
      ctXml = ctXml.replace(
        "</Types>",
        '<Default Extension="json" ContentType="application/json"/></Types>'
      );
      zip.file("[Content_Types].xml", ctXml);
    }
  }

  // 3. Locate all slide XML files (ppt/slides/slide*.xml)
  const slideFiles = Object.keys(zip.files).filter((f) =>
    /^ppt\/slides\/slide\d+\.xml$/.test(f)
  );

  for (const slidePath of slideFiles) {
    const slideFile = zip.file(slidePath);
    if (!slideFile) continue;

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

    // Replace slide root group cNvPr cleanly without duplicate attributes
    slideXml = slideXml.replace(
      /<p:cNvPr\s+id="1"[^>]*\/>|<p:cNvPr\s+id="1"[^>]*><\/p:cNvPr>/,
      `<p:cNvPr id="1" name="${rootName}" descr="${rootDescr}"/>`
    );

    // Update individual shape cNvPr elements with strict 1-to-1 leaf shape matching
    let shapeIndex = 0;
    slideXml = slideXml.replace(
      /(<p:cNvPr\s+id="(\d+)"[^>]*>[\s\S]*?<\/p:cNvPr>|<p:cNvPr\s+id="(\d+)"[^>]*\/>)/g,
      (fullMatch, _p1, idWithClose, idSelfClose) => {
        const id = idWithClose ?? idSelfClose;
        if (id === "1") return fullMatch; // root group handled above

        const nodeMeta = metadata.shapes[shapeIndex];
        shapeIndex++;

        if (!nodeMeta) return fullMatch;

        const nodeDescr = JSON.stringify({
          id: nodeMeta.id,
          role: nodeMeta.role,
          stepId: nodeMeta.stepId,
          annotationId: nodeMeta.annotationId,
        });

        // Strip any existing name or descr attributes from the tag to avoid duplicates
        let updatedTag = fullMatch
          .replace(/\s+name="[^"]*"/g, "")
          .replace(/\s+descr="[^"]*"/g, "");

        const nameAttr = `name="${escapeXmlAttribute(nodeMeta.id)}"`;
        const descrAttr = `descr="${escapeXmlAttribute(nodeDescr)}"`;

        // Re-inject id, name, descr cleanly
        updatedTag = updatedTag.replace(
          /<p:cNvPr\s+id="\d+"/,
          `<p:cNvPr id="${id}" ${nameAttr} ${descrAttr}`
        );

        return updatedTag;
      }
    );

    zip.file(slidePath, slideXml);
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

    // Fallback: parse slide XML root cNvPr
    const slideFiles = Object.keys(zip.files).filter((f) =>
      /^ppt\/slides\/slide\d+\.xml$/.test(f)
    );
    for (const slidePath of slideFiles) {
      const slideFile = zip.file(slidePath);
      if (slideFile) {
        const slideXml = await slideFile.async("string");
        const match = slideXml.match(/<p:cNvPr\s+id="1"[^>]*descr="([^"]*)"/);
        if (match && match[1]) {
          const decoded = match[1]
            .replace(/&quot;/g, '"')
            .replace(/&apos;/g, "'")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/&amp;/g, "&")
            .replace(/&#10;/g, "\n")
            .replace(/&#13;/g, "\r")
            .replace(/&#9;/g, "\t");
          const parsed = JSON.parse(decoded) as {
            chartId: string;
            schemaVersion: string;
            dataHash?: string;
          };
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
    }

    return null;
  } catch {
    return null;
  }
}

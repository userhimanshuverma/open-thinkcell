import type {
  SceneGraph,
  SceneNode,
  RectNode,
  LineNode,
  TextNode,
  ArrowNode,
  GroupNode,
  StyleTokens,
} from "@open-thinkcell/contracts";

export interface SvgRenderOptions {
  pretty?: boolean;
  includeXmlHeader?: boolean;
  css?: string;
  defaultFontFamily?: string;
}

export function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatNumber(n: number): string {
  if (Number.isInteger(n)) return n.toString();
  return Number(n.toFixed(2)).toString();
}

function extractMetadataAttributes(
  metadata?: Record<string, unknown>
): string[] {
  if (!metadata) return [];
  const attrs: string[] = [];

  const stepId = metadata.stepId ?? metadata.targetStepId;
  if (stepId && typeof stepId === "string") {
    attrs.push(`data-step-id="${escapeXml(stepId)}"`);
  }

  const chartId = metadata.chartId ?? metadata.chart_id;
  if (chartId && typeof chartId === "string") {
    attrs.push(`data-chart-id="${escapeXml(chartId)}"`);
  }

  const annotationId = metadata.annotationId ?? metadata.annotation_id;
  if (annotationId && typeof annotationId === "string") {
    attrs.push(`data-annotation-id="${escapeXml(annotationId)}"`);
  }

  return attrs;
}

function buildStyleAttributes(
  style?: StyleTokens,
  defaultFill?: string
): string[] {
  const attrs: string[] = [];
  if (!style) {
    if (defaultFill) attrs.push(`fill="${defaultFill}"`);
    return attrs;
  }

  if (style.fill !== undefined) {
    attrs.push(`fill="${escapeXml(style.fill)}"`);
  } else if (defaultFill) {
    attrs.push(`fill="${defaultFill}"`);
  }

  if (style.stroke !== undefined) {
    attrs.push(`stroke="${escapeXml(style.stroke)}"`);
  }

  if (style.strokeWidth !== undefined) {
    attrs.push(`stroke-width="${formatNumber(style.strokeWidth)}"`);
  }

  if (style.strokeDasharray !== undefined) {
    attrs.push(`stroke-dasharray="${escapeXml(style.strokeDasharray)}"`);
  }

  if (style.opacity !== undefined) {
    attrs.push(`opacity="${formatNumber(style.opacity)}"`);
  }

  if (style.fontFamily !== undefined) {
    attrs.push(`font-family="${escapeXml(style.fontFamily)}"`);
  }

  if (style.fontSize !== undefined) {
    attrs.push(`font-size="${formatNumber(style.fontSize)}px"`);
  }

  if (style.fontWeight !== undefined) {
    attrs.push(`font-weight="${escapeXml(style.fontWeight)}"`);
  }

  if (style.fontStyle !== undefined) {
    attrs.push(`font-style="${escapeXml(style.fontStyle)}"`);
  }

  if (style.textAlign !== undefined) {
    let anchor = "start";
    if (style.textAlign === "center") anchor = "middle";
    else if (style.textAlign === "right") anchor = "end";
    attrs.push(`text-anchor="${anchor}"`);
  }

  if (style.textBaseline !== undefined) {
    let baseline = "auto";
    if (style.textBaseline === "top") baseline = "hanging";
    else if (style.textBaseline === "middle") baseline = "central";
    else if (style.textBaseline === "bottom") baseline = "alphabetic";
    attrs.push(`dominant-baseline="${baseline}"`);
  }

  return attrs;
}

export function renderRectNode(
  node: RectNode,
  indent: string = ""
): string {
  const attrs: string[] = [
    `id="${escapeXml(node.id)}"`,
    `data-role="${escapeXml(node.role)}"`,
    ...extractMetadataAttributes(node.metadata),
    `x="${formatNumber(node.geometry.x)}"`,
    `y="${formatNumber(node.geometry.y)}"`,
    `width="${formatNumber(node.geometry.width)}"`,
    `height="${formatNumber(node.geometry.height)}"`,
  ];

  if (node.geometry.rx !== undefined) {
    attrs.push(`rx="${formatNumber(node.geometry.rx)}"`);
  }
  if (node.geometry.ry !== undefined) {
    attrs.push(`ry="${formatNumber(node.geometry.ry)}"`);
  }

  attrs.push(...buildStyleAttributes(node.style, "#2563EB"));

  return `${indent}<rect ${attrs.join(" ")} />`;
}

export function renderLineNode(
  node: LineNode,
  indent: string = ""
): string {
  const attrs: string[] = [
    `id="${escapeXml(node.id)}"`,
    `data-role="${escapeXml(node.role)}"`,
    ...extractMetadataAttributes(node.metadata),
    `x1="${formatNumber(node.geometry.x1)}"`,
    `y1="${formatNumber(node.geometry.y1)}"`,
    `x2="${formatNumber(node.geometry.x2)}"`,
    `y2="${formatNumber(node.geometry.y2)}"`,
    ...buildStyleAttributes(node.style, "none"),
  ];

  return `${indent}<line ${attrs.join(" ")} />`;
}

export function renderTextNode(
  node: TextNode,
  indent: string = ""
): string {
  const attrs: string[] = [
    `id="${escapeXml(node.id)}"`,
    `data-role="${escapeXml(node.role)}"`,
    ...extractMetadataAttributes(node.metadata),
    `x="${formatNumber(node.geometry.x)}"`,
    `y="${formatNumber(node.geometry.y)}"`,
  ];

  if (node.rotation && node.rotation !== 0) {
    attrs.push(
      `transform="rotate(${formatNumber(node.rotation)} ${formatNumber(node.geometry.x)} ${formatNumber(node.geometry.y)})"`
    );
  }

  attrs.push(...buildStyleAttributes(node.style, "#1F2937"));

  return `${indent}<text ${attrs.join(" ")}>${escapeXml(node.text)}</text>`;
}

export function renderArrowNode(
  node: ArrowNode,
  indent: string = ""
): string {
  const { x1, y1, x2, y2, headSize = 6, arrowStyle = "single" } = node.geometry;
  const strokeColor = node.style?.stroke ?? "#2563EB";
  const strokeWidth = node.style?.strokeWidth ?? 1.5;

  const angle = Math.atan2(y2 - y1, x2 - x1);
  const arrowSpread = Math.PI / 6;

  // Arrowhead at (x2, y2)
  const tipX = x2;
  const tipY = y2;
  const leftX = x2 - headSize * Math.cos(angle - arrowSpread);
  const leftY = y2 - headSize * Math.sin(angle - arrowSpread);
  const rightX = x2 - headSize * Math.cos(angle + arrowSpread);
  const rightY = y2 - headSize * Math.sin(angle + arrowSpread);

  const innerIndent = `${indent}  `;
  const groupAttrs = [
    `id="${escapeXml(node.id)}"`,
    `data-role="${escapeXml(node.role)}"`,
    ...extractMetadataAttributes(node.metadata),
  ];

  const lineAttrs = [
    `x1="${formatNumber(x1)}"`,
    `y1="${formatNumber(y1)}"`,
    `x2="${formatNumber(x2)}"`,
    `y2="${formatNumber(y2)}"`,
    `stroke="${escapeXml(strokeColor)}"`,
    `stroke-width="${formatNumber(strokeWidth)}"`,
  ];

  const polyPoints = `${formatNumber(tipX)},${formatNumber(tipY)} ${formatNumber(leftX)},${formatNumber(leftY)} ${formatNumber(rightX)},${formatNumber(rightY)}`;
  const polyAttrs = [
    `points="${polyPoints}"`,
    `fill="${escapeXml(strokeColor)}"`,
  ];

  const lines = [
    `${indent}<g ${groupAttrs.join(" ")}>`,
    `${innerIndent}<line ${lineAttrs.join(" ")} />`,
    `${innerIndent}<polygon ${polyAttrs.join(" ")} />`,
  ];

  if (arrowStyle === "double") {
    const startAngle = angle + Math.PI;
    const startLeftX = x1 - headSize * Math.cos(startAngle - arrowSpread);
    const startLeftY = y1 - headSize * Math.sin(startAngle - arrowSpread);
    const startRightX = x1 - headSize * Math.cos(startAngle + arrowSpread);
    const startRightY = y1 - headSize * Math.sin(startAngle + arrowSpread);
    const startPoints = `${formatNumber(x1)},${formatNumber(y1)} ${formatNumber(startLeftX)},${formatNumber(startLeftY)} ${formatNumber(startRightX)},${formatNumber(startRightY)}`;
    lines.push(`${innerIndent}<polygon points="${startPoints}" fill="${escapeXml(strokeColor)}" />`);
  }

  lines.push(`${indent}</g>`);
  return lines.join("\n");
}

export function renderGroupNode(
  node: GroupNode,
  indent: string = "",
  options?: SvgRenderOptions
): string {
  const attrs: string[] = [
    `id="${escapeXml(node.id)}"`,
    `data-role="${escapeXml(node.role)}"`,
    ...extractMetadataAttributes(node.metadata),
  ];

  if (node.metadata?.group) {
    attrs.push(`data-group="${escapeXml(String(node.metadata.group))}"`);
  }

  const childIndent = options?.pretty === false ? "" : `${indent}  `;
  const renderedChildren = node.children
    .map((child) => renderSceneNode(child, childIndent, options))
    .filter(Boolean);

  if (options?.pretty === false) {
    return `<g ${attrs.join(" ")}>${renderedChildren.join("")}</g>`;
  }

  if (renderedChildren.length === 0) {
    return `${indent}<g ${attrs.join(" ")} />`;
  }

  return [
    `${indent}<g ${attrs.join(" ")}>`,
    ...renderedChildren,
    `${indent}</g>`,
  ].join("\n");
}

export function renderSceneNode(
  node: SceneNode,
  indent: string = "",
  options?: SvgRenderOptions
): string {
  switch (node.type) {
    case "rect":
      return renderRectNode(node, indent);
    case "line":
      return renderLineNode(node, indent);
    case "text":
      return renderTextNode(node, indent);
    case "arrow":
      return renderArrowNode(node, indent);
    case "group":
      return renderGroupNode(node, indent, options);
    default:
      return "";
  }
}

export const renderNodeToSvg = renderSceneNode;

export function renderSceneGraphToSvg(
  scene: SceneGraph,
  options?: SvgRenderOptions
): string {
  const width = formatNumber(scene.canvas.width);
  const height = formatNumber(scene.canvas.height);

  const rootChartId = scene.metadata?.chartId ?? scene.root.metadata?.chartId;
  const rootAttrs = [
    `xmlns="http://www.w3.org/2000/svg"`,
    `width="${width}pt"`,
    `height="${height}pt"`,
    `viewBox="0 0 ${width} ${height}"`,
  ];

  if (rootChartId && typeof rootChartId === "string") {
    rootAttrs.push(`data-chart-id="${escapeXml(rootChartId)}"`);
  }

  const lines: string[] = [];

  if (options?.includeXmlHeader) {
    lines.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  }

  lines.push(`<svg ${rootAttrs.join(" ")}>`);

  if (options?.css) {
    lines.push(`  <style><![CDATA[\n${options.css}\n  ]]></style>`);
  }

  const rootIndent = options?.pretty === false ? "" : "  ";
  lines.push(renderGroupNode(scene.root, rootIndent, options));

  lines.push(`</svg>`);

  return options?.pretty === false ? lines.join("") : lines.join("\n");
}

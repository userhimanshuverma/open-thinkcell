import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import type {
  SceneGraph,
  RectNode,
  LineNode,
  TextNode,
  ArrowNode,
  GroupNode,
} from "@open-thinkcell/contracts";
import {
  renderSceneGraphToSvg,
  renderNodeToSvg,
  renderRectNode,
  renderLineNode,
  renderTextNode,
  renderArrowNode,
  renderGroupNode,
  escapeXml,
  renderFixtures,
} from "@open-thinkcell/renderer-svg";

describe("SVG Renderer: Unit Primitives", () => {
  it("should escape XML special characters properly", () => {
    expect(escapeXml('A & B < C > "D" \'E\'')).toBe(
      "A &amp; B &lt; C &gt; &quot;D&quot; &#39;E&#39;"
    );
  });

  it("should render RectNode with geometry and data attributes", () => {
    const rect: RectNode = {
      id: "bar-01",
      role: "column",
      type: "rect",
      geometry: { x: 50, y: 120, width: 40, height: 180, rx: 2, ry: 2 },
      style: { fill: "#16A34A", stroke: "#16A34A", strokeWidth: 1 },
      metadata: { stepId: "step-ebitda", chartId: "chart-001" },
    };

    const svg = renderRectNode(rect);
    expect(svg).toContain('id="bar-01"');
    expect(svg).toContain('data-role="column"');
    expect(svg).toContain('data-step-id="step-ebitda"');
    expect(svg).toContain('data-chart-id="chart-001"');
    expect(svg).toContain('x="50"');
    expect(svg).toContain('y="120"');
    expect(svg).toContain('width="40"');
    expect(svg).toContain('height="180"');
    expect(svg).toContain('rx="2"');
    expect(svg).toContain('fill="#16A34A"');
  });

  it("should render LineNode with dasharray and stroke width", () => {
    const line: LineNode = {
      id: "conn-1-2",
      role: "connector",
      type: "line",
      geometry: { x1: 100, y1: 150, x2: 140, y2: 150 },
      style: { stroke: "#9CA3AF", strokeWidth: 1.5, strokeDasharray: "4,4" },
      metadata: {},
    };

    const svg = renderLineNode(line);
    expect(svg).toContain('id="conn-1-2"');
    expect(svg).toContain('data-role="connector"');
    expect(svg).toContain('x1="100" y1="150" x2="140" y2="150"');
    expect(svg).toContain('stroke="#9CA3AF"');
    expect(svg).toContain('stroke-dasharray="4,4"');
  });

  it("should render TextNode with XML escaping and rotation transform", () => {
    const text: TextNode = {
      id: "lbl-cat",
      role: "label",
      type: "text",
      text: "R&D <Innovation> & 'Capex'",
      geometry: { x: 200, y: 370 },
      rotation: -45,
      style: {
        fontSize: 12,
        fontFamily: "Arial, sans-serif",
        fontWeight: "bold",
        textAlign: "center",
        textBaseline: "middle",
        fill: "#1F2937",
      },
      metadata: { targetStepId: "step-rd" },
    };

    const svg = renderTextNode(text);
    expect(svg).toContain('id="lbl-cat"');
    expect(svg).toContain('data-role="label"');
    expect(svg).toContain('data-step-id="step-rd"');
    expect(svg).toContain("R&amp;D &lt;Innovation&gt; &amp; &#39;Capex&#39;");
    expect(svg).toContain('transform="rotate(-45 200 370)"');
    expect(svg).toContain('text-anchor="middle"');
    expect(svg).toContain('dominant-baseline="central"');
  });

  it("should render ArrowNode with line and arrowhead polygon", () => {
    const arrow: ArrowNode = {
      id: "cagr-arrow",
      role: "annotation",
      type: "arrow",
      geometry: { x1: 100, y1: 50, x2: 500, y2: 50, headSize: 6, arrowStyle: "single" },
      style: { stroke: "#2563EB", strokeWidth: 2 },
      metadata: { annotationId: "ann-cagr" },
    };

    const svg = renderArrowNode(arrow);
    expect(svg).toContain('<g id="cagr-arrow" data-role="annotation" data-annotation-id="ann-cagr">');
    expect(svg).toContain('<line x1="100" y1="50" x2="500" y2="50"');
    expect(svg).toContain('<polygon points=');
    expect(svg).toContain('fill="#2563EB"');
  });

  it("should render nested GroupNodes hierarchically", () => {
    const group: GroupNode = {
      id: "grp-root",
      role: "container",
      type: "group",
      geometry: {},
      style: {},
      metadata: { group: "columns" },
      children: [
        {
          id: "rect-1",
          role: "column",
          type: "rect",
          geometry: { x: 10, y: 10, width: 20, height: 30 },
          style: { fill: "#2563EB" },
          metadata: {},
        },
      ],
    };

    const svg = renderGroupNode(group);
    expect(svg).toContain('<g id="grp-root" data-role="container" data-group="columns">');
    expect(svg).toContain('<rect id="rect-1" data-role="column"');
    expect(svg).toContain("</g>");
  });
});

describe("SVG Renderer: Full SceneGraph & Fixture Rendering", () => {
  it("should render complete SceneGraph with exact point viewBox and dimensions", () => {
    const scene: SceneGraph = {
      version: "1.0",
      canvas: { width: 720, height: 405, unit: "points" },
      root: {
        id: "scene-root",
        role: "container",
        type: "group",
        geometry: {},
        style: {},
        metadata: { chartId: "waterfall-demo" },
        children: [
          {
            id: "rect-demo",
            role: "column",
            type: "rect",
            geometry: { x: 40, y: 60, width: 50, height: 200 },
            style: { fill: "#2563EB" },
            metadata: { stepId: "step-1" },
          },
        ],
      },
      metadata: { chartId: "waterfall-demo" },
    };

    const svg = renderSceneGraphToSvg(scene, { pretty: true, includeXmlHeader: true });
    expect(svg).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(svg).toContain('<svg xmlns="http://www.w3.org/2000/svg" width="720pt" height="405pt" viewBox="0 0 720 405" data-chart-id="waterfall-demo">');
    expect(svg).toContain('id="rect-demo"');
    expect(svg).toContain('data-step-id="step-1"');
    expect(svg).toContain("</svg>");
  });

  it("should render all sample fixtures to SVG artifacts without errors", () => {
    const artifactsDir = resolve(__dirname, "../artifacts/svg");
    const fixturesDir = resolve(__dirname, "../fixtures");

    const results = renderFixtures(fixturesDir, artifactsDir);
    expect(results.length).toBe(5);

    const names = results.map((r) => r.fixture);
    expect(names).toContain("waterfall-calculated.json");
    expect(names).toContain("waterfall-checkpoint.json");
    expect(names).toContain("waterfall-cagr.json");
    expect(names).toContain("mekko.json");
    expect(names).toContain("gantt.json");

    for (const res of results) {
      expect(existsSync(res.outputPath)).toBe(true);
      expect(res.sizeBytes).toBeGreaterThan(1000);

      const content = readFileSync(res.outputPath, "utf-8");
      expect(content).toContain("<svg");
      expect(content).toContain('viewBox="0 0 720 405"');
      expect(content).toContain('width="720pt"');
      expect(content).toContain('height="405pt"');
      expect(content).toContain('id="group-columns"');
      expect(content).toContain('id="group-labels"');
      expect(content).toContain("</svg>");
    }
  });
});

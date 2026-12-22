import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  WaterfallSpecSchema,
  type SceneGraph,
} from "@open-thinkcell/contracts";
import { buildSceneGraph, validateSceneGraph } from "@open-thinkcell/core";

function loadFixture(filename: string) {
  const filePath = resolve(__dirname, "../fixtures", filename);
  const raw = JSON.parse(readFileSync(filePath, "utf-8"));
  return WaterfallSpecSchema.parse(raw);
}

describe("SceneGraph: Builder and Validation", () => {
  it("should build and validate SceneGraph for calculated waterfall fixture", () => {
    const spec = loadFixture("waterfall-calculated.json");
    const scene = buildSceneGraph(spec);

    expect(scene.version).toBe("1.0");
    expect(scene.canvas.unit).toBe("points");
    expect(scene.root.type).toBe("group");

    const validation = validateSceneGraph(scene);
    expect(validation.isValid).toBe(true);
    expect(validation.errors).toEqual([]);
    expect(validation.nodeCount).toBeGreaterThan(15);
  });

  it("should build and validate SceneGraph for checkpoint waterfall fixture", () => {
    const spec = loadFixture("waterfall-checkpoint.json");
    const scene = buildSceneGraph(spec);

    const validation = validateSceneGraph(scene);
    expect(validation.isValid).toBe(true);
    expect(validation.errors).toEqual([]);
  });

  it("should build and validate SceneGraph with CAGR annotation arrow", () => {
    const spec = loadFixture("waterfall-cagr.json");
    const scene = buildSceneGraph(spec);

    const validation = validateSceneGraph(scene);
    expect(validation.isValid).toBe(true);
    expect(validation.errors).toEqual([]);

    // Check that annotations group contains arrow and text nodes
    const annGroup = scene.root.children.find(
      (c) => c.type === "group" && c.metadata?.group === "annotations"
    );
    expect(annGroup).toBeDefined();
    if (annGroup && annGroup.type === "group") {
      const hasArrow = annGroup.children.some((c) => c.type === "arrow");
      const hasText = annGroup.children.some((c) => c.type === "text");
      expect(hasArrow).toBe(true);
      expect(hasText).toBe(true);
    }
  });

  it("should detect invalid scene graph geometries and duplicate IDs", () => {
    const corruptScene: SceneGraph = {
      version: "1.0",
      canvas: { width: 500, height: 300, unit: "points" },
      root: {
        id: "root",
        role: "container",
        type: "group",
        children: [
          {
            id: "dup-id",
            role: "column",
            type: "rect",
            geometry: { x: 10, y: 10, width: 50, height: -20 }, // negative height!
          },
          {
            id: "dup-id", // duplicate ID!
            role: "column",
            type: "rect",
            geometry: { x: 70, y: 10, width: 50, height: 40 },
          },
        ],
      },
    };

    const validation = validateSceneGraph(corruptScene);
    expect(validation.isValid).toBe(false);
    expect(validation.errors.some((e) => e.includes("negative dimensions"))).toBe(true);
    expect(validation.errors.some((e) => e.includes("Duplicate node id"))).toBe(true);
  });
});

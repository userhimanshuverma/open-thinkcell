import type { SceneGraph, SceneNode } from "@open-thinkcell/contracts";

export interface SceneGraphValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  nodeCount: number;
}

export function validateSceneGraph(
  scene: SceneGraph
): SceneGraphValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  let nodeCount = 0;

  if (!scene.canvas) {
    errors.push("Missing canvas dimensions in scene graph.");
    return { isValid: false, errors, warnings, nodeCount: 0 };
  }

  if (scene.canvas.width <= 0 || scene.canvas.height <= 0) {
    errors.push(
      `Invalid canvas dimensions: ${scene.canvas.width}x${scene.canvas.height}. Must be positive.`
    );
  }

  if (scene.canvas.unit !== "points") {
    errors.push(
      `Invalid canvas unit '${scene.canvas.unit}'. Coordinate system must be in 'points'.`
    );
  }

  if (!scene.root || scene.root.type !== "group") {
    errors.push("Scene graph root must be a GroupNode.");
    return { isValid: false, errors, warnings, nodeCount: 0 };
  }

  const seenIds = new Set<string>();

  function traverse(node: SceneNode, path: string): void {
    nodeCount++;

    if (!node.id || typeof node.id !== "string") {
      errors.push(`Node at '${path}' is missing a valid 'id'.`);
    } else if (seenIds.has(node.id)) {
      errors.push(`Duplicate node id '${node.id}' found at '${path}'.`);
    } else {
      seenIds.add(node.id);
    }

    if (!node.role) {
      warnings.push(`Node '${node.id}' at '${path}' has no semantic role.`);
    }

    switch (node.type) {
      case "rect": {
        const { x, y, width, height } = node.geometry;
        if (Number.isNaN(x) || Number.isNaN(y)) {
          errors.push(`RectNode '${node.id}' has NaN coordinates (${x}, ${y}).`);
        }
        if (width < 0 || height < 0) {
          errors.push(
            `RectNode '${node.id}' has negative dimensions: width=${width}, height=${height}.`
          );
        }
        if (x < 0 || y < 0 || x + width > scene.canvas.width || y + height > scene.canvas.height) {
          warnings.push(
            `RectNode '${node.id}' extends outside canvas bounds [0, 0, ${scene.canvas.width}, ${scene.canvas.height}].`
          );
        }
        break;
      }
      case "line": {
        const { x1, y1, x2, y2 } = node.geometry;
        if ([x1, y1, x2, y2].some((v) => Number.isNaN(v))) {
          errors.push(`LineNode '${node.id}' has NaN coordinates.`);
        }
        break;
      }
      case "text": {
        const { x, y } = node.geometry;
        if (Number.isNaN(x) || Number.isNaN(y)) {
          errors.push(`TextNode '${node.id}' has NaN coordinates.`);
        }
        if (typeof node.text !== "string") {
          errors.push(`TextNode '${node.id}' text must be a string.`);
        }
        break;
      }
      case "arrow": {
        const { x1, y1, x2, y2 } = node.geometry;
        if ([x1, y1, x2, y2].some((v) => Number.isNaN(v))) {
          errors.push(`ArrowNode '${node.id}' has NaN coordinates.`);
        }
        break;
      }
      case "group": {
        if (!Array.isArray(node.children)) {
          errors.push(`GroupNode '${node.id}' children must be an array.`);
        } else {
          node.children.forEach((child, index) => {
            traverse(child, `${path} > ${node.id}[${index}]`);
          });
        }
        break;
      }
      default: {
        errors.push(`Unknown node type at '${path}'.`);
        break;
      }
    }
  }

  traverse(scene.root, "root");

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    nodeCount,
  };
}

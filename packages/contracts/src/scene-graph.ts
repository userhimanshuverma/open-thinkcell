import { z } from "zod";

export const CanvasDimensionsSchema = z.object({
  width: z.number().positive(),
  height: z.number().positive(),
  unit: z.literal("points").default("points"),
});
export type CanvasDimensions = z.infer<typeof CanvasDimensionsSchema>;

export const NodeRoleSchema = z.enum([
  "column",
  "connector",
  "label",
  "axis",
  "annotation",
  "legend",
  "background",
  "container",
]);
export type NodeRole = z.infer<typeof NodeRoleSchema>;

export const StyleTokensSchema = z.object({
  fill: z.string().optional(),
  stroke: z.string().optional(),
  strokeWidth: z.number().nonnegative().optional(),
  strokeDasharray: z.string().optional(),
  opacity: z.number().min(0).max(1).optional(),
  fontSize: z.number().positive().optional(),
  fontFamily: z.string().optional(),
  fontWeight: z.string().optional(),
  fontStyle: z.enum(["normal", "italic"]).optional(),
  textAlign: z.enum(["left", "center", "right"]).optional(),
  textBaseline: z.enum(["top", "middle", "bottom", "alphabetic"]).optional(),
  colorToken: z.string().optional(),
});
export type StyleTokens = z.infer<typeof StyleTokensSchema>;

export const RectGeometrySchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number().nonnegative(),
  height: z.number().nonnegative(),
  rx: z.number().nonnegative().optional(),
  ry: z.number().nonnegative().optional(),
});
export type RectGeometry = z.infer<typeof RectGeometrySchema>;

export const LineGeometrySchema = z.object({
  x1: z.number(),
  y1: z.number(),
  x2: z.number(),
  y2: z.number(),
});
export type LineGeometry = z.infer<typeof LineGeometrySchema>;

export const TextGeometrySchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number().nonnegative().optional(),
  height: z.number().nonnegative().optional(),
});
export type TextGeometry = z.infer<typeof TextGeometrySchema>;

export const ArrowGeometrySchema = z.object({
  x1: z.number(),
  y1: z.number(),
  x2: z.number(),
  y2: z.number(),
  headSize: z.number().positive().optional(),
  arrowStyle: z.enum(["single", "double", "bracket"]).optional(),
});
export type ArrowGeometry = z.infer<typeof ArrowGeometrySchema>;

export const GroupGeometrySchema = z.object({
  x: z.number().optional(),
  y: z.number().optional(),
  width: z.number().nonnegative().optional(),
  height: z.number().nonnegative().optional(),
});
export type GroupGeometry = z.infer<typeof GroupGeometrySchema>;

const BaseNodeFields = {
  id: z.string().min(1),
  role: NodeRoleSchema,
  style: StyleTokensSchema.optional(),
  metadata: z.record(z.unknown()).optional(),
};

export const RectNodeSchema = z.object({
  ...BaseNodeFields,
  type: z.literal("rect"),
  geometry: RectGeometrySchema,
});
export type RectNode = z.infer<typeof RectNodeSchema>;

export const LineNodeSchema = z.object({
  ...BaseNodeFields,
  type: z.literal("line"),
  geometry: LineGeometrySchema,
});
export type LineNode = z.infer<typeof LineNodeSchema>;

export const TextNodeSchema = z.object({
  ...BaseNodeFields,
  type: z.literal("text"),
  text: z.string(),
  geometry: TextGeometrySchema,
  rotation: z.number().optional(),
});
export type TextNode = z.infer<typeof TextNodeSchema>;

export const ArrowNodeSchema = z.object({
  ...BaseNodeFields,
  type: z.literal("arrow"),
  geometry: ArrowGeometrySchema,
  annotationText: z.string().optional(),
});
export type ArrowNode = z.infer<typeof ArrowNodeSchema>;

export interface GroupNode {
  id: string;
  role: NodeRole;
  type: "group";
  geometry?: GroupGeometry;
  style?: StyleTokens;
  metadata?: Record<string, unknown>;
  children: SceneNode[];
}

export type SceneNode =
  | RectNode
  | LineNode
  | TextNode
  | ArrowNode
  | GroupNode;

export const GroupNodeSchema: z.ZodType<GroupNode> = z.lazy(() =>
  z.object({
    ...BaseNodeFields,
    type: z.literal("group"),
    geometry: GroupGeometrySchema.optional(),
    children: z.array(z.lazy(() => SceneNodeSchema)),
  })
);

export const SceneNodeSchema: z.ZodType<SceneNode> = z.lazy(() =>
  z.union([
    RectNodeSchema,
    LineNodeSchema,
    TextNodeSchema,
    ArrowNodeSchema,
    GroupNodeSchema,
  ])
);

export const SceneGraphSchema = z.object({
  version: z.literal("1.0").default("1.0"),
  canvas: CanvasDimensionsSchema,
  root: GroupNodeSchema,
  metadata: z.record(z.unknown()).optional(),
});
export type SceneGraph = z.infer<typeof SceneGraphSchema>;

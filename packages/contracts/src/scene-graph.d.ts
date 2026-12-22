import { z } from "zod";
export declare const CanvasDimensionsSchema: z.ZodObject<{
    width: z.ZodNumber;
    height: z.ZodNumber;
    unit: z.ZodDefault<z.ZodLiteral<"points">>;
}, "strip", z.ZodTypeAny, {
    width: number;
    height: number;
    unit: "points";
}, {
    width: number;
    height: number;
    unit?: "points" | undefined;
}>;
export type CanvasDimensions = z.infer<typeof CanvasDimensionsSchema>;
export declare const NodeRoleSchema: z.ZodEnum<["column", "connector", "label", "axis", "annotation", "legend", "background", "container"]>;
export type NodeRole = z.infer<typeof NodeRoleSchema>;
export declare const StyleTokensSchema: z.ZodObject<{
    fill: z.ZodOptional<z.ZodString>;
    stroke: z.ZodOptional<z.ZodString>;
    strokeWidth: z.ZodOptional<z.ZodNumber>;
    strokeDasharray: z.ZodOptional<z.ZodString>;
    opacity: z.ZodOptional<z.ZodNumber>;
    fontSize: z.ZodOptional<z.ZodNumber>;
    fontFamily: z.ZodOptional<z.ZodString>;
    fontWeight: z.ZodOptional<z.ZodString>;
    fontStyle: z.ZodOptional<z.ZodEnum<["normal", "italic"]>>;
    textAlign: z.ZodOptional<z.ZodEnum<["left", "center", "right"]>>;
    textBaseline: z.ZodOptional<z.ZodEnum<["top", "middle", "bottom", "alphabetic"]>>;
    colorToken: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    colorToken?: string | undefined;
    fill?: string | undefined;
    stroke?: string | undefined;
    strokeWidth?: number | undefined;
    strokeDasharray?: string | undefined;
    opacity?: number | undefined;
    fontSize?: number | undefined;
    fontFamily?: string | undefined;
    fontWeight?: string | undefined;
    fontStyle?: "normal" | "italic" | undefined;
    textAlign?: "left" | "center" | "right" | undefined;
    textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
}, {
    colorToken?: string | undefined;
    fill?: string | undefined;
    stroke?: string | undefined;
    strokeWidth?: number | undefined;
    strokeDasharray?: string | undefined;
    opacity?: number | undefined;
    fontSize?: number | undefined;
    fontFamily?: string | undefined;
    fontWeight?: string | undefined;
    fontStyle?: "normal" | "italic" | undefined;
    textAlign?: "left" | "center" | "right" | undefined;
    textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
}>;
export type StyleTokens = z.infer<typeof StyleTokensSchema>;
export declare const RectGeometrySchema: z.ZodObject<{
    x: z.ZodNumber;
    y: z.ZodNumber;
    width: z.ZodNumber;
    height: z.ZodNumber;
    rx: z.ZodOptional<z.ZodNumber>;
    ry: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    width: number;
    height: number;
    x: number;
    y: number;
    rx?: number | undefined;
    ry?: number | undefined;
}, {
    width: number;
    height: number;
    x: number;
    y: number;
    rx?: number | undefined;
    ry?: number | undefined;
}>;
export type RectGeometry = z.infer<typeof RectGeometrySchema>;
export declare const LineGeometrySchema: z.ZodObject<{
    x1: z.ZodNumber;
    y1: z.ZodNumber;
    x2: z.ZodNumber;
    y2: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
}, {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
}>;
export type LineGeometry = z.infer<typeof LineGeometrySchema>;
export declare const TextGeometrySchema: z.ZodObject<{
    x: z.ZodNumber;
    y: z.ZodNumber;
    width: z.ZodOptional<z.ZodNumber>;
    height: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    x: number;
    y: number;
    width?: number | undefined;
    height?: number | undefined;
}, {
    x: number;
    y: number;
    width?: number | undefined;
    height?: number | undefined;
}>;
export type TextGeometry = z.infer<typeof TextGeometrySchema>;
export declare const ArrowGeometrySchema: z.ZodObject<{
    x1: z.ZodNumber;
    y1: z.ZodNumber;
    x2: z.ZodNumber;
    y2: z.ZodNumber;
    headSize: z.ZodOptional<z.ZodNumber>;
    arrowStyle: z.ZodOptional<z.ZodEnum<["single", "double", "bracket"]>>;
}, "strip", z.ZodTypeAny, {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    headSize?: number | undefined;
    arrowStyle?: "single" | "double" | "bracket" | undefined;
}, {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    headSize?: number | undefined;
    arrowStyle?: "single" | "double" | "bracket" | undefined;
}>;
export type ArrowGeometry = z.infer<typeof ArrowGeometrySchema>;
export declare const GroupGeometrySchema: z.ZodObject<{
    x: z.ZodOptional<z.ZodNumber>;
    y: z.ZodOptional<z.ZodNumber>;
    width: z.ZodOptional<z.ZodNumber>;
    height: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    width?: number | undefined;
    height?: number | undefined;
    x?: number | undefined;
    y?: number | undefined;
}, {
    width?: number | undefined;
    height?: number | undefined;
    x?: number | undefined;
    y?: number | undefined;
}>;
export type GroupGeometry = z.infer<typeof GroupGeometrySchema>;
export declare const RectNodeSchema: z.ZodObject<{
    type: z.ZodLiteral<"rect">;
    geometry: z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        width: z.ZodNumber;
        height: z.ZodNumber;
        rx: z.ZodOptional<z.ZodNumber>;
        ry: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        width: number;
        height: number;
        x: number;
        y: number;
        rx?: number | undefined;
        ry?: number | undefined;
    }, {
        width: number;
        height: number;
        x: number;
        y: number;
        rx?: number | undefined;
        ry?: number | undefined;
    }>;
    id: z.ZodString;
    role: z.ZodEnum<["column", "connector", "label", "axis", "annotation", "legend", "background", "container"]>;
    style: z.ZodOptional<z.ZodObject<{
        fill: z.ZodOptional<z.ZodString>;
        stroke: z.ZodOptional<z.ZodString>;
        strokeWidth: z.ZodOptional<z.ZodNumber>;
        strokeDasharray: z.ZodOptional<z.ZodString>;
        opacity: z.ZodOptional<z.ZodNumber>;
        fontSize: z.ZodOptional<z.ZodNumber>;
        fontFamily: z.ZodOptional<z.ZodString>;
        fontWeight: z.ZodOptional<z.ZodString>;
        fontStyle: z.ZodOptional<z.ZodEnum<["normal", "italic"]>>;
        textAlign: z.ZodOptional<z.ZodEnum<["left", "center", "right"]>>;
        textBaseline: z.ZodOptional<z.ZodEnum<["top", "middle", "bottom", "alphabetic"]>>;
        colorToken: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        colorToken?: string | undefined;
        fill?: string | undefined;
        stroke?: string | undefined;
        strokeWidth?: number | undefined;
        strokeDasharray?: string | undefined;
        opacity?: number | undefined;
        fontSize?: number | undefined;
        fontFamily?: string | undefined;
        fontWeight?: string | undefined;
        fontStyle?: "normal" | "italic" | undefined;
        textAlign?: "left" | "center" | "right" | undefined;
        textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
    }, {
        colorToken?: string | undefined;
        fill?: string | undefined;
        stroke?: string | undefined;
        strokeWidth?: number | undefined;
        strokeDasharray?: string | undefined;
        opacity?: number | undefined;
        fontSize?: number | undefined;
        fontFamily?: string | undefined;
        fontWeight?: string | undefined;
        fontStyle?: "normal" | "italic" | undefined;
        textAlign?: "left" | "center" | "right" | undefined;
        textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
    }>>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    type: "rect";
    geometry: {
        width: number;
        height: number;
        x: number;
        y: number;
        rx?: number | undefined;
        ry?: number | undefined;
    };
    role: "label" | "column" | "connector" | "axis" | "annotation" | "legend" | "background" | "container";
    metadata?: Record<string, unknown> | undefined;
    style?: {
        colorToken?: string | undefined;
        fill?: string | undefined;
        stroke?: string | undefined;
        strokeWidth?: number | undefined;
        strokeDasharray?: string | undefined;
        opacity?: number | undefined;
        fontSize?: number | undefined;
        fontFamily?: string | undefined;
        fontWeight?: string | undefined;
        fontStyle?: "normal" | "italic" | undefined;
        textAlign?: "left" | "center" | "right" | undefined;
        textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
    } | undefined;
}, {
    id: string;
    type: "rect";
    geometry: {
        width: number;
        height: number;
        x: number;
        y: number;
        rx?: number | undefined;
        ry?: number | undefined;
    };
    role: "label" | "column" | "connector" | "axis" | "annotation" | "legend" | "background" | "container";
    metadata?: Record<string, unknown> | undefined;
    style?: {
        colorToken?: string | undefined;
        fill?: string | undefined;
        stroke?: string | undefined;
        strokeWidth?: number | undefined;
        strokeDasharray?: string | undefined;
        opacity?: number | undefined;
        fontSize?: number | undefined;
        fontFamily?: string | undefined;
        fontWeight?: string | undefined;
        fontStyle?: "normal" | "italic" | undefined;
        textAlign?: "left" | "center" | "right" | undefined;
        textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
    } | undefined;
}>;
export type RectNode = z.infer<typeof RectNodeSchema>;
export declare const LineNodeSchema: z.ZodObject<{
    type: z.ZodLiteral<"line">;
    geometry: z.ZodObject<{
        x1: z.ZodNumber;
        y1: z.ZodNumber;
        x2: z.ZodNumber;
        y2: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        x1: number;
        y1: number;
        x2: number;
        y2: number;
    }, {
        x1: number;
        y1: number;
        x2: number;
        y2: number;
    }>;
    id: z.ZodString;
    role: z.ZodEnum<["column", "connector", "label", "axis", "annotation", "legend", "background", "container"]>;
    style: z.ZodOptional<z.ZodObject<{
        fill: z.ZodOptional<z.ZodString>;
        stroke: z.ZodOptional<z.ZodString>;
        strokeWidth: z.ZodOptional<z.ZodNumber>;
        strokeDasharray: z.ZodOptional<z.ZodString>;
        opacity: z.ZodOptional<z.ZodNumber>;
        fontSize: z.ZodOptional<z.ZodNumber>;
        fontFamily: z.ZodOptional<z.ZodString>;
        fontWeight: z.ZodOptional<z.ZodString>;
        fontStyle: z.ZodOptional<z.ZodEnum<["normal", "italic"]>>;
        textAlign: z.ZodOptional<z.ZodEnum<["left", "center", "right"]>>;
        textBaseline: z.ZodOptional<z.ZodEnum<["top", "middle", "bottom", "alphabetic"]>>;
        colorToken: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        colorToken?: string | undefined;
        fill?: string | undefined;
        stroke?: string | undefined;
        strokeWidth?: number | undefined;
        strokeDasharray?: string | undefined;
        opacity?: number | undefined;
        fontSize?: number | undefined;
        fontFamily?: string | undefined;
        fontWeight?: string | undefined;
        fontStyle?: "normal" | "italic" | undefined;
        textAlign?: "left" | "center" | "right" | undefined;
        textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
    }, {
        colorToken?: string | undefined;
        fill?: string | undefined;
        stroke?: string | undefined;
        strokeWidth?: number | undefined;
        strokeDasharray?: string | undefined;
        opacity?: number | undefined;
        fontSize?: number | undefined;
        fontFamily?: string | undefined;
        fontWeight?: string | undefined;
        fontStyle?: "normal" | "italic" | undefined;
        textAlign?: "left" | "center" | "right" | undefined;
        textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
    }>>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    type: "line";
    geometry: {
        x1: number;
        y1: number;
        x2: number;
        y2: number;
    };
    role: "label" | "column" | "connector" | "axis" | "annotation" | "legend" | "background" | "container";
    metadata?: Record<string, unknown> | undefined;
    style?: {
        colorToken?: string | undefined;
        fill?: string | undefined;
        stroke?: string | undefined;
        strokeWidth?: number | undefined;
        strokeDasharray?: string | undefined;
        opacity?: number | undefined;
        fontSize?: number | undefined;
        fontFamily?: string | undefined;
        fontWeight?: string | undefined;
        fontStyle?: "normal" | "italic" | undefined;
        textAlign?: "left" | "center" | "right" | undefined;
        textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
    } | undefined;
}, {
    id: string;
    type: "line";
    geometry: {
        x1: number;
        y1: number;
        x2: number;
        y2: number;
    };
    role: "label" | "column" | "connector" | "axis" | "annotation" | "legend" | "background" | "container";
    metadata?: Record<string, unknown> | undefined;
    style?: {
        colorToken?: string | undefined;
        fill?: string | undefined;
        stroke?: string | undefined;
        strokeWidth?: number | undefined;
        strokeDasharray?: string | undefined;
        opacity?: number | undefined;
        fontSize?: number | undefined;
        fontFamily?: string | undefined;
        fontWeight?: string | undefined;
        fontStyle?: "normal" | "italic" | undefined;
        textAlign?: "left" | "center" | "right" | undefined;
        textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
    } | undefined;
}>;
export type LineNode = z.infer<typeof LineNodeSchema>;
export declare const TextNodeSchema: z.ZodObject<{
    type: z.ZodLiteral<"text">;
    text: z.ZodString;
    geometry: z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        width: z.ZodOptional<z.ZodNumber>;
        height: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        x: number;
        y: number;
        width?: number | undefined;
        height?: number | undefined;
    }, {
        x: number;
        y: number;
        width?: number | undefined;
        height?: number | undefined;
    }>;
    rotation: z.ZodOptional<z.ZodNumber>;
    id: z.ZodString;
    role: z.ZodEnum<["column", "connector", "label", "axis", "annotation", "legend", "background", "container"]>;
    style: z.ZodOptional<z.ZodObject<{
        fill: z.ZodOptional<z.ZodString>;
        stroke: z.ZodOptional<z.ZodString>;
        strokeWidth: z.ZodOptional<z.ZodNumber>;
        strokeDasharray: z.ZodOptional<z.ZodString>;
        opacity: z.ZodOptional<z.ZodNumber>;
        fontSize: z.ZodOptional<z.ZodNumber>;
        fontFamily: z.ZodOptional<z.ZodString>;
        fontWeight: z.ZodOptional<z.ZodString>;
        fontStyle: z.ZodOptional<z.ZodEnum<["normal", "italic"]>>;
        textAlign: z.ZodOptional<z.ZodEnum<["left", "center", "right"]>>;
        textBaseline: z.ZodOptional<z.ZodEnum<["top", "middle", "bottom", "alphabetic"]>>;
        colorToken: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        colorToken?: string | undefined;
        fill?: string | undefined;
        stroke?: string | undefined;
        strokeWidth?: number | undefined;
        strokeDasharray?: string | undefined;
        opacity?: number | undefined;
        fontSize?: number | undefined;
        fontFamily?: string | undefined;
        fontWeight?: string | undefined;
        fontStyle?: "normal" | "italic" | undefined;
        textAlign?: "left" | "center" | "right" | undefined;
        textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
    }, {
        colorToken?: string | undefined;
        fill?: string | undefined;
        stroke?: string | undefined;
        strokeWidth?: number | undefined;
        strokeDasharray?: string | undefined;
        opacity?: number | undefined;
        fontSize?: number | undefined;
        fontFamily?: string | undefined;
        fontWeight?: string | undefined;
        fontStyle?: "normal" | "italic" | undefined;
        textAlign?: "left" | "center" | "right" | undefined;
        textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
    }>>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    type: "text";
    geometry: {
        x: number;
        y: number;
        width?: number | undefined;
        height?: number | undefined;
    };
    role: "label" | "column" | "connector" | "axis" | "annotation" | "legend" | "background" | "container";
    text: string;
    metadata?: Record<string, unknown> | undefined;
    style?: {
        colorToken?: string | undefined;
        fill?: string | undefined;
        stroke?: string | undefined;
        strokeWidth?: number | undefined;
        strokeDasharray?: string | undefined;
        opacity?: number | undefined;
        fontSize?: number | undefined;
        fontFamily?: string | undefined;
        fontWeight?: string | undefined;
        fontStyle?: "normal" | "italic" | undefined;
        textAlign?: "left" | "center" | "right" | undefined;
        textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
    } | undefined;
    rotation?: number | undefined;
}, {
    id: string;
    type: "text";
    geometry: {
        x: number;
        y: number;
        width?: number | undefined;
        height?: number | undefined;
    };
    role: "label" | "column" | "connector" | "axis" | "annotation" | "legend" | "background" | "container";
    text: string;
    metadata?: Record<string, unknown> | undefined;
    style?: {
        colorToken?: string | undefined;
        fill?: string | undefined;
        stroke?: string | undefined;
        strokeWidth?: number | undefined;
        strokeDasharray?: string | undefined;
        opacity?: number | undefined;
        fontSize?: number | undefined;
        fontFamily?: string | undefined;
        fontWeight?: string | undefined;
        fontStyle?: "normal" | "italic" | undefined;
        textAlign?: "left" | "center" | "right" | undefined;
        textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
    } | undefined;
    rotation?: number | undefined;
}>;
export type TextNode = z.infer<typeof TextNodeSchema>;
export declare const ArrowNodeSchema: z.ZodObject<{
    type: z.ZodLiteral<"arrow">;
    geometry: z.ZodObject<{
        x1: z.ZodNumber;
        y1: z.ZodNumber;
        x2: z.ZodNumber;
        y2: z.ZodNumber;
        headSize: z.ZodOptional<z.ZodNumber>;
        arrowStyle: z.ZodOptional<z.ZodEnum<["single", "double", "bracket"]>>;
    }, "strip", z.ZodTypeAny, {
        x1: number;
        y1: number;
        x2: number;
        y2: number;
        headSize?: number | undefined;
        arrowStyle?: "single" | "double" | "bracket" | undefined;
    }, {
        x1: number;
        y1: number;
        x2: number;
        y2: number;
        headSize?: number | undefined;
        arrowStyle?: "single" | "double" | "bracket" | undefined;
    }>;
    annotationText: z.ZodOptional<z.ZodString>;
    id: z.ZodString;
    role: z.ZodEnum<["column", "connector", "label", "axis", "annotation", "legend", "background", "container"]>;
    style: z.ZodOptional<z.ZodObject<{
        fill: z.ZodOptional<z.ZodString>;
        stroke: z.ZodOptional<z.ZodString>;
        strokeWidth: z.ZodOptional<z.ZodNumber>;
        strokeDasharray: z.ZodOptional<z.ZodString>;
        opacity: z.ZodOptional<z.ZodNumber>;
        fontSize: z.ZodOptional<z.ZodNumber>;
        fontFamily: z.ZodOptional<z.ZodString>;
        fontWeight: z.ZodOptional<z.ZodString>;
        fontStyle: z.ZodOptional<z.ZodEnum<["normal", "italic"]>>;
        textAlign: z.ZodOptional<z.ZodEnum<["left", "center", "right"]>>;
        textBaseline: z.ZodOptional<z.ZodEnum<["top", "middle", "bottom", "alphabetic"]>>;
        colorToken: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        colorToken?: string | undefined;
        fill?: string | undefined;
        stroke?: string | undefined;
        strokeWidth?: number | undefined;
        strokeDasharray?: string | undefined;
        opacity?: number | undefined;
        fontSize?: number | undefined;
        fontFamily?: string | undefined;
        fontWeight?: string | undefined;
        fontStyle?: "normal" | "italic" | undefined;
        textAlign?: "left" | "center" | "right" | undefined;
        textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
    }, {
        colorToken?: string | undefined;
        fill?: string | undefined;
        stroke?: string | undefined;
        strokeWidth?: number | undefined;
        strokeDasharray?: string | undefined;
        opacity?: number | undefined;
        fontSize?: number | undefined;
        fontFamily?: string | undefined;
        fontWeight?: string | undefined;
        fontStyle?: "normal" | "italic" | undefined;
        textAlign?: "left" | "center" | "right" | undefined;
        textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
    }>>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    type: "arrow";
    geometry: {
        x1: number;
        y1: number;
        x2: number;
        y2: number;
        headSize?: number | undefined;
        arrowStyle?: "single" | "double" | "bracket" | undefined;
    };
    role: "label" | "column" | "connector" | "axis" | "annotation" | "legend" | "background" | "container";
    metadata?: Record<string, unknown> | undefined;
    style?: {
        colorToken?: string | undefined;
        fill?: string | undefined;
        stroke?: string | undefined;
        strokeWidth?: number | undefined;
        strokeDasharray?: string | undefined;
        opacity?: number | undefined;
        fontSize?: number | undefined;
        fontFamily?: string | undefined;
        fontWeight?: string | undefined;
        fontStyle?: "normal" | "italic" | undefined;
        textAlign?: "left" | "center" | "right" | undefined;
        textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
    } | undefined;
    annotationText?: string | undefined;
}, {
    id: string;
    type: "arrow";
    geometry: {
        x1: number;
        y1: number;
        x2: number;
        y2: number;
        headSize?: number | undefined;
        arrowStyle?: "single" | "double" | "bracket" | undefined;
    };
    role: "label" | "column" | "connector" | "axis" | "annotation" | "legend" | "background" | "container";
    metadata?: Record<string, unknown> | undefined;
    style?: {
        colorToken?: string | undefined;
        fill?: string | undefined;
        stroke?: string | undefined;
        strokeWidth?: number | undefined;
        strokeDasharray?: string | undefined;
        opacity?: number | undefined;
        fontSize?: number | undefined;
        fontFamily?: string | undefined;
        fontWeight?: string | undefined;
        fontStyle?: "normal" | "italic" | undefined;
        textAlign?: "left" | "center" | "right" | undefined;
        textBaseline?: "top" | "middle" | "bottom" | "alphabetic" | undefined;
    } | undefined;
    annotationText?: string | undefined;
}>;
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
export type SceneNode = RectNode | LineNode | TextNode | ArrowNode | GroupNode;
export declare const GroupNodeSchema: z.ZodType<GroupNode>;
export declare const SceneNodeSchema: z.ZodType<SceneNode>;
export declare const SceneGraphSchema: z.ZodObject<{
    version: z.ZodDefault<z.ZodLiteral<"1.0">>;
    canvas: z.ZodObject<{
        width: z.ZodNumber;
        height: z.ZodNumber;
        unit: z.ZodDefault<z.ZodLiteral<"points">>;
    }, "strip", z.ZodTypeAny, {
        width: number;
        height: number;
        unit: "points";
    }, {
        width: number;
        height: number;
        unit?: "points" | undefined;
    }>;
    root: z.ZodType<GroupNode, z.ZodTypeDef, GroupNode>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    version: "1.0";
    canvas: {
        width: number;
        height: number;
        unit: "points";
    };
    root: GroupNode;
    metadata?: Record<string, unknown> | undefined;
}, {
    canvas: {
        width: number;
        height: number;
        unit?: "points" | undefined;
    };
    root: GroupNode;
    metadata?: Record<string, unknown> | undefined;
    version?: "1.0" | undefined;
}>;
export type SceneGraph = z.infer<typeof SceneGraphSchema>;
//# sourceMappingURL=scene-graph.d.ts.map
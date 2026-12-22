import { z } from "zod";
export declare const WaterfallStepKindSchema: z.ZodEnum<["start", "delta", "subtotal", "total"]>;
export type WaterfallStepKind = z.infer<typeof WaterfallStepKindSchema>;
export declare const BaseWaterfallStepSchema: z.ZodObject<{
    id: z.ZodString;
    label: z.ZodString;
    format: z.ZodOptional<z.ZodString>;
    colorToken: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    label: string;
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}, {
    id: string;
    label: string;
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}>;
export declare const StartStepSchema: z.ZodObject<{
    id: z.ZodString;
    label: z.ZodString;
    format: z.ZodOptional<z.ZodString>;
    colorToken: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
} & {
    kind: z.ZodLiteral<"start">;
    value: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    id: string;
    label: string;
    value: number;
    kind: "start";
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}, {
    id: string;
    label: string;
    value: number;
    kind: "start";
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}>;
export type StartStep = z.infer<typeof StartStepSchema>;
export declare const DeltaStepSchema: z.ZodObject<{
    id: z.ZodString;
    label: z.ZodString;
    format: z.ZodOptional<z.ZodString>;
    colorToken: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
} & {
    kind: z.ZodLiteral<"delta">;
    value: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    id: string;
    label: string;
    value: number;
    kind: "delta";
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}, {
    id: string;
    label: string;
    value: number;
    kind: "delta";
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}>;
export type DeltaStep = z.infer<typeof DeltaStepSchema>;
export declare const SubtotalStepSchema: z.ZodObject<{
    id: z.ZodString;
    label: z.ZodString;
    format: z.ZodOptional<z.ZodString>;
    colorToken: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
} & {
    kind: z.ZodLiteral<"subtotal">;
    value: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    id: string;
    label: string;
    kind: "subtotal";
    format?: string | undefined;
    colorToken?: string | undefined;
    value?: number | undefined;
    metadata?: Record<string, unknown> | undefined;
}, {
    id: string;
    label: string;
    kind: "subtotal";
    format?: string | undefined;
    colorToken?: string | undefined;
    value?: number | undefined;
    metadata?: Record<string, unknown> | undefined;
}>;
export type SubtotalStep = z.infer<typeof SubtotalStepSchema>;
export declare const TotalStepSchema: z.ZodObject<{
    id: z.ZodString;
    label: z.ZodString;
    format: z.ZodOptional<z.ZodString>;
    colorToken: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
} & {
    kind: z.ZodLiteral<"total">;
    value: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    id: string;
    label: string;
    kind: "total";
    format?: string | undefined;
    colorToken?: string | undefined;
    value?: number | undefined;
    metadata?: Record<string, unknown> | undefined;
}, {
    id: string;
    label: string;
    kind: "total";
    format?: string | undefined;
    colorToken?: string | undefined;
    value?: number | undefined;
    metadata?: Record<string, unknown> | undefined;
}>;
export type TotalStep = z.infer<typeof TotalStepSchema>;
export declare const WaterfallStepSchema: z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
    id: z.ZodString;
    label: z.ZodString;
    format: z.ZodOptional<z.ZodString>;
    colorToken: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
} & {
    kind: z.ZodLiteral<"start">;
    value: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    id: string;
    label: string;
    value: number;
    kind: "start";
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}, {
    id: string;
    label: string;
    value: number;
    kind: "start";
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}>, z.ZodObject<{
    id: z.ZodString;
    label: z.ZodString;
    format: z.ZodOptional<z.ZodString>;
    colorToken: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
} & {
    kind: z.ZodLiteral<"delta">;
    value: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    id: string;
    label: string;
    value: number;
    kind: "delta";
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}, {
    id: string;
    label: string;
    value: number;
    kind: "delta";
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}>, z.ZodObject<{
    id: z.ZodString;
    label: z.ZodString;
    format: z.ZodOptional<z.ZodString>;
    colorToken: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
} & {
    kind: z.ZodLiteral<"subtotal">;
    value: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    id: string;
    label: string;
    kind: "subtotal";
    format?: string | undefined;
    colorToken?: string | undefined;
    value?: number | undefined;
    metadata?: Record<string, unknown> | undefined;
}, {
    id: string;
    label: string;
    kind: "subtotal";
    format?: string | undefined;
    colorToken?: string | undefined;
    value?: number | undefined;
    metadata?: Record<string, unknown> | undefined;
}>, z.ZodObject<{
    id: z.ZodString;
    label: z.ZodString;
    format: z.ZodOptional<z.ZodString>;
    colorToken: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
} & {
    kind: z.ZodLiteral<"total">;
    value: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    id: string;
    label: string;
    kind: "total";
    format?: string | undefined;
    colorToken?: string | undefined;
    value?: number | undefined;
    metadata?: Record<string, unknown> | undefined;
}, {
    id: string;
    label: string;
    kind: "total";
    format?: string | undefined;
    colorToken?: string | undefined;
    value?: number | undefined;
    metadata?: Record<string, unknown> | undefined;
}>]>;
export type WaterfallStep = z.infer<typeof WaterfallStepSchema>;
export declare const TotalModeSchema: z.ZodEnum<["checkpoint", "calculated"]>;
export type TotalMode = z.infer<typeof TotalModeSchema>;
export declare const CagrArrowAnnotationSchema: z.ZodObject<{
    id: z.ZodString;
    kind: z.ZodLiteral<"cagr_arrow">;
    fromStepId: z.ZodString;
    toStepId: z.ZodString;
    periods: z.ZodNumber;
    label: z.ZodOptional<z.ZodString>;
    format: z.ZodOptional<z.ZodString>;
    colorToken: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    kind: "cagr_arrow";
    fromStepId: string;
    toStepId: string;
    periods: number;
    label?: string | undefined;
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}, {
    id: string;
    kind: "cagr_arrow";
    fromStepId: string;
    toStepId: string;
    periods: number;
    label?: string | undefined;
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}>;
export type CagrArrowAnnotation = z.infer<typeof CagrArrowAnnotationSchema>;
export declare const LevelDiffAnnotationSchema: z.ZodObject<{
    id: z.ZodString;
    kind: z.ZodLiteral<"level_diff">;
    fromStepId: z.ZodString;
    toStepId: z.ZodString;
    mode: z.ZodEnum<["abs", "pct", "both"]>;
    label: z.ZodOptional<z.ZodString>;
    format: z.ZodOptional<z.ZodString>;
    colorToken: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    kind: "level_diff";
    fromStepId: string;
    toStepId: string;
    mode: "abs" | "pct" | "both";
    label?: string | undefined;
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}, {
    id: string;
    kind: "level_diff";
    fromStepId: string;
    toStepId: string;
    mode: "abs" | "pct" | "both";
    label?: string | undefined;
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}>;
export type LevelDiffAnnotation = z.infer<typeof LevelDiffAnnotationSchema>;
export declare const AnnotationSpecSchema: z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
    id: z.ZodString;
    kind: z.ZodLiteral<"cagr_arrow">;
    fromStepId: z.ZodString;
    toStepId: z.ZodString;
    periods: z.ZodNumber;
    label: z.ZodOptional<z.ZodString>;
    format: z.ZodOptional<z.ZodString>;
    colorToken: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    kind: "cagr_arrow";
    fromStepId: string;
    toStepId: string;
    periods: number;
    label?: string | undefined;
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}, {
    id: string;
    kind: "cagr_arrow";
    fromStepId: string;
    toStepId: string;
    periods: number;
    label?: string | undefined;
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}>, z.ZodObject<{
    id: z.ZodString;
    kind: z.ZodLiteral<"level_diff">;
    fromStepId: z.ZodString;
    toStepId: z.ZodString;
    mode: z.ZodEnum<["abs", "pct", "both"]>;
    label: z.ZodOptional<z.ZodString>;
    format: z.ZodOptional<z.ZodString>;
    colorToken: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    kind: "level_diff";
    fromStepId: string;
    toStepId: string;
    mode: "abs" | "pct" | "both";
    label?: string | undefined;
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}, {
    id: string;
    kind: "level_diff";
    fromStepId: string;
    toStepId: string;
    mode: "abs" | "pct" | "both";
    label?: string | undefined;
    format?: string | undefined;
    colorToken?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}>]>;
export type AnnotationSpec = z.infer<typeof AnnotationSpecSchema>;
export declare const WaterfallOptionsSchema: z.ZodObject<{
    orientation: z.ZodDefault<z.ZodEnum<["vertical", "horizontal"]>>;
    showConnectors: z.ZodDefault<z.ZodBoolean>;
    showZeroLine: z.ZodDefault<z.ZodBoolean>;
    barPadding: z.ZodDefault<z.ZodNumber>;
    columnWidth: z.ZodOptional<z.ZodNumber>;
    gap: z.ZodOptional<z.ZodNumber>;
    valueLabelPosition: z.ZodDefault<z.ZodEnum<["outside", "inside", "auto"]>>;
    categoryLabelRotation: z.ZodDefault<z.ZodNumber>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    orientation: "vertical" | "horizontal";
    showConnectors: boolean;
    showZeroLine: boolean;
    barPadding: number;
    valueLabelPosition: "outside" | "inside" | "auto";
    categoryLabelRotation: number;
    metadata?: Record<string, unknown> | undefined;
    columnWidth?: number | undefined;
    gap?: number | undefined;
}, {
    metadata?: Record<string, unknown> | undefined;
    orientation?: "vertical" | "horizontal" | undefined;
    showConnectors?: boolean | undefined;
    showZeroLine?: boolean | undefined;
    barPadding?: number | undefined;
    columnWidth?: number | undefined;
    gap?: number | undefined;
    valueLabelPosition?: "outside" | "inside" | "auto" | undefined;
    categoryLabelRotation?: number | undefined;
}>;
export type WaterfallOptions = z.infer<typeof WaterfallOptionsSchema>;
export declare const RawWaterfallSpecSchema: z.ZodObject<{
    id: z.ZodString;
    title: z.ZodOptional<z.ZodString>;
    subtitle: z.ZodOptional<z.ZodString>;
    totalMode: z.ZodEnum<["checkpoint", "calculated"]>;
    steps: z.ZodArray<z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        format: z.ZodOptional<z.ZodString>;
        colorToken: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    } & {
        kind: z.ZodLiteral<"start">;
        value: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        id: string;
        label: string;
        value: number;
        kind: "start";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    }, {
        id: string;
        label: string;
        value: number;
        kind: "start";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    }>, z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        format: z.ZodOptional<z.ZodString>;
        colorToken: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    } & {
        kind: z.ZodLiteral<"delta">;
        value: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        id: string;
        label: string;
        value: number;
        kind: "delta";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    }, {
        id: string;
        label: string;
        value: number;
        kind: "delta";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    }>, z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        format: z.ZodOptional<z.ZodString>;
        colorToken: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    } & {
        kind: z.ZodLiteral<"subtotal">;
        value: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        label: string;
        kind: "subtotal";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    }, {
        id: string;
        label: string;
        kind: "subtotal";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    }>, z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        format: z.ZodOptional<z.ZodString>;
        colorToken: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    } & {
        kind: z.ZodLiteral<"total">;
        value: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        label: string;
        kind: "total";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    }, {
        id: string;
        label: string;
        kind: "total";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    }>]>, "many">;
    annotations: z.ZodDefault<z.ZodArray<z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
        id: z.ZodString;
        kind: z.ZodLiteral<"cagr_arrow">;
        fromStepId: z.ZodString;
        toStepId: z.ZodString;
        periods: z.ZodNumber;
        label: z.ZodOptional<z.ZodString>;
        format: z.ZodOptional<z.ZodString>;
        colorToken: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        kind: "cagr_arrow";
        fromStepId: string;
        toStepId: string;
        periods: number;
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    }, {
        id: string;
        kind: "cagr_arrow";
        fromStepId: string;
        toStepId: string;
        periods: number;
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    }>, z.ZodObject<{
        id: z.ZodString;
        kind: z.ZodLiteral<"level_diff">;
        fromStepId: z.ZodString;
        toStepId: z.ZodString;
        mode: z.ZodEnum<["abs", "pct", "both"]>;
        label: z.ZodOptional<z.ZodString>;
        format: z.ZodOptional<z.ZodString>;
        colorToken: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        kind: "level_diff";
        fromStepId: string;
        toStepId: string;
        mode: "abs" | "pct" | "both";
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    }, {
        id: string;
        kind: "level_diff";
        fromStepId: string;
        toStepId: string;
        mode: "abs" | "pct" | "both";
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    }>]>, "many">>;
    options: z.ZodDefault<z.ZodObject<{
        orientation: z.ZodDefault<z.ZodEnum<["vertical", "horizontal"]>>;
        showConnectors: z.ZodDefault<z.ZodBoolean>;
        showZeroLine: z.ZodDefault<z.ZodBoolean>;
        barPadding: z.ZodDefault<z.ZodNumber>;
        columnWidth: z.ZodOptional<z.ZodNumber>;
        gap: z.ZodOptional<z.ZodNumber>;
        valueLabelPosition: z.ZodDefault<z.ZodEnum<["outside", "inside", "auto"]>>;
        categoryLabelRotation: z.ZodDefault<z.ZodNumber>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, "strip", z.ZodTypeAny, {
        orientation: "vertical" | "horizontal";
        showConnectors: boolean;
        showZeroLine: boolean;
        barPadding: number;
        valueLabelPosition: "outside" | "inside" | "auto";
        categoryLabelRotation: number;
        metadata?: Record<string, unknown> | undefined;
        columnWidth?: number | undefined;
        gap?: number | undefined;
    }, {
        metadata?: Record<string, unknown> | undefined;
        orientation?: "vertical" | "horizontal" | undefined;
        showConnectors?: boolean | undefined;
        showZeroLine?: boolean | undefined;
        barPadding?: number | undefined;
        columnWidth?: number | undefined;
        gap?: number | undefined;
        valueLabelPosition?: "outside" | "inside" | "auto" | undefined;
        categoryLabelRotation?: number | undefined;
    }>>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    options: {
        orientation: "vertical" | "horizontal";
        showConnectors: boolean;
        showZeroLine: boolean;
        barPadding: number;
        valueLabelPosition: "outside" | "inside" | "auto";
        categoryLabelRotation: number;
        metadata?: Record<string, unknown> | undefined;
        columnWidth?: number | undefined;
        gap?: number | undefined;
    };
    totalMode: "checkpoint" | "calculated";
    steps: ({
        id: string;
        label: string;
        value: number;
        kind: "start";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        value: number;
        kind: "delta";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        kind: "subtotal";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        kind: "total";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    })[];
    annotations: ({
        id: string;
        kind: "cagr_arrow";
        fromStepId: string;
        toStepId: string;
        periods: number;
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        kind: "level_diff";
        fromStepId: string;
        toStepId: string;
        mode: "abs" | "pct" | "both";
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    })[];
    metadata?: Record<string, unknown> | undefined;
    title?: string | undefined;
    subtitle?: string | undefined;
}, {
    id: string;
    totalMode: "checkpoint" | "calculated";
    steps: ({
        id: string;
        label: string;
        value: number;
        kind: "start";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        value: number;
        kind: "delta";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        kind: "subtotal";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        kind: "total";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    })[];
    options?: {
        metadata?: Record<string, unknown> | undefined;
        orientation?: "vertical" | "horizontal" | undefined;
        showConnectors?: boolean | undefined;
        showZeroLine?: boolean | undefined;
        barPadding?: number | undefined;
        columnWidth?: number | undefined;
        gap?: number | undefined;
        valueLabelPosition?: "outside" | "inside" | "auto" | undefined;
        categoryLabelRotation?: number | undefined;
    } | undefined;
    metadata?: Record<string, unknown> | undefined;
    title?: string | undefined;
    subtitle?: string | undefined;
    annotations?: ({
        id: string;
        kind: "cagr_arrow";
        fromStepId: string;
        toStepId: string;
        periods: number;
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        kind: "level_diff";
        fromStepId: string;
        toStepId: string;
        mode: "abs" | "pct" | "both";
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    })[] | undefined;
}>;
export declare const WaterfallSpecSchema: z.ZodEffects<z.ZodObject<{
    id: z.ZodString;
    title: z.ZodOptional<z.ZodString>;
    subtitle: z.ZodOptional<z.ZodString>;
    totalMode: z.ZodEnum<["checkpoint", "calculated"]>;
    steps: z.ZodArray<z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        format: z.ZodOptional<z.ZodString>;
        colorToken: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    } & {
        kind: z.ZodLiteral<"start">;
        value: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        id: string;
        label: string;
        value: number;
        kind: "start";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    }, {
        id: string;
        label: string;
        value: number;
        kind: "start";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    }>, z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        format: z.ZodOptional<z.ZodString>;
        colorToken: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    } & {
        kind: z.ZodLiteral<"delta">;
        value: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        id: string;
        label: string;
        value: number;
        kind: "delta";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    }, {
        id: string;
        label: string;
        value: number;
        kind: "delta";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    }>, z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        format: z.ZodOptional<z.ZodString>;
        colorToken: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    } & {
        kind: z.ZodLiteral<"subtotal">;
        value: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        label: string;
        kind: "subtotal";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    }, {
        id: string;
        label: string;
        kind: "subtotal";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    }>, z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        format: z.ZodOptional<z.ZodString>;
        colorToken: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    } & {
        kind: z.ZodLiteral<"total">;
        value: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        label: string;
        kind: "total";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    }, {
        id: string;
        label: string;
        kind: "total";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    }>]>, "many">;
    annotations: z.ZodDefault<z.ZodArray<z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
        id: z.ZodString;
        kind: z.ZodLiteral<"cagr_arrow">;
        fromStepId: z.ZodString;
        toStepId: z.ZodString;
        periods: z.ZodNumber;
        label: z.ZodOptional<z.ZodString>;
        format: z.ZodOptional<z.ZodString>;
        colorToken: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        kind: "cagr_arrow";
        fromStepId: string;
        toStepId: string;
        periods: number;
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    }, {
        id: string;
        kind: "cagr_arrow";
        fromStepId: string;
        toStepId: string;
        periods: number;
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    }>, z.ZodObject<{
        id: z.ZodString;
        kind: z.ZodLiteral<"level_diff">;
        fromStepId: z.ZodString;
        toStepId: z.ZodString;
        mode: z.ZodEnum<["abs", "pct", "both"]>;
        label: z.ZodOptional<z.ZodString>;
        format: z.ZodOptional<z.ZodString>;
        colorToken: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        kind: "level_diff";
        fromStepId: string;
        toStepId: string;
        mode: "abs" | "pct" | "both";
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    }, {
        id: string;
        kind: "level_diff";
        fromStepId: string;
        toStepId: string;
        mode: "abs" | "pct" | "both";
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    }>]>, "many">>;
    options: z.ZodDefault<z.ZodObject<{
        orientation: z.ZodDefault<z.ZodEnum<["vertical", "horizontal"]>>;
        showConnectors: z.ZodDefault<z.ZodBoolean>;
        showZeroLine: z.ZodDefault<z.ZodBoolean>;
        barPadding: z.ZodDefault<z.ZodNumber>;
        columnWidth: z.ZodOptional<z.ZodNumber>;
        gap: z.ZodOptional<z.ZodNumber>;
        valueLabelPosition: z.ZodDefault<z.ZodEnum<["outside", "inside", "auto"]>>;
        categoryLabelRotation: z.ZodDefault<z.ZodNumber>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, "strip", z.ZodTypeAny, {
        orientation: "vertical" | "horizontal";
        showConnectors: boolean;
        showZeroLine: boolean;
        barPadding: number;
        valueLabelPosition: "outside" | "inside" | "auto";
        categoryLabelRotation: number;
        metadata?: Record<string, unknown> | undefined;
        columnWidth?: number | undefined;
        gap?: number | undefined;
    }, {
        metadata?: Record<string, unknown> | undefined;
        orientation?: "vertical" | "horizontal" | undefined;
        showConnectors?: boolean | undefined;
        showZeroLine?: boolean | undefined;
        barPadding?: number | undefined;
        columnWidth?: number | undefined;
        gap?: number | undefined;
        valueLabelPosition?: "outside" | "inside" | "auto" | undefined;
        categoryLabelRotation?: number | undefined;
    }>>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    options: {
        orientation: "vertical" | "horizontal";
        showConnectors: boolean;
        showZeroLine: boolean;
        barPadding: number;
        valueLabelPosition: "outside" | "inside" | "auto";
        categoryLabelRotation: number;
        metadata?: Record<string, unknown> | undefined;
        columnWidth?: number | undefined;
        gap?: number | undefined;
    };
    totalMode: "checkpoint" | "calculated";
    steps: ({
        id: string;
        label: string;
        value: number;
        kind: "start";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        value: number;
        kind: "delta";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        kind: "subtotal";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        kind: "total";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    })[];
    annotations: ({
        id: string;
        kind: "cagr_arrow";
        fromStepId: string;
        toStepId: string;
        periods: number;
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        kind: "level_diff";
        fromStepId: string;
        toStepId: string;
        mode: "abs" | "pct" | "both";
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    })[];
    metadata?: Record<string, unknown> | undefined;
    title?: string | undefined;
    subtitle?: string | undefined;
}, {
    id: string;
    totalMode: "checkpoint" | "calculated";
    steps: ({
        id: string;
        label: string;
        value: number;
        kind: "start";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        value: number;
        kind: "delta";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        kind: "subtotal";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        kind: "total";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    })[];
    options?: {
        metadata?: Record<string, unknown> | undefined;
        orientation?: "vertical" | "horizontal" | undefined;
        showConnectors?: boolean | undefined;
        showZeroLine?: boolean | undefined;
        barPadding?: number | undefined;
        columnWidth?: number | undefined;
        gap?: number | undefined;
        valueLabelPosition?: "outside" | "inside" | "auto" | undefined;
        categoryLabelRotation?: number | undefined;
    } | undefined;
    metadata?: Record<string, unknown> | undefined;
    title?: string | undefined;
    subtitle?: string | undefined;
    annotations?: ({
        id: string;
        kind: "cagr_arrow";
        fromStepId: string;
        toStepId: string;
        periods: number;
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        kind: "level_diff";
        fromStepId: string;
        toStepId: string;
        mode: "abs" | "pct" | "both";
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    })[] | undefined;
}>, {
    id: string;
    options: {
        orientation: "vertical" | "horizontal";
        showConnectors: boolean;
        showZeroLine: boolean;
        barPadding: number;
        valueLabelPosition: "outside" | "inside" | "auto";
        categoryLabelRotation: number;
        metadata?: Record<string, unknown> | undefined;
        columnWidth?: number | undefined;
        gap?: number | undefined;
    };
    totalMode: "checkpoint" | "calculated";
    steps: ({
        id: string;
        label: string;
        value: number;
        kind: "start";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        value: number;
        kind: "delta";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        kind: "subtotal";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        kind: "total";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    })[];
    annotations: ({
        id: string;
        kind: "cagr_arrow";
        fromStepId: string;
        toStepId: string;
        periods: number;
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        kind: "level_diff";
        fromStepId: string;
        toStepId: string;
        mode: "abs" | "pct" | "both";
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    })[];
    metadata?: Record<string, unknown> | undefined;
    title?: string | undefined;
    subtitle?: string | undefined;
}, {
    id: string;
    totalMode: "checkpoint" | "calculated";
    steps: ({
        id: string;
        label: string;
        value: number;
        kind: "start";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        value: number;
        kind: "delta";
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        kind: "subtotal";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        label: string;
        kind: "total";
        format?: string | undefined;
        colorToken?: string | undefined;
        value?: number | undefined;
        metadata?: Record<string, unknown> | undefined;
    })[];
    options?: {
        metadata?: Record<string, unknown> | undefined;
        orientation?: "vertical" | "horizontal" | undefined;
        showConnectors?: boolean | undefined;
        showZeroLine?: boolean | undefined;
        barPadding?: number | undefined;
        columnWidth?: number | undefined;
        gap?: number | undefined;
        valueLabelPosition?: "outside" | "inside" | "auto" | undefined;
        categoryLabelRotation?: number | undefined;
    } | undefined;
    metadata?: Record<string, unknown> | undefined;
    title?: string | undefined;
    subtitle?: string | undefined;
    annotations?: ({
        id: string;
        kind: "cagr_arrow";
        fromStepId: string;
        toStepId: string;
        periods: number;
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    } | {
        id: string;
        kind: "level_diff";
        fromStepId: string;
        toStepId: string;
        mode: "abs" | "pct" | "both";
        label?: string | undefined;
        format?: string | undefined;
        colorToken?: string | undefined;
        metadata?: Record<string, unknown> | undefined;
    })[] | undefined;
}>;
export type WaterfallSpec = z.infer<typeof WaterfallSpecSchema>;
//# sourceMappingURL=chart-spec.d.ts.map
import { z } from "zod";
export declare const ChartLinkSourceTypeSchema: z.ZodEnum<["linked_excel", "excel_snapshot", "manual"]>;
export type ChartLinkSourceType = z.infer<typeof ChartLinkSourceTypeSchema>;
export declare const ChartLinkSourceSchema: z.ZodObject<{
    type: z.ZodEnum<["linked_excel", "excel_snapshot", "manual"]>;
    workbookId: z.ZodOptional<z.ZodString>;
    workbookName: z.ZodOptional<z.ZodString>;
    worksheet: z.ZodOptional<z.ZodString>;
    range: z.ZodOptional<z.ZodString>;
    dataHash: z.ZodOptional<z.ZodString>;
    lastExtractedAt: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    type: "linked_excel" | "excel_snapshot" | "manual";
    metadata?: Record<string, unknown> | undefined;
    workbookId?: string | undefined;
    workbookName?: string | undefined;
    worksheet?: string | undefined;
    range?: string | undefined;
    dataHash?: string | undefined;
    lastExtractedAt?: string | undefined;
}, {
    type: "linked_excel" | "excel_snapshot" | "manual";
    metadata?: Record<string, unknown> | undefined;
    workbookId?: string | undefined;
    workbookName?: string | undefined;
    worksheet?: string | undefined;
    range?: string | undefined;
    dataHash?: string | undefined;
    lastExtractedAt?: string | undefined;
}>;
export type ChartLinkSource = z.infer<typeof ChartLinkSourceSchema>;
export declare const ChartLinkPresentationSchema: z.ZodObject<{
    presentationId: z.ZodOptional<z.ZodString>;
    slideId: z.ZodOptional<z.ZodString>;
    shapeId: z.ZodOptional<z.ZodString>;
    placeholderName: z.ZodOptional<z.ZodString>;
    slideIndex: z.ZodOptional<z.ZodNumber>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    metadata?: Record<string, unknown> | undefined;
    presentationId?: string | undefined;
    slideId?: string | undefined;
    shapeId?: string | undefined;
    placeholderName?: string | undefined;
    slideIndex?: number | undefined;
}, {
    metadata?: Record<string, unknown> | undefined;
    presentationId?: string | undefined;
    slideId?: string | undefined;
    shapeId?: string | undefined;
    placeholderName?: string | undefined;
    slideIndex?: number | undefined;
}>;
export type ChartLinkPresentation = z.infer<typeof ChartLinkPresentationSchema>;
export declare const ChartLinkChartSchema: z.ZodObject<{
    chartType: z.ZodDefault<z.ZodLiteral<"waterfall">>;
    specSnapshot: z.ZodEffects<z.ZodObject<{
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
    version: z.ZodDefault<z.ZodNumber>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    chartType: "waterfall";
    specSnapshot: {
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
    };
    version: number;
    metadata?: Record<string, unknown> | undefined;
}, {
    specSnapshot: {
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
    };
    metadata?: Record<string, unknown> | undefined;
    chartType?: "waterfall" | undefined;
    version?: number | undefined;
}>;
export type ChartLinkChart = z.infer<typeof ChartLinkChartSchema>;
export declare const ChartLinkSyncStatusSchema: z.ZodEnum<["in_sync", "out_of_sync", "detached", "conflict"]>;
export type ChartLinkSyncStatus = z.infer<typeof ChartLinkSyncStatusSchema>;
export declare const ChartLinkSyncSchema: z.ZodObject<{
    status: z.ZodDefault<z.ZodEnum<["in_sync", "out_of_sync", "detached", "conflict"]>>;
    autoSync: z.ZodDefault<z.ZodBoolean>;
    lastSyncedAt: z.ZodOptional<z.ZodString>;
    pendingChanges: z.ZodDefault<z.ZodBoolean>;
    error: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    status: "in_sync" | "out_of_sync" | "detached" | "conflict";
    autoSync: boolean;
    pendingChanges: boolean;
    metadata?: Record<string, unknown> | undefined;
    lastSyncedAt?: string | undefined;
    error?: string | undefined;
}, {
    status?: "in_sync" | "out_of_sync" | "detached" | "conflict" | undefined;
    metadata?: Record<string, unknown> | undefined;
    autoSync?: boolean | undefined;
    lastSyncedAt?: string | undefined;
    pendingChanges?: boolean | undefined;
    error?: string | undefined;
}>;
export type ChartLinkSync = z.infer<typeof ChartLinkSyncSchema>;
export declare const ChartLinkSchema: z.ZodObject<{
    id: z.ZodString;
    source: z.ZodObject<{
        type: z.ZodEnum<["linked_excel", "excel_snapshot", "manual"]>;
        workbookId: z.ZodOptional<z.ZodString>;
        workbookName: z.ZodOptional<z.ZodString>;
        worksheet: z.ZodOptional<z.ZodString>;
        range: z.ZodOptional<z.ZodString>;
        dataHash: z.ZodOptional<z.ZodString>;
        lastExtractedAt: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, "strip", z.ZodTypeAny, {
        type: "linked_excel" | "excel_snapshot" | "manual";
        metadata?: Record<string, unknown> | undefined;
        workbookId?: string | undefined;
        workbookName?: string | undefined;
        worksheet?: string | undefined;
        range?: string | undefined;
        dataHash?: string | undefined;
        lastExtractedAt?: string | undefined;
    }, {
        type: "linked_excel" | "excel_snapshot" | "manual";
        metadata?: Record<string, unknown> | undefined;
        workbookId?: string | undefined;
        workbookName?: string | undefined;
        worksheet?: string | undefined;
        range?: string | undefined;
        dataHash?: string | undefined;
        lastExtractedAt?: string | undefined;
    }>;
    presentation: z.ZodObject<{
        presentationId: z.ZodOptional<z.ZodString>;
        slideId: z.ZodOptional<z.ZodString>;
        shapeId: z.ZodOptional<z.ZodString>;
        placeholderName: z.ZodOptional<z.ZodString>;
        slideIndex: z.ZodOptional<z.ZodNumber>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, "strip", z.ZodTypeAny, {
        metadata?: Record<string, unknown> | undefined;
        presentationId?: string | undefined;
        slideId?: string | undefined;
        shapeId?: string | undefined;
        placeholderName?: string | undefined;
        slideIndex?: number | undefined;
    }, {
        metadata?: Record<string, unknown> | undefined;
        presentationId?: string | undefined;
        slideId?: string | undefined;
        shapeId?: string | undefined;
        placeholderName?: string | undefined;
        slideIndex?: number | undefined;
    }>;
    chart: z.ZodObject<{
        chartType: z.ZodDefault<z.ZodLiteral<"waterfall">>;
        specSnapshot: z.ZodEffects<z.ZodObject<{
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
        version: z.ZodDefault<z.ZodNumber>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, "strip", z.ZodTypeAny, {
        chartType: "waterfall";
        specSnapshot: {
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
        };
        version: number;
        metadata?: Record<string, unknown> | undefined;
    }, {
        specSnapshot: {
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
        };
        metadata?: Record<string, unknown> | undefined;
        chartType?: "waterfall" | undefined;
        version?: number | undefined;
    }>;
    sync: z.ZodObject<{
        status: z.ZodDefault<z.ZodEnum<["in_sync", "out_of_sync", "detached", "conflict"]>>;
        autoSync: z.ZodDefault<z.ZodBoolean>;
        lastSyncedAt: z.ZodOptional<z.ZodString>;
        pendingChanges: z.ZodDefault<z.ZodBoolean>;
        error: z.ZodOptional<z.ZodString>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    }, "strip", z.ZodTypeAny, {
        status: "in_sync" | "out_of_sync" | "detached" | "conflict";
        autoSync: boolean;
        pendingChanges: boolean;
        metadata?: Record<string, unknown> | undefined;
        lastSyncedAt?: string | undefined;
        error?: string | undefined;
    }, {
        status?: "in_sync" | "out_of_sync" | "detached" | "conflict" | undefined;
        metadata?: Record<string, unknown> | undefined;
        autoSync?: boolean | undefined;
        lastSyncedAt?: string | undefined;
        pendingChanges?: boolean | undefined;
        error?: string | undefined;
    }>;
    createdAt: z.ZodOptional<z.ZodString>;
    updatedAt: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    source: {
        type: "linked_excel" | "excel_snapshot" | "manual";
        metadata?: Record<string, unknown> | undefined;
        workbookId?: string | undefined;
        workbookName?: string | undefined;
        worksheet?: string | undefined;
        range?: string | undefined;
        dataHash?: string | undefined;
        lastExtractedAt?: string | undefined;
    };
    presentation: {
        metadata?: Record<string, unknown> | undefined;
        presentationId?: string | undefined;
        slideId?: string | undefined;
        shapeId?: string | undefined;
        placeholderName?: string | undefined;
        slideIndex?: number | undefined;
    };
    chart: {
        chartType: "waterfall";
        specSnapshot: {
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
        };
        version: number;
        metadata?: Record<string, unknown> | undefined;
    };
    sync: {
        status: "in_sync" | "out_of_sync" | "detached" | "conflict";
        autoSync: boolean;
        pendingChanges: boolean;
        metadata?: Record<string, unknown> | undefined;
        lastSyncedAt?: string | undefined;
        error?: string | undefined;
    };
    metadata?: Record<string, unknown> | undefined;
    createdAt?: string | undefined;
    updatedAt?: string | undefined;
}, {
    id: string;
    source: {
        type: "linked_excel" | "excel_snapshot" | "manual";
        metadata?: Record<string, unknown> | undefined;
        workbookId?: string | undefined;
        workbookName?: string | undefined;
        worksheet?: string | undefined;
        range?: string | undefined;
        dataHash?: string | undefined;
        lastExtractedAt?: string | undefined;
    };
    presentation: {
        metadata?: Record<string, unknown> | undefined;
        presentationId?: string | undefined;
        slideId?: string | undefined;
        shapeId?: string | undefined;
        placeholderName?: string | undefined;
        slideIndex?: number | undefined;
    };
    chart: {
        specSnapshot: {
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
        };
        metadata?: Record<string, unknown> | undefined;
        chartType?: "waterfall" | undefined;
        version?: number | undefined;
    };
    sync: {
        status?: "in_sync" | "out_of_sync" | "detached" | "conflict" | undefined;
        metadata?: Record<string, unknown> | undefined;
        autoSync?: boolean | undefined;
        lastSyncedAt?: string | undefined;
        pendingChanges?: boolean | undefined;
        error?: string | undefined;
    };
    metadata?: Record<string, unknown> | undefined;
    createdAt?: string | undefined;
    updatedAt?: string | undefined;
}>;
export type ChartLink = z.infer<typeof ChartLinkSchema>;
//# sourceMappingURL=chart-link.d.ts.map
# Open-ThinkCell Architecture

`open-thinkcell` is a modular, deterministic TypeScript engine for generating professional corporate charts (such as Think-Cell style waterfall charts) across Office Add-ins, PPTX files, SVG renderers, and AI agent integrations via the Model Context Protocol (MCP).

---

## 1. Architecture Pipeline

```text
[ Data Source / Excel ]
         │
         ▼
  [ ChartLink ] ─── (Source tracking, data hashes, sync state)
         │
         ▼
[ WaterfallSpec ] ── (Zod validated contracts: steps, totalMode, annotations)
         │
         ▼
 [ Core: Math ] ─── (Deterministic running totals, subtotals, CAGR, level diffs)
         │
         ▼
[ Core: Layout ] ── (Canvas mapping, column slots, connectors, label collisions)
         │
         ▼
[ SceneGraph ] ──── (Validated tree: Rect, Line, Text, Arrow, Group nodes)
         │
         ├──────────────────────┬──────────────────────┐
         ▼                      ▼                      ▼
  [ SVG Renderer ]      [ Office.js Addin ]     [ PPTX Renderer ]
```

### Pipeline Stages

1. **Contracts (`@open-thinkcell/contracts`)**:
   - Strictly validates all chart specifications (`WaterfallSpec`), linking metadata (`ChartLink`), and target canvas primitives (`SceneGraph`) with runtime Zod schemas and derived TypeScript types.
2. **Deterministic Math (`@open-thinkcell/core/math`)**:
   - `waterfall.ts`: Computes column base, height, direction, running totals, and checkpoint discrepancies with floating-point precision guards.
   - `annotations.ts`: Computes CAGR percentages and absolute/relative level differences across arbitrary steps.
3. **Deterministic Layout (`@open-thinkcell/core/layout`)**:
   - `waterfall.ts`: Computes plot area, scales mathematical domain `[minY, maxY]` into canvas point coordinates, column dimensions, and step connector lines.
   - `labels.ts`: Places value labels, category labels, discrepancy badges, and resolves label collisions.
4. **SceneGraph Builder & Validator (`@open-thinkcell/core/scene-graph`)**:
   - Assembles semantic `SceneNode` primitives into a hierarchically grouped `SceneGraph` tree.
   - Validates uniqueness of node IDs, positive dimensions, coordinate boundaries, and contract invariants.
5. **Renderers (`packages/renderers/*`)**:
   - Consumes the validated `SceneGraph` to render into target backends (SVG, PowerPoint Shapes via Office.js, or raw `.pptx` XML packages).

---

## 2. Coordinate System

- **Units**: Dimensions and coordinates are strictly measured in **points** (`1 pt = 1/72 inch`). This matches typography standards, PDF geometry, and PowerPoint / Office slide layouts (e.g., standard 16:9 widescreen PowerPoint canvas is `720 pt × 405 pt`).
- **Origin `(0, 0)`**: Top-left corner of the canvas.
  - `x` increases from left to right.
  - `y` increases from top to bottom.
- **Value to Canvas `Y` Mapping**:
  - High mathematical values correspond to smaller canvas `y` coordinates.
  - Scale mapping:
    $$\text{fraction} = \frac{\text{maxScaleValue} - \text{val}}{\text{maxScaleValue} - \text{minScaleValue}}$$
    $$y = \text{plotArea.top} + \text{fraction} \times \text{plotArea.height}$$
  - Zero baseline ($y = 0$) is calculated dynamically using this linear mapping.

---

## 3. Subtotal & Total Semantics

Open-ThinkCell explicitly models `totalMode` as an enum: `"checkpoint" | "calculated"`. These modes are never silently mixed or inferred implicitly.

### A. Calculated Mode (`totalMode: "calculated"`)
- Suitable for operational models, forecast walks, and exploratory financial bridges.
- Starting from initial steps (`start`), deltas (`delta`) accumulate continuously into the running total:
  $$\text{runningTotal}_{i} = \text{runningTotal}_{i-1} + \text{value}_i$$
- **Subtotal steps (`subtotal`)**:
  - Automatically evaluate to the running cumulative total up to that point.
  - Does not reset or mutate the running total.
- **Total steps (`total`)**:
  - Automatically evaluate to the final accumulated sum of all preceding components.

### B. Checkpoint Mode (`totalMode: "checkpoint"`)
- Designed for audited financial reports, SEC filings, and balance sheets where reported numbers must be validated against stated line items.
- In checkpoint mode, any step with `kind: "total"` **must** supply an explicit `value`.
- The math engine compares the accumulated running total against the stated checkpoint value:
  $$\text{diff} = \text{runningTotal} - \text{checkpointValue}$$
- If $|\text{diff}| > 10^{-6}$:
  - A formal discrepancy is recorded: `{ stepId, expected, actual, diff }`.
  - A visual discrepancy badge is positioned in the layout rather than silently forcing or disguising the mismatch.

### C. Bar Geometry
- **Start / Subtotal / Total Bars**:
  - Grounded columns that begin at the zero baseline ($0.0$) and extend to their respective value level.
- **Delta Bars**:
  - Floating columns that begin at the previous step's end value ($\text{startValue} = \text{runningTotal}_{i-1}$) and terminate at $\text{startValue} + \text{delta}$.
- **Connector Lines**:
  - Horizontal dashed lines that connect the top/bottom of column $i$ to the baseline of column $i+1$.

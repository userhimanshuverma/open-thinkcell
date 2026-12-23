# Open-ThinkCell Compatibility & Office.js Host Notes

This document describes cross-platform compatibility rules across PowerPoint desktop, PowerPoint on the Web, Excel, and raw OOXML generation.

---

## 1. Office.js PowerPoint Host Limitations

### A. Shape Grouping Requirement Sets
- **Requirement Set**: `shapes.addGroup()` is only supported in PowerPoint Requirement Sets **Presentation 1.2+**. Older desktop builds and older web runtimes do not expose `addGroup()`.
- **Open-ThinkCell Strategy**:
  - The translator avoids depending on `shapes.addGroup()`. Instead, each primitive shape (`rect`, `line`, `text`, `arrow`) receives individual tagging in its `name` attribute and `altTextDescription` JSON payload.
  - A primary root shape is tagged with `open-thinkcell:chart:<chartId>` and `tags.add("open-thinkcell:root", "true")`.
  - Chart discovery (`findExistingChartShapes`) inspects shape tags and alt-text payloads, ensuring full chart discovery and lifecycle replacement across all Office.js versions.

### B. Default Text Box Margins (7.2 pt)
- In PowerPoint, native text boxes apply default internal padding of **7.2 pt** (0.1 inch) on all sides (`leftMargin`, `rightMargin`, `topMargin`, `bottomMargin`).
- **Open-ThinkCell Strategy**:
  - When rendering via PPTX (`pptxgenjs`), internal margins are zeroed out (`margin: 0`).
  - When rendering via Office.js, label positions are calculated with anchor offsets matching typography baselines (`textBaseline: "middle" | "bottom" | "top"`).
  - On hosts supporting `textFrame.leftMargin`, margins can be set to 0.

---

## 2. Cross-Renderer Metadata Parity

Charts created in one renderer can be opened, discovered, and refreshed by another without schema loss:

| Renderer | Storage Location | Key Attributes |
|---|---|---|
| **PPTX Generator** (`@open-thinkcell/renderer-pptx`) | `ppt/slides/slide1.xml` (`<p:cNvPr>`) + `ppt/open-thinkcell/metadata.json` in ZIP | `name="open-thinkcell:chart:<chartId>"`, `descr="<JSON>"` |
| **Office.js Renderer** (`@open-thinkcell/renderer-office-js`) | Shape `name`, `altTextTitle`, `altTextDescription`, and `tags` collection | `open-thinkcell:chart:<chartId>`, `open-thinkcell:chartId` tag |
| **SVG Renderer** (`@open-thinkcell/renderer-svg`) | DOM element attributes | `data-chart-id`, `data-step-id`, `data-role` |

---

## 3. Excel Ingestion & Formula Compatibility

- **Formula Evaluation**: Cell values are read via `cell.value.result` (the cached formula result computed by Excel). If uncalculated, fallback string coercion is applied.
- **Date Values**: Serialized to ISO 8601 UTC timestamps.
- **Data Hashing**: Canonical JSON serialization of `{ sheet, range, headers, rows }` is hashed via SHA-256. Leading and trailing empty rows/columns are pruned prior to hashing to ensure whitespace-invariant change detection.

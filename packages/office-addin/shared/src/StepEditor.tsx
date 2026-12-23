import React from "react";
import type {
  WaterfallSpec,
  WaterfallStep,
  WaterfallStepKind,
  TotalMode,
} from "@open-thinkcell/contracts";

export interface StepEditorProps {
  spec: WaterfallSpec;
  onChange: (updatedSpec: WaterfallSpec) => void;
}

export const StepEditor: React.FC<StepEditorProps> = ({ spec, onChange }) => {
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({
      ...spec,
      title: e.target.value,
    });
  };

  const handleTotalModeChange = (mode: TotalMode) => {
    onChange({
      ...spec,
      totalMode: mode,
    });
  };

  const handleStepChange = (
    index: number,
    field: keyof WaterfallStep,
    value: string | number
  ) => {
    const nextSteps = [...spec.steps];
    const target = { ...nextSteps[index] };

    if (field === "label") {
      target.label = String(value);
    } else if (field === "value") {
      target.value = typeof value === "number" ? value : parseFloat(String(value)) || 0;
    } else if (field === "kind") {
      target.kind = value as WaterfallStepKind;
    }

    nextSteps[index] = target;
    onChange({
      ...spec,
      steps: nextSteps,
    });
  };

  const handleAddStep = () => {
    const newId = `step-${spec.steps.length + 1}-${Date.now().toString(36)}`;
    const newStep: WaterfallStep = {
      id: newId,
      label: `New Step ${spec.steps.length + 1}`,
      kind: "delta",
      value: 10,
    };
    onChange({
      ...spec,
      steps: [...spec.steps, newStep],
    });
  };

  const handleRemoveStep = (index: number) => {
    if (spec.steps.length <= 1) return;
    const nextSteps = spec.steps.filter((_, i) => i !== index);
    onChange({
      ...spec,
      steps: nextSteps,
    });
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        fontFamily: "Segoe UI, sans-serif",
        fontSize: "13px",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
        <label style={{ fontWeight: 600, color: "#374151" }}>Chart Title</label>
        <input
          type="text"
          value={spec.title ?? ""}
          onChange={handleTitleChange}
          placeholder="e.g. FY23 EBITDA Walk"
          style={{
            padding: "6px 10px",
            border: "1px solid #D1D5DB",
            borderRadius: "4px",
            fontSize: "13px",
          }}
        />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ fontWeight: 600, color: "#374151" }}>Total Mode:</span>
        <button
          type="button"
          onClick={() => handleTotalModeChange("calculated")}
          style={{
            padding: "4px 10px",
            borderRadius: "4px",
            border: "1px solid #D1D5DB",
            backgroundColor: spec.totalMode === "calculated" ? "#2563EB" : "#F3F4F6",
            color: spec.totalMode === "calculated" ? "#FFFFFF" : "#374151",
            cursor: "pointer",
            fontWeight: 500,
          }}
        >
          Calculated
        </button>
        <button
          type="button"
          onClick={() => handleTotalModeChange("checkpoint")}
          style={{
            padding: "4px 10px",
            borderRadius: "4px",
            border: "1px solid #D1D5DB",
            backgroundColor: spec.totalMode === "checkpoint" ? "#2563EB" : "#F3F4F6",
            color: spec.totalMode === "checkpoint" ? "#FFFFFF" : "#374151",
            cursor: "pointer",
            fontWeight: 500,
          }}
        >
          Checkpoint
        </button>
      </div>

      <div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
          <thead>
            <tr style={{ backgroundColor: "#F3F4F6", textAlign: "left" }}>
              <th style={{ padding: "6px 8px" }}>Kind</th>
              <th style={{ padding: "6px 8px" }}>Label</th>
              <th style={{ padding: "6px 8px" }}>Value</th>
              <th style={{ padding: "6px 8px", textAlign: "center" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {spec.steps.map((step, idx) => (
              <tr key={step.id} style={{ borderBottom: "1px solid #E5E7EB" }}>
                <td style={{ padding: "4px 6px" }}>
                  <select
                    value={step.kind}
                    onChange={(e) => handleStepChange(idx, "kind", e.target.value)}
                    style={{ padding: "2px 4px", fontSize: "12px" }}
                  >
                    <option value="start">start</option>
                    <option value="delta">delta</option>
                    <option value="subtotal">subtotal</option>
                    <option value="total">total</option>
                  </select>
                </td>
                <td style={{ padding: "4px 6px" }}>
                  <input
                    type="text"
                    value={step.label}
                    onChange={(e) => handleStepChange(idx, "label", e.target.value)}
                    style={{ width: "90%", padding: "2px 4px", fontSize: "12px" }}
                  />
                </td>
                <td style={{ padding: "4px 6px" }}>
                  <input
                    type="number"
                    value={step.value ?? 0}
                    onChange={(e) => handleStepChange(idx, "value", e.target.value)}
                    style={{ width: "80px", padding: "2px 4px", fontSize: "12px" }}
                  />
                </td>
                <td style={{ padding: "4px 6px", textAlign: "center" }}>
                  <button
                    type="button"
                    onClick={() => handleRemoveStep(idx)}
                    disabled={spec.steps.length <= 1}
                    style={{
                      border: "none",
                      background: "transparent",
                      color: spec.steps.length <= 1 ? "#9CA3AF" : "#DC2626",
                      cursor: spec.steps.length <= 1 ? "not-allowed" : "pointer",
                      fontWeight: "bold",
                    }}
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button
          type="button"
          onClick={handleAddStep}
          style={{
            marginTop: "8px",
            padding: "4px 10px",
            backgroundColor: "#F3F4F6",
            border: "1px solid #D1D5DB",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "12px",
            fontWeight: 500,
          }}
        >
          + Add Step
        </button>
      </div>
    </div>
  );
};

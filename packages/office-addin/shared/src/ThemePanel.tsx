import React from "react";
import type {
  WaterfallSpec,
  ThemePresetName,
  ChartTheme,
} from "@open-thinkcell/contracts";
import { resolveTheme, type ResolvedTheme } from "@open-thinkcell/core";

export interface ThemePanelProps {
  spec: WaterfallSpec;
  onChange: (updatedSpec: WaterfallSpec) => void;
}

export const ThemePanel: React.FC<ThemePanelProps> = ({ spec, onChange }) => {
  const currentTheme: ChartTheme = spec.options?.theme ?? {
    preset: "consulting-navy",
  };
  const resolved: ResolvedTheme = resolveTheme(currentTheme);

  const handlePresetChange = (preset: ThemePresetName) => {
    const updatedTheme: ChartTheme = {
      ...currentTheme,
      preset,
      paletteOverrides: undefined, // reset to preset defaults on switch
    };

    onChange({
      ...spec,
      options: {
        ...spec.options,
        theme: updatedTheme,
      },
    });
  };

  const handleColorChange = (
    role: "primary" | "positive" | "negative" | "muted" | "canvas",
    hex: string
  ) => {
    const updatedTheme: ChartTheme = {
      ...currentTheme,
      paletteOverrides: {
        ...currentTheme.paletteOverrides,
        [role]: hex,
      },
    };

    onChange({
      ...spec,
      options: {
        ...spec.options,
        theme: updatedTheme,
      },
    });
  };

  const handleToggle = (
    toggle: "showGridlines" | "showLegend" | "headerBand" | "showConnectors",
    val: boolean
  ) => {
    if (toggle === "showConnectors") {
      onChange({
        ...spec,
        options: {
          ...spec.options,
          showConnectors: val,
        },
      });
      return;
    }

    const updatedTheme: ChartTheme = {
      ...currentTheme,
      [toggle]: val,
    };

    onChange({
      ...spec,
      options: {
        ...spec.options,
        theme: updatedTheme,
      },
    });
  };

  const handleRadiusChange = (radius: number) => {
    const updatedTheme: ChartTheme = {
      ...currentTheme,
      barRadius: radius,
    };

    onChange({
      ...spec,
      options: {
        ...spec.options,
        theme: updatedTheme,
      },
    });
  };

  const presets: { id: ThemePresetName; label: string; swatch: string }[] = [
    { id: "consulting-navy", label: "Consulting Navy", swatch: "#0F2C59" },
    { id: "slate-minimal", label: "Slate Minimal", swatch: "#334155" },
    { id: "warm-editorial", label: "Warm Editorial", swatch: "#9A3412" },
  ];

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        fontFamily: "Segoe UI, sans-serif",
        fontSize: "12px",
        color: "#1F2937",
      }}
    >
      {/* Preset Selector */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <label style={{ fontWeight: 600, color: "#374151" }}>Theme Preset</label>
        <div style={{ display: "flex", gap: "6px" }}>
          {presets.map((p) => {
            const isSelected = (currentTheme.preset ?? "consulting-navy") === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handlePresetChange(p.id)}
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  padding: "6px 8px",
                  borderRadius: "4px",
                  border: `1px solid ${isSelected ? "#2563EB" : "#D1D5DB"}`,
                  backgroundColor: isSelected ? "#EFF6FF" : "#FFFFFF",
                  color: isSelected ? "#1D4ED8" : "#374151",
                  fontWeight: isSelected ? 600 : 400,
                  cursor: "pointer",
                }}
              >
                <span
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "2px",
                    backgroundColor: p.swatch,
                    display: "inline-block",
                  }}
                />
                <span style={{ fontSize: "11px" }}>{p.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Palette Overrides */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <label style={{ fontWeight: 600, color: "#374151" }}>Key Palette Colors</label>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: "8px",
            backgroundColor: "#F9FAFB",
            padding: "8px",
            borderRadius: "6px",
            border: "1px solid #E5E7EB",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <input
              type="color"
              value={resolved.palette.primary}
              onChange={(e) => handleColorChange("primary", e.target.value)}
              style={{ width: "24px", height: "24px", padding: 0, border: "none", cursor: "pointer" }}
            />
            <span>Base / Total</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <input
              type="color"
              value={resolved.palette.positive}
              onChange={(e) => handleColorChange("positive", e.target.value)}
              style={{ width: "24px", height: "24px", padding: 0, border: "none", cursor: "pointer" }}
            />
            <span>Increase (+)</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <input
              type="color"
              value={resolved.palette.negative}
              onChange={(e) => handleColorChange("negative", e.target.value)}
              style={{ width: "24px", height: "24px", padding: 0, border: "none", cursor: "pointer" }}
            />
            <span>Decrease (-)</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <input
              type="color"
              value={resolved.palette.muted}
              onChange={(e) => handleColorChange("muted", e.target.value)}
              style={{ width: "24px", height: "24px", padding: 0, border: "none", cursor: "pointer" }}
            />
            <span>Subtotal</span>
          </div>
        </div>
      </div>

      {/* Display & Layout Toggles */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <label style={{ fontWeight: 600, color: "#374151" }}>Display Toggles</label>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: "8px",
          }}
        >
          <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={resolved.tokens.headerBand}
              onChange={(e) => handleToggle("headerBand", e.target.checked)}
            />
            <span>Header Divider</span>
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={resolved.tokens.showGridlines}
              onChange={(e) => handleToggle("showGridlines", e.target.checked)}
            />
            <span>Gridlines</span>
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={spec.options?.showConnectors ?? true}
              onChange={(e) => handleToggle("showConnectors", e.target.checked)}
            />
            <span>Step Connectors</span>
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={resolved.tokens.showLegend}
              onChange={(e) => handleToggle("showLegend", e.target.checked)}
            />
            <span>Legend Row</span>
          </label>
        </div>
      </div>

      {/* Corner Radius Slider */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontWeight: 500 }}>Bar Corner Radius</span>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <input
            type="range"
            min={0}
            max={6}
            step={1}
            value={resolved.tokens.barRadius}
            onChange={(e) => handleRadiusChange(parseInt(e.target.value, 10))}
            style={{ width: "80px" }}
          />
          <span style={{ minWidth: "24px", textAlign: "right" }}>
            {resolved.tokens.barRadius} pt
          </span>
        </div>
      </div>
    </div>
  );
};

import React, { useMemo } from "react";
import type { WaterfallSpec } from "@open-thinkcell/contracts";
import { buildSceneGraph, validateSceneGraph } from "@open-thinkcell/core";
import { renderSceneGraphToSvg } from "@open-thinkcell/renderer-svg";

export interface ChartPreviewProps {
  spec: WaterfallSpec;
  className?: string;
  width?: number;
  height?: number;
}

export const ChartPreview: React.FC<ChartPreviewProps> = ({
  spec,
  className = "",
  width = 720,
  height = 405,
}) => {
  const { svgMarkup, validationErrors, isValid } = useMemo(() => {
    try {
      const scene = buildSceneGraph(spec, {
        canvas: { width, height, unit: "points" },
      });
      const val = validateSceneGraph(scene);

      if (!val.isValid) {
        return {
          svgMarkup: null,
          validationErrors: val.errors,
          isValid: false,
        };
      }

      const svg = renderSceneGraphToSvg(scene, {
        pretty: true,
        includeXmlHeader: false,
      });

      return {
        svgMarkup: svg,
        validationErrors: [],
        isValid: true,
      };
    } catch (err) {
      return {
        svgMarkup: null,
        validationErrors: [err instanceof Error ? err.message : String(err)],
        isValid: false,
      };
    }
  }, [spec, width, height]);

  return (
    <div
      className={`open-thinkcell-preview-container ${className}`}
      style={{
        display: "flex",
        flexDirection: "column",
        border: "1px solid #E5E7EB",
        borderRadius: "8px",
        overflow: "hidden",
        backgroundColor: "#FFFFFF",
      }}
    >
      <div
        style={{
          padding: "8px 12px",
          backgroundColor: "#F9FAFB",
          borderBottom: "1px solid #E5E7EB",
          fontSize: "12px",
          fontWeight: 600,
          color: "#374151",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span>Live Chart Preview ({spec.totalMode} mode)</span>
        <span
          style={{
            fontSize: "11px",
            color: isValid ? "#059669" : "#DC2626",
            fontWeight: 500,
          }}
        >
          {isValid ? "● Valid" : "● Invalid"}
        </span>
      </div>

      <div
        style={{
          padding: "12px",
          minHeight: "220px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FAFAFA",
        }}
      >
        {isValid && svgMarkup ? (
          <div
            style={{ width: "100%", height: "100%" }}
            dangerouslySetInnerHTML={{ __html: svgMarkup }}
          />
        ) : (
          <div style={{ color: "#DC2626", fontSize: "12px", padding: "16px" }}>
            <p style={{ fontWeight: "bold", marginBottom: "4px" }}>
              Unable to render chart:
            </p>
            <ul>
              {validationErrors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

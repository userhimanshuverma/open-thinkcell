import React, { useState } from "react";
import type { WaterfallSpec } from "@open-thinkcell/contracts";
import { ChartPreview } from "./ChartPreview.js";
import { StepEditor } from "./StepEditor.js";
import { ThemePanel } from "./ThemePanel.js";
import { McpPromptInput } from "./McpPromptInput.js";

export interface TaskPaneAppProps {
  initialSpec: WaterfallSpec;
  onInsertSlide?: (spec: WaterfallSpec) => Promise<void> | void;
  onRefreshFromSource?: () => Promise<void> | void;
  mcpServerUrl?: string;
}

export const TaskPaneApp: React.FC<TaskPaneAppProps> = ({
  initialSpec,
  onInsertSlide,
  onRefreshFromSource,
  mcpServerUrl = "http://127.0.0.1:3100",
}) => {
  const [spec, setSpec] = useState<WaterfallSpec>(initialSpec);
  const [activeTab, setActiveTab] = useState<"data" | "theme" | "assistant">("theme");
  const [isBusy, setIsBusy] = useState(false);
  const [statusText, setStatusText] = useState<string | null>(null);

  const handleInsert = async () => {
    if (!onInsertSlide || isBusy) return;
    setIsBusy(true);
    setStatusText("Inserting into slide...");
    try {
      await onInsertSlide(spec);
      setStatusText("Chart inserted successfully.");
    } catch (err) {
      setStatusText(`Error: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        fontFamily: "Segoe UI, sans-serif",
        padding: "16px",
        gap: "14px",
        backgroundColor: "#FFFFFF",
        overflowY: "auto",
      }}
    >
      {/* Brand Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "2px solid #0F2C59",
          paddingBottom: "8px",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#0F2C59" }}>
            Open-ThinkCell
          </h1>
          <p style={{ margin: 0, fontSize: "11px", color: "#64748B" }}>
            Consulting Deck Visual Engine
          </p>
        </div>
        <span
          style={{
            fontSize: "10px",
            padding: "2px 6px",
            backgroundColor: "#EFF6FF",
            color: "#1D4ED8",
            borderRadius: "4px",
            fontWeight: 600,
          }}
        >
          v0.1.0
        </span>
      </div>

      {/* Live Preview */}
      <ChartPreview spec={spec} />

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: "1px solid #E5E7EB" }}>
        <button
          type="button"
          onClick={() => setActiveTab("theme")}
          style={{
            flex: 1,
            padding: "8px",
            border: "none",
            backgroundColor: "transparent",
            borderBottom: `2px solid ${activeTab === "theme" ? "#2563EB" : "transparent"}`,
            color: activeTab === "theme" ? "#1D4ED8" : "#6B7280",
            fontWeight: activeTab === "theme" ? 600 : 400,
            cursor: "pointer",
            fontSize: "12px",
          }}
        >
          Theme & Palette
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("data")}
          style={{
            flex: 1,
            padding: "8px",
            border: "none",
            backgroundColor: "transparent",
            borderBottom: `2px solid ${activeTab === "data" ? "#2563EB" : "transparent"}`,
            color: activeTab === "data" ? "#1D4ED8" : "#6B7280",
            fontWeight: activeTab === "data" ? 600 : 400,
            cursor: "pointer",
            fontSize: "12px",
          }}
        >
          Steps & Data
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("assistant")}
          style={{
            flex: 1,
            padding: "8px",
            border: "none",
            backgroundColor: "transparent",
            borderBottom: `2px solid ${activeTab === "assistant" ? "#2563EB" : "transparent"}`,
            color: activeTab === "assistant" ? "#1D4ED8" : "#6B7280",
            fontWeight: activeTab === "assistant" ? 600 : 400,
            cursor: "pointer",
            fontSize: "12px",
          }}
        >
          AI Assistant
        </button>
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === "theme" && <ThemePanel spec={spec} onChange={setSpec} />}
        {activeTab === "data" && <StepEditor spec={spec} onChange={setSpec} />}
        {activeTab === "assistant" && (
          <McpPromptInput mcpServerUrl={mcpServerUrl} />
        )}
      </div>

      {/* Action Buttons */}
      <div style={{ display: "flex", gap: "8px", marginTop: "auto", paddingTop: "12px" }}>
        {onInsertSlide && (
          <button
            type="button"
            onClick={handleInsert}
            disabled={isBusy}
            style={{
              flex: 1,
              padding: "10px",
              backgroundColor: isBusy ? "#93C5FD" : "#0F2C59",
              color: "#FFFFFF",
              border: "none",
              borderRadius: "6px",
              fontWeight: 600,
              fontSize: "13px",
              cursor: isBusy ? "not-allowed" : "pointer",
            }}
          >
            {isBusy ? "Working..." : "Insert / Update Slide"}
          </button>
        )}
        {onRefreshFromSource && (
          <button
            type="button"
            onClick={onRefreshFromSource}
            disabled={isBusy}
            style={{
              padding: "10px 14px",
              backgroundColor: "#F3F4F6",
              color: "#374151",
              border: "1px solid #D1D5DB",
              borderRadius: "6px",
              fontWeight: 600,
              fontSize: "13px",
              cursor: isBusy ? "not-allowed" : "pointer",
            }}
          >
            Refresh
          </button>
        )}
      </div>

      {statusText && (
        <div style={{ fontSize: "11px", color: "#4B5563", textAlign: "center" }}>
          {statusText}
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect } from "react";
import { McpHttpClient } from "./McpHttpClient.js";

export interface McpPromptInputProps {
  onApplyPrompt?: (response: unknown) => void;
  mcpServerUrl?: string;
}

export const McpPromptInput: React.FC<McpPromptInputProps> = ({
  onApplyPrompt,
  mcpServerUrl = "http://127.0.0.1:3100",
}) => {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isServerOnline, setIsServerOnline] = useState<boolean | null>(null);

  const client = new McpHttpClient({ baseUrl: mcpServerUrl });

  useEffect(() => {
    let mounted = true;
    client.checkHealth().then((online) => {
      if (mounted) setIsServerOnline(online);
    });
    return () => {
      mounted = false;
    };
  }, [mcpServerUrl]);

  const handleSend = async () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setStatusMsg("Executing MCP tool...");

    try {
      const result = await client.executeTool("inspect_excel", { filePath: prompt.trim() });
      if (result.success) {
        setStatusMsg("MCP Tool executed successfully");
        if (onApplyPrompt) onApplyPrompt(result.data);
      } else {
        setStatusMsg(`MCP Error: ${result.error ?? "Failed to execute"}`);
      }
    } catch (err) {
      setStatusMsg(`Error: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        padding: "12px",
        backgroundColor: "#F9FAFB",
        border: "1px solid #E5E7EB",
        borderRadius: "8px",
        fontFamily: "Segoe UI, sans-serif",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: "12px", fontWeight: 600, color: "#374151" }}>
          AI Agent / MCP Assistant
        </span>
        <span
          style={{
            fontSize: "11px",
            color: isServerOnline ? "#059669" : "#9CA3AF",
            fontWeight: 500,
          }}
        >
          {isServerOnline ? "● MCP Online (3100)" : "○ MCP Standby"}
        </span>
      </div>

      <div style={{ display: "flex", gap: "6px" }}>
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g. Inspect fixtures/financial-bridge.xlsx"
          disabled={loading}
          style={{
            flex: 1,
            padding: "6px 8px",
            border: "1px solid #D1D5DB",
            borderRadius: "4px",
            fontSize: "12px",
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={loading || !prompt.trim()}
          style={{
            padding: "6px 12px",
            backgroundColor: loading ? "#93C5FD" : "#2563EB",
            color: "#FFFFFF",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer",
            fontSize: "12px",
            fontWeight: 500,
          }}
        >
          {loading ? "..." : "Send"}
        </button>
      </div>

      {statusMsg && (
        <div style={{ fontSize: "11px", color: "#4B5563" }}>
          {statusMsg}
        </div>
      )}
    </div>
  );
};

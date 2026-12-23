export interface McpClientOptions {
  baseUrl?: string;
}

export class McpHttpClient {
  private baseUrl: string;

  constructor(options?: McpClientOptions) {
    this.baseUrl = (options?.baseUrl ?? "http://127.0.0.1:3100").replace(/\/+$/, "");
  }

  public async checkHealth(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/health`);
      if (!res.ok) return false;
      const data = (await res.json()) as { status?: string };
      return data.status === "ok";
    } catch {
      return false;
    }
  }

  public async executeTool(
    toolName: string,
    args: Record<string, unknown>
  ): Promise<{ success: boolean; data?: unknown; error?: string }> {
    try {
      const res = await fetch(`${this.baseUrl}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: Date.now(),
          method: "tools/call",
          params: {
            name: toolName,
            arguments: args,
          },
        }),
      });

      if (!res.ok) {
        return { success: false, error: `HTTP ${res.status}: ${res.statusText}` };
      }

      const responseData = (await res.json()) as {
        result?: { content?: Array<{ text?: string }> };
        error?: { message?: string };
      };

      if (responseData.error) {
        return { success: false, error: responseData.error.message };
      }

      const text = responseData.result?.content?.[0]?.text;
      const parsed = text ? JSON.parse(text) : undefined;
      return { success: true, data: parsed };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }
}

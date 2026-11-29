// Live MCP client: JSON-RPC 2.0 over Streamable HTTP (POST). The Stylist router is stateless, so no session id is
// needed and every request stands alone; we still call `initialize` once to read serverInfo and the licence note.
// Accepts both JSON and SSE (text/event-stream) answers so any spec-compliant server works.
import type { McpClient, McpTool, ServerInfo, ToolArgs, ToolResult } from "./types";

export const PROTOCOL_VERSION = "2025-06-18";
export const CLIENT_INFO = { name: "stylist-studio", version: "1.0.0" };

export class McpError extends Error {
  constructor(message: string, readonly code?: number, readonly status?: number) {
    super(message);
    this.name = "McpError";
  }
}

interface RpcResponse<T> {
  jsonrpc: "2.0";
  id: number | string | null;
  result?: T;
  error?: { code: number; message: string; data?: unknown };
}

/** Pull the JSON-RPC message with our id out of an SSE body ("event: message\ndata: {...}\n\n"). */
export function parseSse<T>(body: string, id: number): RpcResponse<T> | undefined {
  for (const block of body.split(/\r?\n\r?\n/)) {
    const data = block.split(/\r?\n/).filter(l => l.startsWith("data:")).map(l => l.slice(5).trimStart()).join("\n");
    if (!data) continue;
    try {
      const msg = JSON.parse(data) as RpcResponse<T>;
      if (msg.id === id) return msg;
    } catch { /* keep-alive or partial line */ }
  }
  return undefined;
}

function anySignal(signals: (AbortSignal | undefined)[]): AbortSignal {
  const list = signals.filter((s): s is AbortSignal => !!s);
  return list.length === 1 ? list[0]! : AbortSignal.any(list);
}

export class HttpMcpClient implements McpClient {
  readonly mode = "live" as const;
  private nextId = 1;

  constructor(readonly endpoint: string, private readonly timeoutMs = 20_000, private readonly fetchImpl: typeof fetch = (...a) => fetch(...a)) {}

  private async rpc<T>(method: string, params?: unknown, signal?: AbortSignal): Promise<T> {
    const id = this.nextId++;
    let res: Response;
    try {
      res = await this.fetchImpl(this.endpoint, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json, text/event-stream",
          "mcp-protocol-version": PROTOCOL_VERSION,
        },
        body: JSON.stringify({ jsonrpc: "2.0", id, method, ...(params === undefined ? {} : { params }) }),
        signal: anySignal([signal, AbortSignal.timeout(this.timeoutMs)]),
      });
    } catch (e) {
      const err = e as Error;
      if (err.name === "TimeoutError") throw new McpError(`Zaman aşımı (${this.timeoutMs / 1000} sn): ${method}`);
      if (err.name === "AbortError") throw err;
      throw new McpError(`Sunucuya ulaşılamadı: ${err.message}`);
    }
    const text = await res.text();
    if (!res.ok && !text) throw new McpError(`HTTP ${res.status}`, undefined, res.status);
    let msg: RpcResponse<T> | undefined;
    if ((res.headers.get("content-type") ?? "").includes("text/event-stream")) msg = parseSse<T>(text, id);
    else {
      try { msg = JSON.parse(text) as RpcResponse<T>; } catch { throw new McpError(`Geçersiz yanıt (HTTP ${res.status})`, undefined, res.status); }
    }
    if (!msg) throw new McpError(`Yanıt yok: ${method}`, undefined, res.status);
    if (msg.error) throw new McpError(msg.error.message, msg.error.code, res.status);
    if (!res.ok) throw new McpError(`HTTP ${res.status}`, undefined, res.status);
    return msg.result as T;
  }

  async initialize(signal?: AbortSignal): Promise<ServerInfo> {
    const r = await this.rpc<{ protocolVersion: string; serverInfo: { name: string; version: string }; instructions?: string }>(
      "initialize", { protocolVersion: PROTOCOL_VERSION, capabilities: {}, clientInfo: CLIENT_INFO }, signal);
    return { name: r.serverInfo.name, version: r.serverInfo.version, protocolVersion: r.protocolVersion, instructions: r.instructions };
  }

  async listTools(signal?: AbortSignal): Promise<McpTool[]> {
    return (await this.rpc<{ tools: McpTool[] }>("tools/list", {}, signal)).tools;
  }

  async callTool(name: string, args: ToolArgs, signal?: AbortSignal): Promise<ToolResult> {
    return this.rpc<ToolResult>("tools/call", { name, arguments: args }, signal);
  }

  async ping(signal?: AbortSignal): Promise<number> {
    const t0 = performance.now();
    await this.rpc("ping", undefined, signal);
    return Math.round(performance.now() - t0);
  }
}

/** Where the live endpoint is: ?endpoint=... overrides, else same origin /mcp (Vercel rewrite, Vite dev middleware). */
export function resolveEndpoint(loc: Pick<Location, "origin" | "search"> = window.location): string {
  const q = new URLSearchParams(loc.search).get("endpoint");
  if (q) {
    try {
      const u = new URL(q, loc.origin);
      if (u.protocol === "https:" || u.protocol === "http:") return u.href;
    } catch { /* fall through */ }
  }
  return new URL("/mcp", loc.origin).href;
}

/** The public URL users paste into Claude. */
export const PUBLIC_ENDPOINT = "https://stylist-bay.vercel.app/mcp";

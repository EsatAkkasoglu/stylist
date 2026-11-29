// App state: connection, the tool-call log (inspector), UI flags. A tiny external store read with
// useSyncExternalStore; no library needed for one store.
import { useSyncExternalStore } from "react";
import { HttpMcpClient, McpError, resolveEndpoint } from "../mcp/client";
import type { CallRecord, ConnectionMode, ConnectionStatus, McpClient, McpTool, SceneState, ServerInfo, ToolArgs, ToolResult } from "../mcp/types";

export type ViewId = "overview" | "styles" | "plan" | "sound" | "guides" | "kit" | "connect";

export interface State {
  mode: ConnectionMode;
  status: ConnectionStatus;
  endpoint: string;
  server: ServerInfo | null;
  tools: McpTool[];
  latency: number | null;
  /** last connection problem; set together with fallback when live failed and we switched to recorded answers */
  connError: string | null;
  fallback: boolean;
  calls: CallRecord[];
  selectedCall: number | null;
  /** the most recent call that started, for the 3D pulse */
  pulse: { tool: string; at: number } | null;
  errorFlash: boolean;
  view: ViewId;
  paletteOpen: boolean;
  inspectorOpen: boolean;
}

const MAX_CALLS = 60;
let client: McpClient | null = null;
let seq = 1;
let pingTimer: ReturnType<typeof setInterval> | undefined;
let flashTimer: ReturnType<typeof setTimeout> | undefined;
let connectAbort: AbortController | undefined;

const VIEW_IDS: readonly ViewId[] = ["overview", "styles", "plan", "sound", "guides", "kit", "connect"];
export const isViewId = (v: string): v is ViewId => (VIEW_IDS as readonly string[]).includes(v);
/** "#styles/blueprint" -> "styles"; empty or unknown -> "overview" */
export function viewFromHash(hash: string): ViewId {
  const h = hash.replace(/^#/, "").split("/")[0] ?? "";
  return isViewId(h) ? h : "overview";
}
/** the parameter after "#<view>/", decoded; a malformed %-escape gives the raw text instead of throwing */
export function hashParam(view: ViewId, hash: string = typeof window === "undefined" ? "" : window.location.hash): string | null {
  const prefix = `#${view}/`;
  if (!hash.startsWith(prefix)) return null;
  const raw = hash.slice(prefix.length);
  try { return decodeURIComponent(raw); } catch { return raw; }
}

const initialMode = (): ConnectionMode =>
  typeof window !== "undefined" && new URLSearchParams(window.location.search).has("mock") ? "mock" : "live";

let state: State = {
  mode: initialMode(),
  status: "connecting",
  endpoint: typeof window !== "undefined" ? resolveEndpoint() : "/mcp",
  server: null,
  tools: [],
  latency: null,
  connError: null,
  fallback: false,
  calls: [],
  selectedCall: null,
  pulse: null,
  errorFlash: false,
  view: typeof window === "undefined" ? "overview" : viewFromHash(window.location.hash),
  paletteOpen: false,
  inspectorOpen: false,
};

const listeners = new Set<() => void>();
export function setState(patch: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) };
  listeners.forEach(l => l());
}
export const getState = () => state;
export function subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; }
export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => select(state), () => select(state));
}

export const sceneState = (s: Pick<State, "status" | "calls" | "errorFlash">): SceneState =>
  s.status === "offline" ? "offline"
    : s.status === "connecting" ? "thinking"
      : s.errorFlash ? "error"
        : s.calls.some(c => c.status === "running") ? "executing" : "idle";

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));

async function makeClient(mode: ConnectionMode): Promise<McpClient> {
  if (mode === "live") return new HttpMcpClient(state.endpoint);
  const { MockMcpClient } = await import("../mcp/mock");   // fixtures load only when needed
  return new MockMcpClient();
}

/** Connect (or reconnect) in a mode. Live failure falls back to recorded answers unless fallback is false.
 * A newer connect() supersedes an older one: the older never writes state after that. */
export async function connect(mode: ConnectionMode = state.mode, opts: { fallback?: boolean; fallbackError?: string } = {}): Promise<void> {
  const allowFallback = opts.fallback ?? true;
  connectAbort?.abort();
  const ac = (connectAbort = new AbortController());
  clearInterval(pingTimer);
  queryCache.clear();
  setState({ mode, status: "connecting", connError: null, fallback: false });
  try {
    const c = await makeClient(mode);
    const [server, tools] = await Promise.all([c.initialize(ac.signal), c.listTools(ac.signal)]);
    const latency = await c.ping(ac.signal).catch(() => null);
    if (ac.signal.aborted) return;
    client = c;
    setState({ status: "online", server, tools, latency, ...(opts.fallbackError ? { connError: opts.fallbackError, fallback: true } : {}) });
    if (mode === "live") pingTimer = setInterval(heartbeat, 20_000);
  } catch (e) {
    if (ac.signal.aborted || (e as Error).name === "AbortError") return;
    const msg = errText(e);
    if (mode === "live" && allowFallback) {
      await connect("mock", { fallbackError: msg });
      return;
    }
    client = null;
    setState({ status: "offline", connError: msg, server: null, tools: [], latency: null });
  }
}

async function heartbeat() {
  const c = client;
  if (!c || c.mode !== "live" || (typeof document !== "undefined" && document.hidden)) return;
  try {
    const ms = await c.ping();
    if (client === c) setState({ latency: ms });
  } catch (e) {
    if (client !== c) return;   // the connection changed while this ping was in flight
    clearInterval(pingTimer);
    setState({ status: "offline", connError: errText(e), latency: null });
  }
}

function flashError() {
  clearTimeout(flashTimer);
  setState({ errorFlash: true });
  flashTimer = setTimeout(() => setState({ errorFlash: false }), 1600);
}

/** Call a tool and record it in the inspector log. Never throws: transport errors come back in record.error. */
export async function callTool(tool: string, args: ToolArgs = {}, opts: { signal?: AbortSignal; select?: boolean } = {}): Promise<CallRecord> {
  const rec: CallRecord = { id: seq++, tool, args, status: "running", startedAt: Date.now(), mode: state.mode };
  setState(s => ({ calls: [rec, ...s.calls].slice(0, MAX_CALLS), pulse: { tool, at: rec.startedAt }, ...(opts.select ? { selectedCall: rec.id } : {}) }));
  const t0 = performance.now();
  let done: CallRecord;
  try {
    if (!client) throw new McpError("Bağlı değil");
    const result: ToolResult = await client.callTool(tool, args, opts.signal);
    done = { ...rec, status: result.isError ? "error" : "ok", result, ms: Math.round(performance.now() - t0) };
  } catch (e) {
    done = { ...rec, status: "error", error: (e as Error).name === "AbortError" ? "İptal edildi" : errText(e), ms: Math.round(performance.now() - t0) };
  }
  setState(s => ({ calls: s.calls.map(c => (c.id === rec.id ? done : c)) }));
  // "No match" from search_sfx is an answer, not a failure: no red flash for it
  const noMatch = done.result?.isError && /^No match/.test(done.result.content[0]?.text ?? "");
  if (done.status === "error" && done.error !== "İptal edildi" && !noMatch) flashError();
  return done;
}

// ---------- cached reads (several views need list_styles, get_kit ...) ----------
const queryCache = new Map<string, Promise<CallRecord>>();
export const queryKey = (tool: string, args: ToolArgs) => `${state.mode}|${tool}|${JSON.stringify(args)}`;

/** Drop a cached read so the next queryTool fetches again. */
export function invalidateQuery(tool: string, args: ToolArgs = {}) { queryCache.delete(queryKey(tool, args)); }

/** Like callTool, but one shared request per (mode, tool, args); failed calls are not cached. */
export function queryTool(tool: string, args: ToolArgs = {}): Promise<CallRecord> {
  const k = queryKey(tool, args);
  let p = queryCache.get(k);
  if (!p) {
    p = callTool(tool, args).then(r => { if (r.status === "error") queryCache.delete(k); return r; });
    queryCache.set(k, p);
  }
  return p;
}

export const ui = {
  setView: (view: ViewId) => setState({ view }),
  openPalette: (open = true) => setState({ paletteOpen: open }),
  togglePalette: () => setState(s => ({ paletteOpen: !s.paletteOpen })),
  openInspector: (open = true) => setState({ inspectorOpen: open }),
  selectCall: (id: number | null) => setState({ selectedCall: id, ...(id !== null ? { inspectorOpen: true } : {}) }),
  clearCalls: () => setState({ calls: [], selectedCall: null }),
};

/** test helper */
export function __resetForTests(patch: Partial<State> = {}) {
  clearInterval(pingTimer);
  clearTimeout(flashTimer);
  queryCache.clear();
  client = null;
  state = { ...state, status: "connecting", server: null, tools: [], calls: [], selectedCall: null, connError: null, fallback: false, errorFlash: false, pulse: null, ...patch };
}

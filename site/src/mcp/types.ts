// MCP wire types (the subset Stylist uses) and the Stylist domain shapes parsed out of tool results.

export interface JsonSchema {
  type?: string | string[];
  description?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  enum?: (string | number)[];
  default?: unknown;
  items?: JsonSchema;
  minimum?: number;
  maximum?: number;
  exclusiveMinimum?: number;
  minLength?: number;
  minItems?: number;
  maxItems?: number;
  anyOf?: JsonSchema[];
}

export interface ToolAnnotations {
  readOnlyHint?: boolean;
  destructiveHint?: boolean;
  openWorldHint?: boolean;
  idempotentHint?: boolean;
}

export interface McpTool {
  name: string;
  title?: string;
  description?: string;
  inputSchema: JsonSchema;
  annotations?: ToolAnnotations;
}

export interface ServerInfo {
  name: string;
  version: string;
  protocolVersion: string;
  instructions?: string;
}

export interface TextContent { type: "text"; text: string }
export interface ToolResult {
  content: TextContent[];
  isError?: boolean;
}

export type ToolArgs = Record<string, unknown>;

/** "live" talks JSON-RPC to /mcp; "mock" replays answers recorded from the real server (src/mcp/fixtures.json). */
export type ConnectionMode = "live" | "mock";
export type ConnectionStatus = "connecting" | "online" | "offline";
export type CallStatus = "running" | "ok" | "error";

export interface CallRecord {
  id: number;
  tool: string;
  args: ToolArgs;
  status: CallStatus;
  startedAt: number;
  ms?: number;
  result?: ToolResult;
  /** transport or protocol failure (the tool never answered); tool-level errors live in result.isError */
  error?: string;
  mode: ConnectionMode;
}

/** What the 3D router scene shows. Derived from connection + calls in the store. */
export type SceneState = "idle" | "thinking" | "executing" | "error" | "offline";

export interface McpClient {
  readonly mode: ConnectionMode;
  readonly endpoint: string;
  initialize(signal?: AbortSignal): Promise<ServerInfo>;
  listTools(signal?: AbortSignal): Promise<McpTool[]>;
  callTool(name: string, args: ToolArgs, signal?: AbortSignal): Promise<ToolResult>;
  /** round-trip time of a JSON-RPC ping, ms */
  ping(signal?: AbortSignal): Promise<number>;
}

// ---------- Stylist domain (parsed from tool text) ----------

/** one row of list_styles */
export interface StyleSummary {
  slug: string;
  name: string;
  category: string;
  pitch: string;
  uses: string[];
  /** narrated | music-led | art | promo */
  format: string;
  needs_images: boolean;
  three_d: string;
}

/** one row of search_sfx */
export interface SfxHit {
  id: string;
  title: string;
  description: string;
  tags: string[];
  role: string;
  brightness: string;
  character?: string;
  duration_ms: number;
  spectral_centroid_hz: number;
  attack_ms: number;
  rms_db?: number;
  peak_db?: number;
  license: string;
  source?: string;
  attribution?: string;
  level_db_over_music: number;
  /** hosted router: download url; local router: absolute file path */
  url?: string;
  path?: string;
}

/** one shot in plan_edit's JSON block */
export interface PlanShot {
  n: number;
  role: string;
  step: string | null;
  duration_s: number;
  show: string;
  label: string | null;
  vo: string;
  camera: string;
  why: string;
  native: string | null;
  transition_in: string;
  shake: string | null;
  accents: number[];
}

export interface Palette {
  colors: string[];
  accent: string | null;
}

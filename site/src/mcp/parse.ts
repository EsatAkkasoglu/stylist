// Turning tool text into Stylist domain data. Every parser is total: bad input gives an empty/neutral value, never a throw.
import type { JsonSchema, PlanShot, SfxHit, StyleSummary, ToolResult } from "./types";

export const resultText = (r?: ToolResult) => (r?.content ?? []).filter(c => c.type === "text").map(c => c.text).join("\n");

export function parseJson<T>(r?: ToolResult): T | undefined {
  if (!r || r.isError) return undefined;
  try { return JSON.parse(resultText(r)) as T; } catch { return undefined; }
}

export const parseStyles = (r?: ToolResult): StyleSummary[] => {
  const v = parseJson<StyleSummary[]>(r);
  return Array.isArray(v) ? v : [];
};

/** search_sfx rows; a hosted url on our own origin becomes a relative path so dev (http) and prod both play it */
export function parseSfx(r?: ToolResult, origin = typeof window === "undefined" ? "" : window.location.origin): SfxHit[] {
  const v = parseJson<SfxHit[]>(r);
  if (!Array.isArray(v)) return [];
  return v.map(s => {
    if (!s.url) return s;
    try {
      const u = new URL(s.url, origin || "http://x");
      const own = !origin || u.host === new URL(origin).host;
      return { ...s, url: own || u.pathname.startsWith("/sfx_library/") ? u.pathname : s.url };
    } catch { return s; }
  });
}

/** get_kit without a file: "path — summary" lines */
export interface KitEntry { path: string; summary: string; dir: string; name: string }
export function parseKitList(r?: ToolResult): KitEntry[] {
  if (!r || r.isError) return [];
  return resultText(r).split("\n").map(l => l.trim()).filter(Boolean).map(l => {
    const i = l.indexOf(" — ");
    const path = (i < 0 ? l : l.slice(0, i)).trim();
    const slash = path.lastIndexOf("/");
    return { path, summary: i < 0 ? "" : l.slice(i + 3).trim(), dir: slash < 0 ? "" : path.slice(0, slash), name: path.slice(slash + 1) };
  });
}

/** get_kit with a file: drops the "// kit/<file>" header line */
export const kitSource = (r?: ToolResult) => resultText(r).replace(/^\/\/ kit\/[^\n]*\n/, "");

/** plan_edit: the markdown part and the JSON shot list from its trailing ```json block */
export function parsePlan(r?: ToolResult): { markdown: string; shots: PlanShot[]; total_s: number | null } {
  const t = resultText(r);
  const m = t.match(/```json\s*([\s\S]*?)```\s*$/);
  let shots: PlanShot[] = [];
  if (m) { try { const v = JSON.parse(m[1]!); if (Array.isArray(v)) shots = v; } catch { /* keep empty */ } }
  const total = t.match(/Toplam ≈ ([\d.]+) s/);
  return { markdown: m ? t.slice(0, m.index).trimEnd() : t, shots, total_s: total ? Number(total[1]) : null };
}

/** get_style: style.json block + STYLE.md */
export function parseStyleDoc(r?: ToolResult): { note: string | null; meta: Record<string, unknown> | null; markdown: string } {
  const t = resultText(r);
  const note = t.startsWith("NOTE:") ? t.slice(0, t.indexOf("\n")).trim() : null;
  const body = note ? t.slice(t.indexOf("\n")).trimStart() : t;
  const start = body.indexOf("style.json:\n");
  if (start < 0) return { note, meta: null, markdown: body };
  const jsonStart = start + "style.json:\n".length;
  // the JSON object ends at the first blank line followed by markdown
  const end = body.indexOf("\n\n", jsonStart);
  try {
    const meta = JSON.parse(body.slice(jsonStart, end < 0 ? undefined : end)) as Record<string, unknown>;
    return { note, meta, markdown: end < 0 ? "" : body.slice(end).trimStart() };
  } catch {
    return { note, meta: null, markdown: body };
  }
}

/** Default value for a schema property (form initial state). */
export function schemaDefault(s: JsonSchema): unknown {
  if (s.default !== undefined) return s.default;
  const t = Array.isArray(s.type) ? s.type[0] : s.type;
  if (t === "array") return [];
  if (t === "boolean") return false;
  return "";
}

/** Drop empty strings/arrays and coerce numbers so the call matches the schema. */
export function cleanArgs(schema: JsonSchema, values: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, prop] of Object.entries(schema.properties ?? {})) {
    let v = values[k];
    if (v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) continue;
    const t = Array.isArray(prop.type) ? prop.type[0] : prop.type;
    if ((t === "number" || t === "integer") && typeof v === "string") { const n = Number(v); if (Number.isNaN(n)) continue; v = n; }
    out[k] = v;
  }
  return out;
}

export const fmtMs = (ms?: number) => (ms === undefined ? "—" : ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(2)} s`);
export const fmtBytes = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`);

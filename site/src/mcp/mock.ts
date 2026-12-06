// Mock MCP client: replays answers recorded from the real router (scripts/snapshot.mjs -> fixtures.json).
// Exact recorded calls come back verbatim; list_styles / search_sfx filters run over the recorded rows with the
// server's own rules, so filtering works offline too. Anything not recorded says so plainly instead of inventing data.
import fixtures from "./fixtures.json";
import { McpError } from "./client";
import type { McpClient, McpTool, ServerInfo, SfxHit, StyleSummary, ToolArgs, ToolResult } from "./types";

interface Recorded { name: string; args: ToolArgs; result: ToolResult }
const F = fixtures as unknown as { server: ServerInfo; tools: McpTool[]; calls: Recorded[] };

const key = (name: string, args: ToolArgs) =>
  `${name} ${JSON.stringify(Object.keys(args).sort().reduce<ToolArgs>((o, k) => { if (args[k] !== undefined && args[k] !== "") o[k] = args[k]; return o; }, {}))}`;
const RECORDED = new Map(F.calls.map(c => [key(c.name, c.args), c.result]));
const text = (s: string, isError = false): ToolResult => ({ content: [{ type: "text", text: s }], ...(isError ? { isError } : {}) });
// Turkish lower case with dotless ı folded to i, so "Ink" and "ink" match like the server's lookup
const low = (v: unknown) => String(v ?? "").toLocaleLowerCase("tr").replace(/ı/g, "i");

const styles = (): StyleSummary[] => JSON.parse(RECORDED.get(key("list_styles", {}))!.content[0]!.text);
const sfxRows = (): SfxHit[] => {
  const seen = new Map<string, SfxHit>();
  for (const c of F.calls) if (c.name === "search_sfx" && !c.result.isError) for (const s of JSON.parse(c.result.content[0]!.text) as SfxHit[]) seen.set(s.id, s);
  return [...seen.values()];
};
const onsetOf = (a: number) => (a < 20 ? "sharp" : a < 150 ? "soft" : "swell");
export const MOCK_NOTE = "> Mock modu: kayıtlı örnek yanıt. Canlı bağlantıda sunucu isteğinize göre üretir.\n\n";

function answer(name: string, args: ToolArgs): ToolResult {
  const hit = RECORDED.get(key(name, args));
  if (hit) return hit;
  switch (name) {
    case "list_styles": {
      // the server's rule: an exact category or format first, else a word match anywhere in the row
      const f = low(args.filter).trim(), all = styles();
      const exact = all.filter(s => low(s.category) === f || low(s.format) === f);
      return text(JSON.stringify(!f ? all : exact.length ? exact : all.filter(s => low(JSON.stringify(s)).includes(f)), null, 1));
    }
    case "get_style": {
      const n = low(args.style).trim();
      const s = styles().find(x => [x.slug, x.name].map(low).includes(n));
      if (!s) return text(`No style "${args.style}". Closest: none, call list_styles`, true);
      const rec = RECORDED.get(key("get_style", { style: s.slug }));
      return rec ?? text(`${MOCK_NOTE}# ${s.name}\n\n${s.pitch}\n\n- Category: ${s.category}\n- Format: ${s.format}\n- Uses: ${s.uses.join(", ")}\n- 3D mode: ${s.three_d}\n\nTam STYLE.md yalnızca canlı bağlantıda gelir.`);
    }
    case "get_kit":
      return text(`Mock modunda "${String(args.file)}" kayıtlı değil. Canlı bağlantıda dosyanın tamamı gelir.`, true);
    case "search_sfx": {
      const words = low(args.query).split(/\s+/).filter(Boolean);
      const ex = (args.exclude_ids as string[] | undefined) ?? [];
      const rows = sfxRows()
        .filter(s => (!args.role || s.role === args.role) && (!args.brightness || s.brightness === args.brightness)
          && (!args.onset || onsetOf(s.attack_ms) === args.onset) && (!args.max_ms || s.duration_ms <= Number(args.max_ms))
          && (!args.min_ms || s.duration_ms >= Number(args.min_ms)) && !ex.includes(s.id))
        .map(s => ({ s, score: words.filter(w => low(`${s.title} ${s.description} ${s.tags.join(" ")}`).includes(w)).length }))
        .filter(r => !words.length || r.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, Number(args.limit ?? 5))
        .map(r => r.s);
      return rows.length ? text(JSON.stringify(rows, null, 1)) : text("No match. Loosen a filter, or use a \"synth\" cue in kit audio/mix_pro.py (effects: kit audio/sfx_synth.py; guide 'sound').", true);
    }
    case "build_brief":
    case "plan_edit": {
      // an unrecorded call replays the recorded one (one skill today; key build_brief by skill again if a second is added)
      const rec = F.calls.find(c => c.name === name);
      return rec ? text(MOCK_NOTE + rec.result.content[0]!.text) : text("Kayıt yok.", true);
    }
    case "get_guide":
      return text(`Unknown guide "${String(args.topic)}"`, true);
    default:
      throw new McpError(`Tool ${name} not found`, -32602);
  }
}

function delay(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => { clearTimeout(t); reject(new DOMException("Aborted", "AbortError")); }, { once: true });
  });
}

export class MockMcpClient implements McpClient {
  readonly mode = "mock" as const;
  readonly endpoint = "mock://fixtures";
  private n = 0;
  constructor(private readonly latency = true) {}
  /** deterministic, plausible latency: 90-380 ms, heavier tools slower */
  private wait(name: string, signal?: AbortSignal) {
    if (!this.latency) return Promise.resolve();
    const heavy = name === "build_brief" || name === "plan_edit" ? 160 : 0;
    return delay(90 + heavy + ((name.length * 37 + this.n++ * 53) % 220), signal);
  }
  async initialize(signal?: AbortSignal) { await this.wait("init", signal); return F.server; }
  async listTools(signal?: AbortSignal) { await this.wait("list", signal); return F.tools; }
  async callTool(name: string, args: ToolArgs, signal?: AbortSignal) { await this.wait(name, signal); return answer(name, args); }
  async ping(signal?: AbortSignal) { await this.wait("p", signal); return 12 + (this.n % 7); }
}

export const RECORDED_STYLE_SLUGS = F.calls.filter(c => c.name === "get_style").map(c => String(c.args.style));
export const RECORDED_KIT_FILES = F.calls.filter(c => c.name === "get_kit" && c.args.file).map(c => String(c.args.file));

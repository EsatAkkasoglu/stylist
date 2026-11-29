// Pure helpers for the Plan view: form validation, tool args, hash slug, outline, plan summary. No React here.
import { cleanArgs } from "../../mcp/parse";
import { hashParam } from "../../state/store";
import type { JsonSchema, PlanShot } from "../../mcp/types";

export const DEFAULT_STYLE = "blueprint";

/** "#plan/<slug>" -> slug (decoded), anything else -> null */
export function slugFromHash(hash: string): string | null {
  return hashParam("plan", hash)?.trim() || null;
}

// ---------- build_brief ----------
export interface BriefValues {
  request: string;
  style: string;
  duration_s: string;
  aspect: string;
  language: string;
  music: string;
  mood: string;
  skill: string;
}
export type BriefErrors = Partial<Record<"request" | "style" | "duration_s", string>>;

export function validateBrief(v: BriefValues): BriefErrors {
  const e: BriefErrors = {};
  if (v.request.trim().length < 3) e.request = "İstek en az 3 karakter olmalı.";
  if (!v.style.trim()) e.style = "Bir stil seçin.";
  if (v.duration_s.trim() !== "") {
    const n = Number(v.duration_s);
    if (!Number.isFinite(n) || n <= 0 || n > 600) e.duration_s = "Süre 0'dan büyük, en fazla 600 saniye olmalı.";
  }
  return e;
}

/** cleanArgs over the live schema, trimmed strings, and values equal to the schema default left out (the server applies them). */
export function buildBriefArgs(schema: JsonSchema, v: BriefValues): Record<string, unknown> {
  const out = cleanArgs(schema, Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x.trim()])));
  const props = schema.properties ?? {};
  for (const k of Object.keys(out)) if (props[k]?.default !== undefined && out[k] === props[k]!.default) delete out[k];
  return out;
}

/** Turkish title + one line for the skill enum; values the studio does not know yet show as themselves */
const SKILL_TR: Record<string, { title: string; desc: string }> = {
  "lemo-opuscar": { title: "lemo-opuscar", desc: "Kütüphanenin kendi render motorlarıyla üretir." },
  "stylist-operator": { title: "Operatör (stylist-operator)", desc: "Yalnızca ücretsiz araçlarla, önizleme kapılarıyla adım adım yönetir." },
};
export const skillOptions = (values: string[]) =>
  values.map(value => ({ value, title: SKILL_TR[value]?.title ?? value, desc: SKILL_TR[value]?.desc ?? "" }));

/** the folded fields (language, music, mood) that differ from the server default, for the closed disclosure's summary */
export function detailsSummary(v: Pick<BriefValues, "language" | "music" | "mood">, props: Record<string, JsonSchema>): string[] {
  return (["language", "music", "mood"] as const)
    .map(k => [k, v[k].trim()] as const)
    .filter(([k, x]) => x !== "" && x !== String(props[k]?.default ?? ""))
    .map(([, x]) => x);
}

// ---------- plan_edit ----------
export const ROLES = ["hook", "step", "result", "bridge", "payoff"] as const;
export type Role = (typeof ROLES)[number];
export const ROLE_TR: Record<string, string> = { hook: "Kanca", step: "Adım", result: "Sonuç", bridge: "Köprü", payoff: "Final" };

export interface Beat { id: string; role: Role; vo: string; show: string; label: string; intent: string }

let beatSeq = 0;
export const newBeat = (p: Partial<Omit<Beat, "id">> = {}): Beat =>
  ({ id: `b${++beatSeq}`, role: "step", vo: "", show: "", label: "", intent: "", ...p });

/** the beats of the recorded plan_edit call (src/mcp/fixtures.json) */
export const exampleBeats = (): Beat[] => [
  newBeat({ role: "hook", vo: "Bu fincan bir dağdan geldi.", show: "dağın içinden çıkan kil damarı", label: "KİL" }),
  newBeat({ role: "step", vo: "Kil yoğrulur ve çarkta biçimlenir.", show: "dönen çarkta yükselen fincan", label: "ÇARK" }),
  newBeat({ role: "step", vo: "Fırın onu bin iki yüz derecede taşa çevirir.", show: "fırının içinde kızaran fincan", label: "1200 °C" }),
  newBeat({ role: "payoff", vo: "Ve şimdi çayın burada.", show: "masada buğusu tüten fincan" }),
];

export const MAX_BEATS = 20;
export const WPS = { min: 1.5, max: 4, default: 2.4 };

export interface BeatErrors { list?: string; beats: Record<string, { vo?: string; show?: string }>; wps?: string; style?: string }
export function validatePlan(style: string, beats: Beat[], wps: number): BeatErrors {
  const e: BeatErrors = { beats: {} };
  if (!style.trim()) e.style = "Bir stil seçin.";
  if (beats.length < 1 || beats.length > MAX_BEATS) e.list = `1 ile ${MAX_BEATS} arasında adım gerekli.`;
  for (const b of beats) {
    const be: { vo?: string; show?: string } = {};
    if (!b.vo.trim()) be.vo = "Seslendirme satırı gerekli.";
    if (!b.show.trim()) be.show = "Ekranda ne görüleceği gerekli.";
    if (be.vo || be.show) e.beats[b.id] = be;
  }
  if (!Number.isFinite(wps) || wps < WPS.min || wps > WPS.max) e.wps = `Konuşma hızı ${WPS.min} ile ${WPS.max} arasında olmalı.`;
  return e;
}
export const planValid = (e: BeatErrors) => !e.list && !e.wps && !e.style && Object.keys(e.beats).length === 0;

/** beats without client ids; empty optional fields left out; the default speech rate left out */
export function buildPlanArgs(style: string, beats: Beat[], wps: number): Record<string, unknown> {
  const args: Record<string, unknown> = {
    style: style.trim(),
    beats: beats.map(b => {
      const o: Record<string, string> = { role: b.role, vo: b.vo.trim(), show: b.show.trim() };
      if (b.label.trim()) o.label = b.label.trim();
      if (b.intent.trim()) o.intent = b.intent.trim();
      return o;
    }),
  };
  if (wps !== WPS.default) args.words_per_second = wps;
  return args;
}

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = list.slice();
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it!);
  return next;
}

// ---------- results ----------
/** "## " headings outside fenced code, in order (the jump index matches the rendered <h2>s) */
export function outlineOf(md: string): string[] {
  const out: string[] = [];
  let fence = false;
  for (const line of md.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) { fence = !fence; continue; }
    if (!fence && /^## /.test(line)) out.push(line.slice(3).replace(/[*_`]/g, "").trim());
  }
  return out;
}

export function planSummary(shots: PlanShot[], total_s: number | null) {
  const sum = Math.round(shots.reduce((a, s) => a + (Number(s.duration_s) || 0), 0) * 10) / 10;
  return { total: total_s ?? sum, shots: shots.length, cameras: new Set(shots.map(s => s.camera)).size };
}

/** the server's own summary line ("Toplam ≈ … s · … çekim · …") and the plan title (# …) */
export function planHeader(md: string): { title: string | null; note: string | null } {
  return { title: md.match(/^# (.+)$/m)?.[1]?.trim() ?? null, note: md.match(/^Toplam ≈ .+$/m)?.[0]?.trim() ?? null };
}

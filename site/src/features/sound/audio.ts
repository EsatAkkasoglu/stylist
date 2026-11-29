// Pure helpers for the Sound view: label maps, onset rule (same as the router), peak extraction, seeded placeholder.
import type { SfxHit } from "../../mcp/types";

export const ROLES = [
  "UI/CLICK", "IMPACT/HIT", "DESIGNED/RISER", "DESIGNED/CHIME", "DESIGNED/ALERT",
  "FOLEY/PAPER", "FOLEY/DOOR", "FOLEY/MECHANICAL", "AMBIENCE", "MISC",
] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABEL: Record<Role, string> = {
  "UI/CLICK": "Tık",
  "IMPACT/HIT": "Darbe",
  "DESIGNED/RISER": "Yükselen",
  "DESIGNED/CHIME": "Çan",
  "DESIGNED/ALERT": "Uyarı",
  "FOLEY/PAPER": "Kâğıt",
  "FOLEY/DOOR": "Kapı",
  "FOLEY/MECHANICAL": "Mekanik",
  AMBIENCE: "Ambiyans",
  MISC: "Diğer",
};
export const roleLabel = (r: string) => ROLE_LABEL[r as Role] ?? r;

export type Brightness = "dark/sub" | "warm" | "bright";
export const BRIGHTNESS_LABEL: Record<Brightness, string> = { "dark/sub": "koyu/sub", warm: "sıcak", bright: "parlak" };
export const brightnessLabel = (b: string) => BRIGHTNESS_LABEL[b as Brightness] ?? b;

export type Onset = "sharp" | "soft" | "swell";
export const ONSET_LABEL: Record<Onset, string> = { sharp: "keskin", soft: "yumuşak", swell: "kabaran" };

/** the router's rule: sharp < 20 ms attack < soft < 150 ms < swell */
export const onsetOf = (attackMs: number): Onset => (attackMs < 20 ? "sharp" : attackMs < 150 ? "soft" : "swell");

/** Max |sample| per bin, normalised to the loudest bin (0..1). Silence gives zeros. */
export function extractPeaks(data: Float32Array, bins: number): number[] {
  const n = Math.max(0, Math.floor(bins));
  const out = new Array<number>(n).fill(0);
  if (!n || !data.length) return out;
  const step = data.length / n;
  let max = 0;
  for (let b = 0; b < n; b++) {
    const end = Math.min(data.length, Math.floor((b + 1) * step));
    let m = 0;
    for (let i = Math.floor(b * step); i < end; i++) { const v = Math.abs(data[i]!); if (v > m) m = v; }
    out[b] = m;
    if (m > max) max = m;
  }
  return max ? out.map(v => v / max) : out;
}

/** FNV-1a 32-bit */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}

/** Deterministic placeholder bars for a sound not decoded yet: seeded by id, shaped by its onset. */
export function seededPeaks(id: string, bins: number, onset: Onset = "soft"): number[] {
  let a = hashString(id) || 1;
  const rnd = () => { a ^= a << 13; a >>>= 0; a ^= a >>> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; };
  const rise = onset === "sharp" ? 0.02 : onset === "soft" ? 0.12 : 0.45;
  return Array.from({ length: Math.max(0, Math.floor(bins)) }, (_, i) => {
    const x = bins > 1 ? i / (bins - 1) : 0;
    const env = x < rise ? x / rise : Math.exp(-(x - rise) * 2.6);
    return Math.min(1, Math.max(0.06, env * (0.45 + rnd() * 0.55)));
  });
}

export const isCc0 = (license: string) => /^cc0/i.test(license.trim());

/** what the row says about credit */
export const creditNote = (h: Pick<SfxHit, "license" | "attribution">) =>
  isCc0(h.license) ? "atıf gerekmez" : h.attribution?.trim() || "atıf metni yok, kaynağı kontrol edin";

/** one cue for kit audio/mix_pro.py; a site-relative url (parseSfx shortens our own) is made absolute against `base` so it downloads */
export function cueJson(h: Pick<SfxHit, "role" | "url" | "path">, base?: string) {
  let file = h.url ?? h.path ?? "";
  if (h.url && base) { try { file = new URL(h.url, base).href; } catch { /* keep as is */ } }
  return JSON.stringify({ t: 0, role: h.role, file });
}

export const fmtDb = (db: number) => `${db > 0 ? "+" : db < 0 ? "−" : "±"}${Math.abs(db)} dB`;
export const fmtHz = (hz: number) => (hz >= 1000 ? `${(hz / 1000).toFixed(1)} kHz` : `${Math.round(hz)} Hz`);

/** library titles are uploaders' file names: drop "(file.wav)", extensions and underscores; never returns empty */
export function cleanTitle(t: string) {
  const s = t.replace(/\s*\([^)]*\.(wav|flac|mp3|ogg|aiff?)\)/gi, "").replace(/\.(wav|flac|mp3|ogg|aiff?)\b/gi, "")
    .replace(/_+/g, " ").replace(/\s+/g, " ").trim();
  return s || t.trim();
}

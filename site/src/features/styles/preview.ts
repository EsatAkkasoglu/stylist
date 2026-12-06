// Sample films per style (tools/previews, tools/films -> data/previews.json). Files live under PREVIEW_BASE: <slug>.webp
// poster, <slug>-loop.mp4 6 s silent hover loop, <slug>.mp4 the whole film, <slug>.<lang>.vtt subtitles.
// Legacy items (Turkish dubs): subs is a boolean (one Turkish track). New films: "lang", "v" and subs: ["en", "tr"];
// their file URLs carry ?v=<v> so a replaced film is never served stale from a cache. "file": the files' base name when
// it is not the slug (a film made before its style was renamed keeps its old file names).
import data from "../../data/previews.json";

export interface Track { lang: string; label: string; src: string; default: boolean }
export interface Preview {
  slug: string; film: string; dur: number | null; dub: boolean; subs: boolean; credits: string;
  lang: string | null; v: number | null; tracks: Track[];
  poster: string; loop: string; full: string; vtt: string | null;
}
export interface PreviewItem { film: string; dur: number | null; dub: boolean; subs?: boolean | string[]; credits: string; lang?: string; v?: number; file?: string }

const DATA = data as { base?: string; items: Record<string, PreviewItem> };
// production: the R2 bucket's public address (written by tools/previews/manifest.py); "/previews/" while developing
const BASE = (import.meta.env.VITE_PREVIEW_BASE as string | undefined) ?? DATA.base ?? "/previews/";
const LABEL: Record<string, string> = { en: "English", tr: "Türkçe" };

/** one manifest item -> the URLs the player needs (pure, so the old and new manifest shapes are unit-tested) */
export function toPreview(slug: string, it: PreviewItem, base: string): Preview {
  const q = it.v != null ? `?v=${it.v}` : "";
  const u = (f: string) => `${base}${f}${q}`;
  const langs = Array.isArray(it.subs) ? it.subs : (it.subs ?? it.dub) ? ["tr"] : [];
  const f = it.file ?? slug;
  const tracks = langs.map((l, i) => ({ lang: l, label: LABEL[l] ?? l, src: u(`${f}.${l}.vtt`), default: i === 0 }));
  return {
    slug, film: it.film, dur: it.dur, dub: it.dub, credits: it.credits, lang: it.lang ?? null, v: it.v ?? null,
    subs: tracks.length > 0, tracks, vtt: tracks[0]?.src ?? null,
    poster: u(`${f}.webp`), loop: u(`${f}-loop.mp4`), full: u(`${f}.mp4`),
  };
}

export function previewOf(slug: string): Preview | null {
  const it = DATA.items[slug];
  return it ? toPreview(slug, it, BASE) : null;
}

/** hover must rest this long before anything downloads: a pass across the grid costs nothing */
export const DWELL_MS = 2000;

/** hover previews only where hovering is real, motion is welcome and data is not being saved */
export function hoverPreviewAllowed(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches
    && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    && !conn?.saveData;
}

/** one clip at a time across the whole page: starting one stops the previous */
let stopActive: (() => void) | null = null;
export function claimPlayback(stop: () => void): () => void {
  if (stopActive && stopActive !== stop) stopActive();
  stopActive = stop;
  return () => { if (stopActive === stop) stopActive = null; };
}

/** credit line required by CC BY 4.0 for the legacy demo films (items without "lang"); our own films carry none: author, licence, link and what we changed */
export const LEMO_CREDIT = {
  author: "Lemo-Opuscar by Lemomo (LemoLab)",
  repo: "https://github.com/lemomo-ai/lemo-opuscar",
  licence: "CC BY 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
};

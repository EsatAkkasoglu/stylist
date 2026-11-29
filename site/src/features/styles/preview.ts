// Sample films per style (tools/previews → data/previews.json). Files live under PREVIEW_BASE: <slug>.webp poster,
// <slug>-loop.mp4 6 s silent hover loop, <slug>.mp4 the whole film (Turkish dub where the film speaks), <slug>.tr.vtt.
import data from "../../data/previews.json";

export interface Preview {
  slug: string; film: string; dur: number | null; dub: boolean; subs: boolean; credits: string;
  poster: string; loop: string; full: string; vtt: string | null;
}

const DATA = data as { base?: string; items: Record<string, { film: string; dur: number | null; dub: boolean; subs?: boolean; credits: string }> };
// production: the R2 bucket's public address (written by tools/previews/manifest.py); "/previews/" while developing
const BASE = (import.meta.env.VITE_PREVIEW_BASE as string | undefined) ?? DATA.base ?? "/previews/";
const ITEMS = DATA.items;

export function previewOf(slug: string): Preview | null {
  const it = ITEMS[slug];
  if (!it) return null;
  const u = (f: string) => `${BASE}${f}`;
  const subs = it.subs ?? it.dub;
  return { slug, ...it, subs, poster: u(`${slug}.webp`), loop: u(`${slug}-loop.mp4`), full: u(`${slug}.mp4`), vtt: subs ? u(`${slug}.tr.vtt`) : null };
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

/** credit line required by CC BY 4.0 (lemo-opuscar demo films): author, licence, link and what we changed */
export const LEMO_CREDIT = {
  author: "Lemo-Opuscar by Lemomo (LemoLab)",
  repo: "https://github.com/lemomo-ai/lemo-opuscar",
  licence: "CC BY 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
};

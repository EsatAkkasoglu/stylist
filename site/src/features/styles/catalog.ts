// Catalog logic for the Styles view: Turkish-aware search (English style text plus the Turkish category and format
// labels), filters, sort. Pure, so it is tested without React.
import type { StyleSummary } from "../../mcp/types";
import { categoryLabel, formatLabel } from "../../data/categories";

/** lowercase (Turkish rules), strip accents, dotless ı -> i: "Işık" and "isik" match, so do "Ink" and "ink" */
export const fold = (s: string) =>
  s.toLocaleLowerCase("tr").normalize("NFD").replace(/\p{M}/gu, "").replace(/ı/g, "i");

export type SortKey = "az" | "category";
export interface Filters { q: string; category: string | null; noImages: boolean; threeD: string; sort: SortKey }
export const EMPTY_FILTERS: Filters = { q: "", category: null, noImages: false, threeD: "", sort: "az" };

export interface Indexed { s: StyleSummary; hay: string }
export const indexStyles = (rows: StyleSummary[]): Indexed[] =>
  rows.map(s => ({ s, hay: fold([s.name, s.slug, s.pitch, ...s.uses, s.category, categoryLabel(s.category), formatLabel(s.format)].join(" ")) }));

const collator = new Intl.Collator("tr", { sensitivity: "base" });

export function applyFilters(rows: Indexed[], f: Filters): StyleSummary[] {
  const words = fold(f.q).split(/\s+/).filter(Boolean);
  const out = rows
    .filter(r => (!f.category || r.s.category === f.category)
      && (!f.noImages || !r.s.needs_images)
      && (!f.threeD || r.s.three_d === f.threeD)
      && words.every(w => r.hay.includes(w)))
    .map(r => r.s);
  return out.sort((a, b) => (f.sort === "category" ? collator.compare(categoryLabel(a.category), categoryLabel(b.category)) : 0) || collator.compare(a.name, b.name));
}

/** category (English key) -> count, in Turkish alphabetical order of its label */
export function categoryCounts(rows: StyleSummary[]): [string, number][] {
  const m = new Map<string, number>();
  for (const s of rows) m.set(s.category, (m.get(s.category) ?? 0) + 1);
  return [...m].sort((a, b) => collator.compare(categoryLabel(a[0]), categoryLabel(b[0])));
}

/** 3D modes present in the data, with the meaning from guide "3d" */
const THREE_D: Record<string, string> = { none: "3D yok", A: "A · SVG'den 3D", B: "B · iskeletsiz karakter", "A+B": "A+B · ikisi de" };
export const threeDLabel = (m: string) => THREE_D[m] ?? m;
export const threeDModes = (rows: StyleSummary[]) => [...new Set(rows.map(s => s.three_d))].sort();

/** readable text on a hex background */
export function inkOn(hex: string): string {
  const n = parseInt(hex.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ?"#0B0A09" : "#EDE6DA";
}

/** "#RRGGBB" -> "rgb(r g b / a)" for tinted glows */
export function hexA(hex: string, a: number): string {
  const n = parseInt(hex.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  return `rgb(${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255} / ${a})`;
}

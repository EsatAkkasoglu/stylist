// Style palettes extracted from STYLE.md at build time (scripts/palettes.mjs). 25 styles have no hex codes in their
// rules; they get a muted tint per category so every style still has a colour.
import raw from "./palettes.json";
import type { Palette } from "../mcp/types";

const P = raw as Record<string, Palette>;
const CATEGORY_TINT: Record<string, string> = {
  "Instruments & Evidence": "#C9A46A", "Graphic & Type": "#E8553A", "Film & Tape": "#D9B26F", "Line Diagrams": "#5B8CC4",
  "3D & Miniature": "#E0A458", "Edit & Documentary": "#B9B2A6", "Cartoons": "#F2C14E", "Sketch & Board": "#CFC6B4",
  "Light & Lines": "#7FD1C7", "Painting & Illustration": "#C46A4A", "Screens & Interfaces": "#8BD17C", "Data & Maps": "#6FA8DC",
  "Print & Printmaking": "#D2553F", "Games": "#9B7FE0", "Traditional Crafts": "#B5835A",
};

export function paletteOf(slug: string, category_en = ""): Palette & { tint: string } {
  const p = P[slug];
  const tint = p?.accent ?? p?.colors[1] ?? p?.colors[0] ?? CATEGORY_TINT[category_en] ?? "#A79F92";
  return { colors: p?.colors ?? [], accent: p?.accent ?? null, tint };
}
export const PALETTE_COUNT = Object.values(P).filter(p => p.colors.length).length;

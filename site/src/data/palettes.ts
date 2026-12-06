// Style palettes extracted at build time from section 3 (Colour) of each STYLE.md (scripts/palettes.mjs); every style
// in the catalogue has one. A style the build has not seen (a newer live server) gets a neutral tint.
import raw from "./palettes.json";
import type { Palette } from "../mcp/types";

const P = raw as Record<string, Palette>;

export function paletteOf(slug: string): Palette & { tint: string } {
  const p = P[slug];
  const tint = p?.accent ?? p?.colors[1] ?? p?.colors[0] ?? "#A79F92";
  return { colors: p?.colors ?? [], accent: p?.accent ?? null, tint };
}

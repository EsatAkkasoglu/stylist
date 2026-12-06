// Extracts each style's palette from section 3 (Colour) of its STYLE.md, hex codes in reading order
// -> src/data/palettes.json. Every style must get colours: a style without any fails the run.  node scripts/palettes.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const catalog = JSON.parse(readFileSync(join(ROOT, "styles", "catalog.json"), "utf8"));
const lum = h => { const n = parseInt(h.slice(1), 16); return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255; };
const sat = h => { const n = parseInt(h.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx ? (mx - mn) / mx : 0; };

export function extract(md, max = 6) {
  const seen = new Set(), out = [];
  for (const m of md.matchAll(/#([0-9A-Fa-f]{6})\b/g)) {
    const h = "#" + m[1].toUpperCase();
    if (!seen.has(h)) { seen.add(h); out.push(h); }
    if (out.length >= max) break;
  }
  return out;
}

/** the "## 3. Colour" section, up to the next "## " heading */
export const colourSection = md => md.split(/^## /m).find(s => s.startsWith("3.")) ?? "";

const palettes = {}, missing = [];
for (const s of catalog) {
  const p = join(ROOT, "styles", s.slug, "STYLE.md");
  const colors = existsSync(p) ? extract(colourSection(readFileSync(p, "utf8"))) : [];
  if (!colors.length) missing.push(s.slug);
  // accent: the most saturated colour that is neither near-black nor near-white
  const accent = [...colors].filter(c => lum(c) > 0.12 && lum(c) < 0.92).sort((a, b) => sat(b) - sat(a))[0] ?? null;
  palettes[s.slug] = { colors, accent };
}
if (missing.length) { console.error(`palettes: no hex codes in section 3 of: ${missing.join(", ")}`); process.exit(1); }
writeFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "src", "data", "palettes.json"), JSON.stringify(palettes, null, 1));
console.log(`palettes: ${catalog.length}/${catalog.length} styles with colours`);

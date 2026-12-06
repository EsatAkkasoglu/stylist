import { describe, expect, it } from "vitest";
import fixtures from "../../mcp/fixtures.json";
import { parseStyles } from "../../mcp/parse";
import type { ToolResult } from "../../mcp/types";
import { applyFilters, categoryCounts, EMPTY_FILTERS, fold, indexStyles } from "./catalog";
import { CATEGORIES, categoryLabel } from "../../data/categories";
import { paletteOf } from "../../data/palettes";

const rec = (fixtures as unknown as { calls: { name: string; args: object; result: ToolResult }[] }).calls
  .find(c => c.name === "list_styles" && !Object.keys(c.args).length)!;
const styles = parseStyles(rec.result);
const rows = indexStyles(styles);
const slugs = (q: string) => applyFilters(rows, { ...EMPTY_FILTERS, q }).map(s => s.slug);

describe("styles catalog", () => {
  it("folds Turkish case and accents", () => {
    expect(fold("Işık İNK")).toBe("isik ink");
  });
  it("finds English style words and Turkish category labels, in any case", () => {
    expect(slugs("ink")).toContain("ink-wash");
    expect(slugs("INK")).toContain("ink-wash");          // Turkish lower case would give "ınk"
    expect(slugs("light table")).toContain("archive-lighttable");
    expect(slugs("ışık")).toContain("neon-tubes");        // "Işık ve Çizgiler" (Light & Lines)
    expect(slugs("harita")).toContain("transit-map");     // "Veri ve Haritalar" (Data & Maps)
  });
  it("labels every category in Turkish and gives every style a palette", () => {
    expect(categoryCounts(styles).map(([c]) => c).sort()).toEqual([...CATEGORIES].sort());
    expect(styles.filter(s => categoryLabel(s.category) === s.category)).toEqual([]);
    expect(styles.filter(s => !paletteOf(s.slug).colors.length).map(s => s.slug)).toEqual([]);
  });
  it("filters out styles that need an image generator", () => {
    const all = applyFilters(rows, EMPTY_FILTERS);
    const free = applyFilters(rows, { ...EMPTY_FILTERS, noImages: true });
    expect(all.length).toBe(135);
    expect(free.every(s => !s.needs_images)).toBe(true);
    expect(free.length).toBeLessThan(all.length);
  });
});

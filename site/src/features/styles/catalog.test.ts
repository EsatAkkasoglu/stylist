import { describe, expect, it } from "vitest";
import fixtures from "../../mcp/fixtures.json";
import { parseStyles } from "../../mcp/parse";
import type { ToolResult } from "../../mcp/types";
import { applyFilters, EMPTY_FILTERS, fold, indexStyles } from "./catalog";

const rec = (fixtures as unknown as { calls: { name: string; args: object; result: ToolResult }[] }).calls
  .find(c => c.name === "list_styles" && !Object.keys(c.args).length)!;
const rows = indexStyles(parseStyles(rec.result));
const slugs = (q: string) => applyFilters(rows, { ...EMPTY_FILTERS, q }).map(s => s.slug);

describe("styles catalog", () => {
  it("folds Turkish case and accents", () => {
    expect(fold("Işık İNK")).toBe("isik ink");
  });
  it("finds English and Turkish words either way", () => {
    expect(slugs("ink")).toContain("ink-wash");
    expect(slugs("ışık")).toContain("archive-lighttable");
    expect(slugs("ISIK")).toContain("archive-lighttable");
  });
  it("filters out styles that need an image generator", () => {
    const all = applyFilters(rows, EMPTY_FILTERS);
    const free = applyFilters(rows, { ...EMPTY_FILTERS, noImages: true });
    expect(all.length).toBe(100);
    expect(free.every(s => !s.needs_images)).toBe(true);
    expect(free.length).toBeLessThan(all.length);
  });
});

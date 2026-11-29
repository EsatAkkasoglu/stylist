import { describe, expect, it } from "vitest";
import { fold, fuzzyScore, matchFields } from "./fuzzy";

describe("fuzzy", () => {
  it("folds Turkish case and diacritics without changing length", () => {
    expect(fold("IŞIK Çizgi Ğöü İnce")).toBe("isik cizgi gou ince");
    expect(fold("Mürekkep").length).toBe("Mürekkep".length);
  });

  it("ranks prefix > word start > substring > subsequence", () => {
    const prefix = fuzzyScore("blue", "blueprint")!.score;
    const word = fuzzyScore("print", "blue print")!.score;
    const sub = fuzzyScore("print", "blueprint")!.score;
    const seq = fuzzyScore("bpt", "blueprint")!.score;
    expect(prefix).toBeGreaterThan(word);
    expect(word).toBeGreaterThan(sub);
    expect(sub).toBeGreaterThan(seq);
    expect(seq).toBeGreaterThan(0);
  });

  it("matches Turkish text from ASCII input and returns original indices", () => {
    const m = fuzzyScore("murekkep", "Çini Mürekkebi ve Mürekkep");
    expect(m).not.toBeNull();
    expect(m!.indices[0]).toBe("Çini Mürekkebi ve ".length);
    expect(fuzzyScore("isik", "Işık Çizgileri")!.indices).toEqual([0, 1, 2, 3]);
  });

  it("returns null when not a subsequence and matches all on empty query", () => {
    expect(fuzzyScore("xyz", "blueprint")).toBeNull();
    expect(fuzzyScore("murek", "isometric-picture-book")).toBeNull();
    expect(fuzzyScore("  ", "anything")).toEqual({ score: 0, indices: [] });
  });

  it("subsequence indices point at the matched characters", () => {
    expect(fuzzyScore("ls", "list_styles")!.indices).toEqual([0, 2]);
    expect(fuzzyScore("gst", "get_style")!.indices).toEqual([0, 4, 5]);
  });

  it("picks the best field and prefers earlier fields on a tie", () => {
    expect(matchFields("ink", ["Mürekkep", "Ink Wash", "ink-wash"])!.field).toBe(1);
    expect(matchFields("zzz", ["a", undefined, "b"])).toBeNull();
  });
});

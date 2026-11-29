import { describe, expect, it } from "vitest";
import { parseGuideHash, readingStats, slugify } from "./topics";

describe("guide topics", () => {
  it("slugifies Turkish and markdown headings", () => {
    expect(slugify("Çekim Ölçüsü: İğne & Şişe")).toBe("cekim-olcusu-igne-sise");
    expect(slugify("4.2 Shot plan (`work/PLAN.md` before code)")).toBe("4-2-shot-plan-work-plan-md-before-code");
  });
  it("parses the deep-link hash", () => {
    expect(parseGuideHash("#guides/cartoon-short/rules")).toEqual({ topic: "cartoon-short", section: "rules" });
    expect(parseGuideHash("#guides/sound")).toEqual({ topic: "sound", section: null });
    expect(parseGuideHash("#kit")).toBeNull();
    expect(parseGuideHash("#guides/")).toBeNull();
    expect(parseGuideHash("#guides/%C3%A7ekim/b%C3%B6l")).toEqual({ topic: "çekim", section: "böl" });
  });
  it("does not throw on a malformed %-escape", () => {
    expect(parseGuideHash("#guides/%E0")).toEqual({ topic: "%E0", section: null });
  });
  it("estimates reading time at 200 words a minute", () => {
    expect(readingStats(Array(450).fill("kelime").join(" "))).toEqual({ words: 450, minutes: 2 });
  });
});

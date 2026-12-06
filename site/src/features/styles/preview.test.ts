import { describe, expect, it } from "vitest";
import { toPreview } from "./preview";
import data from "../../data/previews.json";
import fixtures from "../../mcp/fixtures.json";
import { parseStyles } from "../../mcp/parse";
import type { ToolResult } from "../../mcp/types";

const rec = (fixtures as unknown as { calls: { name: string; args: object; result: ToolResult }[] }).calls
  .find(c => c.name === "list_styles" && !Object.keys(c.args).length)!;

describe("preview manifest", () => {
  it("keeps legacy items: one Turkish track, no version query", () => {
    const p = toPreview("blueprint", { film: "x", dur: 40, dub: true, subs: true, credits: "" }, "/p/");
    expect(p.full).toBe("/p/blueprint.mp4");
    expect(p.tracks).toEqual([{ lang: "tr", label: "Türkçe", src: "/p/blueprint.tr.vtt", default: true }]);
    expect(p.lang).toBeNull();
    expect(toPreview("a", { film: "", dur: null, dub: false, credits: "" }, "/p/").tracks).toEqual([]);
  });
  it("new films: English default, Turkish second, ?v= on every file", () => {
    const p = toPreview("orbit", { film: "Orbit", dur: 30, dub: false, subs: ["en", "tr"], credits: "", lang: "en", v: 3 }, "/p/");
    expect(p.tracks.map(t => [t.lang, t.default, t.src])).toEqual([["en", true, "/p/orbit.en.vtt?v=3"], ["tr", false, "/p/orbit.tr.vtt?v=3"]]);
    expect([p.full, p.loop, p.poster]).toEqual(["/p/orbit.mp4?v=3", "/p/orbit-loop.mp4?v=3", "/p/orbit.webp?v=3"]);
    expect(p.vtt).toBe("/p/orbit.en.vtt?v=3");
  });
  it("a renamed style keeps its film's old file names", () => {
    const p = toPreview("duplicator-print", { film: "x", dur: 40, dub: true, subs: true, credits: "", file: "risograph" }, "/p/");
    expect([p.slug, p.full, p.poster, p.vtt]).toEqual(["duplicator-print", "/p/risograph.mp4", "/p/risograph.webp", "/p/risograph.tr.vtt"]);
  });
  it("every film in the manifest belongs to a style in the catalogue", () => {
    const slugs = new Set(parseStyles(rec.result).map(s => s.slug));
    expect(Object.keys(data.items).filter(s => !slugs.has(s))).toEqual([]);
  });
});

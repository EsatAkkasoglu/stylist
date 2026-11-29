import { describe, expect, it } from "vitest";
import fixtures from "../../mcp/fixtures.json";
import { parsePlan } from "../../mcp/parse";
import type { JsonSchema, ToolResult } from "../../mcp/types";
import { buildBriefArgs, buildPlanArgs, detailsSummary, exampleBeats, moveItem, newBeat, outlineOf, planHeader, planSummary, planValid, skillOptions, slugFromHash, validateBrief, validatePlan, type BriefValues } from "./logic";

const F = fixtures as unknown as { tools: { name: string; inputSchema: JsonSchema }[]; calls: { name: string; args: Record<string, unknown>; result: ToolResult }[] };
const schema = (n: string) => F.tools.find(t => t.name === n)!.inputSchema;
const call = (n: string) => F.calls.find(c => c.name === n)!;

const brief: BriefValues = { request: "  Bir çay fincanının fabrikadan masaya yolculuğu ", style: "blueprint", duration_s: "30", aspect: "16:9", language: "", music: "auto", mood: "auto", skill: "lemo-opuscar" };

describe("hash", () => {
  it("reads #plan/<slug>", () => {
    expect(slugFromHash("#plan/engraving")).toBe("engraving");
    expect(slugFromHash("#plan/ink%20wash")).toBe("ink wash");
    expect(slugFromHash("#plan")).toBeNull();
    expect(slugFromHash("#styles/blueprint")).toBeNull();
  });
});

describe("build_brief args", () => {
  it("matches the recorded call: trimmed, defaults and an empty (flexible) duration left out", () => {
    expect(buildBriefArgs(schema("build_brief"), { ...brief, duration_s: "" })).toEqual(call("build_brief").args);
  });
  it("coerces a typed duration to a number", () => {
    expect(buildBriefArgs(schema("build_brief"), brief)).toMatchObject({ duration_s: 30 });
  });
  it("keeps non-default enum values", () => {
    expect(buildBriefArgs(schema("build_brief"), { ...brief, music: "synthwave", aspect: "" })).toMatchObject({ music: "synthwave" });
    expect(buildBriefArgs(schema("build_brief"), { ...brief, aspect: "" })).not.toHaveProperty("aspect");
  });
  it("sends a non-default skill", () => {
    expect(buildBriefArgs(schema("build_brief"), { ...brief, skill: "stylist-operator" })).toMatchObject({ skill: "stylist-operator" });
  });
  it("skill options: Turkish copy for known values, raw value for unknown ones", () => {
    const o = skillOptions((schema("build_brief").properties!.skill!.enum ?? []).map(String));
    expect(o.map(x => x.value)).toEqual(["lemo-opuscar", "stylist-operator"]);
    expect(o[1]!.title).toBe("Operatör (stylist-operator)");
    expect(o.every(x => x.desc)).toBe(true);
    expect(skillOptions(["future-skill"])).toEqual([{ value: "future-skill", title: "future-skill", desc: "" }]);
    expect(skillOptions([])).toEqual([]);
  });
  it("details summary lists only non-default folded values", () => {
    const props = schema("build_brief").properties!;
    expect(detailsSummary({ language: "", music: "", mood: "auto" }, props)).toEqual([]);
    expect(detailsSummary({ language: " en ", music: "synthwave", mood: "auto" }, props)).toEqual(["en", "synthwave"]);
  });
  it("validates", () => {
    expect(validateBrief(brief)).toEqual({});
    const e = validateBrief({ ...brief, request: " a ", style: "", duration_s: "700" });
    expect(Object.keys(e).sort()).toEqual(["duration_s", "request", "style"]);
    expect(validateBrief({ ...brief, duration_s: "0" }).duration_s).toBeDefined();
    expect(validateBrief({ ...brief, duration_s: "" }).duration_s).toBeUndefined();
  });
});

describe("plan_edit args", () => {
  it("example beats rebuild the recorded call exactly", () => {
    expect(buildPlanArgs("blueprint", exampleBeats(), 2.4)).toEqual(call("plan_edit").args);
  });
  it("sends a non-default speech rate and optional fields", () => {
    const a = buildPlanArgs("x", [newBeat({ vo: "a", show: "b", intent: " journey " })], 3);
    expect(a).toEqual({ style: "x", beats: [{ role: "step", vo: "a", show: "b", intent: "journey" }], words_per_second: 3 });
  });
  it("validates beats, count and rate", () => {
    expect(planValid(validatePlan("blueprint", exampleBeats(), 2.4))).toBe(true);
    const bad = newBeat({ vo: " ", show: "" });
    const e = validatePlan("blueprint", [bad], 5);
    expect(e.beats[bad.id]).toEqual({ vo: expect.any(String), show: expect.any(String) });
    expect(e.wps).toBeDefined();
    expect(validatePlan("blueprint", [], 2.4).list).toBeDefined();
    expect(validatePlan("blueprint", Array.from({ length: 21 }, () => newBeat({ vo: "a", show: "b" })), 2.4).list).toBeDefined();
  });
  it("moves items and ignores out-of-range moves", () => {
    expect(moveItem([1, 2, 3], 0, 2)).toEqual([2, 3, 1]);
    expect(moveItem([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
  });
});

describe("results", () => {
  it("parses the recorded plan_edit answer", () => {
    const p = parsePlan(call("plan_edit").result);
    expect(p.shots).toHaveLength(4);
    expect(p.total_s).toBe(14.5);
    expect(p.shots.map(s => s.role)).toEqual(["hook", "step", "step", "payoff"]);
    expect(planSummary(p.shots, p.total_s)).toEqual({ total: 14.5, shots: 4, cameras: 3 });
    expect(planSummary(p.shots, null).total).toBe(14.5);
    expect(planHeader(p.markdown).title).toBe("Kurgu planı — Mühendislik Planı / Blueprint");
    expect(planHeader(p.markdown).note).toMatch(/^Toplam ≈ 14\.5 s · 4 çekim/);
  });
  it("outlines ## headings, skipping fenced code", () => {
    expect(outlineOf("# T\n## A\n```\n## not\n```\n### c\n## **B**")).toEqual(["A", "B"]);
    const md = call("build_brief").result.content[0]!.text;
    expect(outlineOf(md)).toContain("Format");
  });
});

import { describe, expect, it } from "vitest";
import fixtures from "../../mcp/fixtures.json";
import { parseKitList } from "../../mcp/parse";
import type { ToolResult } from "../../mcp/types";
import { buildTree, cleanSummary, countFiles, visibleRows } from "./tree";

const calls = (fixtures as unknown as { calls: { name: string; args: Record<string, unknown>; result: ToolResult }[] }).calls;
const entries = parseKitList(calls.find(c => c.name === "get_kit" && !c.args.file)!.result);
const tree = buildTree(entries);

describe("kit tree", () => {
  it("groups the recorded get_kit list by top-level folder, folders first", () => {
    expect(tree.map(n => n.name)).toEqual(["audio", "blender", "cartoon-short", "gates", "motion", "render", "three", "setup_server.sh"]);
    expect(tree.reduce((s, n) => s + countFiles(n), 0)).toBe(entries.length);
  });

  it("builds nested folders under cartoon-short", () => {
    const cs = tree.find(n => n.name === "cartoon-short")!;
    expect(cs.children.filter(c => c.kind === "dir").map(c => c.path)).toEqual(["cartoon-short/engine", "cartoon-short/example", "cartoon-short/tools", "cartoon-short/vendor"]);
    const soldier = cs.children.find(c => c.name === "example")!.children[0]!;
    expect(soldier.path).toBe("cartoon-short/example/soldier");
    expect(soldier.children.map(c => c.name)).toEqual(["audio.py", "story.js"]);
  });

  it("shows open folders only, and a filter opens the way to matches", () => {
    const top = visibleRows(tree, new Set());
    expect(top).toHaveLength(tree.length);
    const audio = visibleRows(tree, new Set(["audio"]));
    expect(audio.filter(r => r.parent === "audio").length).toBe(tree[0]!.children.length);
    const hit = visibleRows(tree, new Set(), "story.js").map(r => r.node.path);
    expect(hit).toEqual(["cartoon-short", "cartoon-short/example", "cartoon-short/example/soldier", "cartoon-short/example/soldier/story.js"]);
  });

  it("cleans comment rulers and shebangs out of summaries", () => {
    expect(cleanSummary("!/usr/bin/env bash")).toBe("");
    expect(cleanSummary("---------- materials ----------")).toBe("materials");
  });
});

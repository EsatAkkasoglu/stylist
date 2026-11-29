// Store: connection with fallback, call log, cached queries, scene state.
import { afterEach, describe, expect, it, vi } from "vitest";
import { __resetForTests, callTool, connect, getState, queryTool, sceneState } from "./store";

afterEach(() => { vi.unstubAllGlobals(); __resetForTests({ mode: "live" }); });

describe("connect", () => {
  it("falls back to recorded answers when live is unreachable", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
    await connect("live");
    const s = getState();
    expect(s.mode).toBe("mock");
    expect(s.status).toBe("online");
    expect(s.fallback).toBe(true);
    expect(s.connError).toMatch(/ulaşılamadı/);
    expect(s.tools.length).toBe(7);
  });
  it("goes offline without fallback", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
    await connect("live", { fallback: false });
    expect(getState().status).toBe("offline");
    expect(sceneState(getState())).toBe("offline");
  });
});

describe("calls", () => {
  it("records ok and error calls, newest first, and flashes the scene on errors", async () => {
    await connect("mock");
    const ok = await callTool("list_styles", {});
    expect(ok.status).toBe("ok");
    const none = await callTool("search_sfx", { query: "zzzqqq" });
    expect(none.status).toBe("error");
    expect(sceneState(getState())).toBe("idle");   // "No match" is an answer: no red flash
    const bad = await callTool("get_style", { style: "nope-nope" });
    expect(bad.status).toBe("error");
    expect(getState().calls.map(c => c.id)).toEqual([bad.id, none.id, ok.id]);
    expect(sceneState(getState())).toBe("error");
  });
  it("shares one request per query key", async () => {
    await connect("mock");
    const [a, b] = await Promise.all([queryTool("get_kit"), queryTool("get_kit")]);
    expect(a).toBe(b);
    expect(getState().calls.filter(c => c.tool === "get_kit").length).toBe(1);
  });
  it("reports a transport error when not connected", async () => {
    const r = await callTool("list_styles");
    expect(r.status).toBe("error");
    expect(r.error).toBe("Bağlı değil");
  });
});

describe("hash routing helpers", () => {
  it("picks the view from the part before '/'", async () => {
    const { viewFromHash } = await import("./store");
    expect(viewFromHash("#styles/blueprint")).toBe("styles");
    expect(viewFromHash("#guides")).toBe("guides");
    expect(viewFromHash("")).toBe("overview");
    expect(viewFromHash("#nope/x")).toBe("overview");
  });
  it("decodes the parameter and survives malformed escapes", async () => {
    const { hashParam } = await import("./store");
    expect(hashParam("styles", "#styles/ink%20wash")).toBe("ink wash");
    expect(hashParam("styles", "#styles/%E0%A4%A")).toBe("%E0%A4%A");
    expect(hashParam("styles", "#styles")).toBeNull();
    expect(hashParam("plan", "#styles/x")).toBeNull();
  });
});

describe("connection races", () => {
  it("a stale live ping failing after a switch to mock does not take mock offline", async () => {
    vi.useFakeTimers();
    let rejectPing: (e: Error) => void = () => {};
    vi.stubGlobal("fetch", vi.fn(async (_u: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body));
      if (body.method === "ping" && pingsSeen++ > 0) return new Promise((_, rej) => { rejectPing = rej; });
      const result = body.method === "initialize" ? { protocolVersion: "x", serverInfo: { name: "s", version: "1" } } : body.method === "tools/list" ? { tools: [] } : {};
      return new Response(JSON.stringify({ jsonrpc: "2.0", id: body.id, result }), { headers: { "content-type": "application/json" } });
    }));
    let pingsSeen = 0;
    await connect("live");
    expect(getState().status).toBe("online");
    await vi.advanceTimersByTimeAsync(20_000);   // heartbeat starts a ping that hangs
    vi.useRealTimers();
    await connect("mock");
    rejectPing(new TypeError("Failed to fetch"));
    await new Promise(r => setTimeout(r, 0));
    expect(getState().mode).toBe("mock");
    expect(getState().status).toBe("online");
  });
});

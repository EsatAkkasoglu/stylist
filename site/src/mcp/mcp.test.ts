// Data layer checks: JSON-RPC client (JSON + SSE + errors), mock replay and filters, parsers on real recorded answers.
import { describe, expect, it } from "vitest";
import { HttpMcpClient, McpError, parseSse, resolveEndpoint } from "./client";
import { MockMcpClient } from "./mock";
import { cleanArgs, kitSource, parseKitList, parsePlan, parseSfx, parseStyleDoc, parseStyles, resultText } from "./parse";
import fixtures from "./fixtures.json";

const reply = (body: unknown, init: ResponseInit = {}, type = "application/json") =>
  new Response(typeof body === "string" ? body : JSON.stringify(body), { status: 200, headers: { "content-type": type }, ...init });

describe("HttpMcpClient", () => {
  it("sends a JSON-RPC tools/call and returns the result", async () => {
    let sent: { url: string; init: RequestInit } | undefined;
    const c = new HttpMcpClient("https://x/mcp", 5000, async (url, init) => {
      sent = { url: String(url), init: init! };
      const id = JSON.parse(String(init!.body)).id;
      return reply({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: "hi" }] } });
    });
    const r = await c.callTool("list_styles", { filter: "map" });
    expect(resultText(r)).toBe("hi");
    const body = JSON.parse(String(sent!.init.body));
    expect(body).toMatchObject({ jsonrpc: "2.0", method: "tools/call", params: { name: "list_styles", arguments: { filter: "map" } } });
    expect((sent!.init.headers as Record<string, string>).accept).toContain("text/event-stream");
  });

  it("reads SSE answers", async () => {
    const c = new HttpMcpClient("https://x/mcp", 5000, async (_u, init) => {
      const id = JSON.parse(String(init!.body)).id;
      return reply(`event: message\ndata: {"jsonrpc":"2.0","id":${id},"result":{"tools":[{"name":"a","inputSchema":{}}]}}\n\n`, {}, "text/event-stream");
    });
    expect((await c.listTools()).map(t => t.name)).toEqual(["a"]);
  });

  it("turns JSON-RPC errors and network failures into McpError", async () => {
    const rpcErr = new HttpMcpClient("https://x/mcp", 5000, async (_u, init) =>
      reply({ jsonrpc: "2.0", id: JSON.parse(String(init!.body)).id, error: { code: -32602, message: "Tool nope not found" } }));
    await expect(rpcErr.callTool("nope", {})).rejects.toMatchObject({ name: "McpError", code: -32602, message: "Tool nope not found" });
    const down = new HttpMcpClient("https://x/mcp", 5000, async () => { throw new TypeError("Failed to fetch"); });
    await expect(down.ping()).rejects.toBeInstanceOf(McpError);
    const html = new HttpMcpClient("https://x/mcp", 5000, async () => reply("<html>", { status: 502 }, "text/html"));
    await expect(html.listTools()).rejects.toThrow(/502/);
  });

  it("times out", async () => {
    const slow = new HttpMcpClient("https://x/mcp", 30, (_u, init) => new Promise((_, rej) =>
      init!.signal!.addEventListener("abort", () => rej(init!.signal!.reason))));
    await expect(slow.ping()).rejects.toThrow(/Zaman aşımı/);
  });
});

describe("parseSse / resolveEndpoint", () => {
  it("picks the message with our id", () => {
    const body = 'data: {"jsonrpc":"2.0","id":9,"result":1}\n\ndata: {"jsonrpc":"2.0","id":3,"result":2}\n\n';
    expect(parseSse(body, 3)?.result).toBe(2);
    expect(parseSse(": ping\n\n", 3)).toBeUndefined();
  });
  it("defaults to same-origin /mcp and accepts only http(s) overrides", () => {
    expect(resolveEndpoint({ origin: "https://a.b", search: "" })).toBe("https://a.b/mcp");
    expect(resolveEndpoint({ origin: "https://a.b", search: "?endpoint=https://c.d/mcp" })).toBe("https://c.d/mcp");
    expect(resolveEndpoint({ origin: "https://a.b", search: "?endpoint=javascript:alert(1)" })).toBe("https://a.b/mcp");
  });
});

describe("MockMcpClient (recorded answers)", () => {
  const m = new MockMcpClient(false);
  it("replays server info and the 7 tools", async () => {
    expect((await m.initialize()).instructions).toContain("NONCOMMERCIAL");
    expect((await m.listTools()).map(t => t.name).sort()).toEqual(["build_brief", "get_guide", "get_kit", "get_style", "list_styles", "plan_edit", "search_sfx"]);
  });
  it("filters styles and sounds offline with the server's rules", async () => {
    const all = parseStyles(await m.callTool("list_styles", {}));
    expect(all.length).toBe(135);
    expect(Object.keys(all[0]!).sort()).toEqual(["category", "format", "name", "needs_images", "pitch", "slug", "three_d", "uses"]);
    const maps = parseStyles(await m.callTool("list_styles", { filter: "map" }));
    expect(maps.length).toBeGreaterThan(0);
    expect(maps.length).toBeLessThan(all.length);
    // an exact format wins over a word match ("art" is not "Art Deco")
    const art = parseStyles(await m.callTool("list_styles", { filter: "art" }));
    expect(art.length).toBeGreaterThan(0);
    expect(art.every(s => s.format === "art")).toBe(true);
    expect(parseStyles(await m.callTool("list_styles", { filter: "Line Diagrams" })).every(s => s.category === "Line Diagrams")).toBe(true);
    const hits = parseSfx(await m.callTool("search_sfx", { role: "IMPACT/HIT", limit: 3 }), "http://localhost");
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every(h => h.role === "IMPACT/HIT" && h.url?.startsWith("/sfx_library/files/"))).toBe(true);
    expect((await m.callTool("search_sfx", { query: "zzzqqq" })).isError).toBe(true);
  });
  it("says plainly what is not recorded and rejects unknown tools", async () => {
    expect((await m.callTool("get_kit", { file: "nope.py" })).isError).toBe(true);
    await expect(m.callTool("nope", {})).rejects.toBeInstanceOf(McpError);
  });
});

describe("parsers on real recorded answers", () => {
  const calls = (fixtures as unknown as { calls: { name: string; args: Record<string, unknown>; result: { content: { type: "text"; text: string }[]; isError?: boolean } }[] }).calls;
  const rec = (name: string, pred: (a: Record<string, unknown>) => boolean = () => true) => calls.find(c => c.name === name && pred(c.args))!.result;

  it("get_kit list and file", () => {
    const list = parseKitList(rec("get_kit", a => !a.file));
    expect(list.some(e => e.path === "audio/mix_pro.py" && e.dir === "audio" && e.summary.length > 0)).toBe(true);
    expect(list.some(e => e.path.startsWith("cartoon-short/engine/"))).toBe(true);
    expect(list.some(e => e.path.includes("__pycache__"))).toBe(false);
    expect(kitSource(rec("get_kit", a => a.file === "audio/mix_pro.py")).startsWith('"""')).toBe(true);
  });
  it("plan_edit shots", () => {
    const p = parsePlan(rec("plan_edit"));
    expect(p.shots.length).toBe(4);
    expect(p.shots[0]).toMatchObject({ n: 1, role: "hook" });
    expect(p.total_s).toBeGreaterThan(0);
    expect(p.markdown).not.toContain("```json");
  });
  it("get_style meta + markdown", () => {
    const d = parseStyleDoc(rec("get_style", a => a.style === "blueprint"));
    expect(d.meta?.slug).toBe("blueprint");
    expect(d.markdown.length).toBeGreaterThan(500);
  });
  it("cleanArgs drops empties and coerces numbers", () => {
    const schema = { properties: { a: { type: "string" }, n: { type: "number" }, l: { type: "array" } } };
    expect(cleanArgs(schema, { a: "", n: "30", l: [] })).toEqual({ n: 30 });
  });
  it("parsers never throw on bad input", () => {
    expect(parseStyles({ content: [{ type: "text", text: "not json" }] })).toEqual([]);
    expect(parsePlan(undefined).shots).toEqual([]);
    expect(parseKitList({ content: [{ type: "text", text: "x" }], isError: true })).toEqual([]);
  });
});

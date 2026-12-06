// Warm the router before any test: the preview server imports api/mcp.mjs (SDK + the style catalogue) on the first /mcp
// request, which can take >20 s on a busy machine and would trip the app's own 20 s timeout into the mock fallback.
export default async function globalSetup() {
  const url = "http://localhost:4179/mcp";
  const until = Date.now() + 90_000;
  while (Date.now() < until) {
    try {
      const r = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "list_styles", arguments: {} } }),
      });
      if (r.ok) return;
    } catch { /* server still starting */ }
    await new Promise(r => setTimeout(r, 500));
  }
  throw new Error("router at /mcp did not answer within 90 s");
}

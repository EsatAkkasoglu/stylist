// Call the CURRENT Stylist MCP (a fresh server over stdio, exactly what a customer's Claude talks to) from a shell.
//   node tools/mcp_call.mjs <tool> '<json args>'      e.g. node tools/mcp_call.mjs get_guide '{"topic":"director"}'
//   node tools/mcp_call.mjs get_kit '{"file":"motion/rig2d.js"}' > tools/rig2d.js
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fileURLToPath } from "node:url";
const [tool, json = "{}"] = process.argv.slice(2);
if (!tool) { console.error("usage: node tools/mcp_call.mjs <tool> '<json>'"); process.exit(2); }
const c = new Client({ name: "mcp_call", version: "0" });
await c.connect(new StdioClientTransport({ command: "node", args: [fileURLToPath(new URL("../server/index.mjs", import.meta.url))] }));
const r = await c.callTool({ name: tool, arguments: JSON.parse(json) });
process.stdout.write(r.content.map(x => x.text ?? "").join("\n"));
await c.close(); process.exit(r.isError ? 1 : 0);

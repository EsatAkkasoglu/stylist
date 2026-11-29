// Records real answers from the router (in-process, no network) into src/mcp/fixtures.json, so the mock client
// replays the actual server, not invented data. Re-run after the server changes.  node scripts/snapshot.mjs
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const { makeServer } = await import(pathToFileURL(join(here, "..", "..", "server", "index.mjs")).href);
const { Client } = await import("@modelcontextprotocol/sdk/client/index.js");
const { InMemoryTransport } = await import("@modelcontextprotocol/sdk/inMemory.js");

const server = makeServer({ sfxBase: "@@SITE" });
const [a, b] = InMemoryTransport.createLinkedPair();
await server.connect(a);
const client = new Client({ name: "snapshot", version: "1" });
await client.connect(b);
const call = async (name, args = {}) => ({ name, args, result: await client.callTool({ name, arguments: args }) });

const { tools } = await client.listTools();
const calls = [
  await call("list_styles"),
  ...(await Promise.all(["blueprint", "comic-teardown", "ukiyoe", "ink-wash", "dark-keynote", "brick-toy"].map(s => call("get_style", { style: s })))),
  ...(await Promise.all(["creative", "music", "sound", "motion", "3d", "blender", "operator", "cartoon-short", "longform-2d"].map(t => call("get_guide", { topic: t })))),
  await call("get_kit"),
  ...(await Promise.all(["audio/mix_pro.py", "motion/motion_pro.js", "gates/gates.py", "cartoon-short/engine/motion.js"].map(f => call("get_kit", { file: f })))),
  await call("search_sfx", { limit: 30 }),
  ...(await Promise.all(["UI/CLICK", "IMPACT/HIT", "DESIGNED/RISER", "DESIGNED/CHIME", "DESIGNED/ALERT", "FOLEY/PAPER", "FOLEY/DOOR", "FOLEY/MECHANICAL", "AMBIENCE", "MISC"]
    .map(role => call("search_sfx", { role, limit: 30 })))),
  await call("search_sfx", { query: "paper", limit: 30 }),
  await call("build_brief", { request: "Bir çay fincanının fabrikadan masaya yolculuğu", style: "blueprint", aspect: "16:9" }),
  await call("build_brief", { request: "Bir çay fincanının fabrikadan masaya yolculuğu", style: "blueprint", aspect: "16:9", skill: "stylist-operator" }),
  await call("plan_edit", { style: "blueprint", beats: [
    { role: "hook", vo: "Bu fincan bir dağdan geldi.", show: "dağın içinden çıkan kil damarı", label: "KİL" },
    { role: "step", vo: "Kil yoğrulur ve çarkta biçimlenir.", show: "dönen çarkta yükselen fincan", label: "ÇARK" },
    { role: "step", vo: "Fırın onu bin iki yüz derecede taşa çevirir.", show: "fırının içinde kızaran fincan", label: "1200 °C" },
    { role: "payoff", vo: "Ve şimdi çayın burada.", show: "masada buğusu tüten fincan" },
  ] }),
];
// the hosted server answers with "/sfx_library/files/..." urls: the same paths the site serves
writeFileSync(join(here, "..", "src", "mcp", "fixtures.json"), JSON.stringify({
  server: { ...client.getServerVersion(), instructions: client.getInstructions(), protocolVersion: "2025-06-18" }, tools, calls,
}).replaceAll("@@SITE/", "/"));
console.log(`fixtures: ${tools.length} tools, ${calls.length} recorded calls`);
await client.close();

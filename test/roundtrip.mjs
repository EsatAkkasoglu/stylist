// Spawns the router over stdio like Claude Code does and calls every tool.  node test/roundtrip.mjs
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

import { fileURLToPath } from "node:url";
const cfg = { command: "node", args: [fileURLToPath(new URL("../server/index.mjs", import.meta.url))] };
const client = new Client({ name: "roundtrip", version: "0" });
await client.connect(new StdioClientTransport({ command: cfg.command, args: cfg.args, env: { ...process.env, ...cfg.env } }));
const call = async (name, args = {}) => {
  const r = await client.callTool({ name, arguments: args });
  return { err: !!r.isError, t: r.content[0].text };
};

const { tools } = await client.listTools();
assert.deepEqual(tools.map(t => t.name).sort(), ["build_brief", "get_guide", "get_kit", "get_style", "list_styles", "plan_edit", "search_sfx"]);

const all = JSON.parse((await call("list_styles")).t);
assert.equal(all.length, 135, `styles: ${all.length}`);
assert.ok(all.every(s => s.slug && s.name && s.category && s.pitch && s.uses?.length && s.format && typeof s.needs_images === "boolean" && s.three_d), "v2 fields");
assert.ok(all.every(s => !("name_tr" in s) && !("name_en" in s) && !("category_tr" in s)), "no Turkish/Chinese fields");
assert.ok(!/[぀-ヿ一-鿿]/.test(JSON.stringify(all)), "English only");
const cartoons = JSON.parse((await call("list_styles", { filter: "Cartoons" })).t);
assert.ok(cartoons.length === 9 && cartoons.every(s => s.category === "Cartoons"), "category filter");
const art = JSON.parse((await call("list_styles", { filter: "art" })).t);
assert.ok(art.length >= 10 && art.every(s => s.format === "art"), "format filter is exact, not every 'Art Deco'");
assert.ok(JSON.parse((await call("list_styles", { filter: "ILLUSTRATION" })).t).length >= 11, "word filter, any case");
// lookup by slug or English name, any case, Turkish keyboard too (İ/ı): the answer is always the English style
for (const q of ["ink-wash", "Chinese Ink Wash", "chinese ink wash", "CHİNESE INK WASH", "CHINESE INK WASH", "chinese ınk wash"]) {
  const r = await call("get_style", { style: q });
  assert.ok(!r.err && r.t.includes("# Chinese Ink Wash") && r.t.includes('"name": "Chinese Ink Wash"'), `lookup ${q}`);
}
assert.ok(!(await call("get_style", { style: "mythic saga" })).err, "slug typed with spaces");
const bp = await call("get_style", { style: "blueprint" });
assert.ok(!bp.err && bp.t.includes("## Production layer") && bp.t.includes("FOLEY/PAPER") && bp.t.includes("RIGS.calm") && bp.t.includes("baroque-motor"), "carries our production layer");
assert.ok(!/undefined|\bnull\b/.test(bp.t.split("## Production layer")[1]), "layer renders clean");
const renames = { risograph: "duplicator-print", "hd-2d": "pixel-diorama", "ipad-sketch": "tablet-sketch", backrooms: "liminal-footage", "plasticine-stop-motion": "clay-stop-motion" };   // v2 slug renames
for (const [old, now] of Object.entries(renames)) {
  assert.ok(all.some(s => s.slug === now) && !all.some(s => s.slug === old), `${old} -> ${now}`);
  assert.ok(!(await call("get_style", { style: now })).err && (await call("get_style", { style: old })).err, `${now} found, ${old} gone`);
}
const bad = await call("get_style", { style: "blue" });
assert.ok(bad.err && bad.t.includes("blueprint"), "unknown style suggests close ones");
assert.ok((await call("get_style", { style: all.find(s => s.needs_images).slug })).t.startsWith("NOTE: this style needs an image generator"));
assert.ok(!(await call("get_style", { style: all.find(s => !s.needs_images).slug })).t.startsWith("NOTE"));

const brief = await call("build_brief", { request: "Güneş panelinin nasıl çalıştığını anlatan 30 sn'lik video", style: "blueprint", duration_s: 30, aspect: "9:16" });
assert.ok(!brief.err);
for (const s of ["Güneş panelinin", "baroque-motor", "harpsichord", "audio/notes.py", "topic mood", "creative", "stylist-operator", "# Blueprint", "## Style: Blueprint (blueprint) — Line Diagrams, narrated", "Production layer", "1080x1920", "search_sfx", "G0–G6", "audio/mix_pro.py"]) assert.ok(brief.t.includes(s), `brief lacks ${s}`);
assert.ok(!/lemo-|\blemo\b|opuscar|TREATMENT|DEMO\.md|setup\.sh|mux\.sh|core\/|--size|undefined/i.test(brief.t), "brief has no outside-library steps");
// a style new in v2: its own name, category, format and band
const saga = await call("build_brief", { request: "Bir haritacının sisli dağları aşması", style: "Mythic Quest Saga" });
for (const s of ["## Style: Mythic Quest Saga (mythic-saga) — Painting & Illustration, music-led", "ambient-wonder", "lead horn", "cathedral", "audio/notes.py", "RIGS.calm", "# Mythic Quest Saga"])
  assert.ok(saga.t.includes(s), `saga brief lacks ${s}`);
assert.ok(!/undefined|\bnull\b/.test(saga.t.split("## Format")[1]), "saga brief renders clean");
assert.ok((await call("build_brief", { request: "neon tabela filmi", style: "neon-tubes" })).t.includes("audio/synth.py"), "synth engine from score.engine");
const liminal = await call("build_brief", { request: "boş koridorlar", style: "liminal-footage" });
assert.ok(liminal.t.includes("has no score") && !liminal.t.includes("made by default") && !/undefined/.test(liminal.t), "no-score style");
const hand = await call("get_style", { style: "event-aftermovie" });
assert.ok(hand.t.includes("RIGS.handheld") && !/undefined/.test(hand.t.split("## Production layer")[1]), "handheld rig");
assert.ok((await call("build_brief", { request: "test film", style: "blueprint", skill: "nope" })).err, "unknown skill rejected");
{ const r = await call("build_brief", { request: "test film", style: "blueprint", skill: "stylist-operator" }); assert.ok(!r.err && r.t.includes("stylist-operator") && r.t.includes("preview gates") && !r.t.includes("TREATMENT.md"), "operator skill routed, without lemo-only steps"); }
const quiet = await call("build_brief", { request: "sessiz bir film", style: "ukiyoe", music: "none", mood: "calm" });
assert.ok(quiet.t.includes("no music") && !quiet.t.includes("made by default"), "customer can turn music off");
assert.ok((await call("build_brief", { request: "neşeli bir film", style: "ukiyoe", mood: "playful" })).t.includes("pluck:shamisen"), "style band in the brief");
assert.ok((await call("build_brief", { request: "neşeli bir film", style: "ukiyoe", music: "chiptune" })).t.includes('"genre":"chiptune"'), "customer groove on the style's band");

assert.ok((await call("get_guide", { topic: "sound" })).t.includes("mean_volume − 15"));
assert.ok((await call("get_guide", { topic: "hands" })).t.includes("DIP") && brief.t.includes('guide "hands"'));
assert.ok((await call("get_guide", { topic: "draw" })).t.includes("recipe.md") && brief.t.includes('guide "draw"') && brief.t.includes("recipe.md"), "drawing craft guide served and pointed to");
assert.ok((await call("get_guide", { topic: "blender" })).t.includes("character_check.py") && (await call("get_guide", { topic: "operator" })).t.includes("Gates"));
assert.ok((await call("get_kit", { file: "blender/character_blockout.py" })).t.includes("def build("), "character proxy in the kit");
assert.ok((await call("get_guide", { topic: "cartoon-short" })).t.includes("setup.sh") && (await call("get_guide", { topic: "longform-2d" })).t.includes("not part of Stylist"));
assert.ok((await call("get_kit", { file: "cartoon-short/engine/main.js" })).t.includes("renderFrame") && (await call("get_kit", { file: "cartoon-short/engine/index.html" })).t.includes("main.js"), "cartoon engine in the kit");
assert.ok((await call("build_brief", { request: "bir robot karakterin hikayesi", style: "comic-teardown" })).t.includes("character_check.py"), "brief routes characters to the Blender guide");

const w = JSON.parse((await call("search_sfx", { role: "IMPACT/HIT", limit: 3 })).t);
assert.ok(w.length >= 1 && w.every(s => s.role === "IMPACT/HIT" && existsSync(s.path) && s.level_db_over_music === 2));
assert.ok(!(await call("search_sfx", { query: "whoosh", limit: 30 })).t.includes("WHOOSH"), "no whooshes served");
const again = JSON.parse((await call("search_sfx", { role: "IMPACT/HIT", limit: 3, exclude_ids: [w[0].id] })).t);
assert.ok(!again.some(s => s.id === w[0].id), "exclude_ids respected");
const sharp = JSON.parse((await call("search_sfx", { onset: "sharp", max_ms: 400 })).t);
assert.ok(sharp.every(s => s.attack_ms < 20 && s.duration_ms <= 400));
assert.ok((await call("search_sfx", { query: "zzzqqq" })).err, "no match is an error with a fallback hint");

const kit = (await call("get_kit")).t;
for (const f of ["audio/mix_pro.py", "audio/verify_mix.py", "audio/beats.py", "gates/gates.py", "motion/motion_pro.js", "three/procedural_rig.js", "blender/blender_autoweight.py"])
  assert.ok(kit.includes(f + " — "), `kit lists ${f}`);
assert.ok((await call("get_kit", { file: "motion/motion_pro.js" })).t.includes("export const ease"));
assert.ok((await call("get_kit", { file: "../server/index.mjs" })).err, "no path escape");
// get_kit returns each file exactly as on disk (a "// kit/..." header broke .py and .json for customers)
for (const f of ["gates/gates.py", "motion/mocap/run.json", "motion/motion_pro.js"])
  assert.equal((await call("get_kit", { file: f })).t, readFileSync(new URL(`../kit/${f}`, import.meta.url), "utf8"), `get_kit ${f} unchanged`);
JSON.parse((await call("get_kit", { file: "motion/mocap/run.json" })).t);
// list_styles names the field "slug": get_style, build_brief and plan_edit take "slug" as well as "style"
assert.ok((await call("get_style", { slug: "cel-anime-80s" })).t.includes('"slug": "cel-anime-80s"'), "get_style by slug");
assert.ok(!(await call("build_brief", { request: "a courier film", slug: "cel-anime-80s" })).err, "build_brief by slug");
assert.ok((await call("get_style", {})).err, "no style: a plain error");
assert.ok(tools.filter(t => ["get_style", "build_brief", "plan_edit"].includes(t.name)).every(t => t.inputSchema.properties.slug && /slug/.test(t.description)), "slug documented");
// one frame rule: the style's fps, else 24; 1920x1080 film, 1280x720 previews; STYLE.md §5 holds win
{ const b = (await call("build_brief", { request: "a courier film", style: "cel-anime-80s" })).t;
  assert.ok(b.includes("else 24 fps") && b.includes("1920x1080") && b.includes("1280x720") && b.includes("§5 wins"), "frame rule in the brief"); }

// plan_edit: the same beats come back edited in each style's own language
const beats = [
  { role: "hook", vo: "Güneş paneli ışığı nasıl elektriğe çevirir?", show: "Çatıda panel", intent: "opening whole" },
  { role: "step", vo: "Fotonlar silisyum hücreye çarpar.", show: "Foton hücreye çarpar", label: "SİLİSYUM", intent: "inside detail" },
  { role: "step", vo: "İnverter akımı alternatif akıma çevirir.", show: "Düz çizgi girer, dalgalı çıkar", label: "İNVERTER", intent: "two states before after" },
  { role: "payoff", vo: "Ve güneş evinin lambasında yanar.", show: "Lamba yanar", intent: "ending whole" }];
const plan = async st => { const r = await call("plan_edit", { style: st, beats }); assert.ok(!r.err, r.t); return { t: r.t, shots: JSON.parse(r.t.split("```json")[1].split("```")[0]) }; };
const neon = await plan("neon-tubes"), box = await plan("Paper-cut Lightbox");
assert.equal(neon.shots.length, 4); assert.equal(neon.shots[1].step, "1/2"); assert.equal(neon.shots[2].step, "2/2");
assert.ok(neon.shots.every(s => s.duration_s >= 2.5), "every beat holds long enough to be seen");
// the cut points at each style's own STYLE.md (no second copy of its rules in style.json)
assert.ok(["§6", "§4", "§5", "§9"].every(s => neon.t.includes(`STYLE.md ${s}`)), "camera, labels, motion and signature moves point at STYLE.md");
assert.ok(neon.shots.every(s => s.camera.startsWith("STYLE.md §6")) && neon.shots[0].native === "STYLE.md §9" && neon.shots[1].native === null, "camera from §6, signature move on hook/payoff");
assert.ok(new Set(neon.shots.map(s => s.camera)).size >= 3, "each role asks the camera for a different job");
assert.ok(box.t.includes("Onay noktası"), "approval checkpoint");
// cinematic standard: rig from the style's category, no plain cut, shake on labelled beats, accents inside long shots
assert.ok(box.t.includes("Sinematik hareket standardı") && box.t.includes("RIGS.calm"), "paper lightbox runs the calm rig");
assert.ok([...neon.shots, ...box.shots].every(s => !/^(hard cut|cut on)/.test(s.transition_in)), "shots join with a camera move");
assert.ok(box.shots[1].shake.includes("SİLİSYUM") && box.shots[0].shake, "micro-shake on the label word and the hook");
assert.ok(box.shots.every(s => s.accents.every(a => a < s.duration_s)), "accents inside the shot");
// kinetic type + motion blur: from each style's profile (neon draws on light, paper lightbox focuses; pixel RPG stays crisp)
assert.ok(neon.t.includes('"draw"') && box.t.includes('"focus"') && neon.t.includes("rig().mb"), "reveal per style");
assert.ok((await plan("pixel-rpg")).t.includes("keskin kalır"), "pixel look: no motion blur");
for (const st of ["mythic-saga", "event-aftermovie", "pixel-rpg", "liminal-footage"]) {   // calm, handheld, lively, no score
  const r = await plan(st); assert.ok(!/undefined|\bnull\b/.test(r.t.split("```json")[0]), `${st} plan renders clean`);
}
// an English music-led film without voice (cel-r1): English answer, the requested length, no step counter, concrete §6 moves
const celBeats = [
  { role: "hook", vo: "(no voice) Four fifty-two.", show: "Courier glances back at the storm", label: "4:52" },
  { role: "step", vo: "(no voice) She stands on the pedals.", show: "Side tracking, she rises off the saddle" },
  { role: "step", vo: "", show: "Rear view into a canyon of buildings" },
  { role: "bridge", vo: "(no voice)", show: "Lightning, the bike leaps the bridge gap", intent: "journey" },
  { role: "result", vo: "—", show: "The letter is still dry" },
  { role: "payoff", vo: "(no voice) Five o'clock.", show: "Courier at the post office shutter", label: "5:00" }];
const celMd = readFileSync(new URL("../styles/cel-anime-80s/STYLE.md", import.meta.url), "utf8").split(/^## 6\b/m)[1].split(/^## /m)[0].replace(/\*\*/g, "");
for (const extra of [{}, { bpm: 96 }]) {
  const r = await call("plan_edit", { slug: "cel-anime-80s", beats: celBeats, duration_s: 30, ...extra });
  assert.ok(!r.err, r.t);
  const shots = JSON.parse(r.t.split("```json")[1].split("```")[0]), total = shots.reduce((a, s) => a + s.duration_s, 0);
  assert.ok(!/[çğıöşüÇĞİÖŞÜ]|kurucu|Kurgu|Toplam|Onay|Seslendirme|kare\b/.test(r.t), "English beats: no Turkish in the answer");
  assert.ok(r.t.startsWith("# Edit plan") && r.t.includes("Approval point"), "English plan");
  assert.ok(shots.every(s => s.step === null) && !/step counter/.test(r.t), "no step counter in a music-led film");
  if (extra.bpm) assert.ok(Math.abs(total - 30) <= 2.5 / 2 + 1e-6 && shots.every(s => Math.abs(s.duration_s / 2.5 - Math.round(s.duration_s / 2.5)) < 1e-6), `whole bars at 96 bpm: ${total}`);
  else assert.equal(+total.toFixed(1), 30, "beats without voice share the requested 30 s");
  assert.ok(shots.every(s => celMd.includes(s.camera.split(" · ")[1].split(" (")[0])), "camera names a move from STYLE.md §6");
}
assert.ok((await call("plan_edit", { style: "cel-anime-80s", beats: celBeats, language: "tr" })).t.startsWith("# Kurgu planı"), "language override");
// every style: each shot's camera is one of its own §6 moves, never the previous shot's
for (const s of all) {
  const md = readFileSync(new URL(`../styles/${s.slug}/STYLE.md`, import.meta.url), "utf8").split(/^## 6\b/m)[1].split(/^## /m)[0].replace(/\*\*/g, "");
  const shots = JSON.parse((await call("plan_edit", { style: s.slug, beats: celBeats })).t.split("```json")[1].split("```")[0]);
  const mv = shots.map(x => x.camera.split(" · ")[1].replace(/ \([^()]*\)$/, "").replace(/…$/, ""));
  assert.ok(mv.every(m => md.includes(m)) && mv.every((m, i) => i === 0 || m !== mv[i - 1]), `${s.slug} camera moves from §6: ${mv.join(" | ")}`);
}
const REV = ["wipe", "rise", "focus", "track", "draw"];
for (const s of all) {
  const st = JSON.parse(readFileSync(new URL(`../styles/${s.slug}/style.json`, import.meta.url))).stylist, m = st.motion;
  assert.ok(!st.edit, `${s.slug}: no stylist.edit (the edit grammar lives in STYLE.md)`);
  assert.ok(REV.includes(m.reveal) && typeof m.mblur === "boolean" && ["locked", "calm", "lively", "handheld"].includes(m.rig), `${s.slug} has the full motion profile`);
  // music: every style carries its own band (kit/audio/score.py reads stylist.score), or says it has no score
  assert.ok(st.score?.genre && (st.score.genre === "none" || st.score.band), `${s.slug} has a music band`);
}

await client.close();
console.log(`ok: ${tools.length} tools, ${all.length} styles, brief ${brief.t.length} chars, ${w.length} impacts`);

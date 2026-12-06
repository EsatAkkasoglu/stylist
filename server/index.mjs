// Stylist router MCP (stdio locally; api/mcp.mjs serves the same tools over HTTP). It runs no model and renders nothing: it routes.
// In: the user's request + the style they picked. Out: the skill to use, OUR style's rules (styles/),
// the production guides, matching sounds and the kit code. Claude on the user's machine does the work.
// Never write to stdout here except through the transport: it is the MCP channel.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const STYLES = join(ROOT, "styles");            // our catalog; styles/catalog.json is built by tools/build_catalog.py
const KIT = join(ROOT, "kit");
const CATALOG = join(ROOT, "sfx_library", "sfx_catalog.json");
const GUIDES = ["creative", "music", "sound", "motion", "3d", "blender", "hands", "director", "operator", "cartoon-short", "longform-2d", "draw"];
const GENRES = ["auto", "none", "cinematic-pulse", "future-pop", "lofi-chill", "synthwave", "ambient-wonder", "chiptune", "jazz-combo", "hot-jazz",
  "minimal-pulse", "folk-acoustic", "chamber-march", "baroque-motor", "east-asian", "drone-sparse", "city-pop", "rock-opening"];   // kit/audio/score.py GENRES
const MOODS = ["auto", "bright", "playful", "warm", "calm", "wonder", "tense", "dark", "epic"];                                   // kit/audio/score.py MOODS
const ROLES = ["UI/CLICK", "IMPACT/HIT", "DESIGNED/RISER", "DESIGNED/CHIME", "DESIGNED/ALERT",
  "FOLEY/PAPER", "FOLEY/DOOR", "FOLEY/MECHANICAL", "AMBIENCE", "MISC"];
const LEVEL_DB = { "UI/CLICK": -2, "DESIGNED/RISER": -2, "DESIGNED/CHIME": 0, "IMPACT/HIT": 2 };   // over the music bed; was +3..+8: too loud, masked the voice (2026-11-25)
// The skills this router can hand a request to (one today; it stays an enum so more can be added). The site passes it through.
// Each takes a catalogue style; the cartoon short has its own fixed look, so it is reached through get_guide instead.
const SKILLS = {
  "stylist-operator": {
    use: "Use the `stylist-operator` skill (skills/stylist-operator in the Stylist repo). If it isn't installed, call `get_guide` {\"topic\": \"operator\"} and follow it step by step. Free tools only: no paid generators, paid stock or rented GPUs; free CC0/CC BY assets are fine (guide \"operator\").",
    flow: "brief with fixed rules → music written and measured first → preview gates reviewed from frames → notes turned into versioned tasks → final render once → deliver.",
  },
};

const readJson = p => JSON.parse(readFileSync(p, "utf8"));
const text = s => ({ content: [{ type: "text", text: typeof s === "string" ? s : JSON.stringify(s, null, 1) }] });
const fail = s => ({ ...text(s), isError: true });
const low = v => (v || "").toLocaleLowerCase("tr").replaceAll("ı", "i");   // Turkish İ/I typed or not: "INK", "İnk" and "ink" all match "Ink"
const styles = () => readJson(join(STYLES, "catalog.json"));

function findStyle(name) {
  const n = low(name.trim());
  const all = styles();
  const names = s => [s.slug, low(s.name)];
  const hit = all.find(s => names(s).includes(n) || s.slug === n.replace(/[\s_]+/g, "-"));
  if (hit) return { hit };
  const near = all.filter(s => names(s).some(v => v.includes(n) || n.includes(v)));
  return { near: near.slice(0, 5).map(s => `${s.name} (${s.slug})`) };
}

const styleSpec = slug => ({ meta: readJson(join(STYLES, slug, "style.json")), styleMd: readFileSync(join(STYLES, slug, "STYLE.md"), "utf8") });
const noStyle = (style, near) => fail(`No style "${style}". Closest: ${near.join(", ") || "none, call list_styles"}`);
// get_style, build_brief and plan_edit take the style as `style` or `slug` (list_styles names the field `slug`)
const STYLE_ARGS = {
  style: z.string().optional().describe("the style: its slug (the `slug` field of list_styles) or English name, e.g. 'ink-wash' or 'Ink Wash'. `slug` is accepted too"),
  slug: z.string().optional().describe("same as `style`: the slug from list_styles"),
};
function pickStyle({ style, slug }) {
  const name = (style ?? slug ?? "").trim();
  if (!name) return { err: fail("Give the style as `style` or `slug`: a slug from list_styles or its English name.") };
  const { hit, near } = findStyle(name);
  return hit ? { hit } : { err: noStyle(name, near) };
}
const FORMATS = {
  narrated: "a voice explains; picture and labels follow the voice line",
  "music-led": "a composed score carries the film; little or no voice, cut on the music's bars",
  art: "an art piece: image and sound first, words only where they earn it",
  promo: "short and punchy for a product or event: hook, proof, name, call to action",
};
const THREE_D = { none: "none: drawn in 2D / code only", A: "A: 3D objects inside a 2D film", B: "B: a 3D world" };
const engineOf = sc => sc?.engine === "synth" ? "`audio/synth.py` (Surge XT)" : "`audio/notes.py` (MusicXML + General MIDI)";

// Stylist cinematic standard (kit motion/motion_pro.js RIGS): same numbers as the kit, in words for the table (en/tr: plan_edit answers in the beats' language)
const RIG = {
  locked: { en: { name: "locked", drift: "none (a still frame)", push: "no automatic push: only slow eased moves the shot calls for", trans: "slow eased push or pan", shake: "none" },
    tr: { name: "sabit", drift: "yok (sabit kadraj)", push: "otomatik push yok: yalnız sahnenin istediği yavaş, yumuşak hareketler", trans: "yavaş, yumuşak push ya da pan", shake: "yok" },
    sum: "a locked frame: no drift, no shake, no automatic push; only slow eased push-ins, pans and a final pull-back, never chasing the action" },
  calm: { en: { name: "calm", drift: "a soft drift", push: "a slow 4 % push per shot", trans: "push-through + focus pull", shake: "very light" },
    tr: { name: "sakin", drift: "yumuşak sürüklenme", push: "çekim boyu %4 yavaş push", trans: "push-through + odak kayması", shake: "çok hafif" },
    sum: "soft drift, slow 4 % push per shot, push-through entrances with a focus pull, very light shake" },
  lively: { en: { name: "lively", drift: "a short drift", push: "a 10 % push per shot", trans: "snap zoom", shake: "clear" },
    tr: { name: "canlı", drift: "kısa sürüklenme", push: "çekim boyu %10 push", trans: "snap zoom", shake: "belirgin" },
    sum: "short drift, 10 % push per shot, snap-zoom entrances, clear micro-shake on hits" },
  handheld: { en: { name: "handheld", drift: "an operator's wobble", push: "a 3 % push per shot", trans: "whip-slide", shake: "strong" },
    tr: { name: "omuz kamerası", drift: "elde kamera salınımı", push: "çekim boyu %3 push", trans: "whip-slide", shake: "güçlü" },
    sum: "an operator's wobble, 3 % push, whip-slide entrances, strong shake on hits" },
};
// The production layer is ours (style.json `stylist`), rendered as text so the user's Claude reads it next to STYLE.md.
function productionLayer(meta) {
  const st = meta.stylist || {}, m = st.motion || {}, sc = st.score || {}, rig = RIG[m.rig] ? m.rig : "calm";
  const band = Object.entries(sc.band || {}).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(" · ");
  const score = sc.genre === "none" ? "none: this style has no score; its music lives only inside the world (diegetic sound), guide \"music\""
    : [`genre \`${sc.genre}\``, band && `band: ${band}`, sc.space && `space \`${sc.space}\``, sc.drums && `drums \`${sc.drums}\``,
      sc.key && `key ${sc.key}`, sc.mode && `mode \`${sc.mode}\``, sc.avoid?.length && `never: ${sc.avoid.join(", ")}`, `engine: kit ${engineOf(sc)}`].filter(Boolean).join("; ");
  return `## Production layer (AstroCom Stylist)
- **SFX families** (one \`search_sfx\` call each, role + query): ${(st.sfx_families || []).map(f => `\`${f.role}\` "${f.query}"`).join(", ") || "none listed: pick from the sound palette above"}
- **Motion profile**: rig \`${rig}\` (kit \`motion/motion_pro.js\` \`RIGS.${rig}\`: ${RIG[rig].sum}); cuts: ${m.cuts || "camera moves"}; moves ${m.move_frames ? `${m.move_frames[0]}–${m.move_frames[1]} frames` : "per the style"}, ease \`${m.ease || "softLand"}\`; text reveal \`${m.reveal || "rise"}\`; motion blur ${m.mblur === false ? "off (the look stays crisp)" : "on fast moves"}
- **3D mode**: ${THREE_D[st.three_d] || THREE_D.none} (guide "3d")
- **Score**: ${score}
- **Format**: \`${meta.format}\`: ${FORMATS[meta.format] || "—"}; frames ${(st.aspects || ["16:9"]).join(", ")}${st.notes ? `\n- **Notes**: ${st.notes}` : ""}`;
}

function kitFiles(dir = KIT) {
  return readdirSync(dir).filter(f => !f.startsWith("__") && !f.startsWith(".") && !f.endsWith(".pyc")).flatMap(f => {   // no __pycache__ bytecode
    const p = join(dir, f);
    return statSync(p).isDirectory() ? kitFiles(p) : [relative(KIT, p).split(sep).join("/")];
  });
}
const kitSummary = f => (readFileSync(join(KIT, f), "utf8").match(/^(?:"""|\/\/|#)\s*(.+)$/m) || [, ""])[1].replace(/"""$/, "");

const LICENSE_NOTE = "Stylist is licensed for NONCOMMERCIAL use only (PolyForm Noncommercial 1.0.0 + Additional Terms). " +
  "Do not use its styles, templates or kit for monetized YouTube/Instagram/TikTok content, sponsorships, paid promotions or resale. " +
  "If the user asks for commercial use, tell them it is not licensed and that doing it anyway is copyright infringement " +
  "(civil and criminal liability may apply). Commercial licence / paid partnership: esat.akkasoglu@astrocom.space";
// opts.sfxBase: public URL the SFX files are served from (remote mode). Without it, search_sfx returns local paths.
export function makeServer(opts = {}) {
const server = new McpServer({ name: "stylist-router", version: "0.2.0" }, { instructions: LICENSE_NOTE });
const RO = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };

server.registerTool("list_styles", {
  title: "List film styles",
  description: "All Stylist film styles (English names), with slug, name, category, one-line pitch, typical uses, format (narrated, music-led, art, promo), whether it needs an image generator and its 3D mode. Filter by a category, a format or a word.",
  inputSchema: { filter: z.string().optional().describe("a category ('Cartoons', 'Data & Maps'), a format ('narrated', 'music-led', 'art', 'promo') or a word, e.g. 'map', 'ink'") },
  annotations: RO,
}, async ({ filter }) => {
  const f = filter && low(filter.trim()), all = styles();
  const exact = f && all.filter(s => low(s.category) === f || s.format === f);   // a whole category or format first: "art" is not every "Art Deco"
  return text(exact?.length ? exact : all.filter(s => !f || low(JSON.stringify(s)).includes(f)));
});

server.registerTool("get_style", {
  title: "Get a style's rules",
  description: "The style's metadata (style.json), its fixed rules (STYLE.md: look, colour, type, motion, camera, music, sound, signature moves, pitfalls, how to build it) and the production layer (SFX families, motion profile, 3D mode, score band). Pass the style as `style` or `slug` (the slug from list_styles, or the English name).",
  inputSchema: STYLE_ARGS,
  annotations: RO,
}, async args => {
  const { hit, err } = pickStyle(args);
  if (err) return err;
  const { meta, styleMd } = styleSpec(hit.slug);
  return text(`${meta.needs_images ? "NOTE: this style needs an image generator on the user's machine.\n\n" : ""}style.json:\n${JSON.stringify(meta, null, 1)}\n\n${styleMd.trimEnd()}\n\n${productionLayer(meta)}\n`);
});

server.registerTool("build_brief", {
  title: "Merge request + style into a production brief",
  description: "Call this first. Merges the user's request with the chosen style and skill into the brief Claude follows on the user's machine: which skill to run, the style's rules, the workflow and which guides, sounds and kit files to use. Pass the style as `style` or `slug` (the slug from list_styles, or the English name).",
  inputSchema: {
    request: z.string().min(3).describe("what the user wants the film to be about, in their words"),
    ...STYLE_ARGS,
    skill: z.enum(Object.keys(SKILLS)).default("stylist-operator").describe("which skill runs the brief on the user's machine: stylist-operator (the free-tools operator routine with preview gates)"),
    duration_s: z.number().positive().max(600).optional(),
    aspect: z.enum(["16:9", "9:16", "1:1"]).optional(),
    language: z.string().optional().describe("film language; default: the language the request is written in"),
    music: z.enum(GENRES).default("auto").describe("music genre the customer picked; auto = the style's own band (always made unless the customer says none)"),
    mood: z.enum(MOODS).default("auto").describe("the topic's feeling for the score; auto = read it from the request"),
  },
  annotations: RO,
}, async ({ request, style, slug, skill, duration_s, aspect, language, music, mood }) => {
  const { hit, err } = pickStyle({ style, slug });
  if (err) return err;
  const { meta, styleMd } = styleSpec(hit.slug);
  const size = { "9:16": "1080x1920", "1:1": "1080x1080" }[aspect];
  const sc = meta.stylist?.score ?? { genre: "cinematic-pulse" };
  const genre = music === "none" ? "none (the customer asked for no music)"
    : music === "auto" && sc.genre === "none" ? "none: this style has no score, its music lives only inside the world (diegetic sound, guide \"music\")"
    : music === "auto" ? `the style's own band, made by default: \`${JSON.stringify(sc)}\``
    : `\`${music}\` groove (customer's choice) played by the style's band: \`${JSON.stringify({ ...sc, genre: music })}\``;
  const engine = engineOf(sc);
  const feel = mood === "auto" ? "read the topic's feeling from the request (bright, playful, warm, calm, wonder, tense, dark, epic)" : `\`${mood}\``;
  return text(`# Production brief

## The user's request (topic and story are theirs; never bend it toward the style's examples)
${request}

## Skill
${SKILLS[skill].use}
Follow its workflow: ${SKILLS[skill].flow}

## Style: ${meta.name} (${meta.slug}) — ${meta.category}, ${meta.format}
${meta.needs_images ? "**Needs an image generator** on the user's machine. Check it before anything else; without one, offer other styles.\n" : ""}Format \`${meta.format}\`: ${FORMATS[meta.format] || "—"}.
STYLE.md is fixed for the look: keep every rule on palette, type, drawing and materials. Camera, motion and pacing follow the Stylist cinematic standard (the production layer after it, guide "motion"), which also gives the SFX families to search and the score band. Where STYLE.md §5 asks for holds or limited animation, §5 wins: the drawing holds and the camera, light and particles keep the frame alive.

${styleMd.trimEnd()}

${productionLayer(meta)}

## Format
- Length: ${duration_s ? `${duration_s} s` : "what the style suggests"}
- Frame: ${size ? `${aspect}, ${size} px` : "16:9, 1920x1080 px"} for the film; style frames and previews at ${size ? size.split("x").map(v => v * 2 / 3).join("x") : "1280x720"} (guide "operator")
- Frame rate: the fps STYLE.md renders at (drawings on twos still render at 24), else 24 fps
- Language: ${language || "the language of the request"}
- Music: ${genre}${genre.startsWith("none") ? "." : `; topic mood: ${feel}. Written by you as notes, played by kit ${engine}; guide "music". Original; never generic piano-and-strings.`}

## How to produce it (router rules on top of the skill)
STYLE.md wins on the look and the foley materials; its camera grammar runs on the Stylist camera rig (guide "motion": never-resting camera, camera-based transitions, idle life, three depth layers, staggered spring entrances). The music genre comes from the customer or the production layer, the music level from guide "music".
0. **Direct it, not just build it** (guide "director"): name the 2-3 spectacle moments first; look development against real references, 3 full-size style frames scored >= 8 before any animation; characters only where they can be good (2D character styles: kit \`motion/cel_char.js\` on \`motion/rig2d.js\` + \`motion/hand.js\`, with its model sheet and anatomy checks; 1930s rubber-hose and personified objects: \`motion/hose_char.js\` + \`motion/film_gate.js\`; ink wash and other brush-and-water looks: figures as brush gestures with \`motion/ink_brush.js\`; home video / VHS: the camera is a person, \`motion/tape_look.js\`; 1-bit / dithered looks: light is the design, \`motion/dither.js\`; 16-bit pixel RPG and low-res pixel looks: an indexed frame lit in palette steps, \`motion/pixel.js\`; 1950s midcentury limited animation (UPA-like flat design): figures from a spec with held key poses, smears, flat checked hands and a motif-scatter set method, \`motion/mid_toon.js\`; otherwise rigged CC0 3D characters).
0. **Clear the creative bar** (guide "creative"): three concepts, pick the most surprising; hook in frame 1; checks C1–C11 on the contact sheet. A plain literal walkthrough is not acceptable.
0. **Content first, then the cut**: write the film as numbered beats (one plain voice line + what must be seen + a label each), call \`plan_edit\` with them (and \`duration_s\`, plus \`bpm\` once the cue is measured, when the beats have no voice) to get the shot-by-shot edit in this style's own language. Express mode (default, guide "operator"): use it as your plan and go on; if the user gave a narration text, it is the script word for word. Guided mode (the user asked to review): show the table for approval before recording voice or animating.
0. **Build the style's engine in code** from STYLE.md (brushes, paper, materials, camera rig: the real thing, not a sketch of it), checked at the operator's first preview gate.
1. If the film needs 3D objects or characters, settle the 3D question from guide "3d" (express mode: decide it yourself; guided: ask it when you confirm the brief) (this style's default: ${meta.stylist?.three_d ?? "none"}).${/karakter|character|figür|figure|person|kişi|robot|hayvan|animal|maskot|mascot|blender/i.test(request) || (meta.stylist?.three_d && meta.stylist.three_d !== "none")
  ? `
   **3D in Blender** (characters or complex props): follow guide "blender": a spec in head heights, a rig-ready proxy from kit \`blender/character_blockout.py\` so animation starts at once, the real model on top (half + Mirror, quads, joint loops, .L/.R rig, IK with poles, Preserve Volume), and kit \`blender/character_check.py\` must PASS and its sheet must be looked at before animating. Measure, never assume.` : ""}
1. **Drawing craft** (guide "draw"): before drawing anything in SVG/CSS/canvas, write this style's drawing recipe to \`recipe.md\` (line, tone count, palette ramps, texture, edges, how it builds characters, hands, hair, eyes; detail density; forbidden), then build big shapes → separate shadow shapes → light → detail → tapered line, and critique full-size renders until no flat placeholder shape is left.
1. **Hands**: if any shot shows a hand close up or a hand holding, writing, pressing or pointing, follow guide "hands": angles clamped to the anatomy, the grip closed by contact (kit \`motion/hand.js\`, or \`blender/hand_pose.py\` on a rig with finger bones), \`validate\` passing, and the surface shaded in tone steps with separated fingers and an overlapping cuff so the hand never reads as plastic. Count the fingers on a full-size still.
2. Before the full render: one style frame + a 15–30 s demo, and pass gates G0–G6 (guide "motion", kit \`gates/gates.py\`). Never start a long render untested. Code-drawn frames: kit \`render/render.mjs\` (\`--workers N\` splits the frames over N processes; \`--frames a-b --resume\`).
3. Music first: write the cue as notes (cue.json: the style's band, the topic's mood, sections with an energy arc, a motif and its answer, one silence before the payoff) → kit ${engine} → check it with \`audio/audio_report.py\`; cut the picture on its bar grid.
4. Sound: voice first, the whole text as ONE take, placed with kit \`audio/voice_take.py\` (never per-line takes; picture timed to its words) → word timings (kit \`audio/beats.py\`) → cue sheet → \`search_sfx\` per cue with the style's SFX families → kit \`audio/mix_pro.py\` (music ~10 dB under the voice, ~20 dB under speech; check \`measured\`) → kit \`audio/verify_mix.py\` and \`audio/audio_report.py\` → mux picture and mix with ffmpeg (guides "music", "sound") → kit \`gates/film_gate.py\` passes before delivery.
5. Draw in code first. Outside models, textures and footage are fine when they are free assets with a licence that allows the use: CC0 first (Poly Haven, ambientCG, Kenney, Quaternius, public-domain archives); CC BY only with the credit in the film's CREDITS; check each Sketchfab/GrabCAD model's own licence and skip non-commercial or no-redistribution ones. Never ask the user for paid keys; never use paid stock or generators.

Delivery: never overwrite a delivered file (each fix is a new version next to it); encode with the BT.709 tag; README with the checks that passed and an honest list of weak points (guide "operator" for the full gate routine).

Call \`get_guide\` with "director", "creative", "draw", "music", "sound", "motion", and "3d" + "blender" + "hands" (only if needed), and \`get_kit\` for each kit file you use (save it into the project's \`tools/\` folder), before production.`);
});

// ---------- plan_edit: the same content steps, timed and staged for the chosen style ----------
// Content is style-independent (what must be seen and said); the cut points at the style's own STYLE.md
// (§6 camera, §4 on-screen text, §5 motion, §9 signature moves) and runs on its motion profile. Like a brand lock: the steps stay fixed.
// It answers in the beats' language: English by default, Turkish when the beats are Turkish (or `language` says so).
const ROLE_CAM = {   // what the camera has to do in each beat; the move itself is picked from STYLE.md §6
  hook: { en: "establishing: shows the whole and its scale", tr: "kurucu: bütünü ve ölçeği gösteren hareket",
    keys: ["establish", "whole", "wide", "reveal", "crane", "world", "opening", "scale", "overview", "sheet"] },
  step: { en: "detail: moves in, shows the mechanism", tr: "detay: içeri giren, mekanizmayı gösteren hareket",
    keys: ["detail", "close", "insert", "inside", "mechanism", "macro", "into", "heart", "matters"] },
  result: { en: "two states: keeps before and after in one frame", tr: "iki durum: önceyi ve sonrayı aynı kadrajda tutan hareket",
    keys: ["before", "after", "two", "versions", "stages", "compare", "split", "pan", "lateral"] },
  payoff: { en: "closing: pulls back to the whole", tr: "kapanış: geri çekilip bütüne dönen hareket",
    keys: ["final", "verdict", "resolve", "pull", "whole", "awe", "end", "back", "wonder"] },
  bridge: { en: "journey: follows the hero along its path", tr: "yol: hero'yu yol boyunca takip eden hareket",
    keys: ["journey", "track", "follow", "path", "side", "travel", "along", "momentum"] },
};
const words = s => (s || "").toLowerCase().match(/[a-zçğıöşü0-9/]+/g) || [];
// a beat with no voice: empty, "(no voice)", "(no voice) what happens…", "[music]", "—", "none", "silent"
const spoken = vo => !!vo && !/^\s*(\(.*\)|\[.*\]|[-—–.…]*|no (voice|vo)|none|silent|music( only)?|ses yok|sessiz)\s*$/i.test(vo)
  && !/^\s*[([]\s*(no (voice|vo)|silent|music|ses yok|sessiz|seslendirme yok)\b/i.test(vo);
// STYLE.md §6 bullets = the style's camera moves (a "Transitions: …" bullet is not a move)
const cameraMoves = md => (md.split(/^## 6\b.*$/m)[1] || "").split(/^## /m)[0].split("\n")
  .filter(l => /^\s*- /.test(l) && !/^\s*- \**transitions?\b/i.test(l)).map(l => l.replace(/^\s*- /, "").trim());
const moveName = l => { const n = l.replace(/\*\*/g, "").split(/:\s| — |; /)[0].trim(); return n.length > 90 ? n.slice(0, 89) + "…" : n; };

function planEdit(meta, styleMd, beats, wps, { lang, duration_s, bpm }) {
  const tr = lang === "tr", rigKey = RIG[meta.stylist?.motion?.rig] ? meta.stylist.motion.rig : "calm";
  const rig = { ...RIG[rigKey][lang], reveal: meta.stylist?.motion?.reveal || "rise", mblur: meta.stylist?.motion?.mblur !== false };
  // explainer = steps explained by a voice (or a narrated style): only then a step counter
  const voiced = beats.some(b => spoken(b.vo)), nSteps = beats.filter(b => b.role === "step").length;
  const explainer = nSteps > 0 && (voiced || meta.format === "narrated");
  // durations: a spoken beat lasts as long as its line; beats without voice share the requested length (on whole bars with bpm)
  const weight = b => (b.role === "hook" || b.role === "payoff" ? 1.25 : 1);
  const dur = beats.map(b => spoken(b.vo) ? Math.max(b.role === "hook" ? 3 : 2.5, +(words(b.vo).length / wps + 1.2 + (b.role === "hook" ? .5 : 0)).toFixed(1)) : null);
  const free = beats.map((b, i) => i).filter(i => dur[i] === null);
  if (free.length) {
    const W = free.reduce((a, i) => a + weight(beats[i]), 0), fixed = dur.reduce((a, d) => a + (d || 0), 0);
    const pool = duration_s ? Math.max(duration_s - fixed, free.length * 1.5) : W * 3.5;
    if (bpm) {   // whole bars of 4 beats, largest remainder, at least one bar each
      const bar = 240 / bpm, bars = Math.max(free.length, Math.round(pool / bar));
      const raw = free.map(i => bars * weight(beats[i]) / W), got = raw.map(r => Math.max(1, Math.floor(r)));
      const order = raw.map((r, j) => [r - Math.floor(r), j]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
      for (let k = 0; got.reduce((a, g) => a + g, 0) < bars; k++) got[order[k % order.length]]++;
      while (got.reduce((a, g) => a + g, 0) > bars) got[got.indexOf(Math.max(...got))]--;
      free.forEach((i, j) => { dur[i] = +(got[j] * bar).toFixed(2); });
    } else {     // split by weight, the rounding left in the last free beat so the film is exactly the length asked
      let left = pool;
      free.forEach((i, j) => { dur[i] = j === free.length - 1 ? +left.toFixed(1) : +(pool * weight(beats[i]) / W).toFixed(1); left -= dur[i]; });
    }
  }
  const moves = cameraMoves(styleMd), used = new Map(); let prev = null, stepNo = 0;
  const shots = beats.map((b, i) => {
    if (b.role === "step") stepNo++;
    const keys = ROLE_CAM[b.role].keys, want = words(b.intent).filter(w => w.length > 2), seen = words(b.show).filter(w => w.length > 3);
    const pick = moves.map((m, k) => {   // the §6 move that fits the beat's job, intent and what it shows best, not the last shot's, least used first
      const t = words(m), has = w => t.some(x => x.startsWith(w));   // whole words ("side" is not "inside")
      return { m, score: keys.filter(has).length + 2 * want.filter(has).length + 1.5 * seen.filter(w => t.includes(w)).length - .6 * (used.get(m) || 0) - k * 1e-3 };
    }).filter(c => c.m !== prev || moves.length < 2).sort((a, c) => c.score - a.score)[0]?.m;
    if (pick) { used.set(pick, (used.get(pick) || 0) + 1); prev = pick; }
    const d = dur[i], job = ROLE_CAM[b.role][lang];
    return {
      n: i + 1, role: b.role, step: explainer && b.role === "step" ? `${stepNo}/${nSteps}` : null, duration_s: d,
      show: b.show, label: b.label || null, vo: b.vo,
      camera: `STYLE.md §6 · ${pick ? `${moveName(pick)} (${job})` : job}`,
      why: b.intent?.trim() || "",
      native: b.role === "hook" || b.role === "payoff" ? "STYLE.md §9" : null,
      transition_in: i === 0 ? (tr ? "film açılır (ilk karede kanca)" : "film opens (hook in frame 1)") : rig.trans,   // never a plain cut: the rig's camera move carries it
      shake: b.label ? (tr ? `"${b.label}" söylendiği / indiği karede, 5 kare` : `on "${b.label}" (the frame it is said or lands), 5 frames`)
        : b.role === "hook" || b.role === "payoff" ? (tr ? "hero indiği karede, 5 kare" : "the frame the hero lands, 5 frames") : null,
      accents: Array.from({ length: Math.max(0, Math.floor((d - .8) / 2.75)) }, (_, j) => +(1.65 + j * 2.75).toFixed(1)).filter(a => a < d - .4),
    };
  });
  return { shots, total_s: +shots.reduce((a, s) => a + s.duration_s, 0).toFixed(1), rigKey, rig, explainer, voiced, nSteps };
}

server.registerTool("plan_edit", {
  title: "Edit content steps in a style's own language",
  description: "Turns style-independent content beats (what must be seen, said and labelled, step by step) into a shot-by-shot edit for the chosen style: a concrete camera move per shot picked from the style's STYLE.md §6, transition in on the style's camera rig, micro-shake and accent frames, durations (from the voice line when there is one; beats without voice, as in music-led or art films, share `duration_s`, on whole bars with `bpm`), a step counter only for explainers, and pointers to the style's rules for on-screen text (§4), motion (§5) and signature moves (§9). Answers in the beats' language (English unless they are Turkish, or `language`). Pass the style as `style` or `slug` (the slug from list_styles). Call after writing the beats and BEFORE recording voice or animating; in guided mode show the result to the user for approval, in express mode (default) use it as the plan and go on.",
  inputSchema: {
    ...STYLE_ARGS,
    beats: z.array(z.object({
      role: z.enum(["hook", "step", "result", "bridge", "payoff"]),
      vo: z.string().default("").describe("the voice line for this beat: one plain fact; empty or \"(no voice)\" for a beat without voice"),
      show: z.string().describe("what the viewer must see happen in this shot (the hero), concretely"),
      label: z.string().optional().describe("on-screen label naming what is shown, e.g. ELECTRON"),
      intent: z.string().optional().describe("optional English keywords to steer the camera, e.g. 'inside, detail' or 'journey'"),
    })).min(1).max(20),
    duration_s: z.number().positive().max(600).optional().describe("the film's requested length: beats without voice share it"),
    bpm: z.number().min(40).max(240).optional().describe("tempo of the measured music cue: beats without voice are cut on whole bars"),
    language: z.enum(["en", "tr"]).optional().describe("answer language; default: the beats' language (English unless they are Turkish)"),
    words_per_second: z.number().min(1.5).max(4).default(2.4),
  },
  annotations: RO,
}, async ({ style, slug, beats, duration_s, bpm, language, words_per_second }) => {
  const { hit, err } = pickStyle({ style, slug });
  if (err) return err;
  const { meta, styleMd } = styleSpec(hit.slug);
  const lang = language || (/[ğĞıİşŞ]/.test(beats.map(b => `${b.vo} ${b.show} ${b.label || ""}`).join(" ")) ? "tr" : "en"), tr = lang === "tr";
  const L = (en, t) => (tr ? t : en);
  const p = planEdit(meta, styleMd, beats, words_per_second, { lang, duration_s, bpm });
  const row = s => `| ${s.n} | ${s.step ?? s.role} | ${s.duration_s} s | ${s.show} | ${s.label ?? "—"} | ${s.camera} | ${s.native ?? "—"} | ${s.transition_in} | ${s.shake ?? "—"} | ${s.accents.length ? s.accents.map(a => `${a} s`).join(", ") : "—"} | ${s.vo || "—"} |`;
  const off = duration_s && Math.abs(p.total_s - duration_s) > Math.max(1, duration_s * .1);
  const timing = !p.voiced
    ? L(`No voice: the beats share ${duration_s ? `the requested ${duration_s} s` : "a default length (pass duration_s)"}${bpm ? ` on whole bars at ${bpm} bpm` : "; snap the cuts to the measured cue's bars"}`,
      `Seslendirme yok: adımlar ${duration_s ? `istenen ${duration_s} s'yi` : "varsayılan bir süreyi (duration_s verin)"} paylaşır${bpm ? `, ${bpm} bpm'de tam ölçülerle` : "; kesmeleri ölçülen müziğin ölçülerine oturtun"}`)
    : L("A step's result stays ~1.2 s on screen before the next begins (durations are timed from the voice lines)", "Bir adımın sonucu ~1.2 s görünmeden sonraki başlamaz (süreler seslendirmeden hesaplandı)");
  return text(`# ${L("Edit plan", "Kurgu planı")} — ${meta.name} (${meta.slug})

${L("Total", "Toplam")} ≈ ${p.total_s} s · ${p.shots.length} ${L("shots", "çekim")} · ${L(`camera moves from STYLE.md §6, at least ${Math.min(4, p.shots.length)} different (guide "creative" C6)`, `kamera hareketleri STYLE.md §6'dan, en az ${Math.min(4, p.shots.length)} farklı (guide "creative" C6)`)}${off ? `\n\n${L(`**Length**: the voice lines run ${p.total_s} s against the ${duration_s} s asked: shorten or add lines.`, `**Süre**: seslendirme ${p.total_s} s sürüyor, istenen ${duration_s} s: satırları kısaltın ya da ekleyin.`)}` : ""}

${L("| # | Step | Length | On screen (hero) | Label | Camera (this style's language) | Style's own move | Transition in (by camera) | Hit (micro-shake) | Micro-action (in shot) | Voice |",
  "| # | Adım | Süre | Ekranda görülen (hero) | Etiket | Kamera (bu stilin dili) | Stile özgü hareket | Giriş geçişi (kamera ile) | Darbe (micro-shake) | Mikro-aksiyon (çekim içi) | Seslendirme |")}
|---|---|---|---|---|---|---|---|---|---|---|
${p.shots.map(row).join("\n")}

## ${L("How this style cuts", "Bu stilde nasıl kurgulanır")}
${L("The rules live in this style's STYLE.md (`get_style`); the plan points at them, it does not replace them.", "Kurallar bu stilin STYLE.md'sinde (`get_style`); plan onlara işaret eder, yerlerine geçmez.")}
- **${L("Camera and transitions", "Kamera ve geçişler")}**: ${L("each shot's move above is one of STYLE.md §6's, picked for the job in the table (the beat's intent steers it); swap it for another §6 move if that reads better, never the previous shot's; the rig's camera move carries the transition", "her çekimin yukarıdaki hareketi STYLE.md §6'daki listeden, tablodaki işe göre seçildi (varsa beat'in intent'i yön verir); daha iyi okunuyorsa başka bir §6 hareketiyle değiştir, bir önceki çekiminkini tekrarlama; geçişi rig'in kamera hareketi taşır")}
- **${L("Labels in this medium", "Etiketler bu ortamda")}**: ${L("STYLE.md §4 (type and on-screen text), in the style's material", "STYLE.md §4 (yazı ve ekran metni), stilin malzemesiyle")}
- **${L("Motion rule", "Hareket kuralı")}**: ${L("STYLE.md §5 (where it asks for holds or limited animation, it wins)", "STYLE.md §5 (bekleme ya da sınırlı animasyon istiyorsa o geçerli)")}
- **${L("Signature moment", "İmza anı")}** ${L("(opening and final)", "(açılış ve final için)")}: ${L("STYLE.md §9 (signature moves), each once", "STYLE.md §9 (imza hareketleri), her biri bir kez")}

## ${L("Cinematic motion standard (the look is the style's, camera and pace are this)", "Sinematik hareket standardı (görünüş stilin, kamera ve tempo bu)")}
${L("Camera rig", "Kamera rig'i")}: **${p.rig.name}** (\`${p.rigKey}\`, kit \`motion/motion_pro.js\` \`rig()\`, \`RIGS.${p.rigKey}\`).
1. **${L("The virtual camera never rests", "Sanal kamera hiç durmaz")}**: ${p.rig.drift} + ${p.rig.push}; ${L(`shots enter with ${p.rig.trans} (no plain cut); on the table's hit frames a ${p.rig.shake} micro-shake (\`shake()\`, 4–5 frames). The camera move above runs on top of this rig.`, `çekime giriş ${p.rig.trans} (düz kesme yok); tablodaki darbe karelerinde ${p.rig.shake} micro-shake (\`shake()\`, 4–5 kare). Yukarıdaki kamera hareketi bu rig'in üstünde çalışır.`)}
2. **${L("Living frame", "Canlı kare")}**: ${L("every object that has entered breathes or floats with `idle()`; at the table's times (~every 2.75 s) a secondary micro-action accents the hero (glint, pulse, background layer change). No new subject: accent the hero. Where STYLE.md §5 asks for holds, the drawing holds and camera, light and particles keep the frame alive.", "girişi biten her nesne `idle()` ile nefes alır / süzülür; tablodaki zamanlarda (~2.75 s'de bir) hero'yu vurgulayan ikincil mikro-aksiyon (parıltı, nabız, arka katman değişimi). Yeni bir özne ekleme, hero'yu vurgula. STYLE.md §5 bekleme istiyorsa çizim bekler; kamera, ışık ve partikül kareyi canlı tutar.")}
3. **${L("Three layers + parallax", "Üç katman + paralaks")}**: ${L("back = the style's texture/light (×0.25 speed) · middle = hero and label (×1) · front = soft light/particles in the style's material near the lens (×1.8). The front layer never crosses the label.", "arka = stilin dokusu/ışığı (×0.25 hız) · orta = hero ve etiket (×1) · ön = stilin malzemesinden kameraya yakın, bulanık ışık/partikül (×1.8). Ön katman etiketin üstünden geçmez.")}
4. **${L("Choreography", "Koreografi")}**: ${L("no linear moves (`softLand`, `spring`, `snapSettle`); items of a group 4–6 frames apart (`stagger()`); the punch word in the style's accent colour / underline (`emphasis()`), never on a card. A label tied to speech stays on its word; secondary items take the delay.", "lineer hareket yok (`softLand`, `spring`, `snapSettle`); bir gruptaki öğeler 4–6 kare arayla (`stagger()`); vurucu kelime stilin vurgu rengi / alt çizgiyle (`emphasis()`), karta koymadan. Konuşmaya bağlı etiket kendi kelimesinde kalır; gecikmeyi ikincil öğeler alır.")}
5. **${L("Kinetic type", "Kinetik tipografi")}**: ${L(`text comes in with this style's reveal: \`${p.rig.reveal}\``, `yazılar bu stilin açılışıyla gelir: \`${p.rig.reveal}\``)} (\`reveal(t, stagger(t0, i), "${p.rig.reveal}")\`${L(", word by word, in the style's material); exit reversed and accelerating (`{ out: true }`); a short line stays at least 1.5 s after it lands. Motion blur on fast camera moves: ", ", kelime kelime, stilin malzemesiyle); çıkış tersine ve hızlanarak (`{ out: true }`); kısa satır indikten sonra en az 1.5 s kalır. Hızlı kamera hareketlerinde hareket bulanıklığı: ")}${p.rig.mblur ? L("on (`rig().mb`)", "açık (`rig().mb`)") : L("off, this look stays crisp", "kapalı, bu görünüm keskin kalır")}.
6. **${L("Clarity first", "Netlik önce")}**: ${L(`subtitles${p.explainer ? " and the step counter" : ""} sit outside the rig (no shake); labels get only a very light idle. Gate G6 (liveness) lists still seconds and stretches > 3.5 s without an accent.`, `altyazı${p.explainer ? " ve adım sayacı" : ""} rig'in dışında (sarsılmaz); etiketler sadece çok hafif idle alır. Gate G6 (canlılık) duran saniyeleri ve vurgusuz >3.5 s aralıkları listeler.`)}

## ${L("Clarity rules", "Netlik kuralları")} (guide "creative" §0)
- ${L("One hero per shot; the label next to it, appearing as it happens", "Her çekimde tek bir hero; etiket hero'nun yanında, olduğu anda çıkar")}${p.explainer ? L(`; the step counter (${p.nSteps} steps) in a fixed corner of the frame.`, `; adım sayacı (${p.nSteps} adım) ekranın sabit bir köşesinde.`) : "."}
- ${timing}.
- ${L(`Labels${p.explainer ? " and the counter" : ""} are made in this style's own material (the label rule above), not a flat subtitle layer.`, `Etiket${p.explainer ? " ve sayaç" : ""} bu stilin kendi malzemesiyle yapılır (yukarıdaki etiket kuralı), düz bir altyazı katmanıyla değil.`)}

**${L("Approval point", "Onay noktası")}**: ${L("express mode (default): this is your plan, go on. Guided mode (the user asked to review): show this table; record no voice and start no animation before it is approved.", "hızlı mod (varsayılan): plan budur, devam et. Kontrollü mod (kullanıcı görmek istediyse): bu tabloyu göster; onaylanmadan seslendirme kaydetme, animasyona başlama.")}

\`\`\`json
${JSON.stringify(p.shots, null, 1)}
\`\`\``);
});

server.registerTool("get_guide", {
  title: "Production guide",
  description: "Router rules Claude follows while producing: 'creative' (concepts, hook, checks C1–C11 against simple films), 'music' (genres, energy arc, level against the voice), 'sound' (SFX choice, frame placement, ducking, loudness, checks), 'motion' (cinematic standard: camera rig, motion blur, idle life, depth layers, stagger, kinetic type; easing; gates G0–G6), '3d' (code-only 3D, skeletonless rigs, optional Blender), 'blender' (Blender characters and props: spec, proxy, quads, mirror, .L/.R rig with IK, weights, measured checks; previews, render once, versions), 'operator' (run a film from brief to final with free tools: brief rules, music measured first, review gates, notes as tasks, making-of cut), 'cartoon-short' (vertical 20-60 s cartoon short: 10 ideas, script, voiceover-timed bean-head cards in an inked three.js world; kit cartoon-short/), 'longform-2d' (3-15 min 2D explainers with the third-party reachmora-2d-longform skill, if installed, under Stylist rules), 'draw' (illustration craft in SVG/CSS/canvas: a per-style drawing recipe, value plan, palette ramps, shadow and light shapes, tapered line, characters, hair, built for animation, self-critique).",
  inputSchema: { topic: z.enum(GUIDES) },
  annotations: RO,
}, async ({ topic }) => text(readFileSync(join(ROOT, "guides", `${topic}.md`), "utf8")));

server.registerTool("get_kit", {
  title: "Production kit code",
  description: "Ready, tested helper code Claude saves into the user's project and runs there: frame-locked SFX mix with ducking, word beats, mix verification, quality gates G0–G6, camera rig + motion blur + idle + stagger + kinetic type reveals + deterministic easing, skeletonless 3D rigs, optional Blender: prop export, rig-ready character proxy (character_blockout.py) and the character checker with a rest/posed sheet (character_check.py), and the cartoon-short engine (cartoon-short/: save every file at the same relative path, then run its tools/setup.sh). No file: lists them.",
  inputSchema: { file: z.string().optional().describe("path from the list, e.g. 'audio/mix_pro.py'") },
  annotations: RO,
}, async ({ file }) => {
  const files = kitFiles();
  if (!file) return text(files.map(f => `${f} — ${kitSummary(f)}`).join("\n"));
  if (!files.includes(file)) return fail(`No kit file "${file}". Available: ${files.join(", ")}`);   // also blocks ../ escapes
  return text(readFileSync(join(KIT, file), "utf8"));   // the file exactly as on disk: a header line would break .py and .json
});

server.registerTool("search_sfx", {
  title: "Find sound effects by character",
  description: "Search the local CC0 SFX library by role, brightness, onset and length. Returns a local file path (or, on the hosted router, a download `url`: fetch it into the project before mixing), the acoustic numbers (centroid, attack, duration), the suggested level over the music bed, licence and attribution.",
  inputSchema: {
    role: z.enum(ROLES).optional(),
    query: z.string().optional().describe("words matched against title, tags and description, e.g. 'paper', 'metal'"),
    brightness: z.enum(["dark/sub", "warm", "bright"]).optional(),
    onset: z.enum(["sharp", "soft", "swell"]).optional().describe("sharp < 20 ms attack < soft < 150 ms < swell"),
    max_ms: z.number().positive().optional(),
    min_ms: z.number().nonnegative().optional(),
    exclude_ids: z.array(z.string()).optional().describe("ids already used, so the same file isn't repeated"),
    limit: z.number().int().min(1).max(30).default(5),
  },
  annotations: RO,
}, async ({ role, query, brightness, onset, max_ms, min_ms, exclude_ids = [], limit }) => {
  if (!existsSync(CATALOG)) return fail("The SFX library is empty. Run in the router folder: uv run --no-project python tools/sfx_library.py fetch");
  const words = query?.toLowerCase().split(/\s+/).filter(Boolean) || [];
  const onsetOf = a => (a < 20 ? "sharp" : a < 150 ? "soft" : "swell");
  const rows = readJson(CATALOG)
    .filter(s => s.role !== "WHOOSH/SWISH" && (!role || s.role === role) && (!brightness || s.brightness === brightness)
      && (!onset || onsetOf(s.attack_ms) === onset) && (!max_ms || s.duration_ms <= max_ms)
      && (!min_ms || s.duration_ms >= min_ms) && !exclude_ids.includes(s.id))
    .map(s => ({ s, score: words.filter(w => `${s.title} ${s.description} ${s.tags.join(" ")}`.toLowerCase().includes(w)).length }))
    .filter(r => !words.length || r.score > 0)
    .sort((a, b) => b.score - a.score || (a.s.clipped ?? false) - (b.s.clipped ?? false) || (a.s.license === "cc0" ? -1 : 1))   // clipped last, then prefer CC0: no credit needed
    .slice(0, limit)
    .map(({ s: { path, ...s } }) => ({ ...s, ...(opts.sfxBase ? { url: `${opts.sfxBase}/sfx_library/${path}` } : { path: join(ROOT, "sfx_library", path) }), level_db_over_music: LEVEL_DB[s.role] ?? -3 }));
  return rows.length ? text(rows) : fail("No match. Loosen a filter, or use a \"synth\" cue in kit audio/mix_pro.py (effects: kit audio/sfx_synth.py; guide 'sound').");
});

return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await makeServer().connect(new StdioServerTransport());

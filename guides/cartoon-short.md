# Cartoon short: idea → script → voiceover → finished vertical MP4

The look: flat 2D bean-head cartoon characters (canvas-drawn "cards" with plum outlines) in a colourful 3D world with
black ink outlines, painted textures, depth of field and gliding cameras. Output: 1080x1920, 30 fps, exactly as long as
the voiceover. The user's voice is never changed. Proven on "The Soldier Who Never Left" (19.7 s, 8 shots; kit
`cartoon-short/example/soldier/`).

Stylist house rules win where this guide and the kit's example differ: sound levels and SFX choice (guides "music",
"sound"; no whooshes), delivery as new versions, noncommercial use only.

## Rules
- Stories, characters and shots are original. Never recreate another creator's video shot for shot; offer an original
  take on the same idea instead.
- No real, named living people as characters; no brand mascots or logos.
- No captions unless the user asks. Diegetic text (a carved message, a sign) is fine and must read correctly (not mirrored).
- Never edit or re-time the voice. The picture is timed to it; every visual reaction lands 0–3 frames before its word.
- Keep the user informed with a task list. Send a stills contact sheet before the long render.

## Stage 1: Intake (always first)
If an audio file is attached, skip to Stage 4 (with the script text, if given, for exact timing). Otherwise ask one
question, **"Where are you starting from?"**
- **Voiceover ready** → ask for the upload plus the script text → Stage 4.
- **Script, no voiceover** → tighten it per Stage 3, give it back with recording tips, ask for the upload.
- **Need ideas and a script** → Stage 2.
Also ask the target length if not given: default 20–30 s, 45–60 s allowed.

## Stage 2: 10 video ideas
Exactly 10, numbered; the user replies with a number (or "more"). Each idea:
- **Title** (5–8 words, curiosity-driven).
- **Hook line**: the first spoken sentence, a paradox stated as fact ("A man sold the Eiffel Tower. Twice.").
- **The twist** in one line (the ironic payoff that ends the video).
- **Why it animates well**: the 2–3 big visual moments (a collapse, a reveal, a chase).
- **True or legend**: documented history, a disputed account or folklore, said plainly.

A good idea has one surprising story with a physical cause and effect, an everyman character, escalating stakes and a
twist in the last line, in a setting built from simple 3D shapes plus cartoon cards (towns, bridges, ships, castles,
deserts, labs, palaces). Mix eras and themes. Verify the key facts of anything presented as true with a web search;
a viral legend is framed as "legend says". Nothing graphic, nothing political, no living person as the butt of a joke.

## Stage 3: Script
Narration only, about 3.7 words/s (20 s ≈ 75 words, 30 s ≈ 110, 60 s ≈ 220):
1. **Hook** (sentence 1, no setup): the absurd fact.
2. **Setting** in 1–2 lines: when, where, who, one concrete detail.
3. **Escalation**, 2–4 beats, each bigger; others doubt or mock; one exaggeration joke.
4. **Pivot**: "But when…" / "You see," brings in the real mechanism, often with an everyday analogy.
5. **Twist**: short, ironic, the last words of the video.
Plain spoken English (or the user's language), contractions, 8–15-word sentences, numbers as words. Never describe what
the viewer already sees.

Reply with the script in a copyable block (word count, estimated length), a one-paragraph visual plan, recording tips
(one steady warm narrator; ElevenLabs works: deep narrator voice, speed ~1.05–1.1, stability ~45–55 %; mp3 or wav,
natural pauses at sentence ends, no music) and the ask: **"Upload the voiceover when it's ready and I'll make the full
video."** Keep the final script text: it drives the timing, so no speech recognition is needed.

## Stage 4: Build the video (after the voiceover arrives)
Work to the end without stopping; ask only if the timing cannot be resolved.

### 4.0 Kit
Call `get_kit` for every file under `cartoon-short/` and save each at the same relative path under one kit folder
(e.g. `~/stylist-kit/cartoon-short/`), then `bash <kit>/tools/setup.sh <project>`. It copies the engine, tools and the
example into the project, fetches three.js r160 (npm, else a sparse git clone) and the `toon.ts` Pen library from
github.com/mromidev/claude-animated-shorts (MIT; keep its credit), strips its types with Node 22
`module.stripTypeScriptTypes`, and links a global Playwright.
- Needs: Node 22.6+, Python 3 with numpy + Pillow, ffmpeg, git, Playwright with Chromium
  (`npm i -g playwright && npx playwright install chromium`).
- If package registries are blocked, git over GitHub usually works. Never disable TLS or route around a proxy.
- Chromium runs CPU WebGL (`--use-angle=swiftshader`, set in `render.mjs`): about 3–10 s per frame.

### 4.1 Timing
`python3 timing.py voice.mp3 script.txt --out work`. With whisper / faster-whisper installed it uses word timestamps;
otherwise it aligns script phrases (split at punctuation) to silence-detected speech segments. With no ASR and no
script, ask for the script: Claude cannot hear audio. Check `work/phrases.json`: pauses fall at sentence ends. Total
frames = round(duration × 30).
If a character speaks on screen (not only a narrator), make its lip sync now from the same voice file: Rhubarb Lip Sync
(guide "sound" step 2b) → `work/visemes.json`, and drive the character's mouth from those shapes in every talking shot.

### 4.2 Shot plan (`work/PLAN.md` before code)
One row per shot: frames, words, setting, light, camera move, characters / poses / expressions, effects, SFX cue.
- Frame 0 is already the hook image. Usually one shot per phrase; merge tiny phrases into the next shot.
- Illustrate every sentence literally; props carry the jokes.
- Vary shot sizes: hook MCU → wide reveal → two-shot → insert close-up on the key object → reaction close-up →
  environment move for the payoff.
- Light for beats: day = normal, golden = decline or drama, night-blue = explanation. A time jump gets a 6-frame white flash.
- The twist line gets a sting (music stops, low hit, push-in with roll). The last shot's physical payoff lands on the final word.

### 4.3 World (`web/main.js`)
Keep the engine sections (toon materials, ink contract, `add`/`tbox`, sky, lights, cards, render targets/post,
`applyLight`, `drawActors`, `swapForNd`, `renderFrame`). Replace the example world between `// ---------- world ----------`
and `// ---------- cards ----------`, plus the story parts of `worldState()`.
- Build from primitives with painted canvas textures (`paint.js`: planks, beams, rotten wood, stone, moss/ivy, grass,
  dirt, plaster, roof tiles, marble, banners, carved text). New painters keep the flat-with-dark-seams style.
- `tbox` for constant texel density, a 2-step toon gradient, fog = horizon colour.
- Background: hills (half-buried spheres), mountains (cones + snow caps), cypress/pine trees, distant houses, painted cloud billboards.
- Set pieces (collapses, falls, doors) are pivoted groups driven by 0..1 progress from `worldAt(f)`, eased and staggered.
- Curved diegetic text uses planar UVs; check it isn't mirrored.

### 4.4 Cast (`web/roman.js` → `web/toon.js`)
- `romanFront(p, outfitKey, opts)` draws on a 600x1000 design canvas, soles at y=975. The card is 2.25 m tall (1 unit = 0.00225 m).
- Add outfits to `OUTFITS` (tunic/cape/armor/helmet/hair/cap/beard/apron/dress/toga), new headgear and props in the same style.
- Arm poses: hang, spear, point, up, wave, hip, belly, temple (+swirl), lift, reach (+lift), cheek, shield, cross, thumb.
- Expressions: the toon.ts FACE set plus snore, stubborn, squint; extend FACE for more.
- After edits: `cat web/toonbase.js web/roman.js > web/toon.js`. Render a character test sheet before using new designs.
- Billboards turn on yaw only, get a contact blob and an alpha-tested shadow, and are never inked by the world pass.
- Card keys from `q()`-rounded values (the canvas redraws only on visible change).
- A detached part (a lifted helmet) is its own card, aligned with `headCenter(seed)`: y = DECK + (partY − hc) × 0.00225.

### 4.5 Motion (`web/motion.js`; Stylist guide "motion" for the standard)
- **Cameras**: `camFromKeys(keys, f, {kicks})`: smootherstep glides (18–45 f), `easeOut` for reveals and whips, `path`
  via-points (Catmull-Rom) for curves. Every hold creeps; nothing is static for 4+ frames. 3–5° rolls on drama,
  7-frame flip-shakes on impacts.
- **Continuity**: prefer continuous moves (pull back from a close-up into the wide, rack focus, crane through the deck,
  push into an object). Hard cut only on place or time jumps, with a flash.
- **Characters never freeze**: `idle(f, seed)` on every card, `blinkAt` blinks, head bobs on stressed words.
- **Actions**: anticipation → `back` overshoot → `spring` settle. A stamp is a 2-frame dip + dust puff + kick. Laughs alternate tilt + bob.
- **Secondary motion**: banner cloth, leaves/dust/drips/Zzz effect cards, flowing water. Something always moves.
- **Walks**: `walk()` gives distance + step phase; feet planted, bob 3–7 %.
- **Lens**: DOF on close-ups and mediums (cInf 8–14 px), focus on the eyes; wides sharp; racks ~14 f.

### 4.6 Look check (before the full render)
`node render.mjs stills/a "5,40,..."` (each shot's middle plus transitions and key actions), then
`python3 sheet.py stills/a stills/sheet_a.jpg`. Look at the sheet and fix these traps:
- **Narrow vertical frame**: horizontal half-width = d·tan(hfov/2), hfov = 2·atan(tan(vfov/2)·0.5625). At 4 m and fov 40
  that is ±0.8 m, so stage characters in depth.
- Railings or posts across faces; the camera path through houses, roofs or bushes; foreground props under ~2 m; the hero behind a pillar.
- Mirrored text; a detached-part card offset the wrong way. Extrude material groups: 0 = caps, 1 = sides+top.
- Missing ink: debug the edge-only output. Ink radius ~2.5 px at 1080. The sky counts as far depth, not a card.
Send the sheet with a one-line shot summary, then start the full render.

### 4.7 Sound (Stylist rules)
Lock picture timing first; any timing change means redoing the sound.
- **Music**: write the cue as notes per guide "music" (kit `audio/notes.py` or `audio/synth.py`), or keep the example
  `audio.py` bed (short march-like loop: kick/snare, plucked bass, brass pad) but write only its music to `music.wav`.
  It stops at the twist line; a low drone continues.
- **SFX**: a cue sheet (`"frame"` at 30 fps). `mix_pro.py` keeps at most 2 sounds in any 10 s and drops the rest, so a
  20–30 s short gets about 4–6: pick the story's biggest physical beats (the twist's low hit, the collapse, the stamp,
  the reveal ting). Real files from `search_sfx` first (guide "sound"); the library has crash, rumble, scrape, thud,
  ting and water but no splash, creak, snore, snap or leaves, so for those render the example `audio.py` synth to a wav
  and cue it with `"file"`. **No whooshes** (the example's whoosh cues are dropped; a camera move needs no sound).
- **Mix**: `get_kit` `audio/mix_pro.py` into the project, `python mix_pro.py cues.json work/mix --music music.wav
  --vo voice.mp3 --fps 30`, check `measured` in `mix_report.json` (music about 10 dB under the voice between lines),
  then `cp work/mix/mix.wav mix_raw.wav`. This replaces the example's in-script mix and its −6 dB bed.

### 4.8 Render + finish
- `node render.mjs frames "0-<N-1>"` in the background (`run_in_background`), with a progress watch that catches errors
  or exit. `RESUME=1` continues after an interruption. No heavy Python at the same time on small machines.
- `bash <kit>/tools/finish.sh "Title"` from the project folder (setup.sh does not copy it): loudness to −14 LUFS, H.264 CRF 17 + AAC, freeze/black and loudness QA, `out/qa_sheet.jpg`.
  Look at the sheet: frozen spans ≥ 0.4 s or black frames need a fix. Never overwrite a delivered file; each fix is a new version.
- Deliver the MP4 with a few lines on what each shot shows; offer tweaks or the next idea from the list.

## Engine gotchas (keep them if rebuilding)
- `#include <fog_vertex>` / `<fog_fragment>` go on their own lines.
- The final pass writes `linearToOutputTexel(...)` (render targets are linear HalfFloat).
- The normal+depth pass swaps materials per mesh: world → normal/depth, cards → alpha-tested mask (rgb 0, a = depth),
  blobs/clouds/sky hidden, water → flat normal. Fog and shadows are off during it.
- Ink on the near side of depth jumps only; creases from the normal dot; card neighbours skipped; ink fades at ~140–520 m.
- DOF: 48 taps with a per-sample CoC test (no foreground bleed).
- The sun comes from az/el per light preset; the shadow camera is centred on each shot's action.

## Architecture
- `web/index.html` loads `main.js` (ES module) over a local HTTP server (`render.mjs` starts one).
- `main.js`: renderer, toon materials, world, cards (1200x2000 CanvasTexture planes, origin at soles), passes colour
  (RT samples 4) → normal/depth → ink + grade (saturation, gain/lift, vignette, flash) → DOF to screen. Exposes
  `window.renderFrame(f)` and `window.ready`.
- `story.js` exports SHOTS, `shotAt`, `camAt`, `dofAt`, LIGHTS/`lightFor`, `worldAt`, `actorsAt(f, T)`, `fxAt(f, T)`,
  all pure functions of the frame.
- `render.mjs`: Playwright → `renderFrame(f)` → JPEG → `frames/f0000.jpg`.
- Characters: the Pen API from mromidev/claude-animated-shorts `templates/bridge/toon.ts` (MIT), extended in the same
  module scope by the cast file.

Licence: Stylist is noncommercial only. Not for monetized channels, sponsorships or paid promotions; commercial licence:
esat.akkasoglu@astrocom.space.

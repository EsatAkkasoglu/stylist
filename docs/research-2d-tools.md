# Research: open-source tools for code-drawn 2D characters, SVG, 2D rigging and pixel art

Date: 2026-12-01. Read-only research. No package was installed or downloaded, and no other repo file was changed.
This doc follows `docs/research-character-tools.md` (3D boosters, MPFB2, VRM, validators, the "construction-first
2D" plan) and does not repeat it. Rive, DragonBones, Lottie, Inochi2D, OmniSVG and StarVector already appear there, so here they get one line each.

> **Özet (TR).**
> 1. Kit zaten şunları yapıyor: 2D iskelet + IK (`rig2d.js`), anatomik eller (`hand.js`), cel karakter (`cel_char.js`),
>    pixel/dither makineleri. Yeni araçların çoğu bunları değiştirmez. Değer, **eksik katmanlarda**.
> 2. **Bükülen uzuvlar:** sorun "kemik var, ama çizim bükülmüyor". Çözüm: uzvu bir merkez çizgisinden (spine curve)
>    her karede yeniden çizen yol tabanlı uzuv (d3-shape eğrileri + perfect-freehand / offset) veya ağırlıklı mesh.
>    Mesh için en iyi açık runtime **Rigby2D** (MIT veya Apache-2.0, `src/core` JS, dt ile adımlanan, deterministik). Yalnız proje 7 haftalık.
> 3. **iki** (MIT): Live2D tarzı yüz/büst rigi. Claude'un SVG parçaları PNG katman olarak verilebilir, AI gerekmez.
>    Konuşan büst / sunucu karakteri için iyi. Uzuvlar ve tam vücut hareketi için değil (kollar iki katı parça, bacaklar sabit/"planted", ±30° dönüş).
> 4. **Lisans tuzakları:** GSAP (MorphSVG dahil) "kodsuz animasyon aracı" yasağı bizi kapsayabilir → kaçının.
>    Remotion şirket lisansı ister → kit bağımlılığı olmasın. Live2D Cubism SDK → kaçının. hqx (LGPL), xBRZ orijinali (GPL),
>    pngquant/libimagequant (GPL-3 veya ticari), Blender eklentileri (GPL).
> 5. **Pixel art:** xBR ve ScaleFX shader'ları (Hyllian / Sp00kyFox, **MIT**) ve pixelfx'in render-bak-düzelt yöntemi (MIT).
>    RotSprite için izinli ve bakımlı bir kütüphane bulunamadı. Algoritmadan kendimiz yazmalıyız (~1 gün).
> 6. **Düz stok-vektör görünüm:** perfect-freehand (değişken kalınlıkta mürekkep), rough.js, Blender Line Art / Grease Pencil
>    (yerleşik, eklentisiz), screen-space hatch (MIT, GPv3).
> 7. **Nesnelerin iç içe oturmaması:** buna hazır araç yok. En yakın teknikler: iki'nin `occlusion` + stencil maskesi ve
>    Clipper2 / paper.js boolean işlemleri ile temas maskesi. Bir de kit'teki `hand.js` collider fikrinin sahne nesnelerine genişletilmesi.

**Tags** (same as the earlier docs): **[P]** we read the repo's LICENSE file or the page itself. **[M]** comes from the
GitHub API (licence detection, stars, `pushed_at` or last commit) on 2026-12-01. **[S]** is a search snippet or secondary
source. **[N]** is not verified. "Last activity" is the last commit date when marked *c*, otherwise `pushed_at`.
**Licence key:** permissive = MIT / BSD / Apache / ISC / zlib / BSL-1.0 / CC0. Anything else is flagged in **bold**.

**What the kit already has (baseline for "what it gives us").**

- `kit/motion/rig2d.js`: head-height skeleton, two-bone IK, follow-through, mocap retarget and a validator.
- `hand.js`: an anatomical 3D hand skeleton with grip presets and colliders.
- `cel_char.js`, `hose_char.js` and `mid_toon.js`: style figures, anatomy checks A1–A16 and model sheets.
- `pixel.js` and `dither.js`: indexed palettes, ramps, outlines, Bayer/R2 dither and integer upscaling.
- `ink_brush.js`: pressured ink strokes.
- `kit/cartoon-short`: three.js in headless Chromium plus `toon.ts` from mromidev/claude-animated-shorts (MIT).

Every recommendation below is a delta on top of these.

---

## 0. Owner's leads (sahibin önerdikleri)

| name | URL | licence (verified) | last activity | headless / scriptable? | what it gives us | recommendation |
|---|---|---|---|---|---|---|
| **cosprite** | github.com/gracelungu/cosprite | MIT [P] | c 2026-11-29; **created 2026-11-29**, 76★ [M] | Partly. Node CLI `bin/sprite.mjs info\|render\|from-png\|new` uses pngjs (pure JS), so it runs headless. The editor is a local web app that drives `claude -p` [P README] | `cosprite/sprite@1` format: palette plus **one string per pixel row**, layers, frames, tags and pivot, "easy for agents to write" [P]. Four skills (`pixel-sprite`, `animation-cycle`, `tileset`, `sprite-from-reference`) | **Study only.** The row-string sprite format is a good idea for Claude-authored pixel sprites in our `pixel.js`. Too new (2 days old) to depend on |
| **Pyxel** | github.com/kitao/pyxel | MIT [P] (API shows `NOASSERTION` only because of an extra line in the file) | c 2026-11-28, 18.7k★, v3.0.5 [M] | **Yes.** `pyxel.init(..., headless=True)` "Run without a window", plus input injection and a frame pipeline in headless mode [P api-reference, CHANGELOG] | A retro engine (small fixed palette, image banks, tilemaps, MML sound; exact limits [N]) in Python with a Rust core | **Study only / optional.** It locks the look to Pyxel's palette and size limits. Our `pixel.js` already covers a freer pipeline. Useful as a "fantasy console" style if a film wants that exact look |
| **Piskel** | github.com/piskelapp/piskel | Apache-2.0 [P] | c 2026-11-29, 13k★ [M] | **No CLI found.** A browser editor only (the `bin/` folder only copies builds) [P] | Mature sprite editor, `.piskel` format and GIF export | **Avoid as a dependency.** Nothing scriptable that we lack |
| **Pixelorama** | github.com/Orama-Interactive/Pixelorama | MIT [P] | c 2026-11-30, 11.3k★, v1.2.4 Nov 2026 [M] | Partly. The CLI **exports existing `.pxo` files** (`--export`, `--spritesheet`, `--scale`, `--frames`, `--json`, `--split-layers`) with `--headless`. It cannot create or edit drawings from the CLI [P docs] | Godot-based pixel editor: layers, effects, tilemaps | **Study only.** Only useful if a human edits `.pxo`. Claude writes pixels in code anyway |
| **pixelfx** | github.com/patch-gg/pixelfx | MIT [P] (© Patch, © Hugo Duprez) | c 2026-11-12; created 2026-10-30, 10.4k★ [M] | **Yes.** Pure JS with no dependencies. `tools/render.mjs` (contact sheet, `--gif`, `--mp4`), `check.mjs` (spills, seams, unseeded randomness, slow frames) and `act.mjs` (12 fps step sheets) [P README, package.json] | 244 code-drawn pixel VFX. Fixed 1 px scale contract; deterministic seeded `Rng`; fixed 120 Hz sim; `drawBack`/`draw` layers; **"acts"** (anticipation, contact freeze, recovery, target reaction); a Claude skill whose loop is "draft, render, look, refine" [P AUTHORING.md] | **Use.** Vendor `src/core` + chosen effects into pixel styles (keep the MIT notices). Copy the `check.mjs` gate ideas and the "act" contract into our pixel and cartoon guides |
| **iki** *(added lead)* | github.com/zeikar/iki | MIT [P] | c 2026-11-24; created 2026-06-04, 60★, 0.x [M] | **Yes, with one patch.** The WebGL2 runtime `@ikijs/engine` exposes `IkiMotion.update(nowMs)`, so the time is ours. Physics runs on a **fixed 1/60 s sub-step** [P engine README]. `IdleMotion` takes an injectable `rng` (default `Math.random`) [P idle-motion.ts], **but the `IkiMotion` wrapper builds its own `IdleMotion` without one** [P iki-motion.ts constructor]. So either compose `IdleMotion({rng})` + `PhysicsMotion` + `HairChainMotion` ourselves (all exported) or replace `Math.random` with a seeded PRNG in the page before construction. The clock clamps dt at 100 ms and 6 sub-steps [P frame-clock.ts], which is fine at 24–60 fps. Also `IkiPlayer.start()` draws through `requestAnimationFrame` and `renderFrame()` is TS-private [P player.ts]. For render.mjs we call `renderFrame()` directly (private in TS only), or step rAF under virtual time. **Seeking must replay physics from t=0** (frames rendered in order, or resumed from a saved state) | Auto-rigger from **one PNG per part** (same canvas size, named `face`, `eye_L`, `iris_*`, `mouth_*`, `hair_front/back`, `body`, `arm_L/R`, `forearm_pose_*`…) → `.iki` JSON with blink, gaze, lip-sync, head turn/nod/tilt (±30°), brows, breathing, spring hair. "Layers you already have" needs **no AI** [P]. A fold gate (`checkFolds`), `occlusion` by stencil, warp grids and keyforms [P ROADMAP] | **Use for talking busts / presenters** (lip-sync + idle life), fed with Claude's SVG parts rasterised per layer. **Not for limbs:** the full-body "Mint" has arms as upper arm + forearm rotations with an elbow cap and a swapped "pose forearm"; legs are "planted"; front view only [P ROADMAP]. The format changes until 1.0, so pin a commit |

The billed path of iki's plugin (images drawn by Codex's image tool) is unusable for us. The "cut one picture" path
needs a bitmap illustration, so it is not our flow either. Feed it layers instead.

---

## 1. 2D skeletal / cutout runtimes and code-animation engines

| name | URL | licence (verified) | last activity | headless / scriptable? | what it gives us | recommendation |
|---|---|---|---|---|---|---|
| **Rigby2D** | github.com/jaisurya-dev-art/rigby2d | **MIT OR Apache-2.0** [P LICENSE-MIT, README] | c 2026-12-01; **created 2026-10-13**, 427★ [M] | JS runtime: copy `src/core` (+ `src/webgl`). `AnimationState.update(skeleton, dt)` is stepped by **our dt**, so it is deterministic. Physics resets with `pose.resetPhysics()` [P runtimes.md]. Its own `rigby render` needs the desktop app or Chromium **on a GPU, with NVENC for MP4**, and refuses software rendering without `--allow-software` [P cli.md]. So use only the runtime inside our render.mjs. There is also a Python scripting/MCP CLI | Weighted **meshes**, IK, path/physics constraints, **lattice warp and 2.5D turn deformers**. It reads and writes Spine-style skeleton JSON 3.8/4.2/4.3 and has AutoRig from layered PSD/SVG/Aseprite [P README] | **Use (pilot), pinned.** It is the best permissive mesh-deform runtime for "limbs bending wrong": Claude writes skeleton JSON with mesh attachments and weights, and the runtime skins it. The risk is that the project is 7 weeks old. Vendor `src/core` at a fixed commit and keep our `rig2d` as the pose source |
| **iki** | see §0 | MIT [P] | see §0 | see §0 | Live2D-style face/bust rig | **Use for busts only** (§0) |
| **Inochi2D / Inox2D** | github.com/Inochi2D/inochi2d, /inox2d | BSD-2-Clause [M inochi2d; P inox2d file] | 2026-11-25 / 2026-09-23 [M] | Inox2D WASM is "prototype" (earlier doc) | Open Live2D-like puppet format | **Study only** (earlier doc). iki is easier to drive from code |
| **pixi-live2d-display + Live2D Cubism** | github.com/guansss/pixi-live2d-display | wrapper MIT [M]; **Cubism SDK: proprietary. Businesses with >10M JPY revenue need a Cubism SDK Release License** [P CubismWebFramework LICENSE.md] | 2024-08-20 [M] | browser | Plays Live2D models | **Avoid.** Proprietary core plus a revenue-gated licence |
| **DragonBones JS** | github.com/DragonBones/DragonBonesJS | MIT [M] | 2026-01-23 [M] | runtime only | 2D skeleton + FFD mesh | **Study only** (earlier doc). Its editor is gone, and Rigby2D covers it and can migrate its files |
| **Spine runtimes** | github.com/EsotericSoftware/spine-runtimes | **Spine Runtimes Licence: each user needs a Spine Editor licence** [P] | 2026-12-01 [M] | yes | — | **Avoid.** (Writing Spine-*format* JSON for Rigby2D's own runtime does not use Spine code) |
| **Rive runtimes** | github.com/rive-app/rive-runtime | MIT [M] | 2026-12-01 [M] | yes; authoring needs the editor or account (earlier doc) | — | **Study only** (earlier doc) |
| **lottie-web / dotlottie-web / ThorVG** | github.com/airbnb/lottie-web, LottieFiles/dotlottie-web, thorvg/thorvg | MIT [M, P thorvg] | lottie-web 2025-09-01 (quiet); dotlottie-web and ThorVG 2026-12-01 [M] | ThorVG renders SVG and Lottie natively without a browser | Export target only (earlier doc). ThorVG could be a fast SVG→PNG rasteriser | **Study only** |
| **bodymovin** | github.com/bodymovin/bodymovin-extension | MIT [M] | 2024-08-27 [M] | authoring needs Adobe After Effects [N] | Lottie exporter | **Avoid** (paid authoring host) |
| **Theatre.js** | github.com/theatre-js/theatre | core Apache-2.0; **studio AGPL-3.0** (dev-time only) [P README] | 2024-08-14; development moved private [P] | core is scriptable | Keyframe sequencing | **Avoid for now.** Public repo paused for two years |
| **GSAP (incl. MorphSVG)** | github.com/greensock/GSAP | **No OSI licence. GreenSock "standard no-charge" licence**: free, including commercial use, but it prohibits use in tools that let users build visual animations without code and that compete with Webflow, and it defines competing products broadly as software that enables users to create, edit or manage animations [gsap.com/standard-license read via a summariser; paraphrased, check the page] | 2026-11-04 [M] | yes | Best-in-class tweening and MorphSVG | **Avoid** in kit, guides and skills. Stylist is a prompt-only tool that creates animations, which plausibly falls inside that clause. The same applies to skills built on GSAP (e.g. `iart-ai/web-animation-skills`, `tinhthanh/character-skill-build`) |
| **anime.js v4** | github.com/juliangarnier/anime | MIT [P] | 2026-12-01, 75k★ [M] | Timelines can be seeked manually (`seek`) [N] | Tween/timeline engine plus an SVG morph helper | **Use if a tween library is wanted.** It is the permissive replacement for GSAP. Our own `motion_pro.js` may already be enough |
| **Motion (motion.dev)** / Motion One | github.com/motiondivision/motion | MIT [M] | 2026-12-01; Motion One **archived** [M] | DOM-oriented | UI animation | **Avoid / not needed.** It targets UI, not seeked frames |
| **Remotion** | github.com/remotion-dev/remotion | **Remotion License (source-available)**: free for individuals, for-profits with ≤3 employees and non-profits; **a company licence is required otherwise**; reselling derivatives is not allowed [P LICENSE.md] | 2026-12-01, 77k★ [M] | yes | React video framework | **Avoid as a kit dependency.** Our customers can be companies. This also affects skills built on it (`deenukhan/animation-styles`, `mromidev/claude-animated-shorts`); the kit only vendors `toon.ts`, which is MIT and fine |
| **Motion Canvas** | github.com/motion-canvas/motion-canvas | MIT [P] | 2026-07-02 [M] | Renders from its editor; headless rendering comes via Revideo | Generator-based scene code, a good model for "a frame = f(t)" | **Study only** |
| **Revideo** | github.com/midrender/revideo (moved from redotvideo) | MIT [P] | 2026-07-15 [M] | Headless rendering API (`renderVideo()`) [N] | Motion Canvas fork with a headless API | **Study only.** It overlaps our render.mjs |
| **Manim (Community / 3b1b)** | github.com/ManimCommunity/manim | MIT [P] | 2026-11-30, 43k★ [M] | Yes. Cairo/OpenGL CLI | Python vector animation; `Transform` path interpolation | **Study only.** Good for explainers. Its point-matching for morphs is worth reading |
| **Godot (Skeleton2D, Polygon2D, Movie Maker)** | github.com/godotengine/godot | MIT [M] | 2026-12-01 [M] | `--write-movie` gives deterministic frames, but needs a rendering context. `--headless` uses a dummy renderer, which we believe cannot write frames [N] | Full 2D bones and mesh skinning | **Study only.** It is a heavy install for our customers |
| **OpenToonz / Tahoma2D** | github.com/opentoonz/opentoonz | BSD-style (DWANGO copyright header; terms text not read) plus third-party parts [P head / N terms] | 2026-12-01 [M] | GUI first. A render CLI exists [N] | "Plastic" mesh deformation tool, a classic cutout reference | **Study only** (algorithms) |
| **Synfig** | github.com/synfig/synfig | **GPL-3.0** [M] | 2026-11-29 [M] | `synfig` CLI renders `.sif` [N] | Skeleton deformation layer, vector tweening | **Study only.** Calling the CLI is fine, but do not ship its code |

---

## 2. SVG drawing, morphing and path helpers (limbs, in-betweens)

| name | URL | licence (verified) | last activity | headless / scriptable? | what it gives us | recommendation |
|---|---|---|---|---|---|---|
| **d3-shape** | github.com/d3/d3-shape | ISC [P] | 2026-11-03 [M] | Yes. Pure functions, runs in Node | `line()` with `curveCatmullRom`, `curveNatural`, `curveBasis`: a smooth centre line through joint points | **Use.** It is the base for **path-based limbs**: shoulder → elbow → wrist points from `rig2d`, a smooth spine curve, and the outline offset from it. The bend is then a curve, never a kink |
| **perfect-freehand** | github.com/steveruizok/perfect-freehand | MIT [P] | 2026-04-13 [M] | Yes. Pure function, points in, outline polygon out | Variable-width outline along a point list, with thinning, taper and simulated pressure | **Use.** Two jobs: (a) a limb "sausage" outline with taper at wrist and ankle, (b) a living ink line instead of uniform `stroke-width`, which counters the stock-vector look |
| **flubber** | github.com/veltman/flubber | MIT [P] | 2022-11-08 (stable, quiet) [M] | Yes | Shape interpolation between paths with different point counts | **Use for in-betweens** of key drawings (mouth shapes, hand silhouettes, smears). Small and finished |
| **kute.js** (`svgMorph`, `svgCubicMorph`) | github.com/thednp/kute.js | MIT [P] | 2026-03-26 [M] | Yes | Morph with point matching; the author's `svg-path-commander` (MIT, 2026-11) normalises paths | **Study only.** Use flubber or svg-path-commander directly |
| **svg-path-morph** | github.com/Minibrams/svg-path-morph | MIT [M] | 2023-06-02 [M] | yes | Fast morph between paths with the same command structure | **Study only** |
| **svgpathtools** | github.com/mathandy/svgpathtools | MIT [P] | 2026-10-07 [M] | Yes (Python) | Arc length, intersections, normals and bbox on SVG paths (offsets not checked [N]) | **Use** in Python gates: measuring landmarks from drawn paths (earlier doc #1.3), joint gaps, and overlap between a hand path and a prop |
| **paper.js** | github.com/paperjs/paper.js | MIT [P] | 2026-12-01 [M] | Node via a jsdom/canvas shim [N] | Path booleans (unite/subtract/intersect), `getNearestPoint`, `simplify`, `smooth` | **Use** for contact and booleans in JS (e.g. cut a hand-over-cup mask). Alternative: Clipper2 |
| **Clipper2** | github.com/AngusJohnson/Clipper2 | BSL-1.0 (Boost) [P] | 2026-10-28 [M] | C++/C#/Delphi; JS ports exist [N] | Robust polygon booleans and **offsetting** | **Study / optional.** The offset is the cleanest way to build limb outlines and outline rings |
| **two.js / svg.js / Snap.svg** | github.com/jonobr1/two.js, svgdotjs/svg.js, adobe-webplatform/Snap.svg | MIT [P two.js; P svg.js file]; Apache-2.0 [M Snap] | 2026 [M] | yes | Scene-graph wrappers | **Avoid / not needed.** Raw SVG/canvas is simpler for Claude |
| **rough.js** | github.com/rough-stuff/rough | MIT [M] | 2024-07-28 [M] | yes | Hand-drawn, sketchy fills and strokes | **Use per style** (sketch and storybook looks). Seed it per element so lines do not "boil" unless wanted |
| **resvg** | github.com/linebender/resvg | Apache-2.0 [P] (dual MIT per project) | 2026-11-29 [M] | Yes. CLI/library, no browser | Exact, fast SVG → PNG | **Use** for rasterising Claude's SVG parts into iki layers or pixel sources without Chromium |
| **deform2d (ARAP)** | github.com/1iyiwei/deform2d | MIT [M] | 2018 [M] | C++ | Igarashi 2005 as-rigid-as-possible 2D shape manipulation | **Study only** (algorithm). There is no maintained permissive JS ARAP. Rigby2D's weighted mesh covers the need |
| **svg-mesh-3d** | github.com/mattdesl/svg-mesh-3d | MIT [M] | 2018 [M] | yes | SVG path → triangulated mesh | **Study only.** Useful if we triangulate parts for our three.js skinning |
| **libigl (BBW, ARAP)** | github.com/libigl/libigl | **Conflict:** API detects GPL-3.0 from the LICENSE file; the description says MPL-2.0 core [M/P] | 2026-11-27 [M] | C++ | Bounded biharmonic weights: the best automatic skin weights for 2D meshes | **Study only** (papers). Do not ship |
| **GSAP MorphSVG** | — | see §1 | — | — | — | **Avoid** (§1) |

---

## 3. Procedural character generation (prosedürel karakter)

The earlier doc's rule stands: preset part libraries contradict "fresh design every time". Use them only to study shape
language and parametrisation.

| name | URL | licence (verified) | last activity | headless / scriptable? | what it gives us | recommendation |
|---|---|---|---|---|---|---|
| **DiceBear** | github.com/dicebear/dicebear | code MIT [P]. **Per-style licences** [P dicebear.com/licenses]: CC0 for 50 styles (all DiceBear-made ones plus Lorelei, Notionists, Open Peeps remixes); **CC BY 4.0** for 14 (Adventurer, Big Ears, Big Smile, Croodles, Dylan, Fun Emoji, Glyphs, Micah, Miniavs, Personas, Toon Head); MIT for Icons; **artist's own terms** for Avataaars and Bottts (Pablo Stanley) | 2026-12-01 [M] | Yes. Node API to SVG | Seeded avatar SVG | **Study only.** If ever used, take CC0 styles only (Notionists/Open Peeps remix) |
| **Open Peeps** | openpeeps.com (via DiceBear) | CC0 (per DiceBear's listing) [P DiceBear] | — | — | Mix-and-match hand-drawn people | **Study only** (stroke language) |
| **Humaaans** | humaaans.com | **Unverified:** CC0 in some sources, CC BY 4.0 in others [S] | — | — | — | **Avoid until verified** |
| **boring-avatars** | github.com/boringdesigners/boring-avatars | MIT [M] | 2026-06-19 [M] | yes | Abstract avatars | **Avoid** (not characters) |
| **faces.js** | github.com/zengm-games/facesjs | Apache-2.0 [P] | 2026-10-25 [M] | Yes. A small JS object → SVG | **Parametric** cartoon faces (feature IDs + numbers, "like Miis") | **Study only.** It is a good model for our construction spec, where a face is data first and drawing second |
| **Bean Heads** | github.com/RobertBroersma/beanheads | MIT, **plus "please don't re-sell these icons"** [P README] | 2026-01-14 [M] | yes | React SVG characters | **Avoid** (preset look; the extra condition is unclear) |
| **avataaars-generator** | github.com/fangpenlin/avataaars-generator | code MIT; **art under Pablo Stanley's own terms** [M/P DiceBear] | 2023 [M] | yes | — | **Avoid** |
| **pixel-sprite-generator** | github.com/zfedoran/pixel-sprite-generator | MIT [P] | 2021 [M] | Yes. Tiny JS | Dave Bollinger's mask-and-mirror procedural sprites | **Study only.** It is ~100 lines, so reimplement inside `pixel.js` for crowds, critters and ships |
| **ZzSprite** | github.com/KilledByAPixel/ZzSprite | MIT [P] | 2022 [M] | yes | 1 KB seeded sprite generator | **Study only** |
| **PixelPlanets** | github.com/Deep-Fold/PixelPlanets | MIT [M] | 2024 [M] | Godot shaders | Procedural pixel planets and stars | **Study only.** Port ideas for space scenes |

---

## 4. Pixel art pipelines (pixel art)

| name | URL | licence (verified) | last activity | headless / scriptable? | what it gives us | recommendation |
|---|---|---|---|---|---|---|
| **xBR shaders (Hyllian)** | github.com/libretro/slang-shaders `edge-smoothing/xbr` | **MIT** in the file header (© Hyllian) [P] | 2026-11-30 [M] (the repo itself has no single licence; it is per file) | Yes. GLSL, can run in our WebGL pass | Edge-aware upscaling of low-res art | **Use** for one job: making smooth-but-pixel "HD" variants or pre-scaling before rotation. Never on final pixel-art frames (keep nearest-neighbour) |
| **xBRZ shaders** | same repo `edge-smoothing/xbrz` | Hyllian's file header says **MIT** [P], but xBRZ is Zenju's algorithm whose original C++ is **GPL-3.0** [S]: provenance caveat | 2026-11-30 [M] | yes (GLSL) | Sharper xBR variant | **Avoid / study only.** Use xBR or ScaleFX |
| **ScaleFX** | same repo, `edge-smoothing/scalefx` | **MIT** (© Sp00kyFox) [P header] | as above | yes (multi-pass GLSL) | High-quality 3× pixel upscale; also the best pre-scale for a **RotSprite-style** rotation | **Use** (with our own RotSprite) |
| **hqx** | same repo `edge-smoothing/hqx`; github.com/grom358/hqx | **LGPL-2.1** (© Maxim Stepin et al.) [P header; M] | — | yes | Classic hq2x/3x/4x | **Avoid.** LGPL, and xBR/ScaleFX are better. `brunexgeek/hqx` says Apache-2.0 and is likely a port of the LGPL code [N]: unclear, avoid |
| **RotSprite** | (algorithm by Xenowhirl; no maintained permissive repo found) | — | `rotsprite-webgl` (MIT, 12★, 2023), `rotsprite-js` (Apache-2.0, 0★) [M] | — | Rotate pixel art without jaggies: upscale 8× with Scale2x-like rules, rotate, downsample [N, recipe from memory] | **Reimplement** from the published algorithm in `pixel.js` (~1 day). It fixes rotated weapons, limbs and heads in pixel films |
| **pixelfx** | §0 | MIT [P] | — | yes | VFX library, quality gate, "acts" | **Use** (§0) |
| **ase-parser** | github.com/TheCyberRonin/ase-parser | MIT [P] | 2026-09-04 [M] | Yes. Node, no dependencies | Reads `.aseprite` (layers, frames, tags, cels) | **Use if** customers bring Aseprite files. The format spec is published by Aseprite [N on location]. **No permissive Aseprite writer was found** |
| **py_aseprite** | github.com/Eiyeron/py_aseprite | MIT [P] | 2024-06-11 [M] | yes (Python) | Same, in Python | **Study only** (quiet) |
| **Aseprite** | github.com/aseprite/aseprite | **Proprietary EULA (source-available)** [P EULA.txt] | 2026-12-01 [M] | Its CLI and Lua are scriptable, but it is paid | — | **Avoid** as a dependency. The same goes for `with-pebbly/aseprite-ai-artist` (MIT, but needs Aseprite) |
| **LibreSprite** | github.com/LibreSprite/LibreSprite | **GPL-2.0** [M] | 2026-11-21 [M] | CLI exists [N] | Aseprite's pre-EULA fork | **Avoid shipping.** Calling its CLI is legally fine but not needed |
| **RgbQuant.js** | github.com/leeoniya/RgbQuant.js | MIT [P] | 2024-01-24 [M] | yes | Palette extraction and reduction with dithering | **Use** to derive a ≤32-colour film palette from a reference or mood board, then feed `pixel.js` |
| **pngquant / libimagequant** | github.com/kornelski/pngquant | **GPL-3.0-or-later** [P LICENSE head]; a commercial licence is also sold [N] | 2026 [M] | yes | Best-quality quantiser | **Avoid** (GPL). Pillow's built-in median-cut/octree quantise is permissive (HPND-style PIL licence [P head]) |
| **PixelOE** | github.com/KohakuBlueleaf/PixelOE | Apache-2.0 [P] | 2026-09-29 [M] | Python; CPU use not verified [N] | Contrast-aware outline-expansion pixelisation: image → clean pixel art | **Study / optional.** For turning a high-res render into pixel art cleanly (e.g. 3D → pixel style) |
| **pyxelate** | github.com/sedthh/pyxelate | MIT [P] | 2026-01-18 [M] | yes (Python) | Image → pixel art with palette fitting | **Study only.** PixelOE is better at edges [N] |
| **cosprite format** | §0 | MIT [P] | — | — | Row-string sprite JSON | **Study** (§0) |
| **sprite-stacking** (skill) | github.com/danielwh2/sprite-stacking | MIT [M] | 2026-11-28, 1.4k★ [M] | yes | Four pixel views → fake-3D stacked sprite that spins | **Study only.** It is a nice trick for turnarounds of pixel props and vehicles |
| **codixel** (skill) | github.com/mankidev/codixel | MIT [P] | 2026-11-02 [M] | — | Pixel sprite workflow: real reference → code → bones → pixelate → frame-by-frame check | **Study only.** Same lesson as pixelfx |

---

## 5. Blender-side 2D (Grease Pencil, Line Art, NPR)

**Licence implications.** The blender.org FAQ could not be fetched (Cloudflare challenge), so these are search
summaries of it and the Blender manual [S]. Three cases, tied to the earlier doc's R3:

1. **Renders and .blend files from `blender -b`.** Artwork and output belong to the user. The GPL covers the Blender
   program, not what you make with it [S]. This is safe.
2. **Our own bpy scripts (`kit/blender/*.py`).** According to the FAQ, scripts that use the Blender Python API "have to
   be made available licensed as GNU GPL" when shared [S]. Only scripts that run outside Blender with no API calls can
   be licensed freely. Our kit scripts import `bpy`, which **may** conflict with PolyForm NC for that folder. Options: license
   `kit/blender/` as GPL-3.0-or-later (it can still sit in the repo), or keep the bpy layer minimal and generic. **This
   needs a decision by the owner.**
3. **Vendoring third-party add-ons** (nijiGPen, LSCherry…). Their GPL code would have to stay GPL. Calling an add-on that
   the user installed themselves is fine. Copying its code into our kit is not, unless that folder is GPL.

Lead with **built-in** features. They need no add-on, so there is no extra licence question beyond case 2.

| name | URL | licence (verified) | last activity | headless / scriptable? | what it gives us | recommendation |
|---|---|---|---|---|---|---|
| **Grease Pencil v3 (built-in, 4.3+)** | docs.blender.org/api (bpy `GreasePencil` / drawings) | Blender **GPL** (program); output free [S] | Blender 2026-12-01 [M] | Yes. bpy under `blender -b`. The API changed in 4.3 (v3 data model) [S] | Code-generated 2D strokes in 3D space, with stroke thickness and material fills | **Use** for "2D drawn in a 3D set" styles. Claude writes stroke points |
| **Line Art modifier (built-in)** | Blender manual | as above | — | Yes. Headless | Contour, crease and intersection lines of 3D meshes as GP strokes, with occlusion | **Use.** It is the cheapest fix for the flat or plastic 3D look: ink lines from geometry, which can be thickened, wobbled and coloured |
| **Shader to RGB + Color Ramp (EEVEE)** | built-in | as above | — | yes | Hard-threshold toon shading | **Use** (already the earlier docs' plan) |
| **screen-space hatch lines** | github.com/a-johanson/blender-screen-space-hatch-lines | **MIT** [M] | 2025-07-17 [M] | add-on (Blender 4.4+, GPv3) | Evenly spaced hatching (Jobard–Lefer), stipple and scribble as GP strokes from shading | **Study / optional.** A rare permissive NPR add-on, but as bpy code it falls under case 2 |
| **Malt** | github.com/bnpr/Malt | MIT [P root LICENSE]; the `BlenderMalt` part and dependency licences not read [N] | 2026-11-16 [M] | A separate GL render engine; headless not verified [N] | Fully programmable NPR pipeline | **Study only** (heavy, GPU/GL) |
| **nijiGPen** | github.com/chsh2/nijiGPen | **GPL-3.0** [M] | 2026-11-07 [M] | add-on | GP booleans/offset, stroke clean-up, mesh from 2D shapes | **Study only.** Case 3 |
| **LSCherry / HJT / StellarToon / npr-face-shader** | various | **GPL-3.0** [M] | 2026 [M] | add-ons | Anime/game toon shader frameworks | **Study only.** Case 3 |
| **Freestyle (built-in)** | Blender manual | as above | — | yes, but slow | Classic NPR lines | **Study only.** Line Art is faster and scriptable to GP |

---

## 6. Skills and research for LLM-drawn vector animation

| name | URL | licence (verified) | last activity | headless / scriptable? | what it gives us | recommendation |
|---|---|---|---|---|---|---|
| **line-art-animation** | github.com/JDhruv14/line-art-animation | MIT [P] | c 2026-11-28; created 2026-11-10, 1.5k★ [M] | Yes. "deterministic frame capture for video" scripts; local MCP | Dependency-free TS: `ink.ts` primitives, a **`gait.ts` walk/run solver**, springs/pendulums/wind, day–night palette; reference-clip measuring tools | **Study → borrow.** Compare `gait.ts` with our walk in `rig2d`; take what is better, with the MIT notice |
| **rossark-motion-skill** | github.com/rossark0/rossark-motion-skill | MIT [P] | 2026-10-22, 1k★ [M] | templates RN/SwiftUI; `track_edges.py` | A clear list of agent animation mistakes (teleporting faces, dead stops at poses, sync, flickering blinks, **seams where shapes meet**) plus `flow` through key poses; measures motion from a reference | **Study.** Fold the mistake list into `guides/motion.md` checks (it overlaps our cinematic motion standard) |
| **pixelfx skill** | §0 | MIT | — | yes | Render-look-refine loop for pixel VFX | **Use** (§0) |
| **cosprite skills** | §0 | MIT | — | — | `pixel-sprite`, `animation-cycle` | **Study** |
| **iki plugin** | §0 | MIT | — | MCP `auto_rig_from_layers`, `render_poses`, `checkFolds` | Rig and gate tools for busts | **Use** the non-AI tools only (§0) |
| **animation-styles** | github.com/deenukhan/animation-styles | MIT [P] | 2026-11-10 [M] | needs Remotion | 39 code-drawn styles of one film | **Study only.** **Remotion licence** (§1) |
| **claude-animated-shorts** | github.com/mromidev/claude-animated-shorts | MIT [P] | 2026-11-01, 5.8k★ [M] | three.js + **Remotion** | Already the source of our `toon.ts` | Keep as is. Do not take its Remotion layer |
| **web-animation-skills / character-skill-build** | github.com/iart-ai/web-animation-skills; tinhthanh/character-skill-build | MIT [M] | 2026-11 [M] | — | GSAP-based | **Avoid** (GSAP licence, §1) |
| **SketchAgent** | github.com/yael-vinker/SketchAgent | **Conflict:** MIT in the LICENSE file [P], Apache badge in the README [P]. Both permissive | 2025-05-28 [M] | Python; **uses Claude via an Anthropic API key** [P] | An off-the-shelf multimodal LLM sketches **sequentially, stroke by stroke** in "an intuitive sketching language", with chat edits [P]; coordinate-grid details [N] | **Study → adopt the method.** A grid-coordinate drawing language is a cheap way to make Claude's limb and hand geometry more reliable. It matches the earlier doc's "structure first" |
| **LLM4SVG** | github.com/ximinng/LLM4SVG | MIT [P] | 2025-05-22 [M] | needs fine-tuning, GPU | Semantic SVG tokens for LLMs | **Study only** |
| **SVGDreamer** | github.com/ximinng/SVGDreamer | MIT [M] | 2025-05-01 [M] | GPU diffusion (SDS) | Text → SVG via diffusion | **Avoid** (GPU, slow, and an "AI look") |
| **Chat2SVG** | github.com/kingnobro/Chat2SVG | **No licence** [M] | 2025-04-02 [M] | GPU | LLM template + diffusion refine | **Avoid** (no licence). Read the paper only |
| **live_sketch** ("Breathing Life into Sketches") | github.com/yael-vinker/live_sketch | Apache-2.0 [M] | 2023-12-08 [M] | GPU (text-to-video SDS) | Animates vector sketches by moving control points [N] | **Study only** |
| **AniClipart** | github.com/kingnobro/AniClipart | **No licence** [M] | 2025-02-11 [M] | GPU | Clipart animation: keypoint skeleton + ARAP-style mesh, guided by video priors [N] | **Study only** (paper). Its "skeleton + ARAP on clipart" idea is exactly our limb problem |
| **StarVector / OmniSVG** | github.com/joanrod/star-vector; OmniSVG/OmniSVG | Apache-2.0 [M] | 2025-11 / 2026-03 [M] | 17–26 GB VRAM (earlier doc) | Image/text → SVG models | **Study only** (earlier doc) |
| **pelican-on-a-bicycle** | github.com/simonw/pelican-bicycle | **No licence** [M] | 2026-08-01 [M] | — | An informal benchmark of LLM SVG drawing | **Study only.** Use the idea for our own fixed prompt set (a character bending an arm, holding a cup, sitting on a chair) scored by our gates |

---

## 7. Öncelikli entegrasyon listesi (what to integrate first)

1. **Limbs bending wrong → one continuous limb outline (extend `cel_char.js`).** Today `cel_char.js` draws an arm as two
   tapered bone polygons (upper arm, forearm) meeting at the elbow, plus a bend-driven elbow corrective; `hose_char.js`
   already does one-arc hoses. The likely failure point is the seam/overlap of the two polygons at strong bends (not
   verified by rendering here). Fix: build one outline along shoulder → elbow → wrist on a Catmull-Rom centre line with
   a radius profile (the **d3-shape** curve and **perfect-freehand** width ideas, **ported** as ~50 lines because the kit
   is dependency-free), so the inner side folds and the outer side stays round. Gate: outline self-intersection and
   width at the joint, measured in Python with **svgpathtools**. (~2 days)
2. **Limbs bending wrong (painted or complex parts) → Rigby2D runtime pilot.** Vendor `src/core` at a pinned commit
   (MIT/Apache). Claude writes skeleton JSON with weighted mesh attachments for sleeves, thighs and torso twist. Step
   it with our dt inside render.mjs, and never use its NVENC renderer. (~3 days; keep it a pilot because the project
   is 7 weeks old)
3. **Hands → keep `hand.js`, add in-betweens.** No outside tool beats our hand skeleton. Vendor **flubber** (small, MIT,
   finished) to in-between designed hand silhouettes and mouth shapes between key drawings. Try SketchAgent's
   sequential, coordinate-based sketch language for Claude's per-character hand-pose drawings [N on details]. (~1–2 days)
4. **Objects not sitting in each other → contact masks (no ready tool exists).** Extend `hand.js` colliders to scene
   props (cup, chair, handle). Cut the occluding part with **paper.js** booleans (or Clipper2) into "behind" and
   "front" pieces. Add a gate that measures the interpenetration area and the contact gap with svgpathtools. iki's
   stencil `occlusion` is the reference design. (~2 days)
5. **Flat stock-vector look → living line and texture.** Use perfect-freehand ink lines with seeded pressure instead
   of uniform strokes, rough.js per style, and our `ink_brush.js`. In 3D sets, use Blender **Line Art** + Grease Pencil
   (built-in, so only the R3 bpy question applies). Add rossark's mistake list (seams, sync, dead stops) to the motion
   gate. (~2 days)
6. **Pixel-art quality → pixelfx + a RotSprite of our own.** Vendor pixelfx `src/core` and selected effects (MIT), and
   adopt its `check.mjs` gate and "acts". Implement **RotSprite** in `pixel.js` from the algorithm, with ScaleFX (MIT)
   as the optional pre-scale. (~3 days)
7. **Talking characters (none of the five problems; a new capability) → iki for busts.** Rasterise Claude's SVG parts
   per layer with **resvg**, then run `auto_rig_from_layers` (no AI). Compose the drivers with a seeded `rng` (the
   `IkiMotion` wrapper has none), step `update(t)` in frame order, and call the draw ourselves instead of the rAF loop.
   Use it for presenters and dialogue close-ups, not for body acting. (~2 days)
8. **Pixel-art quality, second step → crowds and palettes.** Port Bollinger's mask-and-mirror generator (zfedoran, MIT)
   into `pixel.js` for crowds and critters, and derive scene palettes with **RgbQuant.js**. (~1 day)

**Licence hygiene (not a problem item; do now, costs nothing).** Remove or never add GSAP/MorphSVG, Remotion, Live2D
Cubism, hqx, xBRZ, pngquant and GPL add-on code in `kit/`, `guides/` and skills. The owner decides the licence of
`kit/blender/` (case 2 in §5).

**Vendor or port?** The kit is dependency-free. pixelfx `src/core`, Rigby2D `src/core`, the iki engine and flubber are
**vendored as pinned copies** with their licence notices. d3-shape, perfect-freehand, svgpathtools-style measures,
RotSprite and the sprite generator are **ported as ideas**.

---

## Sources

Primary (read): READMEs and LICENSE files of every repo in the tables via the GitHub API (2026-12-01), in particular:

- cosprite <https://github.com/gracelungu/cosprite>
- Pyxel API reference and CHANGELOG <https://github.com/kitao/pyxel/blob/main/docs/api-reference.md>
- Pixelorama CLI <https://pixelorama.org/user_manual/cli/>
- pixelfx README and AUTHORING.md <https://github.com/patch-gg/pixelfx>
- iki README, engine README, `player.ts`, `idle-motion.ts`, ROADMAP <https://github.com/zeikar/iki>
- Rigby2D `docs/cli.md`, `docs/runtimes.md` <https://github.com/jaisurya-dev-art/rigby2d>
- Remotion LICENSE.md <https://github.com/remotion-dev/remotion/blob/main/LICENSE.md>
- GSAP standard licence <https://gsap.com/standard-license> (via a summariser)
- Spine runtimes LICENSE <https://github.com/EsotericSoftware/spine-runtimes>
- Cubism Web Framework LICENSE.md <https://github.com/Live2D/CubismWebFramework>
- DiceBear licences <https://www.dicebear.com/licenses/>
- Theatre.js README licence section <https://github.com/theatre-js/theatre>
- libretro slang-shaders headers: `edge-smoothing/xbr/shaders/xbr-lv2-hd.slang`, `edge-smoothing/xbrz/shaders/2xbrz.slang`,
  `edge-smoothing/scalefx/shaders/scalefx-pass0.slang`, `edge-smoothing/hqx/shaders/pass1.slang`
  <https://github.com/libretro/slang-shaders>
- Aseprite EULA <https://github.com/aseprite/aseprite/blob/main/EULA.txt>
- SketchAgent <https://github.com/yael-vinker/SketchAgent>
- line-art-animation <https://github.com/JDhruv14/line-art-animation>
- rossark-motion-skill <https://github.com/rossark0/rossark-motion-skill>

Search or secondary only:

- Blender licence FAQ (page blocked by Cloudflare for our fetch): <https://www.blender.org/support/faq/>,
  <https://www.blender.org/manual/en/getting_started/about/license.html>, <https://lists.blender.org/pipermail/bf-committers/2009-April/023171.html>
- Humaaans licence: <https://ecampusontario.pressbooks.pub/inclusivemedia/?p=104>, <https://webdesignerdepot.com/?p=11285>
- Godot `--headless` versus Movie Maker behaviour: not verified

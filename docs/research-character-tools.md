# Research: tools for "Claude designs a new, anatomically right character for every film"

Date: 2026-12-01. Read-only research; nothing in `kit/`, `films/` or `guides/` was changed.
Follows `docs/research-anime-characters.md` (GGXrd shading, VRoid CC0 bases, MPFB, the 2D layered-parts
recommendation, anatomy checks A1–A16). This file does not repeat those findings.

> **Özet (TR).**
> 1. Sıradan bir müşteri bilgisayarında (büyük GPU yok, hesap yok, API anahtarı yok) bugünkü planı geçen yeni bir araç yok.
> 2. 1. sıra: Claude'un yazdığı SVG parçaları + kendi three.js 2D iskeletimiz. Fark yaratacak üç ek var. Birincisi, çizimden önce sayısal bir "yapı iskeleti" (HH ölçüleri) kurulur.
> 3. İkincisi, render al, bak, düzelt döngüsü (RLRF makalesi render geri bildiriminin eğitimde işe yaradığını gösteriyor; çıkarımda işe yarayacağı bizim hipotezimiz). Üçüncüsü, çizilen path'lerden ölçülen otomatik anatomi kontrolü.
> 4. 2. sıra (3D, kamera dönen sahneler): MPFB2. Varlıkları CC0, "kendi karakter üreticini yap" açıkça serbest. 2026'da tek tık Rigify, ARKit yüz ifadeleri, asimetri ve script örnekleri geldi. CPU'da Blender ile çalışır.
> 5. Alternatif 3D: three-vrm ile tarayıcıda VRM. Kurulum yok, ama taban modelin lisans riski (R1) duruyor.
> 6. 3. sıra, yalnızca isteğe bağlı güçlendirici: Claude tasarımı → yerel görsel (FLUX.2 klein / Qwen-Image, Apache) → TRELLIS.2 (MIT + DINOv3) → SkinTokens oto-rig (MIT, ≥14 GB VRAM).
> 7. Bu yol onlarca GB indirme ister, Windows desteği zayıf, yüzleri ve elleri temizlik ister. Bu PC'deki RTX 3060 Ti (8 GB) bile yetmez. Müşteri yolu olamaz.
> 8. Kaçının: SMPL-X/VPoser (ticari değil), CharMorph/MB-Lab (AGPL), Hunyuan3D (AB/UK/Kore yasak, çıktılar dahil). Ayrıca StdGEN (README "yalnızca araştırma" diyor), arşivlenmiş AnimatedDrawings ve hazır avatar kütüphaneleri.
> 9. Reddit'e erişilemedi. Uygulayıcı görüşleri HN ve GitHub issue'larından alındı. Ortak görüş: demo seçilmiş örnek, gerçek çıktı daha kötü.
> 10. İlk adım: 1. yolun "yapı iskeleti + render-eleştiri + otomatik kontrol" katmanı (~6–9 gün). Mevcut 2D parça sisteminin üstüne kurulur.

**Tags** (same as the earlier doc): **[P]** primary page/file read; **[M]** measured/queried by us (GitHub API,
Hugging Face API, HN Algolia API); **[S]** search snippet or secondary write-up; **[N]** not verified.

**Evidence limits.** reddit.com was not reachable by our search and fetch tools (blocked for this user agent). No
Reddit thread was read, and this report quotes none. Practitioner opinion comes from Hacker News threads (read via
the Algolia API) and GitHub issues. Star counts and dates come from the GitHub API on 2026-12-01 [M].

**Weighting (owner's product vision).** Stylist is for anyone making videos with Claude from a prompt. Ranking
favours approaches that:

- run on an ordinary machine without a big GPU;
- need no paid account or API key;
- are driven entirely by Claude writing code;
- keep Claude designing each character fresh.

Heavy local GPU models are marked **BOOSTER (optional, owner/power-user only)**.

---

## 1. What is actually new since the earlier doc (2025–2026)

| area | new and real | what it changes for us |
|---|---|---|
| Auto-rigging | **SkinTokens / TokenRig** (VAST, arXiv 2602.04805, Feb 2026): skeleton and skin weights in one autoregressive model, with RL fine-tuning; successor to UniRig [P README] | MIT code **and** MIT weights, like UniRig [M HF card]. Still needs ≥14 GB VRAM [P]. BOOSTER. |
| Image→3D | **TRELLIS.2** (Microsoft, Dec 2025, 4B, MIT) [M]; **Pixal3D** (MIT code and flow weights, DINOv3 encoder) [S, AssetFurnace README] | slightly better geometry; textures and faces still weak on stylised input (section 4). BOOSTER. |
| End-to-end local pipeline | **AssetFurnace** (`Bingeljell/image-to-3dlab`, Apache-2.0, 1.3k★, v0.5 Oct 2026): prompt → image → 3D → SkinTokens rig → 21 moves → GLB. Ships an **MCP server** (`lab mcp`) [P README] | the easiest way to try the whole 3D booster chain. Its README lists TRELLIS.2 and Hunyuan3D-2.1 as **not supported on Windows yet**, and the owner uses Windows 11 [P]. |
| Layer decomposition | **Qwen-Image-Layered** (Dec 2025, Apache-2.0): RGB image → N RGBA layers [S model card via search; M GitHub licence]; **See-through** (arXiv 2602.03749, Feb 2026): anime image → inpainted layers with drawing order, aimed at Live2D-style rigs [P abstract] | the "drawn image → puppet parts" step now exists in research. See-through has **no code or weights we could find** [N]. Qwen-Image-Layered weights are ~57 GB according to one guide [S]. Running it took about a minute on an RTX 6000 [S, HN comment]. BOOSTER at best. |
| Multi-view design sheets | Qwen-Image-Edit-2509/2511 **multiple-angles LoRAs** (dx8152; fal 2511 with 96 camera positions); **CharacterSheet** LoRAs on FLUX.2 Klein 9B [S] | reference turnarounds of one design are now practical locally. The licences of the multi-angle LoRAs were **not verified** [N]. BOOSTER. |
| LLM → SVG | Benchmarks SVGenius (Jun 2025), UniSVG (Aug 2025), SGP-GenBench (Sep 2025) and VectorGym (2026). Models OmniSVG (NeurIPS 2025, Apache-2.0, claims "intricate anime characters") and StarVector (Apache-2.0) [S/M] | the consistent finding is that LLMs handle structure and semantics well but are weak at low-level path geometry [S, VGBench/survey]. That supports **structure-first, then render-and-fix** for Claude (section 6). OmniSVG needs 17–26 GB VRAM [P README]. |
| MPFB2 | 2.0.15–2.0.18 (May–Oct 2026): one-click Rigify rig, **ARKit-compatible face-unit expressions** (shape keys), 31 asymmetry sliders, sample standalone scripts "showing how to use MPFB as a scripting API" [P release notes 2016/2018] | the strongest no-GPU parametric 3D body got better at expressions and scripting. Still no anime or toon targets [P]. |
| Rive | **Rive CLI + RML** (a text markup that compiles to `.riv`) and a "Rive for agents" page [P CLI docs]. Build and preview may work without an account; publish/export needs sign-in, may add a watermark, and has free-tier limits [S] | interesting, but the account and terms are unclear and no character bones were documented [N]. Not for the customer path. |

Also checked, not new or not usable:

- **AnimatedDrawings** (Meta, MIT) was **archived on 2025-09-03** with a farewell note [M `archived: true`, P README].
- **Inochi2D's** Rust port Inox2D still says "prototype state, not recommended in production" [P README, 2026].
- **auto-rig-web** (browser ONNX auto-rig, Apache-2.0) has 7★ and a placeholder demo link. Unverified [M/N].

---

## 2. Candidate table

Columns:

- **Fresh?** Does Claude design a new character, or pick or adapt a preset?
- **GPU** and **install** describe a customer machine.
- **Acct** means an account or API key is needed.

### 2.1 Customer-path candidates (no big GPU)

| candidate | what it does | stylised quality (face / shoulder / hand) | licence (verified?) | GPU / install / acct | fresh? | maturity | plug-in to Claude pipeline |
|---|---|---|---|---|---|---|---|
| **Claude-written SVG parts + own three.js 2D rig** (the earlier doc's §4.2, in progress in `kit/`) | Claude writes vector parts per view. Code triangulates and skins them to 2D bones; mouths, eyes and views are part swaps | as good as the drawing. Anatomy is enforced only if the construction is (section 6). Hands are the weak spot: use a small set of designed hand poses per character, drawn from construction | ours | **none** / browser + Node already in kit / **no** | **yes**, fully | being built | native |
| **MPFB2** (Blender add-on) | parametric realistic human: sliders (CC0 targets), proxies, Rigify, expressions | anatomy excellent. Realistic skull, so anime or cartoon needs our stylisation pass (earlier doc §0) | code GPLv3, assets **CC0**, "build a character generator of my own? By all means" [P, earlier doc]. Repo `NOASSERTION` on GitHub [M] | **CPU** / Blender (~400 MB) + add-on + asset packs / **no** | **yes**: Claude chooses parameters, so each body is new | v2.0.18, Oct 2026, active [M] | `blender -b -P script.py` using MPFB's scripting services [P 2.0.16 notes] |
| **VRM via three-vrm** | load, pose, express and retarget VRM in the browser | VTuber-grade anime | three-vrm MIT [M]; base-model licence risk R1/R5 (earlier doc) | **none** / npm / **no** | **partly**: Claude edits a base (bones, morphs, colours, its own hair/outfit meshes) | very mature [M, pushed today] | native (kit already uses three.js) |
| **DragonBones JS runtime** | 2D skeletal runtime, JSON format | n/a (runtime only) | MIT [M] | none / npm / no | yes (we would write the JSON) | runtime alive (Jan 2026); editor reported discontinued [N] | possible. No gain over our own rig. |
| **Inochi2D / Inox2D** | open 2D puppet standard (.inp) | Live2D-like | BSD-2 (inochi2d, inochi-creator) [M]; Inox2D `NOASSERTION` [M] | none / Rust/WASM / no | yes, but the authoring tool is a GUI | Inox2D "prototype" [P] | the format is meant for GUI-rigged puppets. Writing it from code is possible but undocumented for that use [N] |
| **Spine / Live2D runtimes** | 2D rigs | high | Spine runtimes need a Spine licence; Live2D SDK terms [S, earlier doc] | — / — / **yes (licence)** | — | mature | avoid on the customer path |
| **Rive CLI (RML)** | text → `.riv`, headless frames | vector, smooth | runtime MIT [M]; editor and CLI terms unclear [S/N] | none / CLI / **likely, for export** [S] | yes | new | watch only |
| **Lottie (lottie-web, dotlottie-web)** | JSON vector animation player | flat motion-graphics look | MIT [M] | none / npm / no | yes | mature | Claude can write Lottie JSON, but writing our own canvas/SVG is simpler. Use it only as an export target. |
| **CharMorph** (MB-Lab successor) | Blender morphing character generator | realistic bodies | code GPLv3. **MB-Lab characters and database are AGPL-3, and generated models "must be distributed under AGPL 3"**. Renders are explicitly free [P license.txt]. The db (`Upliner/CharMorph-db`) also has **Antonia (CC-BY 3.0)** and **Reom (CC-BY)**, which need credit but no AGPL [M config.yaml] | CPU / Blender / no | yes | last release Mar 2025 [M] | avoid the MB-Lab characters in a kit. Antonia/Reom (CC-BY) are a possible realistic alternative to MPFB, not inspected visually [N]. |
| **Preset avatar systems** (DiceBear, Open Peeps, Avataaars, Kenney/Quaternius) | assemble or pick predefined parts | clean but generic | various permissive licences; Kenney/Quaternius CC0 per earlier doc, others not checked [N] | none | **no**: preset | mature | against the brief. At most a reference for stroke and shape language. |

### 2.2 BOOSTER candidates (local NVIDIA GPU, owner / power users)

| candidate | what it does | stylised quality (face / shoulder / hand) | licence (verified?) | hardware / install | fresh? | maturity |
|---|---|---|---|---|---|---|
| **TRELLIS.2** | image → textured 3D mesh (4B) | best open geometry, but HN users report "results from arbitrary pictures are not nearly as good as the posting" and rate it below paid Meshy [P HN 46295295, 47828896]. "Messy internal structures… even the fingers have interior faces" [P issue #25]. Colour drift on flat or vector input [P AssetFurnace README] | code and weights MIT [M HF]; DINOv3 encoder under its own licence [S] | 24 GB GPU [S, HN comment]. Five custom CUDA extensions; Linux-first [P HN comment]. ~16 GB of weights [P AssetFurnace] | yes (from Claude's design image) | active |
| **Pixal3D** | image → 3D, GGML, runs on 16 GB | recommended for flat, saturated colours [P AssetFurnace] | MIT code and flow weights, DINOv3 encoder [S] | ~8.4 GB weights [S] | yes | new [N, own repo not checked] |
| **Hunyuan3D-2.1 / Omni** | image → 3D + PBR | close second to TRELLIS [S] | **Tencent Community Licence: not valid in the EU, UK or South Korea, and the ban also covers "Output or results"**; MAU cap of 1M [P 2.1 LICENSE]; Omni assumed the same, not read [N] | 24 GB+, ~19.5 GB [P AssetFurnace] | yes | slowing (last push Oct 2025) [M] |
| **SkinTokens / TokenRig** | mesh → skeleton + skin weights (rigged GLB) | trained on VRoid Hub + Articulation-XL + ModelsResource [P]. Generates only the Mixamo/VRoid template (22 body + 30 finger joints). `--use_skeleton` scrambles weights on other rigs [P issue #12] | code MIT [M], weights MIT (HF card, 1.6 GB) [M] | **≥14 GB VRAM**, flash-attn, CUDA 12.1 [P] | n/a (rigs whatever mesh) | Feb 2026, active |
| **UniRig** | predecessor of SkinTokens | users asked how to disable hand rigging [P issue #33] | MIT code and weights [M] | GPU | n/a | superseded |
| **Make-It-Animatable v2** | mesh → bones, weights, pose; now on a Hunyuan3D-2.1 ShapeVAE backbone [P] | Mixamo-trained [P] | code MIT [M]; weights licence not stated [N]; a v2 backbone derived from Hunyuan may inherit Tencent terms [N] | GPU (training on A100) [P] | n/a | active (Nov 2026) |
| **Puppeteer** (Seed3D) | rig + **video-guided** animation | general objects | Apache-2.0 code [M] and weights [M HF] | pinned CUDA 11.8 stack, bpy for FBX [P] | n/a | Sep 2025 |
| **StdGEN** | anime image → layered body/hair/clothes 3D | anime-specific (VRoid-derived data) [P] | GitHub Apache-2.0 and HF tag apache-2.0 [M], **but README: "released checkpoints are also for research purposes only"** [P]. Conflict; treat as non-commercial | GPU (`--low_vram` option) | yes | CVPR 2025 |
| **CharacterGen** | image → A-posed anime 3D | anime | Apache-2.0 code [M]; weights not checked [N] | GPU | yes | quiet since Apr 2025 |
| **TripoSG** (VAST) | image → high-fidelity shape (rectified flow) | shape only; no stylised-face evidence [N] | MIT [M] | GPU [N VRAM] | yes | quiet since Apr 2025 [M] |
| **RigAnything** | autoregressive auto-rig for any object | not checked [N] | repo `NOASSERTION` [M] | GPU | n/a | Oct 2025, 177★ [M] |
| **PAniC-3D** | anime portrait → 3D head (VRoid data) | anime heads | no licence detected [M] | GPU | yes | inactive since 2023 [M] |
| **DrawingSpinUp** (SIGGRAPH Asia 2024) | single character drawing → 3D animation; the newer AnimatedDrawings equivalent | keeps drawn style better than AnimatedDrawings [N] | **no licence detected** [M], so not reusable as is | GPU | yes (from a drawing) | 663★, pushed Sep 2026 [M] |
| **AssetFurnace** | the pipeline wrapper above, plus an MCP. All claims are self-reported in its README; we have not run it | as its backends | Apache-2.0 [M]; components carry their own licences [P] | Linux/Mac first; Windows limited [P] | yes | v0.5, Oct 2026 |
| **Qwen-Image / FLUX.2 klein 4B + angle or sheet LoRAs** | design-reference image, turnarounds | strong anime/cartoon images. Hands are better than in older SD but still need checking [N] | Qwen-Image and FLUX.2 klein 4B reported Apache-2.0 [S, AssetFurnace]; LoRAs unverified [N]. Note FLUX.1-dev's licence is reported non-commercial [N] | 12–24 GB GPU; ~10–60 GB weights [S] | yes, as a reference that code then follows | mature |
| **OmniSVG 4B/8B** | text/image → SVG | claims anime characters [P README] | Apache-2.0 [M]; training set MMSVG is CC BY-NC-SA [P] | 17–26 GB VRAM, 7.7–17 GB weights [P] | yes | Mar 2026 |

### 2.3 Validators and priors

| candidate | use as an automatic check | licence | weight on a customer machine |
|---|---|---|---|
| **Landmarks measured from the drawn geometry** (checks A1–A16 of the earlier doc) | measure named sub-paths (bbox/centroid of eye, jaw, shoulder, hand) and compare with the construction spec. Do not trust the spec or declared anchors alone: that would pass a badly drawn jaw | ours | none. **This is the primary validator.** |
| **Claude's own vision on a rendered model sheet** (front, 3/4, profile, expressions, 3 poses) | catches "looks wrong" and appeal problems that numbers miss | — | none (Claude is already present) |
| **MediaPipe Pose / Face** | second opinion on rendered frames (limb ratios, face landmarks) | Apache-2.0 [M] | small pip/npm install, CPU. **Accuracy on flat cartoon renders not verified [N]**. A study found off-the-shelf estimators (OpenPose) gave no plausible joints on cartoon images without fine-tuning [S, arXiv 2403.15048] |
| **anime-face-detector** (hysts, mmdet + mmpose) | 28 anime face landmarks on renders | MIT [M] | mmcv stack, a heavy install. CPU possible [N] |
| **Illustrated-character pose model** (Chen & Zwicker, arXiv 2108.01819) | anime keypoints, 10–20% better than prior illustration work [S] | not checked [N] | not checked |
| **SMPL-X / VPoser** | statistical body and pose priors | **non-commercial research only**; "incorporation in a commercial product… prohibited" [P LICENSE files] | avoid |
| **ANSUR II, Loomis, Bridgman** | proportion ranges (already in the earlier doc) | public data / public domain | none |

---

## 3. Practitioner signal (HN + GitHub; Reddit not reachable)

- **Demos are cherry-picked.** TRELLIS.2 thread (Dec 2025): "The results from arbitrary pictures are not nearly as
  good as what's shown in the posting" [P HN 46295295]. Apple-Silicon port thread (Apr 2026): "trellis is in the
  useless tier" compared with paid Meshy. The porter replied that it is "fair on geometry… not perfect"
  [P HN 47828896].
- **AI 2D rig/animation output** (Spine-animation startup, Oct 2025): "The input is decent pixel art… One it's in
  motion it immediately becomes a blurry, non-pixel-art mess"; "the end result is unusable" [P HN 45438288]. That
  matches our "AI plastic" problem. **Motion generated by models is the weakest link. Rigs driven by code are not.**
- **Licence friction is real.** Hunyuan3D's territory clause was the top comment on its HN launch [P HN 42786040].
- **Layering models are heavy.** Qwen-Image-Layered "It'll drop a 600W RTX 6000 to its knees for about a minute"
  [P HN 46321972].
- **Rig failure modes.** SkinTokens only outputs its training template. Extra chains (skirt, twist, scapula) are
  dropped [P issue #12]. TRELLIS meshes carry hidden inner bodies under clothes [P issue #25]. Both break
  auto-skinning around shoulders, which is exactly our problem area.
- No credible free, full-body **procedural stylised character generator** for Blender turned up for 2025–26. The
  closest is LimbKit (free Geometry Nodes hands and feet, Mar 2026) [S, cgchannel]. A Blenderartists user still
  asks for one [S].

---

## 4. How the 3D boosters do on stylised characters

Evidence is thin. Nothing we read gives anime-specific scores for any image→3D model.

- **Faces:** a case study from before TRELLIS.2 found TRELLIS and Hunyuan "produced lower-quality face details that would require enhancement" on a realistic character. The same study said both reproduced a chibi character's smooth cartoon look well [S, blog].
  AssetFurnace adds "Pixel Match" because generated faces drift [P]. Expect the earlier doc's §0 face problem to
  come back: dense, irregular normals that break cel shading.
- **Shoulders:** generated meshes are single fused shells with an inner body [P #25]. Auto-skinning then has no
  separate cloth layer, which is again the "balloon shoulder" failure.
- **Hands:** open hands in an A-pose are recommended as input [P AssetFurnace prompt guide]. Fingers can have
  interior faces [P #25]. SkinTokens does rig 30 finger joints [P #12].
- **Cleanup:** retopology and UV cleanup are still needed before rigging [S, guide]. AssetFurnace automates part of
  it with Blender [P].

Verdict: good enough for **props, creatures and background characters** at a distance. Not good enough for a hero
face in close-up without a human in the loop.

---

## 5. Hardware and setup friction summary

| approach | customer GPU | download | install steps | account / key |
|---|---|---|---|---|
| SVG parts + three.js rig | none | ~0 (already in kit) | 0 | no |
| VRM + three-vrm | none | few MB + base model 10–30 MB | npm | no |
| MPFB2 headless | none | Blender ~400 MB + MPFB + asset packs (~100s of MB) [N exact] | install Blender, add-on, packs | no |
| MediaPipe validator | none | ~30–100 MB [N] | pip/npm | no |
| Image-gen reference (Qwen-Image / FLUX.2 klein) | 12–24 GB | 10–60 GB | ComfyUI or diffusers | no (Hugging Face login for gated models) |
| Image→3D + SkinTokens (AssetFurnace) | 16–24 GB | tens of GB | Linux/Mac first, CUDA builds | no |

---

## 6. Ranked recommendation

### #1 — Construction-first, Claude-drawn 2D characters with render-and-fix and code-measured anatomy (customer default)

**Why first.** It is the only approach that meets all four vision criteria and has no rendering gap for 80s cel,
storybook, flat cartoon and pixel styles. Nothing new beats it on an ordinary machine. What the 2025–26 work adds is
**how to make Claude's drawing reliable**: the SVG literature reports LLMs are weaker on low-level SVG than on structure
[S, VGBench snippet]. So give Claude geometry from numbers, and let Claude spend its creativity on design.

**What this doc adds on top of the 2D parts system being built in `kit/`.** These are layers that sit on that system,
not a new runtime.

1. **Construction spec (JSON), written by Claude per character.** Head heights, head shape (cranium circle + jaw
   polygon), eye line, shoulder line, acromion points, joint centres, hand size and style family. All values are
   checked against the A1–A16 ranges **before any drawing**. Code turns the spec into guide geometry: skeleton,
   volumes as simple shapes (Loomis ball and jaw, ribcage egg, pelvis box, limb tapers with the deltoid wedge
   inserting at 0.4–0.55 of the humerus).
2. **Claude draws parts over the guides.** Each SVG part declares its anchor joints. Code snaps pivots to the joint
   centres from the spec, so shoulders and elbows cannot drift. The design stays fully Claude's: silhouette, hair,
   costume, face style, palette.
3. **Automatic anatomy gate.** Landmarks are measured from the drawn path geometry (named sub-paths) and compared with the spec, so a badly drawn jaw or shoulder fails even when the spec is right. No image detection is needed. Checks:
   A1–A16 per view, plus rotation consistency (the eye line stays level across views) and "pose-sweep" checks.
   The pose sweep renders arms down, arms up and an elbow bend, then measures part overlap and gaps at each joint,
   catching broken shoulders and puppet seams.
4. **Render-and-fix loop.** Render a model sheet (front, 3/4, profile, back, 6 expressions, 3 hand poses, 3 action
   poses) to PNG with headless Chromium. Claude reviews it with vision against a fixed checklist (appeal, silhouette
   readability, face symmetry, hands, shoulders). Two or three rounds at most. RLRF (arXiv 2505.20793) shows render feedback helps at training time: "This visual fidelity feedback guides the
   model toward producing more accurate, efficient, and semantically coherent SVGs" [P abstract]. That it also helps
   at inference, with Claude critiquing its own render, is **our hypothesis [N]**, to be tested in the pilot. MediaPipe can be added as an optional second opinion **only after** we
   test it on our own renders [N].
5. **Motion stays in code.** Use designed key poses, holds on 2s/3s, overlap, and per-key scale (the GGXrd principle
   from the earlier doc). Do not use model-generated motion. HN shows that is where "AI look" enters
   [P HN 45438288].

**Effort.** Construction spec + guide generator: 2–3 days. Anchor snapping + gate + pose sweep: 2–3 days. Sheet
render + review checklist and prompt: 1–2 days. Pilot on 3 different styles: 1 day. **≈ 6–9 days**, on top of the
2D rig the other agent is building.

### #2 — Parametric 3D: MPFB2 body chosen by Claude + Claude-modelled hair/outfit + toon stylisation (customer, for camera moves and stylised 3D)

**Why second.** It runs on CPU, needs no account, the assets are CC0 and the licence explicitly allows character
generators [P]. Each body is new because Claude sets the sliders, including the new asymmetry sliders. The 2026
releases added one-click Rigify, ARKit-style expressions and scripting samples [P]. The weakness is still the
realistic skull for anime. The fix is the earlier doc's plan: sphere head normals, drawn face, separate garment
meshes, no uniform offsets. The alternative VRM + three-vrm path needs no install but carries the base-model licence
risk R1.

**Integration.**

- `kit/blender/` gets an MPFB driver script. It calls MPFB's services from `blender -b` (2.0.16 ships standalone
  script samples), applies Claude's slider JSON, generates Rigify, and exports GLB.
- The three.js toon pass is reused from the earlier plan.
- The same construction spec as #1 sets the targets, and the same analytic gate runs on bone positions.
- Customers without Blender fall back to #1 or VRM.

**Effort.** MPFB headless driver + slider mapping from the spec: 3–4 days. Stylisation pass for anime and cartoon
heads: 5–8 days (from the earlier doc). Pilot: 1–2 days. **≈ 2–3 weeks.**

**Note.** The earlier doc flagged that bpy scripts may need to be GPL (R3). That still applies.

### #3 — BOOSTER (optional, owner or power user with ≥16–24 GB NVIDIA GPU): Claude's design → image → 3D → auto-rig

**Hardware check [M]:** this PC has an **RTX 3060 Ti with 8 GB**. That is below SkinTokens (≥14 GB), Pixal3D (16 GB)
and TRELLIS.2 (24 GB). Only quantised image models fit. The laptop GPU was not checked. In practice #3 needs a
rented GPU or a new card, or it stays a watch item.

Steps:

1. Claude writes the design brief and the construction spec.
2. A local Qwen-Image or FLUX.2 klein (Apache [S]) renders a front/A-pose design. Optionally a turnaround LoRA adds
   reference views.
3. TRELLIS.2 or Pixal3D (MIT, DINOv3 caveat) produces a mesh. Hunyuan is excluded by its territory clause.
4. SkinTokens (MIT, ≥14 GB) rigs it.
5. Our analytic gate checks the bone landmarks against the spec.

AssetFurnace already chains steps 2–4 and exposes an MCP. Use it on Linux or WSL2, since Windows support is
limited [P].

Best use: side characters, creatures, props. Optionally, the design image can serve as a **reference only** for #1,
with Claude tracing over it inside its own construction. Not the customer default: tens of GB, CUDA builds, weak
stylised faces, shoulders that need fixing.

**Effort.** Install + an MCP bridge script + gate on the output: 2–4 days on the owner's PC.

### What to avoid

- **SMPL-X / VPoser** as priors in the product: non-commercial licences [P].
- **CharMorph / MB-Lab data** in the kit: generated models must be AGPL [P]. Renders would be fine.
- **Hunyuan3D 2.x / Omni** and anything built on it (check Make-It-Animatable v2): EU, UK and South Korea are
  excluded, including outputs, and there is an MAU cap [P].
- **StdGEN checkpoints**: README says research only, which conflicts with the HF tag [P]. Treat as non-commercial.
- **FLUX.1-dev** for anything that may go commercial (non-commercial licence [S]).
- **AnimatedDrawings** as a dependency: archived Sep 2025 [M]. Its MIT algorithm can still be read for ideas.
- **Spine, Live2D, Rive** on the customer path: licences or accounts.
- **Model-generated motion** (video-guided animation, AI sprite animation): it breaks the style in motion
  [P HN 45438288].
- **Preset avatar part libraries**: they contradict "fresh design every time".
- **Image-gen output as final frames**: consistency drifts across shots and it brings back the "AI signature" the
  owner rejects.
- **Trusting demo galleries**: every 3D model we checked under-delivers on arbitrary input [P HN].

---

## Sources

Primary (read):

- SkinTokens README: <https://github.com/VAST-AI-Research/SkinTokens>; HF card (MIT, 1.6 GB):
  <https://huggingface.co/VAST-AI/SkinTokens>; issue #12:
  <https://github.com/VAST-AI-Research/SkinTokens/issues/12>; paper: <https://arxiv.org/abs/2602.04805>
- UniRig README and issue #33: <https://github.com/VAST-AI-Research/UniRig>, <https://github.com/VAST-AI-Research/UniRig/issues/33>
- TRELLIS.2: <https://github.com/microsoft/TRELLIS.2>, HF <https://huggingface.co/microsoft/TRELLIS.2-4B>, issue #25
  <https://github.com/microsoft/TRELLIS.2/issues/25>
- AssetFurnace README: <https://github.com/Bingeljell/image-to-3dlab>
- Hunyuan3D-2.1 LICENSE: <https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1/blob/main/LICENSE>
- Make-It-Animatable README: <https://github.com/Jasongzy/Make-It-Animatable>
- Puppeteer README: <https://github.com/Seed3D/Puppeteer>; HF <https://huggingface.co/Seed3D/Puppeteer>
- StdGEN README: <https://github.com/hyz317/StdGEN>
- See-through abstract: <https://arxiv.org/abs/2602.03749>
- OmniSVG README: <https://github.com/OmniSVG/OmniSVG>
- CharMorph license.txt: <https://github.com/Upliner/CharMorph/blob/master/license.txt>
- MPFB release notes: <https://static.makehumancommunity.org/mpfb/releases/release_2016.html>,
  <https://static.makehumancommunity.org/mpfb/releases/release_2018.html>
- SMPL-X LICENSE: <https://github.com/vchoutas/smplx>; VPoser LICENSE: <https://github.com/nghorbani/human_body_prior>
- AnimatedDrawings (archived): <https://github.com/facebookresearch/AnimatedDrawings>
- Inox2D README: <https://github.com/Inochi2D/inox2d>; Inochi2D: <https://github.com/Inochi2D/inochi2d>
- Rive CLI: <https://rive.app/docs/cli/overview>
- auto-rig-web: <https://github.com/nff747/auto-rig-web>
- HN threads: <https://news.ycombinator.com/item?id=46295295> (TRELLIS.2),
  <https://news.ycombinator.com/item?id=47828896> (TRELLIS.2 on Mac),
  <https://news.ycombinator.com/item?id=42786040> (Hunyuan3D 2.0),
  <https://news.ycombinator.com/item?id=46321972> (Qwen-Image-Layered),
  <https://news.ycombinator.com/item?id=45438288> (AI Spine animation)
- GitHub API licence/star/date queries for all repos named above (2026-12-01) [M]

Snippet or secondary only:

- Qwen-Image-Layered: <https://github.com/QwenLM/Qwen-Image-Layered>, <https://huggingface.co/Qwen/Qwen-Image-Layered>
- RLRF (abstract read): <https://arxiv.org/abs/2505.20793>
- CharMorph-db: <https://github.com/Upliner/CharMorph-db>
- Workflow-aware layer decomposition (Live2D co-author): <https://arxiv.org/abs/2603.14925>
- SVG benchmarks: SVGenius <https://arxiv.org/abs/2506.03139>, UniSVG <https://arxiv.org/html/2508.07766v1>,
  SGP-GenBench <https://arxiv.org/abs/2509.05208>, VectorGym <https://arxiv.org/pdf/2603.29852>,
  survey <https://arxiv.org/abs/2503.04983>, VGBench <https://arxiv.org/pdf/2407.10972>
- LLM4SVG <https://github.com/ximinng/LLM4SVG>, Chat2SVG <https://github.com/kingnobro/Chat2SVG>,
  StarVector <https://github.com/joanrod/star-vector>
- Pelican-on-a-bicycle SVG test (not a robust benchmark, per its author): <https://simonwillison.net/tags/pelican-riding-a-bicycle/>
- Multi-angle LoRAs: <https://huggingface.co/dx8152/Qwen-Edit-2509-Multiple-angles>,
  <https://huggingface.co/fal/Qwen-Image-Edit-2511-Multiple-Angles-LoRA>, <https://huggingface.co/Alissonerdx/CharacterSheet>
- Comparison blog: <https://trify3d.com/blog/trellis-2-vs-hunyuan-3d>
- Cartoon pose estimation: <https://arxiv.org/pdf/2403.15048>, <https://arxiv.org/abs/2108.01819>
- LimbKit: <https://www.cgchannel.com/2026/03/neat-free-blender-add-on-limbkit-generates-3d-hands-and-feet/>
- Rive RML and agents: <https://rive.app/docs/runtimes/advanced-topic/rml>, <https://rive.app/agents>
- MediaPipe: <https://github.com/google-ai-edge/mediapipe>; anime-face-detector: <https://github.com/hysts/anime-face-detector>

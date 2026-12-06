# Research: professional anime / cel / cartoon characters for AstroCom Stylist

Date: 2026-12-01. Scope: how studios make 3D read as hand-drawn, which bases we may legally ship or generate from,
anatomy rules we can turn into checks, and a recommendation. No code was changed.

**How to read the tags.** Every claim carries one:

- **[P]** primary source fetched and read (quote or paraphrase of that page or file)
- **[M]** measured by us on real files (scripts in the session scratchpad, numbers below)
- **[S]** search snippet or secondary write-up only; the body of the article was not read
- **[N]** not retrievable or not verified. Do not treat it as settled.

A licence claim without [P] or [M] is not verified.

> **Özet (TR).** Kuryedeki sorunun kanıtı kodda. (1) Omuz: ceket, gövdenin kendi köşelerinin normaller
> boyunca her yöne **16 mm şişirilmiş** kopyası, üstüne 6 mm Solidify. Bu deltoidi balona çevirir;
> akromiyon köşesi, köprücük kemiği çizgisi ve omuz dikişi yok. (2) Yüz: gerçekçi MakeHuman yüzüne
> 40 tur Laplace yumuşatma uygulanıyor, normaller otomatik kalıyor. Guilty Gear Xrd'nin "cel'de en
> belirgin hata" dediği şey bu, yüzdeki lekeli gölgeler de bundan. Ölçümler destekleyici ama kesin değil:
> kurye landmark'ları tutarsız, omuz genişliği de iskelet kuralına bağlı.
> Önerilen yol: VRoid'in **CC0** beta modelleri (HairSample/Base, AvatarSample_D–G) veya Seed-san (VRM
> Public License; kurumsal ticari kullanım, değiştirme ve yeniden dağıtım serbest, filmde kredi zorunlu).
> Üzerine MToon ve Guilty Gear Xrd teknikleri: normal düzenleme, vertex-colour eşikleri, inverted hull,
> yüz SDF gölgesi, adımlı kare. Buna ölçülebilir anatomi kontrolleri eklenir. İlk adım bir pilot render
> (T-pose'dan kollar aşağıdayken omuz testi).
> 80'ler cel ve masal kitabı stillerinde katmanlı 2D parça + iskelet (kendi three.js kodumuz) 3D-toon'u geçer.
> Açık riskler: VRoid'in "karakter üretici uygulama" maddesi (pixiv'den yazılı onay alın) ve
> `kit/blender/*.py` için Blender'ın "bpy kullanan yayımlanmış script GPL olmalı" görüşü.

---

## 0. Diagnosis of the current courier (char-r1)

Files read:

- `C:\Users\esat4\stylist-lab\char-r1\deliver\courier.glb`, `courier.json`, `courier_spec.json`
- `C:\Users\esat4\projeler\WebSites\Stylist\kit\blender\human_build.py`

### 0.1 Causes shown in the code (reliable)

**Shoulders: "puffy, no structure".** `jacket()` (human_build.py lines 255–283) builds the jacket from the
body's own vertices. It pushes them out **uniformly 16 mm along their normals** (`_shell(..., lambda co: .016)`)
and then adds a 6 mm Solidify.

- A uniform normal offset inflates every convex surface, so the deltoid becomes a balloon.
- The cut is decided by skin weights only, so there is no acromion corner, no clavicle line, no shoulder seam
  and no fold hanging from the shoulder point.
- Those are the landmarks Bridgman says "give form to the shoulder" (section 3).
- The shell also carries the body's skin weights, so it deforms like skin, not like cloth.

**Face: "ugly".** For `face: "drawn"`, `smooth_face()` (lines 170–192) runs **40 Laplacian iterations** on the
front of a realistic MakeHuman head.

- This removes the brow, cheekbone, nose and jaw planes but keeps the realistic skull and jaw outline.
- Eyes, brows and mouth are then painted on by `toon_character.js`.
- Normals stay automatic. GGXrd names this the core cel problem: "The smallest inconsistency in normals result
  in a super evident artifact under Cel-shading". Their fix was "we modified the normals on every major feature
  … The faces … especially" [P, GGXrd handout]. The blotchy terminator patches on the cheeks and nose in
  `courier_model_sheet.png` match that.
- The realistic MakeHuman skull is also not an anime head shape: no large cranium, no small, pointed lower
  face. The official asset index has no anime targets [P].

### 0.2 Measurements (supporting only; read the caveats)

The same scripts were run on the courier and on pixiv's CC0 VRoid `Base_Female.vrm` and `AvatarSample_D.vrm`.

- Head height (HH) = crown to chin.
- On VRoid, the face skin mesh reaches the crown: its top vertices sit mid-skull, 11 mm under the hair top [M].

| metric | courier | VRoid Base_Female | VRoid AvatarSample_D | reference |
|---|---|---|---|---|
| heads tall | 7.0 (courier.json) | 6.88 [M] | 6.96 [M] | idealised adults 8 HH (Loomis) [P] |
| eye line, fraction of HH down from the crown | 0.38, **unreliable** | **0.59** [M] (eye pivot bone) | **0.59** [M] | 0.5 (common drawing rule [S]; Loomis head book not read) |
| crown → shoulder-joint line (HH) | 1.37 | 1.35 [M] | 1.35 [M] | 1.33 Loomis (1/6 of 8 HH) [P]; ANSUR vertex → acromion 0.18 × stature [M] |
| shoulder-joint centre distance (HH) | 1.51 | 0.93 | 0.93 (same skeleton) | **rig-dependent [N]** |

Caveats:

- **Courier eye line (0.38).** The courier's landmarks do not hold together. `eyeL` is the MakeHuman
  eyeball-helper centre, but `mouth` is the `joint-mouth` helper. That helper sits 26 mm under the eyes and
  57 mm behind them, so it is a jaw-joint marker, not the mouth. `chin` comes from a heuristic search below
  that point. On the model sheet the drawn eyes look close to mid-head. **Do not cite 0.38 as a cause.**
- **Shoulder-joint distance.** 1.51 vs 0.93 compares two rig conventions (MPFB game_engine vs VRoid J_Bip).
  The VRoid figure is one skeleton shared by both files (n = 1). It suggests VRoid anime girls are built much
  narrower than MakeHuman, but it is not a calibrated threshold.
- A "widest at the deltoids" figure was dropped. In the A-pose (courier) and T-pose (VRoid) rests the arms
  fall inside the measuring band, so the numbers were pose artifacts.
- What does agree on all three models: crown → shoulder line ≈ 1.35 HH, matching Loomis and ANSUR.

---

## 1. How professional studios make 3D read as hand-drawn

### 1.1 Arc System Works — Guilty Gear Xrd (GDC 2015, Junya C. Motomura)

Primary sources: the speaker's handout PDF
<https://www.ggxrd.com/Motomura_Junya_GuiltyGearXrd.pdf>. The live host refused the connection, so it was read
from the Wayback copy <https://web.archive.org/web/2016id_/http://www.ggxrd.com/Motomura_Junya_GuiltyGearXrd.pdf>.
GDC Vault page: <https://gdcvault.com/play/1022031/GuiltyGearXrd-s-Art-Style-The>. All of the following is
**[P]** from the handout:

- **Geometry, not textures.** Models average about 40,000 triangles, details are modelled in, and there are
  **no normal maps**. Data lives in vertex normals, vertex colours and UVs, because "texture data … are very
  resolution dependent" and the game cuts to extreme close-ups.
- **Shading = threshold + light vector + normal.** "We used a channel from the Vertex Colors as an offset on
  the Threshold". Occluded areas get "less chance to be lit". Vertex colours beat textures here: they need no
  resolution and give instant feedback.
- **Per-character light.** "Each character has his or her own dedicated light vector that lights their idle
  pose in the best way". In cut scenes the light is "animated along with the character … each and every frame".
- **Normals edited by hand.** "we modified the normals on every major feature of the model. The faces of the
  Characters especially needed to be hand crafted to get a clean anime look."
- **Colour.** Two textures. A base colour and a "Tint" texture that sets how dark and what hue the shade is.
  Both are flat single-colour areas. Shade colour is not base × grey.
- **Outlines.** Classic **inverted hull**: "A second set of darker polygons are generated in the shader and
  are expanded in the normals direction". It was chosen over post-process outlines for control. Width is
  varied and even erased per vertex through vertex colour.
- **Inner lines.** Lines are drawn as **axis-aligned beams on the texture**, and the "UV is lined up alongside".
  "How much the UV overlaps these beams, defines how thick that line becomes". This gives jaggy-free lines at
  close-up. The cost is distorted UVs, acceptable because the surfaces carry no other texture detail.
- **Limited animation.** "we just stopped using interpolations between key frames. Every frame now is a key
  frame". The rig has about 500 bones per character, uses no simulation, and relies heavily on **scale
  animation**.
- **Per-key deformation.** "The secret, is to deform the mesh every key frame, to add Imperfection". "Limbs,
  hands, and feet get a lot of scale animation to exaggerate the perspective, and facial parts do not maintain
  natural positions." "Expressiveness over accuracy."
- **The thesis.** "All the techniques we used are actually nothing new … The X factor is the Artist's Intention."
- The handout gives **no frame-rate figure**. "On twos/threes" is our wording, not theirs.

Arc System Works' own later deck, *Guilty Gear Toon Line Control Techniques* (ASW Academy):
<https://www.docswell.com/s/ASW_Academy/5LVY67-GG-Toonline-Eng>. These channel assignments come from this
deck, not from the GDC handout **[P]**:

- The hull is expanded along the vertex normal. Line width comes from **vertex colour alpha** (0.5 default,
  1.0 = double, 0 = no line).
- Displacement is scaled by camera distance **and** `tan(FOV/2)`, so line width stays constant on screen.
- **Vertex colour B** pushes the hull away from the camera, so only the outer rim shows. They use this on hair.
- Valleys such as wrinkles, sleeve openings and the nose bridge get a low value, which removes floating lines.
- A **second set of normals, used only for the outline**, is stored in the tangent channel. Vertex colours
  cannot hold it because they do not follow bone rotation.
- Engine support table: Blender does not support multi-pass. In Blender you add a second object or a Solidify
  modifier with flipped normals instead.

### 1.2 miHoYo — Honkai Impact 3rd (Unite Tokyo 2018, Jack He)

Slides: <https://image.docswell.com/s/UnityJapan/KWLQP5-unite-tokyo-20183rd>. **[P]**, slide text only:

- Face shading: a vertex-colour mask controls diffuse intensity, to reduce diffuse shading on the shadow side
  of the face.
- Multi-channel 2D ramps for diffuse and specular.
- Expressions use **blend shapes**, with separate eye, brow and mouth sets plus an expression helper. Blend
  shapes are also used for joint correction.
- Geometry outlines need continuous vertex normals and take their width from vertex colour, with perspective
  correction. Image-space outlines use normal and depth.
- Hair: anisotropic highlights along the tangent, multi-layer, using a jitter map for strip patterns.
- Eyes: UV offset by view direction to fake refraction.

### 1.3 Genshin Impact face shadow (SDF) — community reverse-engineering only

miHoYo has published no source for this that we could find. Treat it as a well-replicated **community**
technique [S]:

- A per-face greyscale "face shadow map" stores, for each texel, the light angle (0–180° on the horizontal
  plane) at which that texel turns to shadow. At runtime the shader compares the light angle in head space
  (from the head's forward and right vectors) with the texel value. Then the nose shadow and the cheek
  triangle snap cleanly, whatever the mesh normals are.
  - <https://github.com/NoiRC256/URPSimpleGenshinShaders>
  - <https://sydianandrewchen.github.io/projects/3-stylized-facial-shadow-workflow>
- Generation: draw or render binary shadow masks at key light angles, convert each to an SDF, interpolate and
  average them into one texture [S].
- Related hair and lightmap reports (ramps keyed by lightmap alpha, specular masked by painted highlight
  shapes) are also community analysis [S]:
  - <https://bjayers.artstation.com/blog/category/5>
  - <https://adrianmendez.artstation.com/projects/wJZ4Gg>

### 1.4 Face normals from a sphere (common NPR practice)

- Head vertices get normals copied from a sphere or ellipsoid, or from a smooth proxy head. Light then falls
  on the face as on a simple ball, with no blotches.
  - Blender's **Normal Edit modifier, Radial mode, with a target object** does this directly [S, manual
    pages seen via search snippets]: <https://docs.blender.org/manual/en/latest/modeling/modifiers/normals/normal_edit.html>
  - The **Data Transfer** modifier copies custom normals from a proxy.
- The BNPR "Abnormal" guide recommends keeping the head a separate mesh and warns it "might look weird on more
  realistic 3D models" [P]: <https://bnpr.gitbook.io/bnpr/shaders/toon-shading-nbpr-abnormal-normal-sphering>

### 1.5 Blue Protocol (Bandai Namco, CEDEC 2020/2021) and Spider-Verse (Sony Imageworks)

We have only snippets here and give no specifics beyond them.

- **Blue Protocol** used sharp shadow boundaries and avoided normal maps, because DDS block noise broke the
  boundary. The face-specific method was **not** retrieved. [S]
  - <https://cgworld.jp/feature/202011-cedec2020-bluep-2.html>
  - <https://www.gamebusiness.jp/article/2021/09/13/19051.html>
- **Spider-Verse** ink lines are curves attached to animated geometry. They come either from a manual tool
  or from an ML prediction trained on artists' corrections, and are split into "acting" lines and "form"
  lines (nose bridge, chin). [S]
  - <https://www.fxguide.com/?p=246246>
  - <https://history.siggraph.org/?p=129572>

### 1.6 What makes face, hair and shoulders read right (synthesis) and what we can reproduce

| technique | why it matters | three.js (free) | Blender headless (free) |
|---|---|---|---|
| Edited / spherical head normals | removes face blotches (GGXrd's #1 face fix) [P] | compute normals per vertex from an ellipsoid fitted to the head, blended near the neck. Plain BufferGeometry code. | Normal Edit (Radial, target empty) or Data Transfer from a proxy. Scriptable by bpy. |
| Face shadow SDF map | nose shadow and cheek triangle snap like a drawing [S] | custom ShaderMaterial; head forward/right vectors as uniforms | bake masks offline in Blender (render 8–16 light angles), make the SDF in Python/numpy, use in either renderer |
| Vertex-colour threshold offset | artist-placed occlusion and shading bias [P] | `onBeforeCompile` on MeshToonMaterial or MToon | paint vertex colours by script (e.g. darken under the chin, armpit, under the bangs) |
| Shade = tint texture, not grey | anime colour design [P] | second texture or palette uniform | same |
| Inverted hull, width from vertex alpha, scaled by distance × tan(FOV/2) | line-weight control, no post-process [P] | second mesh with `side: BackSide`, vertex-shader push. Three.js' OutlineEffect is a simpler built-in variant. | Solidify (flip normals) + backface-culled material; Line Art for inner/contour lines |
| Inner lines in UV-aligned beams | crisp close-up lines [P] | works, but needs authored UVs | UV authoring is manual; low automation |
| Stepped keys + per-key bone scale | the "2D" feel in motion [P] | sample animation at 12 or 8 fps and hold. Add per-key random/designed bone scale and offset. | constant interpolation on keyframes |
| Per-character / per-shot light | best pose lighting [P] | a light vector uniform per character, animated per shot | same |
| Blend-shape expressions | real expressions without rig hacks [P, Honkai; M, VRoid files have 15 presets] | morph targets (three-vrm expressions) | shape keys |
| Anisotropic hair strip highlight | the signature anime hair sheen [P Honkai, S Genshin] | ShaderMaterial along the hair UV direction | painted texture |

Not reproducible automatically: GGXrd's per-feature hand normal edits on every model, and per-frame hand posing
by animators. These are the "artist's intention" part. We can encode defaults (sphere head normals, designed
scale curves) but not match a hand-tuned production [P, inference from the handout].

---

## 2. Legally usable anime bases and generators

Three constraints decide this for us:

1. **(a) Headless:** the customer's Claude can customise and render without a GUI.
2. **(b) Generator allowed:** the licence allows our kit to generate or modify characters from the base, and
   to ship the files in a paid product or let customers redistribute films.
3. **(c) Anime face:** the base has an anime face and proportions out of the box.

| candidate | licence (status) | redistribute in a paid kit | commercial films | (a) headless | (b) generator OK | (c) anime face |
|---|---|---|---|---|---|---|
| **VRoid beta CC0 models**: pixiv's CC0 list names HairSample_Male/Female (base models) and AvatarSample_D, E, F, G (the old beta ones) [P]. The OpenGameArt mirror also carries Base_Female/Male, Sendagaya Shino and Sakurada Fumiriya as CC0 [S, mirror only]. | **CC0**, "Copyright is waived, and there is no particular limit" [P pixiv help 4402614652569; AvatarSample_D page 360012381793: "pixiv Inc. has waived all copyright and related or neighboring rights"]. Embedded VRM meta [M]: `Base_Female.vrm` says `licenseName: CC0` (it is not the HairSample file, so its CC0 status rests on this meta plus the mirror). `AvatarSample_D.vrm` says `licenseName: Other`, with an otherLicenseUrl allowing corporate commercial use, redistribution and modification. Both inspected files come from a **third-party mirror** (OpenGameArt, re-exported from VRoid 0.14) [P]. | yes (CC0) | yes | yes: VRM = glTF. three-vrm (MIT [S]) or the Blender VRM add-on (MIT on GitHub; the Extensions platform requires GPL for bpy add-ons [S]) | **probably, but see risk R1** | rig and expressions **yes** [M]: 54 humanoid bones, 15 expression presets (a/i/u/e/o, blink L/R, joy, angry, sorrow, fun), MToon materials, spring bones; Base_Female ≈14.8k triangles, AvatarSample_D ≈34.4k. **Face quality not viewed yet** (no render made) [N]. Rest pose is a T-pose. |
| **VRoidPreset_A–Z** (current AvatarSample_A–Z; the 2024 sets reuse the names) | **not CC0**. For-profit use is allowed, but these are prohibited [P, help 4402394424089, updated 2024-12-26]: "Development of a character creation service using data contained in the sample model" and "Redistributing the .vroid or VRM file … in exchange for a fee" | **no** | yes (films are fine) | yes | **no** | yes |
| **Models a customer makes in VRoid Studio** | Preset content is pixiv's and "not CC0", licensed widely. You may sell exported models and profit from videos [P, VRoid Studio Guidelines, Wayback 2026-01-03]. But: "You cannot create an application that can generate or output 3D models … consisting of deformed or combined meshes and textures that were created in VRoid Studio" without a separate pixiv licence, except for your own personal use [P]. Terms of Use Article 11 itself was **not retrievable** (CAPTCHA; no archive) [N]. | no (it is the customer's model) | yes | **no**: VRoid Studio is a GUI app. No CLI was found [N]. | only on the customer's own model, done by the customer | yes |
| **VRoid Hub models** | per-model conditions (avatar use, violence, sexual, corporate/individual commercial, redistribution, alteration, credit) [S; developer page 403]. VRM 1.0 schema fields [P]: `avatarPermission` (onlyAuthor/onlySeparatelyLicensedPerson/everyone), `commercialUsage` (personalNonProfit/personalProfit/corporation), `creditNotation`, `allowRedistribution`, `modification` (prohibited/allowModification/allowModificationRedistribution), `allow*Usage` flags, `otherLicenseUrl`. Schema defaults are the most restrictive. | only if the model allows `corporation` + redistribution | only if the model allows it | yes | per model, usually no | yes |
| **Seed-san** (VRM Consortium sample, by VirtualCast, Inc.) | VRM Public License 1.0 [P README; PL text read from vrm.dev/licenses/1.0/pdf/en.pdf]. Embedded meta [M]: `commercialUsage: corporation`, `allowRedistribution: true`, `modification: allowModificationRedistribution`, `avatarPermission: everyone`, all `allow*Usage` flags true, **`creditNotation: required`**. PL §2(a)(1) [P]: the rights granted are those named in the License Settings, which may include redistributing, creating and redistributing Adapted Work Data. §3(a) Attribution, when required, applies to Model Use too, so films must credit it [P]. You must keep the creator name, copyright notice, licence notice and link, and mark modifications. §3(b): adaptations you redistribute must be under terms "the same as or more restrictive" [P]. No clause against generators was found [P]. | yes, with the §3(a) credit | yes, with credit in the film | yes | yes, within PL terms | yes (VRM 1.0, MToon, expressions). Looked at the official screenshot only: a clean, simple anime teen (boy) with a robot-arm prop [P image]. T-pose. |
| **MakeHuman / MPFB2** (current pipeline) | Assets **CC0**. Code: MPFB GPL(v3), MakeHuman AGPL [P license page]. "Can I sell models made with MPFB? Yes." "build a character generator of my own? By all means" [P FAQ]. | yes (assets) | yes | yes | **yes, explicitly** | **no**: realistic skull. No anime targets in the official pack index [P index]. The legacy asset repo and forum were taken offline on 2026-10-21 [P news]. |
| **Blender Studio Human Base Meshes** | CC0 [S, cgchannel / blender demo page], v1.4.1 Jan 2025 [S] | yes | yes | yes (.blend) | yes | **no**: "stylized" heads, not anime; unrigged meshes [S] |
| **Quaternius Universal Base Characters** | CC0, "Free to use in personal, educational and commercial projects" [P] | yes | yes | yes (glTF/FBX/.blend) | yes | **no**: western stylised; 6 bodies (Superhero/Regular/Teen ×2), 20 hairstyles, humanoid rig, ~13k tris [P] |
| **Kenney Animated Characters 1–3 / Retro** | CC0 [S, kenney.nl pages] | yes | yes | yes | yes | no (blocky) |
| **Girush "Base Rigged Stylized Humanoid Character (YW)"** (OpenGameArt) | CC0 [P page], "anime-inspired proportions", rigged | yes | yes | yes | yes | partly. Recent single-author upload; **provenance unverified** (could be a rip or generated) [N]. Inspect before use. |
| **Sketchfab CC0 anime** | **Inconclusive.** The API search with `license=cc0` returned 0–1 hits even for generic terms such as "base mesh", so the query probably failed rather than proving none exist [N]. Search manually in the web UI. | — | — | — | — | — |
| **CGTrader / RenderHub anime bases** | "Royalty Free" licences, usually forbidding redistribution of the files [S] | no | yes (for the buyer) | yes | no | yes |

**Blender scripting licence** (relevant whatever the base) [P]. From blender.org/about/license (Wayback 2025):
"Blender's Python API is an integral part of the software … The GNU GPL license therefore requires that such
scripts (if published) are being shared under a GPL compliant license … Your customers will receive the script
under the same license (GPL)". Art made with Blender is "your sole property".

**GPLv3** [P, gnu.org/licenses/gpl-3.0.txt]:

- §2: "You may make, run and propagate covered works that you do not convey, without conditions". Running
  MPFB on the customer's machine, installed by the customer from extensions.blender.org, creates no
  obligation for us.
- "The output from running a covered work is covered by this License only if the output, given its content,
  constitutes a covered work". MPFB output is CC0 assets plus the user's data, so it is not GPL.

---

## 3. Anatomy for stylised characters: rules we can check

Units are named in every rule.

- **HH** = head height (crown to chin).
- **HW** = head width at the eye line.
- **S** = stature.

### 3.1 Sources read

- **Loomis**, *Figure Drawing for All It's Worth* (1943), OCR text from archive.org [P]:
  - Ideal male: "Divide into eighths. Two and one third of these units will be the relative width for the male
    figure". So **2⅓ HH at the widest (deltoids)** on an 8-HH figure.
  - "The shoulders are one-sixth of the way down".
  - "space between nipples is one head unit".
  - "The waist is a little wider than one head unit".
  - "The elbows are about on a line with the navel". "The wrist drops just below the crotch". "The knees are
    just above the lower quarter".
  - The female width line is OCR-garbled. We do not quote a number.
  - The text discusses idealised figures of eight heads: "Most fashion artists stretch the figure even beyond
    eight heads, and in allegorical or heroic figures the 'superhuman' type — nine heads — may be used".
- **Bridgman**, *Constructive Anatomy* (1920), archive.org text [P]:
  - "Form is given to the shoulder by the deltoid (triangle) muscle … its apex downward and wedging into the
    outer groove of the arm, its base upward and bent around to attach to the shoulder girdle".
  - "The shoulder girdle is made up of the collar bone and a ridge of the shoulder blade, meeting".
  - "The collar bone is an S-shaped bone".
  - "Behind the inner two-thirds of the collar bone is a triangular depression between it and the trapezius".
  - "The deltoid is itself a wedge, whose apex sinks into the outer groove of the arm **half way down**".
  - The mass of the deltoid has "its long diameter sloping down and out, bevelled off at the end; its broad
    side facing up and out".
  - The shoulder blade slides over the back. The sterno-clavicular joint is "the only bony union of arm and
    shoulder with the trunk".
- **Deltoid insertion** (deltoid tuberosity): "approximately the mid-point of the lateral aspect of the shaft
  of the humerus" (Kenhub); "middle third" (Elsevier) [S]. **The brief's "~1/3 of the humerus" is not right.
  Use ≈0.5 of the humerus length from the shoulder joint (range 0.4–0.55).**
- **ANSUR II** public data (US Army 2012; 4,082 men and 1,986 women) [M]. Computed from the CSVs at
  <https://www.openlab.psu.edu/ansur2/>:

  | measure | men | women |
  |---|---|---|
  | stature | 1756 mm | 1628 mm |
  | head length | 200 mm | 190 mm |
  | head breadth | 154 mm | 148 mm |
  | biacromial breadth | 416 mm | 365 mm |
  | bideltoid breadth | 510 mm | 450 mm |
  | biacromial / head breadth | 2.69 | 2.47 |
  | bideltoid / head breadth | 3.31 | 3.05 |
  | vertex → acromion | 0.18 S | 0.18 S |
  | hand length | 0.11 S | 0.11 S |

  Cross-check: male bideltoid ÷ (S/8) = 510 / 219.5 = **2.32 ≈ Loomis's 2⅓** [M]. Female: 450 / 203.5 = 2.21.
- **Anime heads tall and face layout.**
  - Tutorials give about 4 HH for child or cute, about 6 for teen, about 7 to 8 for adults, and 7–8 for
    female anime adults [S]:
    - <https://tips.clip-studio.com/en-us/articles/7052>
    - <https://animeartacademy.artstation.com/projects/qeLrNN>
  - Eyes go "on the middle line or under it" in anime [S]:
    <https://design.tutsplus.com/tutorials/how-to-draw-anime-heads-and-faces--cms-31884>
  - Our own measurement of pixiv's CC0 VRoid bases is better than the tutorials but comes from **one
    skeleton** [M]: eye line at **0.59 HH** down from the crown, 6.9–7.0 HH tall, shoulder joints 0.93 HH
    apart.
- Assumptions used below: adult head height ≈ 215–230 mm, and joint centres ≈ 25 mm inside each acromion.
  These are not measured by ANSUR II's public file [N].

### 3.2 Concrete checks (proposed gate thresholds)

Ranges are deliberately wide. They catch "wrong", not "unstylish".

| # | check | unit | anime teen/adult | western cartoon | realistic/painterly | source |
|---|---|---|---|---|---|---|
| A1 | heads tall | HH | child 4–5, teen 6–7, adult 7–8 | 3–6 | 7–8 | [S] tutorials, [P] Loomis, [M] VRoid 6.9–7.0 |
| A2 | crown → shoulder line (acromion / joint centres) | HH | 1.25–1.45 | 1.0–1.4 | 1.25–1.45 | [P] Loomis 1.33, [M] ANSUR 0.18 S, VRoid 1.35 |
| A3 | shoulder-joint centre distance | HH | female 0.85–1.25, male 1.1–1.6 | free, but ≥ neck width + 2 × upper-arm radius | female 1.3–1.5, male 1.45–1.7 | **[N] rig-dependent; calibrate per skeleton.** VRoid 0.93 (n=1); realistic values derived from ANSUR biacromial plus the assumptions above |
| A4 | bideltoid (widest, arms down, incl. garment) / biacromial | ratio, both measured on the surface | 1.1–1.35 | 1.1–1.6 | 1.15–1.3 | [M] ANSUR 1.23 (both sexes); anime and cartoon ranges [N]. Measure in an arms-down pose, not the T/A rest. |
| A5 | garment offset at the shoulder | mm at 1.6 m scale | ≤ 6 over the acromion and deltoid top; looser below the armpit. The sleeve hangs from the acromion point. | same | same | courier: 16 mm uniform + 6 mm Solidify = fail (code read) |
| A6 | acromion corner present | silhouette | front view: the outline turns from the trapezius slope into the arm with a visible corner or change of direction (curvature peak) at ≈ joint x + 0.15–0.3 HH | — | — | [P] Bridgman |
| A7 | trapezius slope (neck base → acromion) | degrees from horizontal, front view | 10–25° | 0–30° | 15–25° | [N] heuristic, to calibrate on references |
| A8 | clavicle line | presence | two short lines (or a shading break) from the jugular notch outward and slightly upward, ending at the acromion | optional | yes | [P] Bridgman |
| A9 | deltoid insertion | fraction of humerus from the shoulder joint | 0.4–0.55 | 0.4–0.6 | 0.45–0.55 | [P] Bridgman "half way down"; [S] Kenhub |
| A10 | eye line | fraction of HH down from the crown | 0.52–0.62 (younger = lower) | 0.45–0.65 | 0.48–0.52 | [S] drawing rule 0.5; [M] VRoid 0.59 (n=1 skeleton). Anime range [N], to widen with more references. |
| A11 | head width at eyes | HW / HH | 0.75–0.95 (anime cranium + cheeks) | free | 0.62–0.72 | [M] VRoid 0.92–0.93 (includes cheeks and ears); realistic ≈0.67 = ANSUR head breadth over an assumed 225 mm HH [N] |
| A12 | eye spacing (inner corners) | eye widths | 0.8–1.2 | free | ≈1.0 | [S] Clip Studio |
| A13 | nose bottom / mouth | fraction of chin → eye-line distance (realistic: nose ≈ halfway from brow to chin) | anime: nose 0.30–0.45 up from the chin, mouth 0.15–0.30 up | free | Loomis thirds | [N] to calibrate on VRoid; [P] Loomis thirds (head book, not read) |
| A14 | hand length | fraction of stature | anime 0.09–0.11 (anime hands are usually drawn slightly small) | 0.10–0.16 | 0.105–0.115 | [M] ANSUR 0.11 |
| A15 | elbow at navel line; wrist at crotch | y-difference | within ±0.25 HH | free | ±0.15 HH | [P] Loomis |
| A16 | profile | 3/4 and profile render | jaw-to-ear line visible, chin in front of the neck, eye set back from the nose tip, no "floating face" | — | — | [P] Loomis/Bridgman practice; render-and-look gate |

Front, 3/4 and profile, for anime faces:

- The eye line stays on the same horizontal plane across all views (checked on the landmarks after rotation).
- In 3/4 view the far eye is narrower and partly hidden by the nose bridge.
- In profile the eye is a "<" or triangle set back from the nose tip, the mouth sits close under the nose, and
  the chin is small and angled.

Anime simplifies the shoulder but does not break it. It keeps three marks:

- the trapezius slope;
- the acromion corner, where the sleeve seam starts;
- one or two clavicle strokes.

It drops the deltoid bulge on slim characters. The courier failed all three.

---

## 4. Recommendation

### 4.1 The 3D path (modern anime, action, any shot with camera moves)

**Step one: the pilot render in risk R7.** It tests faces and arms-down shoulders before any build-out.

**Base.** Switch from MPFB to the **VRoid beta CC0 set**: HairSample_Male/Female bases and AvatarSample_D–G.

- Download from pixiv's own VRoid Hub pages where possible, otherwise from the OpenGameArt mirror. Check the
  embedded meta yourself; we found `CC0` and `Other` [M].
- Keep **Seed-san** as a second, VRM 1.0 base. It allows corporate use and modification-redistribution with
  credit required [M].
- Keep MPFB only for realistic and painterly adults, where its anatomy is an asset.

**Customisation that the customer's Claude can do headlessly**, all on glTF/VRM, in three.js or Blender
background mode:

- colours and palettes (material colours, tint/shade texture);
- hair from a hair library we author once (start from the CC0 HairSample meshes);
- outfits authored as separate meshes. Do not use body shells offset along normals (check A5);
- expressions through the 15 VRM presets plus our own extra blend shapes;
- proportions through bone scale within the ranges of section 3, re-checked after each change;
- motion through mocap retargeted to the VRM humanoid (54 bones) [M].

**Rendering.** Our toon shader, or three-vrm MToon (MIT [S]) extended with the GGXrd and Honkai techniques:

1. sphere/ellipsoid head normals;
2. a **face SDF shadow map** baked once per base head;
3. vertex-colour threshold offsets;
4. tint-texture shade colour;
5. an inverted hull with width from vertex alpha, scaled by distance × tan(FOV/2), plus a separate outline
   normal set;
6. a per-character light vector;
7. stepped keys (12 or 8 fps holds) with designed per-key bone scale.

**Checks.**

- A1–A16 run on landmarks computed from the bones and mesh. The VRM humanoid names make this robust.
- A turnaround + 3/4 + profile + expression sheet is rendered and gated by eye, as the current design gate does.

**Cost (rough, for one engineer working with Claude).**

| work | estimate |
|---|---|
| VRM load/pose/expression/retarget pipeline in the kit | 3–5 days |
| shader upgrade (normals, SDF bake + shader, hull, vertex-colour thresholds, stepped keys) | 5–8 days |
| anatomy check module + sheet | 2–3 days |
| hair/outfit library | 1–2 days per item family (5 hairstyles, 5 outfits ≈ 2–3 weeks) |
| first convincing character | ≈ 3–4 weeks of work in total |

**Quality ceiling (honest).** "Good VRoid/VTuber-grade anime": clean faces, correct proportions, readable
expressions, stable lines. It will still read as 3D in fast rotations, and it will not reach GGXrd or Genshin
cut-scene quality. Those depend on hand-edited normals per feature, per-shot lights and per-frame posing by
artists [P handout]. Expect roughly the "anime-styled indie game" level, which is far above the current
courier.

### 4.2 The 2D path (80s cel anime, storybook; often also flat western cartoon)

For these styles, a **2D layered-parts rig drawn once per character will beat 3D-toon**. 80s cel is flat
paint, a hard single shadow, limited animation and drawn turnarounds, not rotations. A 3D model's continuous
perspective is exactly what GGXrd says betrays 3D ("If a part of a 3D model moves through the perspective
perfectly maintaining its shape, the human brain instantly recognizes it as a rigid 3D object") [P].

How a code agent can produce it:

1. **Design in vectors from construction rules.** Claude writes SVG paths per part (head, hair front, hair
   back, eyes as layered whites, iris and highlight, brows, mouth shapes, torso, upper arm, forearm, hand
   poses, legs). Head paths are built from Loomis construction: a circle plus jaw, with the eye line at the A10
   value. Proportions follow section 3.
2. **Draw each view.** There are 4–5 discrete views: front, 3/4, profile, back, and optionally 3/4 back. Each
   is drawn separately, as an animator's model sheet does. Run checks A1–A16 per view on the path landmarks.
3. **Rig with our own code.** Triangulate each SVG part (three.js `SVGLoader` + `ShapeGeometry`, MIT), skin it
   to a 2D bone hierarchy (`SkinnedMesh` with z-locked bones), and add a few mesh-deform handles for squash,
   cheek and hair sway. Mouth shapes, eye blinks and view changes are part swaps on held frames (limited
   animation).
4. **Render** with flat fills, one hard shadow shape per part (authored or offset-clipped), and a variable-width
   ink stroke. For storybook, add paper and watercolour texture in the compositor.

Third-party 2D tools are not a good fit for headless commercial use:

- **Live2D Cubism**: the editor is a GUI. Videos exported from the editor need no SDK contract [S]. SDK use is
  exempt for businesses under ¥10M revenue, with exceptions [S].
- **Spine**: users of software built on the runtimes need their own Spine licence [S].
- **Inochi2D**: reported BSD-2 [S, not checked against the LICENSE file], but authoring is in a GUI editor.

Our own minimal rig avoids all three.

**Cost.**

- 2D rig runtime + part-swap system: 7–12 days.
- Per character, a model sheet with 4–5 views + mouth/eye sets: 1–3 days of Claude iterations with owner
  review.

**Ceiling.** Very high for 80s cel and storybook. Hand-designed flat art at real-anime quality is reachable,
because there is no rendering gap. It is weak for continuous camera orbits and complex 3D action.

### 4.3 Per style

| style | path |
|---|---|
| 80s cel anime | 2D rig (3D only for vehicles and props, rendered toon and stepped) |
| modern anime | 3D VRM base + shader stack |
| western cartoon | 2D rig for TV-flat looks; 3D (Quaternius/Kenney/MPFB "cartoon" + toon) for Pixar-like looks |
| storybook | 2D rig |
| painterly | MPFB or VRM 3D with a painterly post-process for moving cameras; 2D for still-camera scenes |

### 4.4 Risks

- **R1 — VRoid "character creation tool" clause.** The VRoid Studio Guidelines forbid apps that "generate or
  output 3D models … consisting of deformed or combined meshes and textures that were created in VRoid Studio"
  without a pixiv licence [P].
  - Whether this reaches the **CC0-waived** beta files is not settled. CC0 says "no particular limit". The
    Terms of Use (Article 11) could not be read [N].
  - The newer VRoidPreset_A–Z sets explicitly ban character-creation services and paid redistribution [P].
    **Never ship or customise the A–Z sets.**
  - **Action:** ask pixiv for written confirmation that a commercial kit may ship and customise the CC0 beta
    models. Until then, Seed-san (credit required) and MPFB (explicit "build a character generator … By all
    means" [P]) are the safe fallbacks.
- **R2 — provenance.** Our inspected CC0 VRoid files come from a third-party mirror [P].
  - pixiv-hosted downloads are cleaner proof, but downloading from VRoid Hub means accepting the VRoid Hub
    Terms of Use, which we could not read (CAPTCHA) [N].
  - Either way, keep the help-page proofs (URLs plus archived copies) in `kit/three/CHARACTERS.md`.
- **R7 — shoulders on a VRM base are untested.** VRoid and Seed-san rest in a T-pose. Bringing the arms down
  is a ~80° shoulder rotation under plain linear skinning, which can collapse or pinch the deltoid. That is
  the same area the owner rejected.
  - **Step one of the 3D path is a pilot:** load Base_Female and Seed-san in three-vrm, pose arms down and
    arms forward, render front/3/4/profile with the face SDF and sphere normals, and gate on A2–A9.
  - If the pinch shows, add corrective blend shapes or helper bones (Honkai used blend shapes for joint
    correction [P]).
- **R3 — Blender scripts and GPL.** blender.org states that published scripts using bpy must be shared under
  a GPL-compliant licence [P]. `kit/blender/*.py` uses bpy and ships under PolyForm Noncommercial. That is a
  conflict if Blender's reading holds. It is a disputed legal area [S].
  - **Action:** either license the bpy scripts as GPL (art output stays the user's) or get legal advice. This
    is separate from MPFB itself, which is fine because the customer installs and runs it (GPLv3 §2) [P].
- **R4 — MakeHuman infrastructure.** The forum and asset repo went offline on 2026-10-21. Only the static site
  with asset packs and GitHub remain [P]. Mirror the CC0 packs we use (allowed by CC0).
- **R5 — VRoid Hub models.** Per-model licences default to the most restrictive values (schema defaults)
  [P]. Do not let a customer's Claude pull arbitrary Hub models into commercial films without reading the
  embedded meta. Fail closed unless `commercialUsage` is `corporation` (or `personalProfit` for individuals)
  and the other flags fit.
- **R6 — Quality.** Even on a good base, faces break again if automatic normals or uniform garment offsets
  creep back in. Make A5, A10 and A11 plus the "sphere head normals on" flag hard gates.

---

## Sources

Primary, fetched:

- Guilty Gear Xrd GDC 2015 handout (Motomura): <https://www.ggxrd.com/Motomura_Junya_GuiltyGearXrd.pdf>
  (Wayback copy: <https://web.archive.org/web/2016id_/http://www.ggxrd.com/Motomura_Junya_GuiltyGearXrd.pdf>)
- GDC Vault talk page: <https://gdcvault.com/play/1022031/GuiltyGearXrd-s-Art-Style-The>
- ASW Academy, Guilty Gear Toon Line Control Techniques: <https://www.docswell.com/s/ASW_Academy/5LVY67-GG-Toonline-Eng>
- Honkai Impact 3rd, Unite Tokyo 2018 slides: <https://image.docswell.com/s/UnityJapan/KWLQP5-unite-tokyo-20183rd>
- BNPR sphere normals: <https://bnpr.gitbook.io/bnpr/shaders/toon-shading-nbpr-abnormal-normal-sphering>
- VRoid Studio Guidelines (Wayback 2026-01-03): <https://vroid.com/en/studio/guidelines>
- pixiv VRoid sample model conditions: <https://vroid.pixiv.help/hc/en-us/articles/4402614652569>,
  <https://vroid.pixiv.help/hc/en-us/articles/360012381793> (AvatarSample_D, CC0),
  <https://vroid.pixiv.help/hc/en-us/articles/4402394424089> (VRoidPreset_A–Z)
- VRoid news, preset avatars A–Z: <https://vroid.com/en/news/331gGTRqNMtXSucMr0tXc8>
- OpenGameArt mirror of the VRoid CC0 models: <https://opengameart.org/content/vroid-studio-cc0-models>
- VRM 1.0 meta schema: <https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/schema/VRMC_vrm.meta.schema.json>
- Seed-san: <https://github.com/vrm-c/vrm-specification/tree/master/samples/Seed-san>
- VRM Public License 1.0: <https://vrm.dev/en/licenses/1.0/> (text read from <https://vrm.dev/licenses/1.0/pdf/en.pdf>)
- MakeHuman licence: <https://static.makehumancommunity.org/about/license.html>
- MPFB FAQ: <https://static.makehumancommunity.org/mpfb/faq/can_i_sell_models.html>,
  <https://static.makehumancommunity.org/mpfb/faq/build_other_chargen.html>,
  <https://static.makehumancommunity.org/mpfb/faq/use_in_closed_source.html>
- MakeHuman asset pack index: <https://static.makehumancommunity.org/assets/assetpacks/index.html>
- MakeHuman community services shut down: <https://static.makehumancommunity.org/news/2026-10-21-community-site-shut-down.html>
- Quaternius Universal Base Characters: <https://quaternius.com/packs/universalbasecharacters.html>
- Girush base character (CC0): <https://opengameart.org/content/base-rigged-stylized-humanoid-character-yw>
- Blender licence (Wayback 2025): <https://www.blender.org/about/license/>
- Blender FAQ: <https://www.blender.org/support/faq/>
- Blender manual, licence page: <https://docs.blender.org/manual/en/latest/getting_started/about/license.html>
- GPLv3: <https://www.gnu.org/licenses/gpl-3.0.txt>
- Loomis, *Figure Drawing for All It's Worth*: <https://archive.org/download/livros-andrew-loomis/>
- Bridgman, *Constructive Anatomy*: <https://archive.org/details/cu31924014504371>
- ANSUR II: <https://www.openlab.psu.edu/ansur2/>

Snippet or secondary only:

- Genshin face SDF: <https://github.com/NoiRC256/URPSimpleGenshinShaders>,
  <https://sydianandrewchen.github.io/projects/3-stylized-facial-shadow-workflow>,
  <https://bjayers.artstation.com/blog/category/5>, <https://adrianmendez.artstation.com/projects/wJZ4Gg>
- Blue Protocol: <https://cgworld.jp/feature/202011-cedec2020-bluep-2.html>,
  <https://www.gamebusiness.jp/article/2021/09/13/19051.html>
- Spider-Verse lines: <https://www.fxguide.com/?p=246246>, <https://history.siggraph.org/?p=129572>
- Deltoid tuberosity: <https://www.kenhub.com/en/library/anatomy/deltoid-tuberosity>
- Anime proportions: <https://tips.clip-studio.com/en-us/articles/7052>,
  <https://animeartacademy.artstation.com/projects/qeLrNN>,
  <https://design.tutsplus.com/tutorials/how-to-draw-anime-heads-and-faces--cms-31884>
- Proko on Loomis: <https://www.proko.com/course-lesson/human-proportions-idealistic-figures/notes>
- Blender Human Base Meshes: <https://www.cgchannel.com/2023/06/download-blender-studios-free-human-base-meshes/>
- Kenney: <https://kenney.nl/assets/animated-characters-2>
- three-vrm (MIT): <https://github.com/pixiv/three-vrm>
- VRM Add-on for Blender: <https://extensions.blender.org/add-ons/vrm/>
- Live2D licences: <https://www.live2d.com/en/sdk/license/>
- Spine runtimes licence: <https://github.com/EsotericSoftware/spine-runtimes>
- Inochi2D: <https://github.com/Inochi2D>
- Blender Normal Edit modifier: <https://docs.blender.org/manual/en/latest/modeling/modifiers/normals/normal_edit.html>
- Blender add-on GPL discussion: <https://projects.blender.org/blender/blender-manual/issues/104850>

Measurement scripts (session scratchpad, not part of the repo): `vrminfo.py`, `measure.py`.

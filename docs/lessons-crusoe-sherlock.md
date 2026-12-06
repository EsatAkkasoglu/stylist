# Lessons from robinson-crusoe and hd2d-roman (Sherlock) for Stylist characters

Date: 2026-12-01. Sources read (read only, nothing changed there): `robinson-crusoe/char/CONTRACT.md` (v1 → v1.23),
`robinson-crusoe/preprod/CHARACTER_STANDARD.md`, `robinson-crusoe/char/{painter,grasp,temporal,rig}.js`,
`robinson-crusoe/blender/char/build_crusoe.py` (`gshell`), `hd2d-roman/{STYLE,CAST,BRIEF}.md`, `hd2d-roman/film/cast_*.js`,
`face_guard.js`, `visemes.js`, `px.js`, `preprod/p1a/{BACKHEAD_METHOD,GRASP_RIG,IK_KAVRAMA_TEKNIK,FLICKER,LIPSYNC,AUDIT}.md`,
`preprod/p1a/user_feedback/`. Paths below are relative to each project root. The Crusoe sources were read directly; most
hd2d-roman line references come from a read-only digest by a helper agent, of which `cast_gest.js` 140, `cast_bust.js`
682 and 1643–1647, `BACKHEAD_METHOD.md` (scores) and `grasp_pixelize.py:50` were re-checked by hand.

> **Özet (TR).** Crusoe ve Sherlock'ta karakteri "doğru" yapan şey çizim değil, kurallardı: (1) hacim ve ağırlık tek bir
> kaynaktan gelir (Crusoe: MPFB gövdesi; giysiler gövdenin ağırlıklarını taşıyan ofset kabuklar, dirsek/omuz düzeltici
> şekilleri açıyla sürülür); (2) ton, SABİT eşikli tek bir ışık kuralıdır, kare başına normalize edilmez; (3) saç tek kütle
> değil, tek bir tepe noktasından inen ayrı tutamlardır ("kask saç" iki projede de ilk başarısızlıktı); (4) el doğal oranda,
> rahat el açık ve kademeli kıvrık, başparmak işaret parmağının yanında; yumruk "pençe", kapalı siluet "kaşık" okunur;
> (5) her düzeltme ölçülen bir kapıyla kilitlenir. Kiko v3 bu kuralların hiçbirini kullanmıyordu: gölge, siluetin kaydırılmış
> kopyasıydı (hacim yok), saç tek kütleydi, el gevşek yumruktu, kol oranı kafa sayısıyla ölçeklenmiyordu.
> Karar (sahibin yönlendirmesiyle): 2D stiller için 3D gövde YOK; bu dersler 2D çizim zanaatına taşındı
> (`kit/motion/cel_char.js`). 3D gövde + boyacı yolu yalnızca 3D ve 3D'den piksel stiller için kitte duruyor.
> Pilot: `films/cel-anime-80s/lookdev/kiko_model_sheet_v4.png`.

## 1. What made those characters look right

### 1.1 Volume and weights come from one body, never from per-view drawing
- **Crusoe.** One MPFB body (CC0) is the ground truth; every view, tier and pose is painted from it
  (`CHARACTER_STANDARD.md` §2 "RPX-F"). Proportion changes are a *morph of the body* (head ×1.45, bone lengths shortened
  along their axes, limb girth scaled perpendicular to the bone so joints do not move: `CONTRACT.md` §9.1).
- **Garments are offset shells of the body faces** and copy the weights of the body vertex they grow from, so cloth and
  skin deform identically (`CONTRACT.md` §11.1, `build_crusoe.py` `gshell`). The shell is Taubin-smoothed so pecs and toes
  do not read through, pushed back to ≥ 70 % of its thickness, rims thickened by topological ring, open edges walled back into
  the skin, and the skin under the garments deleted (§11.1).
- **Correctives, not luck.** 12 shape keys `cor_*` (knee, elbow, hip flexion, shoulder abduction/flexion/down) driven by
  bone angles, never keyed (§5, §11.2–11.3; shoulder keys share one correction by angular closeness so a raise is never
  corrected twice). They only act on the inside of a bend; applied on the armpit side DQS "swung the lats out into wings"
  (§11.2).
- **Twist bones** for the forearm with a driver (half the hand's twist), so a turned wrist keeps its radius (§22.1:
  radius 0.95 vs 0.81 undriven, 0.62 with the sign flipped).
- **Sherlock (2D) got mass from a body model too, just smaller**: a trunk polygon round a curved spine with an S-curved
  back, per-character `BODY` width tables, soft knees and a split lean (`cast_fig.js` 386–470, `trunkProfile` 631–637,
  `cast_looks.js` 10–25, `STAND_SOFT` 319).

### 1.2 Tone: one fixed rule, never per frame
- Half-Lambert on a FIXED camera-space key (−.45, .6, .66) with global thresholds (.30/.54/.78/.94 for 5 tones),
  "never normalised per frame or per tile", skin never dithered (`CONTRACT.md` §4; same table `SKIN_TH` in
  `hd2d-roman/blender/grasp_pixelize.py:50`).
- **Designed normals**: the GLB carries posterised plane normals for brow/nose/cheek/jaw planes; the painter must not
  recompute them (§9.3). For hair and cloth the normal is blended with a *volume normal* (skull sphere / bone capsule;
  one torso capsule for the trunk) before lighting: `n = (1−k)·N + k·N_vol`, k = hair .5, jacket .85 … skin 0 (§10.2, §13.7).
  Reason given: the stored fur normals painted stripes and a dark crotch box.
- Tone islands below a size merge; a 3×3 mode filter cleans band edges (§10.1, §13.7).
- Sherlock: fixed hand-picked ramps per material, dither only near step boundaries and never on small or moving parts
  (`px.js` `ramp` 62, `cast_bust.js` `hardRamp` 1572).

### 1.3 Hair
- Both projects' first hair failed the same way: a smooth mass = **"egg head, helmet hair"**
  (`BACKHEAD_METHOD.md` table: runtime mesh scored 4.2; `CHARACTER_STANDARD.md` §7.5).
- Sherlock's fixes: locks laid **as meridians toward one pole** so they never cross and never form a star at the crown
  (`cast_bust.js` `lockAt` 1643–1647), a U-shaped nape and a hairline round the ear, lock tones with a dark seam on one
  side, "never per-pixel noise (that read as curls)" (`combTone` 682–689); back heads finally from a mesh-guided bake
  with hard tones (BACKHEAD "Method C", 7.3/10).
- Crusoe: chunky tufts, back hair tucked under the cap and weighted like the flap so it moves with it (§26), tufts wholly
  behind the head collapsed (§27).

### 1.4 Hands (the longest fight in both projects)
- **Natural proportion.** The ×1.4 "sprite" hand was retired: palm/forearm = MPFB's 0.421 (§24); fingers slimmed per
  phalanx (§25). The user asked for "the ready MPFB hand in natural proportion, like the Sherlock insert hands".
- **Relaxed hand, after four rejected rounds**: v1.6 "a claw at C" (thumb + hooked index framed a "C"); v1.7 3×3 closing →
  "a spoon"; v1.8b opposed thumb + curled index closed a ring with a dark hole; final v1.13 = open, graded curl (index least),
  no fingertip hook, thumb out of opposition (`grasp.js:44` `RELAXED`, `CONTRACT.md` §15.1, §16, §21.2).
- **Finger legibility in the painter**: per-pixel digit ids; separation lines between different fingers two tone steps
  darker; slits stay real gaps, only enclosed pinholes are filled (§16.1, §16.6, `painter.js` `HANDRULE` 66).
- **Grasp by contact**: phalanges lock where they touch the prop, bisected to a 0.3–2 mm gap; ROM table; fingers adduct
  toward the middle finger so the hand reads as one soft mass (§12.4). Sherlock's grasp rig: swing–twist so pronation goes on
  the forearm and the wrist never candy-wraps; DIP ≈ 2/3 PIP; oblique hinges so a fist converges (`GRASP_RIG.md`,
  `IK_KAVRAMA_TEKNIK.md`).
- **Hands that live**: wrist lag behind the forearm, curl levels by speed with hysteresis, grip ramps relaxed → half → open →
  wrap (`rig.js` `HAND_MOTION`, §16.3); Sherlock: fingers change one after another, a held hand flexes slightly
  (`cast_gest.js` `lerpHand` 140–147, `flexHand` 151–154), arms blend in joint space (`lerpArmJ` 160–181).
- **Arm–hand–voice coupling**: gestures land on stressed syllables, settle at phrase ends, arms come down in pauses
  (`cast_gest.js` `voiceShape`/`planSpan`/`poseFromPlan` 225–294); rest is arms down, after an audit found 86–100 % of speech
  spent in chest poses (`CAST.md` 308–339).

### 1.5 Faces
- Jaw opens about the TMJ, not near the chin (§2, §9.2); visemes Rhubarb X, A–H with a 1-frame lead and 2-frame A closure
  (`visemes.js`, `LIPSYNC.md`); every pair of mouth shapes differs by ≥ 4 texels (§5 acceptance).
- Eyes: the iris snaps to whole pixels, lash line in ink, a darker far eye; "looking down read as looking up" was fixed by
  lowering the lid, not the iris (`cast_bust.js` 779–791).
- `face_guard.js` is not a drawing rule: it keeps faces in focus (DOF/tilt-shift ≤ 0.9 px blur on faces).

### 1.6 Temporal stability
- Every frame a pure function of (pose, view, tier); no previous-frame state in `paint()` (§13).
- Whole-pixel snap of the figure and the head group; contact-locked hands/feet snap on the cell grid (§13.1).
- Per-bone deadband: hold a bone's orientation until it would move > 1 px (§13.2).
- Freeze-time temporal pass: runs of ≤ 2 ticks of a tone/contour flanked by one value take that value; faces exempt
  (`temporal.js` `stabilise`, §14.2). Walking driven by distance, not time (Sherlock `walkFrame`, `cast.js` 40–46).

### 1.7 Validators
- `final_check.mjs` / `validate_final.py`: ROM per tick, sole slip ≤ 1 mm, lock error ≤ 2 mm, hand/forearm clearance
  ≥ 10 mm from hip, thigh and torso on the skinned mesh, rail/rung penetration, finger step ≤ 35 mm/tick, wrist speed
  ≤ 700°/s (§14.9, §15.3, §21.7, §23.5). A ray-parity penetration gate in the Blender route (§31.3) with a positive control.
- Sherlock's real gates were frame probes P1–P20 (`PROBES.md` 49–74), cast sheets old-beside-new, and sign-off by the owner.

## 2. Failures and how each was fixed

| Failure | Fix | Where |
|---|---|---|
| Balloon garment (uniform normal offset) | ease by region, Taubin + push-back, rims, walls, skin deleted under | Crusoe §11.1; our courier `research-anime-characters.md` §0.1 |
| Knee through the skirt in a squat | skirt pivots about the hip joint, capsule push, re-trained `cor_hipflex` | §12.2, §22.3 |
| Stripes and a "dark crotch box" on fur | volume-normal blend per zone | §10.2 |
| Hands "claw" → "spoon" → ring hole | open graded relaxed preset, real slits, finger lines | §15–16, §21.2 |
| Hands too big ("a glove") | natural MPFB proportion, slimmer phalanges | §24, §25 |
| Back hair visible through the cap / helmet hair | tucked, weighted to the flap; meridian locks; mesh-guided bake | §26–27; `BACKHEAD_METHOD.md` |
| Flicker of tones and edges | fixed thresholds, pixel snap, deadband, temporal hold | §4, §13, §14 |
| Arms through the coat in walks | true point-to-triangle clearance + per-tick calibration loop | §15.3 |
| Thumb popping between frames | warm start + temporal validator; `FINGER_STEP` | `GRASP_RIG.md` r3; §28.4 |
| Hands on the chest for most of speech | arms-down rest, voice-driven gesture planner | `CAST.md` 308–339 |
| Neck missing / jaw melting into neck | neck capsule 35–45 % of the head, chin–throat dark edge | `CAST.md` R-A1/R-A4 |

## 3. Why our cel_char v3 looked worse (code, not taste)

- **Flat bodies**: every part's shadow was the part's own outline filled in shade and the fill redrawn offset toward the
  light (`draw()`: `fillPolys(shade)` then `fillPolys(fill, mul(Lt, −shadeD))`). That is a constant-width rim, the same on a
  thigh and a cuff, and it never moves as the limb turns: the opposite of §1.2's fixed-threshold rule on a real normal.
- **Helmet hair**: one closed mass per view plus a fringe shape (`hairParts` v3), 2–3 strand lines; the back view was one
  dome with a whorl. Exactly the failure in §1.3.
- **Stiff hands**: the relaxed hand was a loose fist (MCP 32–56°, PIP 42–62°), i.e. Crusoe's rejected "claw" (§1.4).
- **Wrong weights**: limbs were two tapered tubes joined by caps; no corrective at the elbow, sleeves did not respond to the
  bend; and a heads change only stretched the torso, so arms and legs kept their length (A15 failed at 6.5 heads).

## 4. Architecture decision

**For 2D character styles (80s cel, cartoon, storybook): no 3D body.** Owner direction (2026-12-01), and it agrees with
`research-anime-characters.md` §4.2: a drawn model sheet beats 3D-toon for these looks. The Crusoe/Sherlock rules are
moved into the drawing instead:

| Lesson | Now in `kit/motion/cel_char.js` |
|---|---|
| fixed-threshold tone on a real normal | `formShade` / `FORM_TH`: each limb, sleeve, trouser leg and the trunk is a cylinder with its own radius profile; the terminator is where cos φ·Lₙ + sin φ·L_z = th; one hard shadow shape that follows the taper and moves as the part turns |
| meridian locks, no helmet | hair = 30 locks laid on one 3D skull from one crown pole and turned by the view's yaw (one design in all four views); each lock has its own shadow and a highlight band broken lock by lock; side locks sweep back to the ear so the face stays clear in profile; a cap under the roots; the outline skips the roots (no crown star); an alice band on the same 3D head |
| correctives by angle | elbow: the flexed side of upper arm, forearm and sleeve bulges with the bend |
| proportion morph of the whole body | a heads change scales torso, legs and arms together (A15 holds) |
| relaxed hand | `ANIME_REST` modelled on Crusoe `RELAXED` (open, graded curl index 14/18° … little finger 28/36°, thumb beside the index), drawn by `hand.js`; anime hands stay ~10 % under natural size (palm ≈ 0.37 of the forearm at 6.5 heads vs the natural 0.42) |
| overlapping action (also from the owner's SVG + GSAP study) | `exprChange(from, to, t)`: brows, eyes, mouth, blush on staggered clocks with a Back ease, on twos. Not yet: hair, chin and face-shadow parts of an expression change, and a hand-change stagger (`lerpHand`/`flexHand` are not ported) |
| validators | `checkAnatomy` A1–A16 kept; new tests lock the lessons (`test/test_cel_char.mjs` §7–11) |

**For 3D and pixel-from-3D styles: the 3D body stays the ground truth** (Crusoe's architecture, generic):
`kit/blender/human_build.py` (MPFB CC0 body; new fitted `garments` with ease profiles, Taubin, bands, layer order and skin
deletion; `bob` hair as locks; `alice_band`; drawn-face fixes `close_mouth`, `lower_face`) → `kit/blender/pose_dump.py`
(poses with `hand_pose.py` arm IK and grips; writes posed geometry with volume normals) → `kit/render/char_paint.js`
(rasteriser, fixed thresholds, volume-normal blend, island merge, mode filter, silhouette/occlusion/zone/finger lines,
cast shadows, a drawn anime face on the head's skin only). Tested headless on a synthetic mesh (`test/test_char_paint.mjs`)
and end to end in Blender (`test/test_human.py`: garments, bob, alice band, `pose_dump` with a cylinder grip). A Kiko run of
this route during the study showed right weights, hands and back view; per the owner it is not the 2D pilot and was not kept.

Not ported (character-specific or not needed for sheets): crusoe.glb/clips.glb, the clip build, contact locks, the
temporal pass (`temporal.js`; needed only when frozen sprite sequences flicker), Sherlock palettes and gesture pools.

### Licences
- MPFB **assets** (base mesh, targets, rigs) are CC0; MPFB **code** is GPL-3 and is installed in the user's Blender, never
  copied here. `kit/blender/*.py` import `bpy`/MPFB at run time; Blender's view is that a published script using bpy
  should be GPL-compatible. Keep them as separate programs that talk to the JS kit **only through files** (`.blend`,
  `*.posed.json`); flag them in the licence review. Our kit stays PolyForm Noncommercial.
- Only CC0 MPFB packs are used; the garments and hair of the 3D route are generated by our code, not third-party assets
  (several installed hair/clothes packs carry no licence line in their `.mhclo`, so they are not used).
- Study refs (`stylist-lab/refs-kling`, `refs-css`) were looked at for proportions and techniques only, never traced or shipped.

## 5. Pilot result (honest)

`films/cel-anime-80s/lookdev/kiko_model_sheet_v4.png` (source: `lookdev/kiko_v4/`), against v3:
- **Hair**: clearly better. Layered locks with lock lines and per-lock shadows; the back view reads as a bob, not a helmet;
  the profile shows the face. Still: the highlight is a row of rectangles and the locks are straight and even (stiff);
  next step is S-curves, varied widths and a curved highlight shape per lock.
- **Volume/weights**: better. One form shadow per limb and on the trunk; arms and legs keep their taper; proportions agree
  at 6.5 heads (A1–A16 pass). Trousers and legs are still straight tubes, and the jacket has no fold logic beyond the elbow.
- **Hands**: better. Open relaxed hands in natural size with separated fingers instead of fists; they read a little long
  and limp at sheet scale.
- **Back view**: better: a bob of locks instead of a dome, the band correctly hidden from behind; otherwise as plain as v3
  (the pockets and yoke were already there).
- **Faces**: same construction as v3; the brows now read through the fringe (worried reads as worried). The 3/4 jaw line is
  still awkward.
- **Design deltas from v3**: 6.5 heads instead of 7 (from the reference proportions), an alice band instead of the tied band
  (as in the references), the cyan night rim off on the sheet, trousers a little looser.

## 6. Round 2 (owner review of v4: "clothing hasn't worked at all", hands too long) → `kiko_model_sheet_v5.png`

Clothing in `cel_char.js` now follows the Crusoe garment logic in 2D (and the study refs' fold logic):
- the top is its own shape over the body: ease that grows downward from the shoulder contact; a blouson puffs out and
  overhangs a narrower rib band in soft scallops (`top.puff`, `top.bandH`); a dropped shoulder seam on the sleeve; a standing
  shirt collar (`collar: "shirt"`) with a collar stand behind the neck; the open front shows its thickness (facing);
- sleeves stand off the arm toward the elbow (`top.sleeveEase`), hang wider than the wrist and gather in waves above the cuff;
  the inner elbow compresses into diamonds with the bend, the outer elbow stretches into a tension fold; a raised arm fans
  armpit folds along the sleeve and lifts the jacket hem on its side with a diagonal pull across the body (`top.lift`);
- trousers: hip and seat volume, cloth falling straight from the thigh past the knee (no calf shape), tension folds from the
  crotch, a soft knee break, hem stacking, a rolled cuff in the lining colour (`pal.lining`); the core shadow on cloth is
  narrower and wavy (`formShade` `th`, `wave`), and every fold is a FLAT shade shape (`foldTri`, `foldDiamond`), never a
  scratch line.
Hands: `HAND_LOOK` per family (anime: fingers ×0.74, palm ×1.14, tapered tips, no slimming) with a softer graded rest curl;
`hand.js` `pose()` takes `fingers`, `palmW`, `taper`. A14 still measured on the hand as drawn.
Still weak: folds are generic per garment kind (not simulated), the action poses' folds are small at sheet scale, and the
side view's relaxed hand still separates its fingers a little.

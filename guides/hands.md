# Hands: posed by anatomy, closed by contact, shaded so they are not plastic

Read this whenever a shot shows a hand close up, or a hand that holds, writes, presses, points or picks something up.
Viewers forgive a simple face long before a wrong hand: a hand built from smooth capsules, fingers that bend
sideways, a thumb that does not oppose, or a grip that floats or sinks into the object reads at once as cheap.
The style still decides the look (a 1950s toon may have four fingers and two tones); this guide decides that the
hand is a hand inside that look.

Kit: `motion/hand.js` (canvas / three.js: skeleton, limits, grips, contact, validator, toned renderer) and
`blender/hand_pose.py` (the same rules on a Blender rig with finger bones; `blender/character_blockout.py` builds
those bones with `"fingers": 5`). Get them with `get_kit`.

## 1. Pose: the anatomy is a set of numbers, never a drawing

Every pose is written as joint angles in degrees and **clamped** before it is drawn. No free per-frame drawing of
fingers, no free angles per joint.

| Joint | Range | Rule |
|---|---|---|
| Finger MCP (knuckle) | −10 … 90° | no hyperextension while loaded |
| Finger abduction | index −15…20, middle/ring ±12, little −12…15 | shrinks to ~0 as the MCP flexes to 90 |
| PIP (middle joint) | 0 … 110° | |
| DIP (end joint) | 0 … 80° | **coupled: DIP ≈ k·PIP, k 0.57–0.77 (≈ 2/3)**; a pressing pad may flatten it to −10…k·PIP |
| Never | | PIP under 10° with DIP over 20° (reads as a broken finger) |
| Thumb CMC | palmar abduction 0–55, flexion −25…50 | two hinges ~87° apart; roll follows: 0.25·(abduction + flexion) |
| Thumb MCP / IP | 0–60 / −5…80 | IP ≈ 7/5 of MCP when free |
| Wrist | flex −70…75, deviation −20…30 | the forearm takes the twist (pro/supination ±80), never the wrist |

- **Fingers converge.** The finger hinges are slightly oblique (more toward the little finger), so in a fist the
  fingertips gather toward the base of the thumb and the nails do not sit parallel. Test it: full fist, the tips
  meet within ~15 mm.
- **The metacarpals fan** about 18° from a point inside the wrist; the knuckle line is an arc, the palm is wider at
  the knuckles than at the wrist, the thenar mound bulges under the thumb.
- **A relaxed hand is a cascade**: flexion grows from index to little finger (MCP/PIP/DIP about 15/25/10 index …
  30/40/18 little). Fingers that are not holding anything take this cascade, never a straight row or a copy of the
  holding finger.
- **Opposition is not one axis**: the thumb pad faces the finger pad (normals within 30° of opposite) through CMC
  abduction + flexion + its coupled roll, then MCP and IP.

## 2. Grip: pick the type, then close by contact

| Grip | For | Contact |
|---|---|---|
| tripod (dynamic) | pen, quill, brush, chopstick | thumb pad + index pad + side of the middle finger; ring/little tucked in cascade |
| pulp pinch | coin, ring, thread, card, seed | thumb pad against index pad, index supinates a little at the MCP |
| lateral (key) | key, ticket, thin plate | thumb pad on the side of the index middle phalanx |
| cylinder / power | handle, mug, lantern ring, sword, rail, revolver butt | palm first, then all four fingers wrap, ulnar fingers more flexed; thumb over the index or along the object |
| cup | holding something in the palm, catching rain | palm up, fingers in a soft graded curl, placed in sequence with clearance |
| press / flat | palm on a stone, door, table, glass | palm flat on the surface, fingers slightly spread, DIP slightly flattened by the pressure |
| point | pointing, pressing a button | index straight, the others tucked one by one with clearance, thumb over the middle finger |

**Closing** (deterministic, the same every frame): place the wrist with arm IK (two-bone + pole; elbow and shoulder
follow), pre-shape the grip, then close each holding finger **proximal joint first** with a bracketed search on its
angle until the pad is within ~0.5–1 mm of the object surface, never inside it. The thumb is solved to the point
opposite the finger contact. Fingers that are not holding settle in cascade, each one clear of its neighbour.
If a finger cannot touch without leaving its range, the wrist is wrong: move the wrist, never force the finger.

**Over time**: solve the grip at key frames (approach, contact, hold, release) and ease the angles between them;
re-check contact every frame and only open a joint if it would go inside. A joint must not jump more than ~8° per
frame at 24–30 fps unless it is a snap the story wants.

**2D cel and cartoon characters** (kit `motion/cel_char.js` draws them through `hand.js`). Hands are drawn smaller
and slimmer than real: about 0.65 HH from the wrist to the fingertips, and 0.82 of the real width for anime.
- A hanging hand is a soft cascade, almost a loose fist, with the thumb along the index. The fingertips reach about
  mid-thigh. From the side the knuckles face forward.
- A grip stacks four fingers round the object, each tip a small rounded step, with the thumb crossing over.
- Spread fingers are only for an open palm or a wave.
- Cartoon gloves (rubber hose, kit `motion/hose_char.js`): three fat fingers and a thumb in one white silhouette with
  separation lines, a rolled cuff wider than the wrist; the finger angles still go through `hand.js` `pose()` limits, and
  `checkGlove` / `checkFigure` check the thumb side under mirroring and the wrist (deviation 20/30 seen from the back or palm,
  flexion/extension per `WRIST` seen from the side) on every pose of a shot.
- The cuff opening is wider than the wrist, and the hand comes out of it.

## 3. Check before rendering (`validate`)

Read the angles back from what is drawn (or from the posed bones in Blender) and check: every angle in range; the
DIP/PIP rule; no finger twisted about its own axis; no finger through a neighbour; no skin more than ~0.5 mm inside
the object; every holding finger actually touching; fingertips inside the frame for a close-up; in a fist the tips
converge. A pose that fails is fixed, not rendered. Then look at a still at full size and **count the fingers**.

## 4. Surface: why a hand looks plastic, and the fix

Plastic comes from the surface, not only the pose: one smooth gradient over capsules, an even pink with a white
specular blob, a sleeve that is a plain tube with a hard end, nails as bright dots, fingers that merge into a mitten.

Rules for every look:
- **Tone steps, not one gradient.** Shade from the surface normal (half-Lambert from the key light) onto 3–5 fixed
  tones of the skin ramp; the thresholds are fixed for the whole film so the bands do not crawl from frame to frame.
  Merge tone islands smaller than a few pixels into their neighbour (no blotches, no speckle).
- **Separate the digits.** Where a finger lies in front of another finger or of the palm, the farther one takes the
  darker inner tone along the shared border. A finger continuing into the palm gets no seam.
- **Knuckles from light, not lines**: the MCP heads catch light when the fist is closed; small creases at PIP/DIP on
  the back of the fingers only; palm creases only when the palm faces the camera.
- **Colour is not even**: knuckles, fingertips and the heel of the palm a little redder; the palm a little more
  yellow; the back of a flat hand shows a faint hint of tendons and veins in older or thin hands. No specular blob;
  oily highlights only in looks that already have gloss.
- **Nails** only when the plate is large enough to read and faces the camera; never brighter than the skin's next
  tone up; a free edge only on large nails; never a single light pixel.
- **Silhouette**: fingers taper; phalanges have a slightly flat palmar pad; the little finger is short (its tip near
  the ring finger's DIP); the thumb starts low on the wrist, not at the side of the palm.
- **Sleeve and cuff overlap the wrist**, with their own folds, a lip of thickness and a contact shadow on the hand.
  A tube ending in a straight edge is the most common plastic tell.
- **Hands touch things visibly**: a contact shadow where the pad meets the object, the skin slightly flattened on a
  press, the object answering (a page dimples, a lantern ring tilts with the grip).

Per rendering family (the style says which one it is):
- **Flat / cartoon**: 2–3 tones with a crisp edge, a darker line or tone between overlapping fingers; four fingers
  are allowed when the style says so, but the anatomy rules above still hold for the ones drawn.
- **Painterly / illustrated**: the tone steps are kept, then softened with a few deterministic brush strokes along
  the form (seeded by the hand, not by time); warm–cool shifts carry the form more than value.
- **Ink / line**: line weight follows depth and light (thicker on the shadow side and where fingers overlap);
  hatching follows the form across each phalanx, never one straight direction over the whole hand.
- **Pixel art**: render at the sprite size, hard ramp, no dithering on skin, 1 px selective outline (darker on the
  shadow side), digit separation as one tone step, nails at most one step lighter.
- **3D (three.js / Blender)**: subsurface scattering on skin (a little red in the shadow terminator), roughness
  ~0.5 with a faint variation map, slightly darker creases at the joints (a cavity/AO term), no pure white
  specular; finger bones with loops at every knuckle so the skin bends instead of folding.

- **Size and rest** (learned over four rejected rounds on robinson-crusoe, docs `lessons-crusoe-sherlock.md`): keep the
  hand in natural proportion to its forearm (palm about 0.42 of the forearm; an enlarged "sprite" hand reads as a glove).
  A hanging hand is open with a graded curl (index least, little finger most), no fingertip hook, the thumb resting
  beside the index, fingers close but with their separation lines: a loose fist reads as a claw, a closed silhouette as
  a spoon or a mitten, splayed fingers as stiff (`cel_char.js` uses this rest). When you animate a hand change, time the
  fingers one after another (closing leads with the little finger) and let a held hand flex very slightly so it never
  freezes; the kit has no helper for this yet, so key it yourself.
- **Handedness and the wrist are checked, not trusted.** A mirrored character (`root.face −1`) is the mirror image, so its
  hands are mirrored too (the thumb stays on the arm's own side); an arm reaching forward or out keeps the palm down or in
  (the forearm pronates, the fingers never flick up); the wrist stays within `WRIST` (extension ≤ 35°, 70° only for a press).
  Run `cel_char.js` `checkHands(ch, pose)` on every pose of a shot before rendering: it fails on a hand drawn as the other
  hand or a wrist out of range.

## 5. Shots

- A hand close-up is an insert: frame it so all the holding fingertips are inside the frame with a margin; the
  object reads before the hand does.
- Show the change the story needs (the quill touching the page, the palm finding the warm stone): contact is the
  beat, so it lands on a music accent or an SFX.
- Prefer angles that show the grip clearly (three-quarter from the thumb side for pinches; from above for cups; side
  on for presses). Avoid views where four fingers stack into one shape unless the separation tone is there.

## Characters and motion

A hand is only right if the arm it hangs on is right. Characters that move like plastic or paper puppets break the
same way every time: a hand floating free of the arm, a wrist sliding in a straight line, rigid limbs, feet skating,
a fall made of broken poses. Kit: `motion/rig2d.js` (2D skeleton in head heights, joint-space poses, IK, mocap clips,
voice gestures, validator); clips in `motion/mocap/` (CMU, see its CREDITS.md).

- **Arms live in joint space.** A pose is a set of joint angles (upper arm, forearm, wrist), never wrist positions. An
  in-between interpolates the angles (`lerpPose`, `poseAt`), so the forearm swings round the elbow and the wrist
  travels on an arc. Placing a hand on a target uses two-bone IK (`reach`) with the elbow on its natural side, then
  the result is a pose like any other.
- **The hand belongs to the wrist.** It is drawn at the wrist joint, oriented by the forearm plus a clamped wrist bend
  (`handFrame`; its `roll` feeds `hand.js` `drawHand`). Never place a hand by its own coordinates. Sleeves overlap the
  wrist.
- **Body moves come from motion capture**, not invented keyframes: walk, run, sit, stand, fall, get up, pick up, jump,
  idle (`sampleClip`, with loop, speed and offset). Layer a gesture over a clip with `layer` (clip on the legs, gesture
  on the arms). Side views read best. A forearm pointing at the camera is drawn folded forward, never bent back.
- **Feet are locked** while they are on the ground (contacts come with each clip; leg IK holds the ankle where it
  landed, lets the heel rise and releases it over 5 frames). Nothing skates.
- **Follow-through and secondary motion**: hands, head and forearms drag 2 to 4 frames behind their parent (`follow`),
  moves ease (`EASE.out` for a strike, `anticipate`, `overshoot`, `settle`), held poses breathe and shift weight (`idle`).
  A held pose never freezes for more than about 3 s.
- **Gestures land on stressed words** (`gesturePlan` from `tts/words.json`): the stroke peaks on the first stressed word
  of a phrase, beats fall on later stresses, the hand settles at the phrase end and the arms come down in pauses of
  1.1 s or more. Function words never carry a stroke.
- **Validate before rendering** (`validate`): bone lengths constant, elbows and knees never bend backwards, the hand on
  the wrist, planted feet do not slide along the ground, no joint jumps more than about 25 to 30° per frame (a fall
  may go faster). Then look at a strobe of the move: the wrist path should be arcs and the planted feet single dots.

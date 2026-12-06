# Felt & Yarn Stop-Motion

> A knitted fox tugs a loose red thread through a woolly winter village, and the yarn unknits fences and knits bridges as it goes.

## 1. Essence

A miniature world where every surface is fibre: needle-felted characters, knitted houses, felt-ball snow, a
village on a quilted ground. It is animated like tabletop stop-motion, stepped and slightly imperfect, and the
yarn itself is a performer: it pulls, unravels and knits new parts of the set. The feeling is cosy curiosity,
a warm room on a cold night.

It is not clay stop-motion (no shiny clay, no thumbprints, no smooth squash) and not a crayon drawing
world (everything is a lit 3D object). Fuzz, stitches and soft rim light are the whole look.

## 2. Materials and rendering

- Felt: a shell-fur surface (16-24 shells, 0.6-1.5 mm at miniature scale) with fibre noise; slightly lumpy
  silhouettes from a low-frequency displacement.
- Knit: stockinette stitch normal maps (V-shaped stitch rows, about 6 stitches per cm at miniature scale) with a
  sheen term; ribbing on edges; a few stray fibres sticking out of every edge.
- Yarn strands: tube geometry along a spline with a twisted-ply normal map (two or three plies), 3-5 mm thick.
- Snow: felt balls 4-8 mm, white with a faint warm tint, fuzzy edges.
- Light: one warm key (3200 K look) from a low window angle, a cool fill from above, strong fuzzy rim light
  where fibres catch the back light. Soft shadows (area light, 1.5 m equivalent).
- Shallow depth of field like a real miniature (focus distance 30-60 cm, f/2.8 look), never so shallow that the
  character goes soft.

## 3. Colour

| Role | Hex |
| --- | --- |
| Night ground (quilted felt) | #2C3A57 |
| Snow felt | #F3EEE6 |
| Fox orange | #D9692E |
| Red thread | #C2262E |
| Window glow | #FFC66B |
| Moss green (trees, roofs) | #5F7A4C |
| Oatmeal (houses, old woman's shawl) | #CDB99A |
| Shadow plum | #3B2A3A |

- The red thread is the only pure red in the film; follow it and you follow the story.
- Night stays blue-violet; warmth comes only from windows and the fox.

## 4. Type and on-screen text

- No narration in the demo: the film is music-led.
- Titles are made of yarn: a strand stitches the letters in a rounded face (Fredoka Medium as the guide path),
  80-140 px, then the strand tugs tight.
- If a version has captions, Fredoka Medium 36 px in snow white on a small felt patch with a running stitch
  border, bottom centre, held at least max(1.8 s, speech + 0.6 s).

## 5. Motion

- Characters and props step at 12 fps (on twos), with tiny frame-to-frame jitter (0.2-0.4 mm) to feel handled.
- The camera moves on ones (24 fps) on smooth curves, like a motion-control rig.
- Snow falls on twos with gentle sideways drift.
- The yarn knits at a steady rhythm: one stitch row per beat when it builds; it unravels in a quick zip on a
  strong beat.
- Characters act with whole-body poses and ear and tail motion; faces have bead eyes and few changes.
- What never moves: the ground quilt and the house walls (except when the yarn rebuilds them).

## 6. Camera

- Low eye-level dolly at the fox's height: the village feels big.
- Follow the thread along the ground: a tracking shot that leads the story.
- High wide over the village: the trail of red thread drawn through it.
- Slow push to a lit window: the reveal of who is inside.
- Macro close-up on fibres and stitches: the material itself as texture.
- Transitions: the thread pulls across frame and the next scene is knitted in behind it.

## 7. Music

- Format is music-led; the score tells the story without words.
- String quartet pizzicato (violins, violas, cellos, contrabass pizzicato), celesta and glockenspiel, a soft clarinet
  for the old woman.
- G major, a 3/4 waltz at 120 bpm; a four-note celesta motif that climbs one step each verse as the thread goes
  further.
- Arc: curious opening, a playful middle for the unknitting and knitting, a hush at the window, a warm tutti for the scarf.
- One bar of silence when the fox first sees the window.

## 8. Sound

- Soft wool foley: yarn tug, a gentle creak of needles, a felt-muffled thump of footsteps on snow.
- Wind outside, very low; a fire crackle inside the old woman's house.
- Nothing hard or metallic except the click of knitting needles.

## 9. Signature moves

- The pulled thread: a loose end tugged makes a whole object unravel row by row.
- Knitting the set: a bridge or path grows stitch row by stitch row on the beat.
- Fuzzy rim light: characters glow at their edges against the night.
- Felt snow: soft balls that land and bounce once.
- Handled jitter: the subtle frame-to-frame wobble of a hand-moved puppet.
- The yarn as the title: a strand writes the name and pulls tight.

## 10. Pitfalls

- Smooth plastic surfaces with a knit texture pasted on; fibres need fuzz at the silhouette.
- Motion on ones for characters; it reads as CG, not stop-motion.
- Overly busy stitch maps at the wrong scale (stitches must look hand-sized relative to the set).
- Copying famous knitted characters or seasonal advertising characters.
- Saturated reds everywhere; keep red for the thread.

## 11. Building it

- three.js: shell-fur material (instanced shells with alpha noise) for felt; MeshPhysicalMaterial with sheen and a
  knit normal map for knitwear; TubeGeometry along CatmullRom curves for yarn.
- Unknitting and knitting: rows as instanced stitch meshes revealed or removed along a row index; the strand's
  spline extends as rows appear.
- Stepped animation by sampling character animation at floor(time * 12) / 12.
- Post: depth of field (bokeh pass), gentle bloom on window glow, faint film grain.
- Assets: knit and wool fabric textures from Poly Haven and ambientCG (CC0); procedural fibre noise.

## 12. Range

- Kids' singalongs: each verse knits a new animal.
- Seasonal greetings: a village lighting up for a winter night.
- Charity appeals: one thread connecting a donor to a family.
- Cosy brand idents: a logo stitched in yarn.
- Craft lessons: how a stitch works, shown at giant scale.

# Comic Teardown

> A real object comes apart on an inked workbench, its layers floating in hatched comic-book line while a calm voice counts what is inside.

## 1. Essence

An engineering teardown drawn like a clean comic panel: 3D objects rendered with confident black outlines,
flat paper-toned fills and cross-hatched shadows, on a bench mat seen from a high three-quarter view. The
camera never cuts away; it travels into the object. The feeling is the satisfaction of finally seeing how a
thing is made, explained by a friend who knows. It is not a technical blueprint (no blue sheet, no dimension
chains everywhere) and not a glossy product render (no reflections, no gradients, no studio sweep).

## 2. Materials and rendering

- 3D props (three.js, or Blender meshes exported as glTF) rendered with a toon pipeline: flat base colour,
  two-step lighting (lit, shadow), and an inverted-hull or depth/normal edge pass for outlines.
- Line weights at 1080p: silhouette 4 px, internal creases 2 px, small details 1.2 px. Lines are pure ink
  (#1B1A17) with a slight per-object width wobble (plus or minus 8 percent, fixed seed), never boiling.
- Shadows are hatching, not grey: a screen-space shader draws parallel lines at 45 degrees (spacing 6 px,
  width 1.4 px) inside the shadow term; a second crossed set at minus 45 degrees for the deepest shadow.
- Cast shadows on the mat are hatched patches that follow floating parts, softer (wider spacing) as the part
  rises. This is how the viewer reads height.
- The bench: a cutting mat with a faint 10 mm grid in a slightly darker paper tone; nothing else on it
  unless it is a comparison prop.
- Paper grain: one static multiply texture (warm, 3 percent) over everything, including type.
- One subject per shot, filling about a third of the frame; the rest is calm paper.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Paper | #F3EEE2 | background, mat |
| Mat grid | #E2DACA | grid lines, quiet fills |
| Ink | #1B1A17 | all lines, captions, hatching |
| Warm grey | #B9B1A2 | metal and plastic fills |
| Mid grey | #8E877B | darker parts, rubber |
| Accent orange | #E8572A | the one part the voice is talking about |
| Copper | #C98A4B | wires, coils, solder |
| Teal | #2E8C86 | circuit boards, optional second accent |

Rules: everything is paper, ink and two greys until the narration names a part; that part alone turns accent
orange. Never more than one accent at a time; copper and teal are material colours, not highlights.

## 4. Type and on-screen text

- Captions in the scene: Archivo Black, lower-case, 60-90 px, ink with a 6 px paper-coloured halo, floating in
  the air above the object. At most four words; only numbers the voice says.
- Part tags: a small paper tag with an ink border on a leader whose dot lands on the part; the part name in
  Archivo Black 28 px, one spec line in Source Code Pro 20 px, units always written (12 mm, 3.7 V).
- Text never sits on hatching. Captions pop over 3 frames (scale 0.9 to 1, no bounce) and leave the same way.
- Subtitles, if any, in Source Sans 3 Medium 38 px, ink on a paper strip at the bottom.

## 5. Motion

- 24 fps; camera and mechanical motion on ones; nothing boils.
- Opening: screws turn a quarter, rise in order, then the cover lifts. Layers separate top first, 0.15-0.25 s
  apart, ease-in-out cubic, a short settle.
- Apart is never ruler-straight: each layer drifts 1-4 cm sideways and tilts 2-6 degrees; repeated parts
  spread at different heights.
- Held apart, layers float with offset sine phases (1-2 mm, 3-4 s period) and their hatched shadows follow.
  Closing runs bottom first, no bounce.
- Props enter on the word that names them, by sliding in from alternating sides, never by appearing. Scale
  never changes while an object is visible.

## 6. Camera

- High three-quarter on the bench: the object in its world, the question.
- Orbit while layers separate: the order of assembly.
- Push down into one part: look closer at a chip, a seal, a spring.
- Match-zoom through a part into a new scale: the next level of the answer (die, layer, wire).
- Slow lateral track along a row of objects: comparison of counts and sizes.
- Pull back up to the whole bench: synthesis and the closing caption.
Transitions are camera moves only: no cuts to black, no wipes, no split screens.

## 7. Music

Narrated, so the score is a quiet minimal-pulse bed: vibraphone lead motif of four notes, marimba ostinato in
eighths, a glockenspiel tick on each separation, round synth bass on roots, a glass-harmonica sparkle when
the hidden part is revealed. No drums. 96-104 bpm, A minor to C major lift at the reveal. The bed drops to
marimba alone under dense narration and returns for the floating-stack hold. Silence for one beat before the
final caption.

## 8. Sound

- Material foley with a visible cause only: screwdriver bit seating and turning, a screw lifting out with a
  tiny metal tick, a plastic cover unclipping, a wooden tap when a comparison prop is set on the mat, paper
  rustle when a tag swings in.
- Sits clearly but small, as if heard at arm's length; never louder than the voice.
- No swooshes or sweeps for camera moves; the camera is silent.

## 9. Signature moves

- Screw out, lift off: quarter-turns, screws rise in order, the cover floats up.
- The floating stack: every layer held apart above the mat, each with its own hatched shadow.
- Count apart: when the voice says a part count, that part comes apart into exactly that many pieces on the word.
- Into the part: the camera pushes through a component until it is a new scene at a new scale.
- Desk-toy comparison: small props set beside the product, each with a counter tag.
- Area sweep: a spoken area fills across the part with the number riding the edge.

## 10. Pitfalls

- Grey shading instead of hatching, or gradients on fills: it becomes a cheap cel render.
- Outlines that boil or change width with distance: it reads as a filter, not a drawing.
- Parts exploding along perfectly straight axes in one burst; nothing seems to have weight.
- Labels covering hatching, too many tags at once, or text the voice does not say.
- Whoosh sounds on moves; brand logos on the product. Invent a generic object.

## 11. Building it

- three.js with a custom toon ShaderMaterial (two-step light, hatch term in screen space) plus an outline
  pass (inverted hull for silhouettes, normal/depth Sobel for creases). Or Blender for complex props via the
  kit's mesh export, rendered into the same shader.
- Each part is a node with a rest transform and an apart transform; separation is a timeline of
  {part, start, dur} keyed to narration word times.
- Shadows: render the parts' footprint from above into a mask, then hatch it on the mat plane.
- CC0: no assets needed; a paper grain texture from ambientCG.

## 12. Range

- Hardware explainer: what is inside a phone charger, a smoke alarm, a game controller.
- Why-is-it-hard story: why a tiny earbud has more parts than a toaster.
- Science object: a seed, a pine cone or a cell model coming apart into its layers.
- Repair guide teaser: the five screws you need to know about.
- Vertical tech short (9:16): one object, one count, one caption.

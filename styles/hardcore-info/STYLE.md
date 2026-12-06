# Line-Art Cutaway

> A machine drawn in fine grey line on white is sliced open by a moving section plane, and one accent colour travels its real path from source to work.

## 1. Essence

The technical cutaway illustration brought to life: precise hidden-line renders of a 3D model, thin and even
strokes, hatched cut faces, and a single saturated accent that shows the one thing flowing through the
machine (current, air, fuel, a signal). The camera turns the object like an engineer turning a part in hand.
The feeling is clarity: nothing is decorative, every line is a real edge. It is not a blueprint (no blue
paper, no white-on-blue, no hand-lettered notes) and not a comic teardown (no heavy ink, no paper tone,
no caricature); it is cool, exact and quiet.

## 2. Materials and rendering

- three.js model with an edge pass: visible edges 1.6 px (#3A3F45), crease edges 1.0 px, hidden edges as
  dashed 0.8 px lines at 30 percent opacity when a part is "ghosted". No shading on surfaces: faces are white
  (#FFFFFF) with at most a 4 percent cool tint on the side away from the light, so depth is read from lines.
- Section cuts: a clipping plane; the cut face is filled with 45 degree hatching (spacing 5 px, 0.9 px lines)
  bounded by a 2 px outline. Different materials get different hatch angles or spacings (metal 45 degrees
  tight, plastic 45 degrees wide, rubber crossed).
- The accent path: a tube or ribbon following the real route, rendered flat in the accent colour with a
  slightly lighter head; when it reaches the end part, the accent floods that part's faces outward from the
  feed point (a distance field from the entry).
- Assembly guides: dashed grey lines (#9AA1A8, 1 px, 6/4 dash) that grow between separated parts.
- Magnifier inset: a circle (2 px outline) that re-renders the model from a second camera with its own cut.
- No textures, no grain, no shadows except a faint 6 percent contact shadow under the base.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Sheet white | #FFFFFF | background and faces |
| Cool tint | #F1F4F7 | the far side of faces, panels |
| Line | #3A3F45 | visible edges, type |
| Guide grey | #9AA1A8 | dashed guides, hidden lines, rulers |
| Hatch | #6B737B | cut-face hatching |
| Accent | #FF5A1F | the one flowing thing; one accent word in titles |
| Accent light | #FF9A6B | head of the moving path, flood front |

Rules: the accent is never decoration. It appears only on the travelling path, the part it feeds, and one
word of a title. Everything else stays in the four greys.

## 4. Type and on-screen text

- Source Sans 3 SemiBold for names and titles (part names uppercase, +1.4 px tracking); Source Code Pro for
  specs, units, footnotes and ruler labels.
- Sizes at 1080p: titles 54-64 px with one accent word; part names 22 px; spec lines 16 px mono; footnotes
  13 px mono, wide tracking; ruler labels 20-26 px mono.
- Label anatomy: an anchor dot on the part, a straight leader, the name, at most one mono spec line. A label
  appears only when its part is the subject and wipes out before the camera leaves it.
- Text writes on left to right and wipes off left to right, like a plotter; no fades, bounces, shadows or
  outlines. Subtitles in Source Sans 3 36 px on a white strip with a 1 px top rule.

## 5. Motion

- 24 fps on ones, fully deterministic; nothing boils.
- Explosion: layers lift one per eighth note, fast start and a long settle with a tiny overshoot (about 2.5
  percent); dashed guides grow as they lift. Closing reverses it, bottom first, each layer landing with a click.
- The accent travels at a steady speed (no easing on the path itself); turning it off drains it back.
- Labels and dimension lines draw in over 0.3-0.6 s: a dimension line grows from its middle, arrowheads land,
  then the number types on.
- Camera moves 10-14 frames for short reframes, longer (2-4 s) for orbits; ease softLand.

## 6. Camera

- Section sweep reveal: a clipping plane travels along the object while the camera turns it in; an opening.
- Slow push to a detail: attention on the part where something happens or fails.
- Orbit under or around: the hidden side, where the path ends.
- Tip-over plus crane up while layers lift: the whole and its order.
- Track the accent's head: following a process.
- Dive into a gap until the hatched material fills the frame, then open a circle into the next view.
- Locked top-down with a magnifier inset: measuring, comparing.
- Pull back with a slow orbit: the conclusion and title block.
Cuts happen only through a shape (the gap dive) and between sentences, never mid-word.

## 7. Music

Narrated; the score is minimal-pulse and stays out of the voice's way. Vibraphone lead (short three-note
cells), harp arpeggios as the pad, glockenspiel ticks on layer lifts, a walking jazz bass in half notes.
No drums, no violins, no orchestral swells. 100 bpm, E major with a lydian raised fourth for the moment the
accent floods the end part. The bass drops out while the section sweep happens; everything stops for one beat
when the path reaches its destination, then the harp resolves.

## 8. Sound

- A soft tick for each label or dimension landing, a slightly deeper click for each layer seating on close.
- Mechanical foley only when a part really moves (a gear turning, a spring compressing), small and dry.
- A gentle swell (2 s) under the first section sweep only.
- Levels: foley 10-12 dB below the voice; nothing hits.

## 9. Signature moves

- Section sweep: a plane slices the object, the cut face hatched, while the camera turns it.
- Lift on the beat: layers separate one per eighth with growing dashed guides, labels landing as each settles.
- The one-colour path: a pulse at the source travels the real route and floods its end part.
- Dive through a gap: push into a slit until the material fills the frame, open a circle into the next view.
- Magnifier cross-section: a circle inset re-renders the part with its own cut, linked by a dashed line.
- Ruler at model scale: a measurement drawn as a ruler in the model's own millimetres beside the part.

## 10. Pitfalls

- Shaded or textured surfaces: it stops being line art and becomes a weak render.
- Lines of uneven weight or aliased edges; hatch lines that crawl when the camera moves (lock hatch to the cut
  plane, not the screen, during orbits).
- Using the accent for highlights, arrows or decoration; two accents.
- Labels that stay after their part stops being the subject; fades and bounces on type.
- Drums or big swells under a calm technical voice.

## 11. Building it

- three.js: MeshBasicMaterial white faces, EdgesGeometry plus a screen-space normal/depth edge pass,
  renderer.clippingPlanes for section cuts, stencil to cap the cut face and a hatch shader on the cap.
- Accent path: a TubeGeometry along a CatmullRom curve, revealed with a drawRange driven by t; flood via a
  per-vertex distance attribute compared to a moving threshold.
- Parts as nodes with rest and exploded transforms; a timeline keyed to narration word times.
- No external assets needed.

## 12. Range

- Hardware explainer: how a heat pump moves heat, the accent as refrigerant.
- Product engineering: inside a cordless drill, from battery cell to chuck.
- Science lesson: a human ear, sound travelling from canal to cochlea.
- Infrastructure: a water tower and the pipe to one kitchen tap.
- Spec sheet film: a title block ruled cell by cell carries the specs and credits.

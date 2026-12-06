# Scale Zoom Explainer

> A small one-eyed probe guides the viewer down (or up) the orders of magnitude in one unbroken zoom, each level a flat, clean illustration entered through a ring.

## 1. Essence

A scale journey in flat vector illustration: one continuous logarithmic zoom where each level of size is its own
crisp, simple world. A small guide character (an invented lens-headed probe called **Ocu**) fires a dotted sight
line at the next stop, and the camera dives through a ring into it. The feeling is clear wonder: "this is how small
it really is". One label or one big number per screen; the voice does the comparing.

It is not:
- **Photoreal space or microscopy**: no textures, no photographs, no glow-heavy nebulae. Every level is flat shapes
  with at most one gradient.
- **Infographic slides**: nothing cuts. The zoom never breaks, and there are no bullet lists or charts.

## 2. Materials and rendering

- **Shapes**: flat vector fills with a single linear gradient per large shape (at most 12 % luminance shift) and no
  outlines. Detail comes from layered silhouettes, not lines.
- **Shading**: one offset shadow shape (the same silhouette, 8 % darker, shifted 6 px down-right) per object.
  There are no blurred drop shadows.
- **Ocu, the guide**: a rounded capsule body (cream), a single large lens (dark iris with a sun-coloured ring), two
  flat side panels that flap like ears, an antenna with a bead that lags half a beat. Always drawn at "guide size",
  about 9 % of frame height, whatever the scale level.
- **The eye carries the face**: a lid for blinks, the iris bending into an upward arch for a smile, the iris
  widening for surprise and the lens barrel stepping out with turning grooves for a zoom.
- **Rings**: the next stop is marked by a 4 px ring in sun yellow with a soft pulsing halo (scale 1 to 1.06 at
  0.8 Hz).
- **Scale ribbon**: a thin bar in the top-right corner with one dot per level and a fill showing progress, labelled
  with powers of ten.
- **Depth**: each level is 3 flat parallax planes. Between levels, the zoom is a true log-space dolly: camera scale
  `s = 10^(k*t)`, so speed feels constant through each power of ten.

## 3. Colour

| Hex | Role |
|---|---|
| `#0F1B33` | night, the default ground |
| `#1E3A5F` | deep blue, mid planes |
| `#F5EBD7` | cream, Ocu's body and main labels |
| `#FFC145` | sun, rings, sight lines, the accent |
| `#8FB8DE` | mist, tags and secondary text |
| `#3FB59A` | life green, organic levels |
| `#E86A58` | coral, warm objects and warnings |

Rules: each level takes one dominant hue from the palette so the viewer feels the change of level. Sun yellow is
reserved for the path (rings, sight line, scale ribbon progress). Light levels such as a kitchen table may use a
cream ground; labels on them sit on a night plate.

## 4. Type and on-screen text

- **Jost** (OFL) only: titles 96-132 px weight 700 with tight tracking; labels 26-34 px weight 600; small-caps tags
  16-18 px weight 600, letter-spacing 3, in mist or sun.
- **Entry**: big words rise from below their own baseline through a clip (a spring with a small overshoot); labels
  wipe left to right. Exits run the same moves backwards. There are no fades.
- **Label**: a small-caps tag above and one cream line below, attached to the object by a 2.5 px leader.
- **Subtitles** sit bottom left: one English line at 34 px in cream with a 5 px sun bar at the left, rising in over
  0.16 s. On a light ground they sit on an opaque night plate. Never wrap; a long sentence becomes two cues. Hold
  for at least max(1.8 s, speech + 0.6 s).

## 5. Motion

- 24 fps, every frame on ones; the camera and Ocu move smoothly every frame.
- **Performance**: anticipation, action, overshoot and settle on every meaningful move (squash before a hop, stretch
  on release, panels flapping, the antenna bead lagging). Poses blend by easing, never by switching.
- **Sight line**: dots pop out one by one (scale 0 to 1.3 to 1, 4 frames each, 3 frames apart), then stream slowly
  toward the target, growing in at the start and shrinking out at the end.
- **Through the ring**: 1.2-2 s per power of ten, ease-in-out sine on the log scale. Outer level parts blow past the
  edges; the inner level grows inside the ring from a point.
- A slow creep push of 2-5 % runs during every label hold so the frame is never dead.
- **Never moves**: the scale ribbon's position and the subtitle bar.

## 6. Camera

- **Log-space dolly through a shape** (ring, lens, iris): going down a level; every chapter turn.
- **Pull back from an extreme close-up**: a cold open; "this is the real size".
- **Slow push with a 2-5 % creep**: reading time for a measurement.
- **Track with a moving thing while pulling out**: travel with a clock (light crossing space).
- **Frame within frame**: a magnifier inset for a detail too small for the level.
- **Shape match**: a small dot becomes the next subject.
- **Fly through layers** (clouds, skin, a wall): crossing a boundary.
- Transitions are made from the medium (rings, lenses, concentric layers). No crossfades and no hard cuts inside a
  zoom.

## 7. Music

Narrated. The score is a minimal pulse at 96-108 bpm, made of tuned percussion and plucks: vibraphone lead,
marimba patterns as the pad, a harp ostinato as the pulse, pizzicato contrabass and hand chimes for sparkle.
Harmony is a slowly rotating four-chord loop in a Lydian major (raised fourth for wonder), each new level adding
one layer. Timpani and a triangle mark each lock into a new level.

Arc: a sparse harp alone on the cold open; layers stack with each power of ten; the full texture at the deepest
level; then it thins to vibraphone alone for the "true size" reveal. Silence: one bar with only the pulse cut,
right before the final number lands.

## 8. Sound

- A soft chime on each ring lock, tuned to the current chord.
- A camera-shutter click when Ocu's lens barrel steps out.
- Small clicks for each sight-line dot (pitched up a step per dot).
- Everything sits 10 dB under the narration. Never use whooshes, even through rings.

## 9. Signature moves

- **The sight line**: Ocu's lens fires a dotted line at the next stop, and the line can become a ruler, a light beam
  or a trail.
- **Through the ring**: the next ring grows to fill the frame and the next level grows inside it.
- **True size, at last**: Ocu is shown once at real scale next to an everyday object.
- **The scale ribbon summary**: the ribbon moves to centre stage and lights each stop in turn.
- **Inside the lens**: the camera dives into Ocu's own lens and the next world is inside the glass.

## 10. Pitfalls

- More than one label or number per screen.
- Cutting between levels, or a zoom that slows and speeds unevenly (linear rather than log scale).
- Glows, lens flares and photographic textures.
- A guide with a mouth and a full face; the single eye is the character.
- Numbers without units, or units the voice does not say.
- Comparisons written on screen instead of spoken.

## 11. Building it

2D canvas or SVG with a single world transform. Each level is a function `drawLevel(i, ctx)` drawn in its own
local units, and the renderer draws the current level and the next (inside its ring, clipped) at
`scale = 10^(k*t)`. Ocu is a small rigged vector character (body, iris, lid, panels, antenna spring). Ring
positions come from a level table: `{name, size_m, ringX, ringY, hue}`. Fully procedural; no assets needed.

## 12. Range

- **Science lesson**: from a hand to a cell to a protein.
- **Space scale**: from a rooftop to the solar system, light walking along the sight line.
- **Product explainer**: from a phone to its chip to one transistor.
- **Geography**: a country down to one street and one doorway.
- **Data scale**: one byte to a data centre, each power of ten a level.

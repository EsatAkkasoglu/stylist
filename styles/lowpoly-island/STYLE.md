# Low-poly Isometric Island

> A tiny faceted island floats in an orthographic view and builds itself piece by piece, every tile, floor and tree landing with a bounce and a note.

## 1. Essence

A diorama of flat-shaded low-poly geometry seen through an orthographic camera at a three-quarter angle. Nothing
is textured: each facet is a single colour, and the charm comes from the arrival curves (tiles rising from the sea,
floors dropping and squashing, trees popping). Building is composing: each piece that lands plays a note. The
feeling is calm, tidy delight, like watching a toy town assemble itself.

It is not:
- **Voxel or block worlds**: there are no cubes on a grid. Facets are triangles with varied angles, and shapes are
  chamfered.
- **Realistic 3D miniature**: no tilt-shift blur, no PBR materials, no textures.

## 2. Materials and rendering

- **Geometry**: 20-300 triangles per object, with flat normals (one normal per face). Hexagonal or square tiles with
  chamfered top edges; trees as stacked cones or icosphere blobs; buildings as boxes with gabled roofs.
- **Shading**: Lambert with flat normals, one warm directional key light, a cool hemisphere fill and no specular.
  The top face is the brightest, then the light side and then the shadow side, roughly 100 / 78 / 55 % of the base.
- **Shadows**: a soft shadow map (PCF, 2048) whose camera is fixed to the key light, never to the view.
- **Water**: a flat plane with slowly displaced vertices (amplitude 0.04 units, 0.3 Hz), faceted and semi-opaque,
  with a foam ring where it meets the island.
- **Sky**: a vertical gradient behind the orthographic view; stars at night as small emissive points.
- **Emissive blocks**: windows and lamps glow at night (emissive plus bloom with threshold 0.85 and strength 0.6).
- **Camera**: orthographic, elevation 30-35 deg by default and azimuth 45 deg.

## 3. Colour

| Hex | Role |
|---|---|
| `#BFE3E8` | day sky top (bottom `#F6EBD9`) |
| `#2E8FA3` | sea |
| `#E9D6A7` | sand |
| `#6DB56D` | grass top (sides `#4E8F52`) |
| `#F2F0EA` | walls |
| `#D8644A` | roofs, the warm accent |
| `#1D2440` | night sky |
| `#FFD27A` | lamp glow |

Rules: every object has a base colour and the three-face rule gives its shades; never add extra tints. The time of
day shifts the key light colour (dawn `#FFC9A0`, noon white, dusk `#FF9A6B`, night `#7A8CC9` at 30 %), so all
facets re-colour together.

## 4. Type and on-screen text

- **Faces** (OFL): Quicksand 600 for subtitles; Josefin Sans in capitals with wide tracking (+20 %) for titles.
- **Subtitles**: no box, warm white with a soft dark-blue drop shadow, centred low, with a small flat-shaded tile
  icon beside them whose top colour follows the time of day. Hold for at least max(1.8 s, speech + 0.6 s).
- **Titles** behave like tiles: letters rise one by one from under a water line, overshoot and settle, 3 frames
  apart.
- A text card over the world leaves a gap where the world stays visible.

## 5. Motion

- On ones at 24 fps, smooth. The charm is in the arrival curves, not in stepping.
- **Rise from below**: a short cubic ease up (10 frames), then a damped-sine overshoot (about 12 %), with a splash
  ring and spray as it breaks the surface. The event time is when it settles.
- **Drop and stack** (floors, roofs): a fast ease-in fall (8 frames), a damped bounce, and volume-preserving squash
  on landing (y 0.85, xz 1.08, recovering in 6 frames).
- **Pop** (trees, lamps, details): scale `1 - e^(-k s) * cos(w s)` with about 25 % overshoot.
- Pieces land on the beat; a group of pieces is staggered on eighth notes.
- **Idle**: flags flutter, water breathes and smoke puffs rise. Nothing sits dead.
- **Never moves**: the island base once built, and the shadow camera.

## 6. Camera

- **Turntable** (azimuth sweep of 20-90 deg over 4-8 s): the thing seen from every side.
- **Pure orthographic zoom** (frustum change): scale without perspective; a world among worlds.
- **Elevation change**: low (20-25 deg) widens the sky band for night and stars; high (about 50 deg) reads as a map.
- **Locked three-quarter wide**: the world lives on its own while lights come on.
- **Tight close-up on one arrival**: the bounce and the splash.
- **Side angle trailing a mover**: travel across the frame, never toward the lens.
- **Time-lapse sun sweep, camera still**: light is the clock.
- Intercut wide and close on beats. Transitions are hard cuts on the beat, a time-of-day change or a zoom through
  the sky. No dissolves and no perspective whip-pans.

## 7. Music

Music-led. The score is a minimal pulse at 100-110 bpm, made of pitched percussion that suits the facets:
kalimba lead, marimba pad patterns, glockenspiel pulse, pizzicato contrabass. Pentatonic major, so any landing note
fits. Each landing plays one note from a pre-written melody in order; the final sweep replays the same notes in
spatial order as the finished tune.

Arc: one kalimba note per landing at first; the marimba enters when the floors start stacking; the bass enters at
dusk; at night, all drop out except glockenspiel for the lamps. Silence: one bar before the final melody replay.

## 8. Sound

- A small wooden knock on each floor landing and a tick on each tree pop, -20 dB.
- Bells for lamps switching on; a soft swell before the night sweep.
- Gentle sea and gull ambience at -30 dB.
- Never use whooshes. Landings carry the rhythm.

## 9. Signature moves

- **Building is composing**: every piece plays a note, and the final sweep plays them back as a tune.
- **Procedural growth**: tiles rise, floors stack and trees pop in a choreographed order.
- **Scale by pure zoom**: one object fills the frame, then the world becomes a speck.
- **Turntable**: a continuous rotation around the thing being made.
- **Light as clock**: shadows sweep and every facet re-colours.
- **Emissive blocks in the dark**: lights come on one by one and a beam sweeps like a clock hand.

## 10. Pitfalls

- Smooth normals, which turn facets into blobs.
- Textures, gradients on faces or specular shine.
- A perspective camera (or one that swaps between perspective and orthographic).
- Pieces appearing without an arrival curve.
- Shadows that swim because the shadow camera follows the view.
- Too many colours per object.

## 11. Building it

three.js: `OrthographicCamera`, `MeshLambertMaterial({flatShading:true})`, one `DirectionalLight` with a
fixed shadow camera and a `HemisphereLight`. Pieces are generated procedurally (tiles from a hex grid, buildings
from boxes, trees from cones) and scheduled from a beat list: `{piece, t, kind: rise|drop|pop, note}`.
A bloom pass for night emissives. Optional CC0 low-poly kits from Kenney or Quaternius, re-coloured to the
palette with flat shading.

## 12. Range

- **Game trailer**: a world assembling ahead of the title.
- **Startup year in review**: each milestone a building that drops into place.
- **Calm content loop**: a day and night cycle on a finished island.
- **City planning explainer**: a neighbourhood growing tile by tile.
- **Network going live**: the lights of houses coming on one by one.

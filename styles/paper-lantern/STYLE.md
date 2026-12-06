# Paper-cut Lightbox

> Layers of cut paper stand one behind another inside a dark box, and a single warm light behind them turns the
> silhouettes into a glowing, deep little world.

## 1. Essence

A shadow box: five to nine hand-cut paper planes spaced in depth, lit from behind so each layer glows a slightly
different warm tone and the nearest ones fall to silhouette. The story is told by light and depth: a lamp turning
on, a window answering, layers sliding past as a journey. The feeling is tender and quiet, like a keepsake.

It is not shadow-puppet theatre (no flat screen with puppets pressed against it) and not cut-paper stop motion in
daylight (no front-lit coloured paper on a table). Light comes from behind and inside.

## 2. Materials and rendering

- three.js in perspective (fov 30). Each layer is a plane with an alpha cut-out shape (SVG path to canvas texture).
- Paper: a fibre texture (soft noise with long strands) controls translucency; thin areas glow more.
- Lighting: emissive back glow per layer computed from distance to the light; near layers get lower
  translucency, so they read as dark silhouettes with a thin warm rim.
- Edges: cut edges have a 1-2 px brighter rim where light leaks through; slight irregularity in the cut line.
- Volumetric haze between layers: additive soft planes at 4-8 % opacity.
- The box: dark painted wood frame visible at the edges in box framing, with spill light on the frame lip.
- Depth of field: a gentle bokeh on the nearest layer during rack focus only.

## 3. Colour

| Role | Hex |
|---|---|
| Box interior and room | `#0E0B14` |
| Nearest layer (silhouette) | `#1C1420` |
| Middle layers | `#5A3A48` |
| Far layers | `#A35D4F` |
| Lamp glow | `#FFB760` |
| Moonlight (cool counterpoint) | `#CFE0F0` |
| Ember accent (one small thing) | `#FF7A3D` |

Rules: brightness rises with depth (far layers brightest), except lit windows, which can glow on any layer. Only
one cool light per film. No saturated greens or blues on paper.

## 4. Type and on-screen text

- Cormorant Garamond (OFL), 500-600. Titles are paper strips cut inside the box, revealed by growing from one edge.
- Text in the picture is always paper: a letter, a sign, a name on a boat, lit from behind.
- Subtitles (if any): warm off-white Cormorant 500, 38 px, soft shadow, below the box on the dark of the room,
  74 px from the bottom, fading in just before the line.

## 5. Motion

- Everything moves like paper on a stick: layers slide, rotate about a pivot, scale in along one axis, or light up.
  No squash, no morphing, no bending.
- Figures, if used, are jointed silhouettes rotating at joints only. A film can have no figure at all.
- Light cues are the main motion: the source rises over 1 s, then each layer brightens with a 0.4 s stagger, then
  windows, then a gentle flicker (amplitude 6 %).
- Moves are slow: 16-24 frames minimum at 24 fps, long soft landings, holds of 2-4 s.
- Never moves: the box frame, the room.

## 6. Camera

- Slow dolly in, nearly frontal: being drawn into a memory.
- Lateral travel with parallax (near layers fast, far layers slow): a journey.
- Rack focus between layers: attention moving in depth.
- Locked frame with only light changing: waiting, a night passing.
- Pull out of the box at the end: the world was an object on a table all along.

## 7. Music

Art format; music and image lead, no voice. A plucked zither pattern, bamboo-style flute melody with breath,
sustained soft violins as the bed, music box for the window-light moments. No drum kit. Free rubato around 72 bpm,
A minor pentatonic resolving to C major at the end. Arc: zither alone in darkness, flute enters with the lamp,
violins swell on the crossing, everything thins to music box on the final window, then 2 seconds of silence before
the pull-out.

## 8. Sound

Soft paper rustles when layers slide, a dry click as a lamp switch turns, quiet water lapping on a lake layer, a
faint wind chime once. Sound is close and gentle, -26 LUFS under the music.

## 9. Signature moves

- The lamp turns on: the source, then far layers, then windows one by one.
- Two windows, one light: two distant places share one source, answering each other.
- Depth as distance: travel speed of each layer proportional to its depth.
- Paper that writes itself: a strip grows from its edge, revealing a word.
- The box as keepsake: pull back to find the lightbox on a table, its spill lighting real objects.

## 10. Pitfalls

- Even lighting on all layers flattens the depth; far must be bright, near dark.
- Smooth vector edges with no rim read as cheap.
- Bending or morphing paper.
- Too many layers moving at once; one or two moves per shot.
- Borrowing sacred symbols or specific festival imagery as decoration; invent the places.

## 11. Building it

three.js: layers as planes at z = 0, -0.3, -0.6 ... with cut-out textures drawn from SVG paths into canvases,
custom shader for translucency (fibre texture times light falloff), additive haze planes, bloom on rims and windows.
A timeline drives light intensity per layer. Paper fibre textures can come from CC0 texture libraries.

Demo film, "Goodnight Across the Valley" (30 s, art): a valley at dusk in seven paper layers; in a near cottage a girl
sets her lamp in the window; its glow climbs layer by layer past fields, a stream and pines to a dark shepherd's hut
high on the mountain, where her brother's window answers with its own light; the two lights pulse once together and
dim; pull back to reveal the box on a windowsill, real rain on the glass behind it.

## 12. Range

- Journeys and travel stories told without faces.
- Farewells, anniversaries and memorials.
- Places and their histories: a harbour, a mountain village.
- Gentle brand stories about craft or origin.
- Bedtime stories and seasonal greetings.

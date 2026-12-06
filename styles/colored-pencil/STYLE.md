# Colored-Pencil Science Illustration

> A patient hand-drawn cutaway in coloured pencil on cream paper, where the hidden part of the world is drawn in
> stroke by stroke while you watch.

## 1. Essence

The plate from a well-loved natural-history book, coming alive. The subject is always something hidden: under the
soil, inside a seed, below the ice. The feeling is quiet curiosity, the sense that someone careful is showing you
how a thing really is. Drawing is the motion: things are revealed by being drawn, not by moving.

It is not watercolour (no wet blooms, no bleeding edges) and not a crayon kids' book (no waxy fills, no naive
proportions). Proportions are accurate; the hand is skilled and restrained.

## 2. Materials and rendering

- Paper: cream stock with visible tooth. A tileable grain texture (256 px noise, slight vertical fibre) used twice:
  as a multiply overlay and as a mask that leaves white specks in every pigment area.
- Pigment is built in four layers per surface: a light base wash, a mid-tone hatch at 30-45 degrees, a dark
  cross-hatch only in shadow, and a final burnished highlight where colour is pressed smooth.
- Hatching: strokes 1-2.5 px wide, 8-20 px long, slight taper at both ends, 70-90 % opacity, laid in coordinates
  anchored to the surface so they never swim when the camera moves.
- Contour: graphite-coloured line 1.5-2.5 px, slightly broken, with a 1 px wobble that boils every 2 frames over
  3 drawings. Only the contour boils.
- White pencil for structure over dark areas (roots, hyphae, nerves): 1 px light lines on top of soil.
- Depth by finish: the subject is fully rendered; background keeps one wash and a faint line. No optical blur.

## 3. Colour

| Role | Hex |
|---|---|
| Paper | `#F4EEDF` |
| Graphite line | `#4A4640` |
| Leaf and moss green | `#6E8B4E` |
| Water and ice blue | `#8DB6C9` |
| Deep water | `#3F6E86` |
| Soil ochre | `#A8783F` |
| Accent (the subject: a frog, a seed, a cell) | `#D0643A` |
| White pencil | `#F8F5EE` |

Rules: colours are always slightly desaturated and grainy, never flat digital fills. The accent colour belongs to
one subject per film. Paper is allowed to show through everywhere, even in darks.

## 4. Type and on-screen text

- One OFL hand-lettered face: Patrick Hand for labels, Kalam Light for small notes.
- Labels in capitals on small paper tags, max one per shot, with a pencil leader line and a pale paper halo so the
  leader is not read as part of the drawing.
- Titles are written in pencil across the sky stroke by stroke (path reveal, 2-3 s) with a hand underline.
- Subtitles: a cream paper slip bottom-left, Patrick Hand 38 px, graphite ink, wiped on in 6 frames, one line.

## 5. Motion

- Camera moves on ones at 24 fps; drawn things move on twos (grass, a swimming frog's legs).
- Things are drawn in, not faded in: a horizon colours left to right with a ragged front; stems grow from the base
  outward with their colour already on; hatching completes within 6-10 frames behind the growth front.
- Eases are soft landings (softLand): long ease-out, no overshoot. Moves of 14-24 frames.
- Holds of 1.5-3 s on a finished plate; the boil keeps it alive.
- Never moves: the paper texture, finished hatching, the far background.

## 6. Camera

- Sink: a vertical crane from the landscape down into the cut face, the ground line rising past the frame.
- The magnifier: a pencil circle drawn around a detail; inside it the close-up is drawn from blank paper outward;
  the circle grows to fill the frame. Reverse to return.
- Follow: a slow truck beside a travelling particle, kept left of centre with room ahead.
- Focus pull by drawing: the fully-rendered state passes from one object to another.
- Orientation never rotates inside a shot group; to turn, change scale through a magnifier.

## 7. Music

Narrated; the score is an intimate acoustic bed. Nylon guitar fingerpicked arpeggios as the pad, flute lead in
short phrases between sentences, clarinet counter-line in the low register, kalimba sparkles when something is
revealed, pizzicato contrabass on roots. 78 bpm, G major moving to E minor for the underground, back to G at the
final plate. No drums. Silence for the first 2 seconds (only pencil sound) and under the most important sentence.

## 8. Sound

Pencil on paper is the signature: soft graphite scratches synced to stroke bursts, a sharper scratch for contour,
a light rub for burnishing. A quiet outdoor ambience (distant birds or wind) at -30 LUFS. Pencil sits 10 dB under
the voice and never fights it.

## 9. Signature moves

- The blank half: a finished landscape whose underground is still empty paper, waiting.
- The horizon sweep: soil or water coloured in left to right as the camera sinks, layer by layer.
- Growth drawn outward from its base, tips pointed, hatching following behind.
- White over dark: fine light lines spreading through soil to show hidden networks.
- The final plate: the full cutaway, everything rendered, the title pencilled in the sky.

## 10. Pitfalls

- Hatching that slides over moving surfaces (screen-space texture) reads as a cheap filter.
- Flat fills or perfect vector lines destroy the hand.
- Boiling everything makes it look like a jittery effect; only the contour boils.
- Blur for depth; depth is how finished something is.
- Too much in one magnifier; draw only what the sentence is about.

## 11. Building it

2D canvas. Each object is a set of closed paths with layer data (base, hatch angle, shadow mask). A stroke
generator scatters tapered strokes inside each path in object coordinates, seeded per object, and reveals them by a
growth parameter. The grain mask is applied last. Reveals are driven by a per-object `drawProgress` timeline.

Demo film, "Under the Ice" (35 s, narrated): a frozen pond in winter, drawn as a landscape with the water below
still blank; the camera sinks through the ice line as the water is coloured in; a magnifier opens on the mud where a
sleeping frog is drawn, its skin breathing oxygen from the cold water; white-pencil bubbles rise to the ice; pull
back to the full plate with "Winter, below" pencilled in the sky.

## 12. Range

- Natural science: roots, burrows, seeds, cells, tide pools.
- Picture-book explainers for children's museums.
- How old crafts work inside: a well, a kiln, a beehive.
- Gentle health explainers: inside the ear, how a cut heals.
- Field-guide style species portraits for nature reserves.

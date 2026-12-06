# Watercolor Brush

> A nature-journal world paints itself in on cold-press paper, washes blooming at their edges as the camera drifts along one continuous page.

## 1. Essence

A naturalist's field journal brought to life: transparent watercolour washes on textured paper, soft edges that
bloom and pool, pencil underdrawing showing through, small handwritten notes with leader lines. Scenes paint
themselves in as the camera arrives and wash back to blank paper when it leaves. The feeling is quiet attention,
the pleasure of looking closely at the living world.

It is not an oil or gouache painting (no opaque cover, no impasto, no hard bright highlights painted on top) and
not ink wash (colour is the point; line is light pencil, not bold brush ink).

## 2. Materials and rendering

- Paper: cold-press texture (height map from noise, 0.4 mm grain), warm white; the texture modulates every wash.
- Washes: shapes filled with a transparent colour (multiply blend, alpha 0.35-0.6), edges darkened 15-25 % where
  pigment pools (edge darkening from a blurred inverse mask), a granulation pass in the paper's valleys.
- Wet-in-wet blooms: noise-displaced soft edges that grow outward 4-10 px over 0.5 s after a wash lands.
- Layering: light washes first, then mid, then a few dark accents; whites are the paper, never painted.
- Underdrawing: pencil lines at 30 % opacity, a little wobbly, drawn before colour.
- Depth: layered planes for foreground, mid and far, far layers paler and bluer; the camera moves laterally.

## 3. Colour

| Role | Hex |
|---|---|
| Paper | `#F4EEE1` |
| Ultramarine wash (sky, water) | `#3D5A98` |
| Sap green (leaves) | `#6B8E3A` |
| Burnt sienna (earth, bark) | `#B4683B` |
| Raw umber (shadow, pencil) | `#6E5640` |
| Rose (flowers, dawn) | `#D88C8C` |
| Blue-grey (dark accents) | `#4A5560` |

Rules: mixes, not new colours: greens shift toward blue in shadow and yellow in light; no pure black; at most 20 %
of the frame is dark accent.

## 4. Type and on-screen text

- Titles: Cormorant Garamond (OFL), italic, 64-80 px, in raw umber.
- Hand notes: Caveat (OFL), 32-40 px, drawn twice over a paper-coloured halo, revealed left to right like writing,
  with a pencil leader that grows to its subject.
- Measured labels: Source Code Pro at 18 px, wide tracking ("WINGSPAN 7 CM").
- Subtitles when narrated: centred at the bottom on the paper, serif italic 36 px, ink at 78 % over a halo, no box.
- In a music-led film, words appear only as notes on the page.

## 5. Motion

- Painting-in is the main motion: an object's progress is a function of its screen position or a cue; its strokes
  each take a slice of that progress, so structure (pencil) appears first, then light wash, then darks.
- Sway only after an object is finished: a small horizontal skew, about 0.006 for trees, 0.01-0.03 for grass.
- Living things move gently and slowly: a dragonfly in 1.5 s darts with 1 s hovers, ripples as expanding ellipses.
- Brush-edge wipes reveal a scene with a wavy vertical clip; mist erases with paper-coloured layers rising.

## 6. Camera

- Long lateral dolly over a continuous world: a journey, cause and consequence.
- Vertical tilt along one object (a tree, a reed): scale.
- Locked sheet with things painted in: study, attention.
- Slow push into a detail: the observer leaning in.
- Change in time on a locked view: seasons, growth.
- Mist wash to blank paper: chapter end. Hard cuts are rare.

## 7. Music

Acoustic and gentle; here the score leads and the page needs no voice. Ambient-wonder at 72-80 BPM in E-flat major:
a felt-damped piano plays a simple motif, a flute answers it, fingerpicked nylon guitar keeps a light pulse, soft
violins hold long notes, kalimba sparkles when a creature appears. No drums. Each season varies the same motif:
spring bright and rising, summer full, autumn in the relative minor, winter piano alone in the high register. The
final mist erase lands on a sustained chord that fades with the paint.

## 8. Sound

- A soft brush stroke and a water drip as washes land, paper rustle when the page shifts.
- One ambience per season, very low: birds in spring, insects in summer, wind in autumn, near-silence in winter.
- A gentle low thump only for a big event (a fish jumping, a branch falling).
- Effects sit under the music by 8-10 dB.

## 9. Signature moves

- Painting-in as reveal: the world appears stroke by stroke as the camera arrives.
- Burst: a whole group paints in at once for a peak (a field in bloom).
- Specimen with note: one hero subject with a handwritten label and leader line.
- Palette as data: sky and ground tints shift by a measured value (temperature, season).
- Mist erase: the world washes back to paper.

## 10. Pitfalls

- Opaque fills or flat vector colour with a paper texture laid on top.
- Uniform soft edges everywhere; good watercolour mixes hard edges with soft blooms.
- Painted white highlights; whites must be paper.
- Too many dark accents, or black.
- Cuts and dissolves between unrelated scenes instead of continuous moves.

## 11. Building it

- 2D canvas or WebGL: each object is a list of strokes (path, colour, wetness); a fragment shader composites washes
  with edge darkening, granulation from the paper height map and bloom displacement.
- Precompute each object's painted state into a texture once finished, for speed.
- Camera as a lateral transform over a long scene strip, with parallax layers.
- CC0: ambientCG paper textures; Freesound CC0 birds, water and brush sounds.

## 12. Range

- Nature documentary short: one habitat through a day or a year.
- Travel film: a route painted along one long page, stops annotated.
- Science explainer: a life cycle (frog, butterfly) with specimen notes.
- Wedding or family keepsake: a garden or place painted in, names in hand notes.

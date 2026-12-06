# Urban Sketch · Pen & Wash

> A travel sketchbook page comes alive: a fine pen draws a street in its true stroke order, loose watercolour washes bloom in after it, and the margin fills with handwritten notes.

## 1. Essence

On-location sketching in a sketchbook: a confident fineliner line that overshoots its corners, loose transparent
washes that do not stay inside the lines, and plenty of white paper. The drawing is the spectacle: we watch the
line find the building, then watch colour arrive. The page is a real object, with a gutter, margins, a date and a
weather note. The feeling is relaxed attention, a morning at a cafe table noticing a city.

It is not:
- **Architectural rendering**: no ruler-perfect perspective, no full colour coverage and no shading gradients.
  Lines wobble and washes leave white.
- **Children's crayon or comic ink**: the line is thin and even (a fineliner), and colour is transparent wet wash.

## 2. Materials and rendering

- **Paper**: warm white `#FBF8F1` with a cold-press texture (a tiling height map at 1024 px, used to modulate wash
  density) and a soft gutter shadow when the page is shown.
- **Pen line**: 1.6-2.2 px in sepia-black, with slight width variation from pressure. Lines overshoot corners by 4-12
  px, sometimes double up (a second pass offset 1-2 px), and break where a form is lit.
- **Hatching**: short diagonal strokes (45 deg, spacing 4-5 px) for shadow sides, with no crosshatching except in
  doorways and under awnings.
- **Wash**: transparent layers with granulation (pigment noise) and a darker edge where the wet front dried
  (edge darkening 15 %). Washes miss the lines by 3-15 px and leave white highlights. At most three layers.
- **Wet front**: a wash spreads from a source as a noisy expanding boundary (a distance field plus noise) at
  80-200 px/s, then dries over 0.5 s.
- **Figures**: carrot people for distant crowds (one wash blob, two leg lines, a head dot); near figures as loose
  gesture lines.
- **Boil**: moving figures boil at 12 fps (line wobble and wash seeds change every 1/12 s); the static page never
  boils.

## 3. Colour

| Hex | Role |
|---|---|
| `#FBF8F1` | paper |
| `#2B2420` | sepia-black pen |
| `#7FA7C9` | cerulean wash, sky and windows |
| `#D9A066` | raw sienna wash, stone and sunlight |
| `#B9604A` | burnt red wash, roofs, awnings, the accent |
| `#8AA678` | sap green wash, trees and shutters |
| `#9A9AA8` | neutral grey wash, shadows |

Rules: washes are transparent (alpha 0.25-0.45 per layer) so lines show through. Roughly 40 % of the page stays
unpainted. "The one coloured thing" (a single tinted object in a line-only page) uses the burnt red or a pure
yellow `#F2C230`.

## 4. Type and on-screen text

- All text is handwriting on the page, written left to right with pen sound, and it moves with the camera.
- **Faces** (OFL): Reenie Beanie for corner notes (day, time, weather, place); Caveat 500-600 for titles and the
  colophon, left-aligned in the blank margin, 72-110 px.
- **Subtitles**, if there is a voice: handwritten lines in the page margin or a caption strip written into the lower
  margin in Caveat at 44 px, never a generic overlay box. Hold for at least max(1.8 s, speech + 0.6 s).
- The style works well without any voice.

## 5. Motion

- The camera moves every frame, smoothly (24 fps); figures boil at 12 fps.
- **Pen speed**: 600-1200 px/s along the stroke, in a believable order (big outlines first, then windows, then
  hatching and details). A small pause of 2-4 frames between strokes.
- **Performance**: anticipation, action, follow-through; footsteps on the beat.
- **Invisible forces are drawn**: wind as ink curls that draw on and erase from the tail; sound as short ink lines;
  heat as wavy strokes.
- Colour never snaps: it blooms from a point or arrives through the field as a wet front.
- **Never moves**: the paper, the gutter and the finished line work.

## 6. Camera

- **Hold while the pen draws**: the act of noticing.
- **Push-in**: a detail observed (a sign, a face, a cat on a sill).
- **Lateral follow on a spring**: a walker, a bicycle, a tram.
- **Crane up**: a view opening to roofs and sky.
- **Slow pan across a line-only area**: the world before colour; a quiet start.
- **Tilt into the margin**: from picture to words.
- **Pull back to the whole page**: the sketch as an object; a summary.
- **Page turn to a new spread**: another time or place.
- Transitions are camera travel on the page, page turns or colour arriving. No dissolves.

## 7. Music

Music-led, or lightly narrated. The score is a cafe jazz waltz trio at 132-150 bpm in 3/4: clarinet lead, flute
counter-line, accordion as the pad, walking upright bass and brushes on snare. Harmony is major with secondary
dominants and a ii-V into each new section; the clarinet tune is simple and singable.

Arc: accordion and bass alone while the pen draws; brushes enter when the first figure moves; the clarinet takes the
tune when colour arrives; the flute answers at the pull-back to the page. Silence: one bar of only pen sound before
the colour arrives.

## 8. Sound

- Pen on paper for every stroke (a fine scratch, pitch varying with speed), -22 dB.
- Paper handling on page turns.
- City ambience (footsteps, a distant tram bell, cafe cups) at -28 dB.
- A small bell or click for a door or a shop sign.
- Never use whooshes.

## 9. Signature moves

- **Line before colour**: the pen draws a subject in real stroke order, then the wash drops in.
- **Colour as arrival**: wash spreads from a source with a wet front, so an event paints the page.
- **The one coloured thing**: a colourless sketch with a single tinted protagonist.
- **The page as frame**: pull back until the whole page shows, with margin notes.
- **Carrot people**: distant crowds as one blob, two legs and a dot.

## 10. Pitfalls

- Perfect ruled perspective and closed, clean outlines.
- Washes filling every shape exactly, or opaque colour.
- Static parts of the page boiling.
- Typed text over the drawing.
- Black outlines too thick, turning it into a comic.
- Too much detail; the sketch must leave things out.

## 11. Building it

2D canvas: a line layer (polylines with stroke order and timing, drawn with a jittered width profile), a wash
layer (each wash a polygon with a noisy distance-field mask, granulation noise and edge darkening, revealed by a
growing front), and a paper texture multiply. Scenes are authored as ordered stroke lists from simple geometry
(rectangles for facades, arcs for awnings). Camera is a 2D transform on the page. Fully procedural; an optional CC0
watercolour paper scan from ambientCG.

## 12. Range

- **Travel diary**: a week in a town, one spread per day.
- **Architecture**: a building drawn in true stroke order with its history in the margin.
- **Lifestyle brand**: a cafe's morning, the product as the one coloured thing.
- **City guide**: a walk between three places, the route drawn on the page.
- **Event recap**: a market day sketched as it fills.

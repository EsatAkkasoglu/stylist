# Isometric Infographic

> A whole process laid out on one isometric board, where a drawn route line leads the camera from station to station
> and every number is counted out in little identical icons.

## 1. Essence

A clean isometric map of a system, seen from 30 degrees, where blocks have flat lit tops and two shaded sides. The
story is a journey through the system: a route line draws ahead, the camera follows, buildings open in cutaways,
and quantities appear as rows of identical icons. The feeling is orderly understanding: the whole and the part at
once.

It is not a toy diorama (no soft clay, no tilt-shift blur, no cute characters) and not a technical CAD drawing (no
dimension clutter, no wireframe). It is an editorial board: friendly, exact and readable.

## 2. Materials and rendering

- True isometric projection: x axis at 30 degrees, y at 150 degrees, z vertical; no perspective. 2D canvas with an
  iso transform, or three.js with an orthographic camera rotated (45, 35.264).
- Blocks: top face base colour, left face 12 % darker, right face 24 % darker. No textures, no gradients.
- Outlines: 1.5 px ink on silhouette edges only, 0.75 px on inner edges at 40 %.
- Ground: one large pale plate with a 1 px grid at 6 %; water is a flat blue plate with 3 px white wave dashes.
- Cutaways: a section cut leaves a hatched rim (45 degree lines, 4 px spacing) on every cut face.
- Shadows: flat parallelogram shadows cast at 30 degrees, 10 % ink, no blur.
- People and vehicles are tiny simple forms (capsule bodies, box vans), 8-24 px tall.

## 3. Colour

| Role | Hex |
|---|---|
| Ground | `#EDEBE4` |
| Ink (outlines, type) | `#2B2D42` |
| Subject accent (honey, goods, the tracked thing) | `#F7C548` |
| Nature green | `#7FB069` |
| Water and infrastructure blue | `#4F7CAC` |
| Built grey | `#C9C6BD` |
| Alert red (problems, losses) | `#D1495B` |

Rules: the tracked subject is always the accent colour. Focus plus context: when one station is discussed,
everything else desaturates to built grey over 10 frames. Side shading uses the same hue, never black.

## 4. Type and on-screen text

- Jost (OFL). Station titles 600 caps, 30 px, tracking +0.12 em. Big numbers 400, 44-64 px, units at half size.
- All text has a 7 px halo in the ground colour so it reads over blocks.
- Label pins: ink ring dot, vertical leader, horizontal rule, text; pins point away from the subject.
- Titles may be set as isometric type lying on the ground plane, extruded 6 px.
- Subtitles: a pale card with a 6 px radius and ink border, a tiny iso cube as a bullet, Jost 500 40 px, bottom
  centre; the border draws first, then the text wipes in. Keep the bottom 170 px clear.

## 5. Motion

- 24 fps on ones. Nothing moves without a line leading it: the route draws slightly ahead of the camera; a leader
  grows before an inset opens; a cut line draws before a skin slides away.
- Cutaway: cut line 0.3 s, near skin slides out along its normal 0.35 s (ease-out), hatched rims fade in last.
- Icon fills: icons pop in with a back-ease overshoot, one per beat subdivision; counters run over the same span.
- Accumulation equals acceleration: arrivals on quarters, then eighths, then waves.
- Solids arrive by motion (rise from the ground, slide in), never by opacity.
- Never moves: the ground plate, the projection angle.

## 6. Camera

- Follow along the route: process, cause and effect.
- Hold wide with a circular inset: the system and one worker at once.
- Push through nested cutaways: falling into scale.
- Fast logarithmic pull-out at the end: the finished infographic, every label on screen.
- Locked frame while things accumulate: a system filling up.

## 7. Music

Narrated; light acoustic score. Kalimba lead in short motifs, marimba counter-line, nylon guitar strum as the pad,
glockenspiel on each icon pop, pizzicato contrabass, woodblock ticks as the pulse. 96 bpm, D major, bright and
unhurried. Arc: kalimba alone at the first station, add one instrument per station, all together at the pull-out,
then a single glockenspiel note on the final number. A half-bar rest before each big number.

## 8. Sound

Paper-soft ticks for icon pops, a small wooden thud when a block lands, a quick paper slide for cutaway skins, a
faint outdoor ambience under everything. Effects -10 dB under voice; ticks are pitched to the key.

## 9. Signature moves

- Cutaway: cut line, skin slides away, hatched section rims remain.
- Pictogram count: identical icons regrouped into a new arrangement each time (a bar, a calendar, a shape).
- Tracked subject: one object followed with a "you are here" ring through every station.
- Frame within the frame: a leader grows into a circular close-up inset.
- Scale reveal: the final pull-back where the whole board becomes the summary chart.

## 10. Pitfalls

- Mixing perspective into isometric (a vanishing point anywhere breaks it).
- Fading solids in; they look like ghosts.
- Labels that cover the subject or collide with each other.
- Too many stations; four to six is the limit for 40 seconds.
- Decorative trees and clouds that carry no information crowding the board.

## 11. Building it

three.js with an orthographic camera is easiest (blocks as boxes, faces coloured by normal), or 2D canvas with an
iso transform and painter's-algorithm sorting. The route is a polyline on the ground plane revealed by
dash offset. Icons are SVG paths instanced in iso space. Optional CC0 low-poly props can be flattened to the palette.

Demo film, "One Jar of Honey" (34 s, narrated): on a fictional island, a route starts at a hillside of hives (a
cutaway shows the frames), runs to a small extraction shed, through a filling line where jars pop in as icons, onto
a ferry, into a corner shop; jar icons regroup to show one hive's summer filling a single crate; pull out to the
whole island board.

## 12. Range

- Supply chains: coffee, cotton, recycling, parcels.
- How a city works: water, power, transport.
- Annual reports: operations as one board.
- Science processes: the water cycle, a factory cell.
- Onboarding films: a company's departments as stations.

# Assembly-Line Diagram

> A cutaway factory floor drawn in clean ink, where one piece of cargo rides a belt through numbered stations that
> start up the moment it lands.

## 1. Essence

Any process becomes a building you can see into: floors stacked like a dolls' house, rooms joined by belts, chutes
and pipes, each room a station with one machine and one small worker doing one job. The feeling is the pleasure of a
well-run system: you watch a thing go in raw and come out finished, and every step has a reason.
It is not an engineering schematic (no symbols to decode, no wiring) and not a cartoon with a plot of its own (the
workers are props, not characters with arcs). The cargo is the hero; the line is the world.

## 2. Materials and rendering

- One long sheet, drawn as a side-on cutaway (orthographic, no perspective). Floors are slabs 28-40 px thick with a
  2.6 px ink outline and a hatched cut face (45 deg lines, 6 px apart, 1 px).
- Line weights: 2.6 px for walls, slabs and machines; 1.6 px for interior detail; 1 px for hatching and dotted flow.
- Fills are flat with one hard-edged shadow per object (offset 4 px down-right, ink at 18 %). No gradients except a
  soft vignette at the frame edge.
- Machines are built from primitives: rounded rectangles, rollers (circles with a cross that rotates), hoppers
  (trapezoids), presses (a block on two rails), spray nozzles (triangles with dotted fans).
- Workers are capsule bodies with a round head, no face detail beyond two dots; two-frame actions (raise, lower).
- Cargo is a simple rounded shape in the accent colour with a 2 px ink line, always larger than it would be in reality
  so it reads at phone size.
- Paper texture: a faint 3 % noise layer, static (never boils).
- Three.js mode A is allowed for one object (a crate or a part that turns in 3D) rendered flat-shaded with the same
  ink outline (inverted-hull outline, 2.6 px equivalent).

## 3. Colour

| Role | Hex |
|---|---|
| Paper background | `#F2E8D5` |
| Ink (all lines, text) | `#2B2A33` |
| Slab and wall fill | `#B9B3A6` |
| Station blue (machines) | `#3E7CB1` |
| Cargo amber (the hero) | `#E8A33D` |
| Signal red (alarms, STOP) | `#D9483B` |
| Output mint (finished goods) | `#7FB89A` |

Rules: the cargo colour appears nowhere else until it becomes output. When cargo splits, each stream gets its own
colour (amber, mint, blue) and keeps it to the end. Red is only for alarms, gates and the one warning per film.

## 4. Type and on-screen text

- Big Shoulders Display 800-900 for plaques, legend tags and the title; Archivo 600-800 for small labels and subtitles.
- Plaques: cream board, ink frame, a number circle and a short metaphor name ("ENZYME ROOM"), 34-44 px caps.
- Subtitles: Archivo 600, 34 px, ink on a paper-coloured bed, bottom centre, one line, hold at least 1.8 s.
- Labels sit on the building, never float in the sky. At most one leader line per frame.

## 5. Motion

- 24 fps on ones. The belt never stops; it moves at a constant 60-90 px/s in screen space at the default zoom.
- Cargo travels at belt speed and eases into each station over 10-14 frames (softLand), then the station starts on
  the beat it lands: rollers turn, the press drops (6 frames down, 2 hold, 8 up), the worker does a two-frame action,
  the number circle fills and pops 0.9 -> 1.0 with a small overshoot.
- Plaques drop on chains from above and bounce once (amplitude 8 px, 12 frames).
- Machines repeat their cycle on the music's grid; repetition is the comedy.
- Drawn reveals: a new room is inked line by line (walls first, 0.4 s; machine, 0.5 s; fill floods in, 0.2 s).
- Never moving: the building itself, the paper, the labels once placed.

## 6. Camera

- Truck with the cargo along a floor: the default, the cargo held at the left third.
- Tilt down a chute with slabs wiping past: going down a level.
- Push through a door shape: entering a sub-process.
- Porthole POV (circular mask, 40 % of frame height): the outside event that starts the line.
- Follow one colour after a split while other pipes turn away.
- The great pull-back: the whole building in silhouette with every station lit, used once, at the end.
- Motion blur from the camera's speed on whips only; one rendered pass, no stacked ghosts.

## 7. Music

Chamber march, 108-116 bpm, 2/4. Clarinet carries a cheerful tune; flute answers; staccato bassoon and tuba keep the
oom-pah; spiccato cellos are the bed; glockenspiel marks each number pop. Each new station adds one voice, so the
arrangement grows with the line. Woodblock and a soft bass drum hit with the presses. Silence for one bar when an
alarm or gate stops the cargo, then the march restarts on the downbeat. Key: F major, a lift to G for the final pull.

## 8. Sound

Stamps on presses, shutters for doors and hatches, small bells on station starts, one alarm per film. Belt hum as a
low bed at -30 LUFS short-term; effects sit 6 dB under the narration and land exactly on the beat with the visual.

## 9. Signature moves

- Station starts: cargo lands, machine starts, worker acts, number pops, all on one beat.
- Taking it apart into colours: one lump enters a sorting room and leaves as three coloured streams with legend tags.
- Gatekeeper: a worker raises STOP, lets one portion through, raises STOP again.
- Warehouse and clock: goods shelved, the clock spins, lights dim, workers doze until an alarm.
- Light the whole line: the pull-back where a glow runs intake to output and every number pops in order.

## 10. Pitfalls

- Too many stations on screen at once; show three at most before the final pull-back.
- Perspective or 3D rooms; the cutaway must stay flat and side-on.
- Cargo that changes size or colour without a station causing it.
- Text floating in empty space instead of hanging on the building.
- Workers with expressive faces and their own gags: they steal the eye from the process.
- Belt stopping for a cut; the line is continuous.

## 11. Building it

2D canvas (or SVG) on one tall-and-wide sheet, roughly 6000 x 3000 world units; a virtual camera
(x, y, zoom) eased in log space. Each station is an object with `arrive(t)`, `cycle(t)` and `draw(ctx, t)`;
the cargo's position is a function of t along a polyline path (belt segments, chutes, pipes) with eased dwell
points. Render is a pure function of t. Optional three.js layer for one turning 3D part. No external assets;
paper noise is procedural.

Demo shot list, The Hive Works (34 s, narrated):

0-5 s: porthole on a meadow; a bee lands on a flower; the porthole becomes the hive's intake door.
5-12 s: a drop of nectar (amber) rides the belt into Station 1, ENZYME ROOM; workers spray, the drop turns gold.
12-19 s: tilt down a chute to Station 2, FANNING HALL; rows of fans spin on the beat, steam lines rise, the drop
shrinks to a thick bead. Narrator: "Thousands of wings dry it until it is thick enough to keep."
19-25 s: gatekeeper at the CAPPING PRESS lets one bead through per beat; each cell is stamped shut.
25-30 s: warehouse: the clock spins through winter, lights dim, workers doze.
30-34 s: the great pull-back; a glow runs from intake to warehouse, the hive's silhouette fills the frame.

## 12. Range

- Supply chain: a coffee bean from farm to cup, each port a floor.
- Biology lesson: digestion or a cell making a protein, organs as stations.
- Software: a request through a data pipeline, the gatekeeper as a rate limiter.
- Civic explainer: how a recycling plant sorts a bin's contents into colours.
- Energy: a battery as a warehouse that stores and releases on an alarm.

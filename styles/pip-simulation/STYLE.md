# Blob Simulation

> Soft round creatures hop around a clean board, eat, tire and multiply under simple rules, and the camera rises from one of them to the chart they all become.

## 1. Essence

An agent-based model made visible. A cast of small, round, one-colour creatures (**Pips**) lives on a flat board
under a few stated rules. The simulation is real: positions, energy and births come from code, then the drawing
makes it charming. The story always runs from one individual to the population, and ends on one held number or
chart. The feeling is curious and fair: you watch the rule work and see the result arise on its own.

It is not:
- **A dashboard or infographic**: charts are made of the Pips themselves, printed on the board, not floating panels.
- **A cute cartoon**: the Pips have no faces beyond two eyes, no dialogue and no slapstick. Their behaviour is the
  rule, not a gag.

## 2. Materials and rendering

- **Board**: a large flat plane in soft cream with a faint grid (1 unit cells, lines at 6 % darker), a rounded edge
  bevel and soft contact shadows.
- **Pips**: capsule-sphere bodies (radius 0.25 units) with smooth shading (Lambert plus a subtle rim), one flat
  colour per strategy or trait, and two black oval eyes with a white glint that look toward their target. No mouth.
- **Food (beans)**: small green ellipsoids that pop up out of the board.
- **Board prints**: rings, number lines, bar slots and labels are drawn on the board as decals (same lighting), not
  as screen overlays, except the one big number.
- **Light**: one key directional light with soft shadows (the shadow camera never follows the view), a hemisphere
  fill, gentle ambient occlusion and no bloom.
- **Spent state**: a Pip that runs out of energy desaturates to spent grey over 0.6 s.
- Render in three.js (A: 3D objects with 2D type) at 30 fps, smooth on ones.

## 3. Colour

| Hex | Role |
|---|---|
| `#F3EEE3` | board |
| `#2D3142` | ink, type and eyes |
| `#4F86C6` | blue Pips, strategy A |
| `#F28C38` | orange Pips, strategy B |
| `#7FC8A9` | mint, births, new-generation wave |
| `#8BC34A` | bean green |
| `#B7B2A8` | spent grey, departures |

Rules: one colour per strategy, at most three strategies on screen. Mint means new or born; grey means gone. The
board stays cream. The background behind the board is one soft vertical fade (`#E9E3D6` to `#F3EEE3`) and nothing else.

## 4. Type and on-screen text

- **Fredoka** 600 (OFL) for titles and the one big number per frame, 120-168 px. Its rounded shapes match the Pips.
- **Inter** 500/600 (OFL) for explanations (24-30 px), labels and ticks; eyebrows in capitals at 15 px with 2 px
  letter-spacing.
- **Hierarchy**: each frame has exactly one largest piece of type and it is the result (a head count, a generation,
  a mean). Never use an outline, a drop shadow or a header bar.
- **Subtitles**: Inter 500 at 30 px in ink on a cream pill at 90 % opacity, bottom centre. Hold for at least
  max(1.8 s, speech + 0.6 s).

## 5. Motion

- **Hop by distance**: the hop phase is distance travelled divided by stride (stride grows with speed). When a Pip
  stops, the hop amplitude fades with a smoothed "moving" factor, so feet never slide and no Pip freezes mid-air.
  Lean forward 0.12-0.22 rad and squash or stretch by up to 8 %.
- **Anticipation and follow-through**: turn and crouch before a run; the body bulges as it eats and the bean flies
  into it; a spent Pip slumps and greys; at a verdict the ones that leave stretch up once and shrink away, never
  squashed; a newborn pops out beside its parent with a ring printed on the board.
- **Breathing**: idle Pips breathe (2 % squash, each with its own phase) until the final hold, which is perfectly
  still.
- **No interpenetration**: in the simulation Pips are points; each frame the drawn positions are relaxed apart
  (three passes by body radius) so neighbours touch but never merge.
- The result is held: when a verdict or chart lands, picture and camera stop for at least 2.5 s.

## 6. Camera

- **From one to all**: a low close-up on one Pip (camera 1-1.3 units high, 3-3.5 away), then a rise to overhead or
  a crane to a board-wide view, along a spherical interpolation around a sliding look point.
- **Overhead** for rules and time-lapses: nearly vertical, screen "up" fixed to the board, slowly orbiting so it
  never sits dead.
- **Tracking at Pip height from the side** for a race.
- **Focus pull** to hand the story from one Pip to another.
- Hard cuts only on rhythm points (a start, a cut into and out of a close-up). Everything else is one continuous
  camera.

## 7. Music

Narrated. The score is a warm minimal pulse at 100 bpm in 4/4: kalimba lead, handpan counter, marimba pad
patterns, glockenspiel pulse, pizzicato cellos as the bass. No piano, no bowed strings and no drum kit. Harmony is a
slow two-chord vamp (I and IV in a major key) with a third chord (vi) added as the population grows. The tempo
never changes; generations land on downbeats.

Arc: kalimba alone on the single Pip; the marimba enters when the board fills; the bass enters on the first verdict;
everything drops out for the held result except one sustained handpan note. Silence: the half-second before the verdict
sweep.

## 8. Sound

- Tiny pitched clicks on each bean eaten (random notes from the current chord), -24 dB.
- A soft pop for each birth and a low, short thud for each departure.
- No ambience. The board is a quiet room.
- Keep all effects 10 dB under the voice.

## 9. Signature moves

- **Bean rain**: food pops up out of the board in rings around the subject.
- **The race**: a low tracking shot of one Pip running a rule, its energy bar draining.
- **Running dry**: slow motion as one Pip greys and slumps.
- **The verdict sweep**: a line crosses the board; leavers shrink away leaving grey rings, newborns pop up with mint
  rings, and the head count rolls.
- **The morning wave**: a mint band sweeps the board; behind it the new generation appears.
- **Pips into the chart**: every Pip walks into its slot in bars printed on the board, one Pip per individual.

## 10. Pitfalls

- Faking the result: the numbers must come from the simulation the viewer watched.
- Faces, mouths or expressions that tell the viewer how to feel.
- Floating 2D charts on top of the 3D board.
- Feet sliding, Pips intersecting, or a camera that never stops.
- More than one big number per frame.
- Glossy materials, bloom or a busy background.

## 11. Building it

three.js scene with a seeded simulation stepped at a fixed rate (for example 10 ticks per second) and decoupled
from rendering; drawn positions are interpolated and relaxed. A `Pip` record holds `{pos, vel, energy, trait,
state}`, with rules as pure functions. Board decals are a canvas texture redrawn when the prints change. The
camera is a set of keyed shots with slerped transitions. Fully procedural; no assets needed.

## 12. Range

- **Evolution lesson**: a trait spreading or fading over generations.
- **Game theory**: sharers and grabbers splitting beans.
- **Epidemic model**: a mint infection spreading and fading as rules change.
- **Queues and markets**: Pips choosing the shorter line.
- **Classroom challenge**: "guess the result" before the verdict sweep.

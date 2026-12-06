# Dark Tech Launch

> A product shown the way a launch-event stage shows it: one live element on a near-black screen, interfaces that snap
> into grids on the beat, and numbers that lock out of glyph noise.

## 1. Essence

Software as theatre. A near-black stage, one living interface element as protagonist, and every motion landing on
the grid and the beat. The feeling is controlled confidence: nothing wasted, everything deliberate, a big number held
in silence. It is not a glossy 3D gadget ad (no chrome, no lens flares, no exploding particles) and not a dashboard
screen recording (no real-app captures, no clutter). Interfaces are drawn, simplified and composed like posters.

## 2. Materials and rendering

- Flat UI planes on a near-black field; panels are rounded rectangles (radius 14-20 px at 1080p) with a 1 px border
  at 8 % white and a soft drop shadow (blur 40 px, 50 % black).
- Glass panels: a 10 % white fill plus a backdrop blur of 20 px over moving content only.
- Light: one soft accent glow behind the hero element (radial, 30 % opacity), and the light-reveal band (a soft
  diagonal sweep that turns pixels on).
- Depth: up to three parallax planes; a mild depth of field on the back plane during push-ins.
- 3D mode A: one product object or icon may turn in three.js (MeshPhysicalMaterial, low roughness, one rim light),
  composited flat.
- Generated content: hundreds of toasts, cards or rows spawned by rule, never hand-placed.
- No noise, no grain, no boil: precision is the material.

## 3. Colour

| Role | Hex |
|---|---|
| Stage black | `#0A0B0F` |
| Panel | `#15171E` |
| Hairline | `#2A2E3A` |
| Primary text | `#F4F5F7` |
| Secondary text | `#8A90A0` |
| Accent electric blue | `#5B8CFF` |
| Success mint | `#3DDC97` |

Rules: one accent per film plus mint for the resolved state. Red only for a single error moment. Large type is white;
small labels are grey. Never a light background except for the final logo flash (one frame of `#F4F5F7`, optional).

## 4. Type and on-screen text

- Inter (variable) for UI, headlines and captions; Inter Tight 600 for giant numbers (tracking -4.5 %); JetBrains
  Mono for labels, file names and status text (small caps feel, tracking +8 %).
- Headlines: one line per screen, 72-110 px. The big number gets its own screen, 280-420 px, no caption on it.
- Captions are a toast component: bottom centre, dark translucent pill, 1 px light border, Inter 500 ~40 px, a small
  accent dot that pulses while the voice speaks. Enter: rise 12 px + fade, 0.16 s. Hold at least 1.8 s.
- Text the cursor types on screen is its own subtitle; do not burn it twice.

## 5. Motion

- 24 fps on ones. Moves start a beat early and land on the beat.
- Easing: fast-out with one small overshoot (back, s ~1.3) and an immediate settle; no floaty sine drift.
- Spawns are short and typed, 0.2-0.3 s, one motion per element type: toasts drop and bounce, cards slide in,
  badges pop, rows fling.
- Flights follow curved paths with overshoot along the final tangent; same-type elements bend the same way and never
  cross.
- Tension: a 2-3 px tremble at 18 Hz on the hero element.
- Freeze: everything stops mid-air on one frame; only the accent dot keeps breathing.

## 6. Camera

- Locked extreme close-up on a tiny element (a cursor, a status dot): intimacy.
- Continuous pull-back keyed per bar in log space: accumulation.
- Push-in through a frozen frame: a decision.
- Whip pull-out in one beat: cause and effect seen at once.
- Dive into a small element (log zoom) and match cut: going inside the detail.
- Near-locked frame while the product turns under a light sweep: the hero reveal.
- Transitions are UI expand and collapse: a shot change is an element expanding to fill the frame.

## 7. Music

Promo, minimal pulse at 120 bpm, D major with suspended chords (Dsus2 - Bm7 - Gmaj7 - Asus4). Marimba plays an
interlocking eighth-note pattern as the bed, vibraphone the sparse lead, a muted pluck the sixteenth pulse, synth bass
on roots, glockenspiel accents on the snap-grid hits. No drum kit: the pulse is the drum. Arc: build by adding a
layer every 4 bars; at the freeze the whole score drops to digital silence for 1 s; resolve on a single held vibes
chord under the number.

## 8. Sound

Dry ticks for spawns (pitched up as they accelerate), soft thumps on landings, a low drone riser into the reveal.
UI sounds sit at -26 LUFS; one soft thump on the big number, then silence.

## 9. Signature moves

- Generated accumulation: UI spawned by rule, faster and faster, until the screen is buried.
- The snap grid: everything flies into an invisible grid in one beat.
- The living element: the smallest live element is the protagonist and the brand mark.
- Freeze: everything stops and the sound drops to zero, then one push-in.
- Number from glyph noise: digits scramble and lock one per sixteenth note with a small bounce.
- Put-away: the interface dismantles itself one part per beat until one element is left.

## 10. Pitfalls

- Real app screenshots or stock UI kits; draw a simplified, invented interface.
- Too many colours or gradients; one accent.
- Slow fades and floaty motion; this look snaps.
- Captions over the big number.
- Lens flares, chrome text, particle explosions.

## 11. Building it

HTML/CSS with GSAP-style timelines, or 2D canvas, rendered deterministically from t. Build a small component set
(toast, card, row, dot, cursor, number) each with one spawn motion. Generated crowds come from a seeded random
generator with spawn intervals that shrink geometrically (0.4 s -> 0.03 s). Optional three.js layer for one object.

Demo shot list, Quiet Hours (24 s, promo, invented app "Quietkeep"):
0-3 s: extreme close-up on a phone's status dot, breathing; one toast drops in.
3-9 s: generated accumulation: toasts spawn faster and faster, pull back per bar until the phone is buried.
9-10 s: freeze; silence.
10-16 s: put-away: the toasts fly out along curved trails into three rows (People, Later, Never), one row per beat.
16-20 s: number from glyph noise: "-83%" locks digit by digit; caption toast: "alerts you never needed".
20-24 s: light sweep reveals the word "Quietkeep" beside the single calm mint dot.

## 12. Range

- SaaS launch: a feature name revealed under a light sweep.
- Developer tool: a deploy landing everywhere in one whip pull-out.
- Year in numbers: big numbers each on their own screen.
- Security product: a breach caught in a freeze.
- Internal keynote: a roadmap snapped into a grid.

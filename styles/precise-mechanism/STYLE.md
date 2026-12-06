# Color-Coded Mechanism

> A grey machine is cut open on a clean drafting sheet and its systems dye themselves one colour each, so the viewer can follow force and signal through the parts.

## 1. Essence

A precise technical-illustration look in motion: a mechanism modelled accurately, rendered in neutral greys on a
white drafting ground, then cut open, exploded and coloured system by system (energy red, timing blue, signal
yellow) as the narration reaches each one. Every motion is driven by true ratios. The feeling is calm mastery:
the viewer finally sees how the thing works.

It is not a glossy product commercial (no reflections, no dramatic lighting, no hero spins for their own sake)
and not a blueprint (no blue ground, no white line art only; this is shaded and solid).

## 2. Materials and rendering

- three.js, matte materials (roughness 0.7, metalness 0.1), light grey parts with slightly different values per
  part (`#C7CBD0` to `#9AA0A8`) so edges read without colour.
- Outlines: an inverted-hull or edge-detect pass, 1.5 px dark grey on silhouettes, 0.75 px on creases.
- Lighting: soft key from the upper left, fill from the right, hemisphere ambient; ambient occlusion for contact.
- Section cuts: a clipping plane through the housing; cut faces filled with 45-degree hatching in world space,
  hatch spacing 6 px, colour of the cut part's system or mid grey.
- Ground: a white sheet with a faint 10 mm grid, a thin border and a figure line in the lower left.
- Colour dye: a system's parts blend from grey to their hue over 0.6 s, in the order energy flows.

## 3. Colour

| Role | Hex |
|---|---|
| Drafting white | `#F5F5F2` |
| Grid and border | `#B9BEC4` |
| Ink (outlines, labels) | `#1C1F24` |
| Energy (springs, motors) | `#E2483D` |
| Timing (oscillators, escapements) | `#2F6FD6` |
| Signal (outputs, triggers) | `#F2B705` |
| Motion transfer (gears, shafts) | `#2FA36B` |
| Structure | `#8A9099` |

Rules: one hue per system for the whole film; uncoloured parts stay grey; never more than four systems coloured.

## 4. Type and on-screen text

- Titles and labels: Inter (OFL), 600-650 weight, tight tracking; headline 60-64 px, part names about 30 px with one
  18 px explanatory line.
- Figure lines, readings and units: Source Code Pro caps, wide tracking, 13-18 px grey ("FIG. 2 - ESCAPEMENT").
- Labels grow from the part: a leader draws from a dot on the part, a colour dot in the system hue pops, the text
  slides in 8 px. Labels re-project every frame and leave with their part.
- Ratios and comparisons: the number at 120 px or more, held at least 2.5 s.
- Subtitles: Inter 500 34 px, ink on the white ground at the bottom margin, one line.

## 5. Motion

- 24 fps on ones, smooth camera, no stepping.
- One master clock: a smooth speed curve (real time, a fraction, deep slow motion, stopped) whose integral moves
  every part. Speed changes never jump.
- Ratios are exact: each wheel's angle comes from the driver through tooth counts; meshes stay meshed.
- Stepped motion (escapement, ratchet) advances inside a short impulse window each beat; the oscillator follows a
  sine through its centre.
- Explode and reassemble along each part's assembly axis, staggered 60 ms, ease in-out over 0.8 s.

## 6. Camera

- Fast pull-back from a detail to the whole object: scale, a question.
- Slow orbit around the object: it is real and solid.
- Crane down through the cut: entering the inside.
- Low tracking shot over the parts following the dye: the path of force.
- Locked overhead: reading and comparing.
- Side view of an exploded stack: the systems as layers.
- Slow push into one contact point: the interaction that matters.

## 7. Music

Plucked and struck pitched percussion, locked to the mechanism, under a narrator. Minimal-pulse at 120 BPM: a
marimba ostinato in eighths, harp arpeggios holding harmony, vibraphone pulses on each mechanical beat, glockenspiel
sparkles when a system takes its colour, pizzicato cellos on the bass line. C major with suspended chords; one new
layer joins as each system is explained. Under deep slow motion the music drops to a single sustained vibraphone
note, then the full pattern returns when the speed curve returns to real time.

## 8. Sound

- Mechanical foley at the true rhythm: escapement ticks, gear meshing purr, ratchet clicks, a spring creak.
- In deep slow motion: silence, then the single contact sound stretched and low-passed.
- The final bell or output gets one clear sound, then the room is quiet.
- Mechanism sits 10 dB under the voice.

## 9. Signature moves

- Dye by system: a grey machine takes its colours in the order energy flows through it.
- Section with hatching: a plane cuts the housing and the cut faces hatch in world space.
- Explode by system, remove one layer: pull one part out to show what it was doing.
- True slow motion of one contact: speed falls to near stillness for a single interaction.
- Whole object, still cut open: the housing returns with the cut kept and the systems running inside.

## 10. Pitfalls

- Gears that slip, overlap or turn at wrong ratios.
- Rainbow colouring with no system logic.
- Shiny chrome, lens flares, depth-of-field blur that hides parts.
- Labels that float detached from their parts or cover them.
- Real brand names or logos on the product.

## 11. Building it

- three.js with procedural parts (gears from involute profiles, springs as helix tubes, housings from extrusions),
  or CC0 models re-materialled grey.
- A kinematic graph: driver angle from the master clock, children computed by ratio.
- Clipping planes with stencil caps for section faces; hatching in the cap shader.
- Labels as an HTML or canvas overlay projected from 3D anchors.
- CC0: Poly Haven HDRI for soft fill; Freesound CC0 clockwork and click sounds.

## 12. Range

- How a machine works: a bicycle gear hub, a door lock, a camera shutter.
- Product engineering: inside a new device's hinge or pump, systems coloured.
- Science teaching: the heart as a pump with valves as timing, blood flow as energy.
- Maintenance training: which part to replace and why, shown by removing one layer.

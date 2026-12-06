# Oscilloscope Math

> A green phosphor beam writes mathematics on dark glass, curves glowing and fading while live readouts follow every move.

## 1. Essence

Mathematics drawn by the electron beam of an old analogue oscilloscope: one bright point tracing curves on a dark
green-black screen, a glowing core with a soft halo, an afterglow that fades behind it, a measuring grid etched on
the glass, and readouts that change live with the picture. Everything visible is computed. The feeling is the
quiet thrill of watching an equation become a shape.

It is not a neon synthwave poster (no sunsets, no chrome grids to the horizon, no magenta) and not a modern
graphing app (no flat vector plots, no white background, no static axes labels).

## 2. Materials and rendering

- Screen: a rounded rectangle of glass, `#050A07`, with slight barrel distortion (k = 0.04), a faint vignette and a
  reflection streak at the top left (4 % white, blurred).
- Beam: draw the curve as many short segments; each point's brightness is proportional to dwell time (slow parts
  brighter, fast parts dim). Render additively: core 1.5 px near-white green, glow 6 px and 18 px Gaussian halos.
- Afterglow: keep the previous frame and multiply by 0.88-0.94 per frame before drawing new segments, so the trace
  decays to green over about 0.5 s.
- Graticule: a 10 x 8 grid of divisions, 1 px lines at 25 % with minor ticks on the centre axes, etched (not lit).
- Bloom pass over the whole screen; a subtle 60 Hz brightness ripple of 1 %.
- Readouts on screen edges look like instrument text: "CH1 0.50 V/div", "TIME 2 ms/div", "f1:f2 = 3:2".

## 3. Colour

| Role | Hex |
|---|---|
| Glass background | `#050A07` |
| Beam core (white-hot) | `#E8FFE9` |
| Beam green | `#7CFF9B` |
| Afterglow green | `#1F7A3C` |
| Graticule | `#1C3B2A` |
| Cursor amber | `#FFB547` |
| Readout grey-green | `#8FB89A` |

Rules: one phosphor colour for everything drawn; amber only for measuring cursors; no other hues.

## 4. Type and on-screen text

- Instrument readouts and labels: JetBrains Mono (OFL), 19-30 px, values computed every frame, = signs aligned.
- Formulas: TeX-style typography as SVG paths, top left, about 520-560 px wide; glyphs lit one by one by the beam;
  the part that changes flashes white when it changes.
- Titles: STIX Two Text (OFL), 60-84 px, key word in italic, written by the beam (outline traced, filled, flash).
- Subtitles if any: bottom left behind a thin vertical light bar, STIX italic 32 px, with a soft dark scrim.

## 5. Motion

- Rotation and oscillation are uniform and real: frequencies are the maths, never eased.
- New elements grow from their attachment point in about 0.45 s with a white flash.
- Additions accelerate: one, then a few, then too many to count.
- STOP freezes the signal; the camera may still move through the frozen trace.
- Power-off at the end: the picture collapses to a horizontal line, then a dot, then fades.

## 6. Camera

- Follow the beam's writing point: something being made.
- Push onto a rotation, then ride a moving point: attention on a mechanism.
- Match cut between two curves of the same shape: "this is that".
- Pull back over the whole curve: the result.
- Dive into a detail (x10 and more) with the graticule refining and TIME/DIV shrinking: looking closely.
- Locked frame with amber cursors: measuring.

## 7. Music

Music-led when the curve itself is musical, and the beam follows the score. Synthwave-tinted electronics at 96-104
BPM: a plucked synth plays the notes whose frequencies the beam draws, a warm string-machine pad holds chords, a
sine-bell marks each new event, a round synth bass sits on the root, a soft machine kit (kick and tight snare)
enters only at the midpoint. Harmony climbs through the intervals the picture shows (unison, fifth, third), sours on
a tritone, and resolves to the octave. The last note rings alone while the screen powers off.

## 8. Sound

- Relay clicks when a control changes (a knob step, a STOP), a faint transformer hum at -48 dB under everything.
- Sine bells on growth flashes; keep them pitched in the current chord.
- No whooshes for camera moves; the camera moves in silence.

## 9. Signature moves

- Epicycle chain: circles on circles whose tip draws a curve with afterglow.
- Live readouts: numbers computed from the drawn state update every frame.
- Text into geometry: a title written by the beam morphs into the next curve.
- Knob zoom: a dive with refining graticule and changing scale readouts.
- Cursor measurement: two amber lines, an arrow, and the difference between them.

## 10. Pitfalls

- Uniform-brightness lines; beam brightness must follow speed.
- Several colours or gradients; the look is monochrome phosphor.
- Fake numbers or readouts that do not match the picture.
- Over-bloom that hides the curve, or scanlines (this is a vector display, not a raster screen).
- Eased rotations that betray the maths.

## 11. Building it

- 2D canvas or WebGL with a persistent framebuffer for afterglow; additive blending for the beam.
- Sample the curve at high rate (2,000-10,000 points per frame), draw with alpha inversely proportional to the
  distance between successive points.
- Formula glyphs from MathJax SVG output, revealed by tracing their outline paths.
- Audio and picture share one parameter clock so musical frequency ratios drive the curves exactly.

## 12. Range

- Maths lesson: Fourier series, complex rotation, a limit approached.
- Electronics: phase shift between voltage and current, a filter's response.
- Music theory explainer: why some intervals sound consonant, seen as closed figures.
- Event opener for a science festival: a logo traced by the beam and powered off.

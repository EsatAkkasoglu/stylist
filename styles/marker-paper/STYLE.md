# Marker on Paper

> Felt-tip markers work a problem out on white paper in black, then blue, then red, the drawing gently boiling as the pen thinks aloud.

## 1. Essence

A worked problem drawn live with three felt-tip markers on a sheet of plain white paper. Black draws the situation,
blue labels what is known, red marks the unknown and, at last, the answer. Lines are a little uneven and gently
alive (they boil), letters are handwritten, and colour carries meaning from the drawing into the algebra. The
feeling is clarity: the viewer is solving it alongside a patient tutor.

It is not a whiteboard explainer (no glossy board, no hand drawing on camera, no clip art) and not a chalkboard
lesson (no dark ground, no dusty texture, no rubbing out with a cloth).

## 2. Materials and rendering

- Paper: near-white with very faint grain and a soft vignette; no lines, no grid.
- Marker stroke: a pressure-free felt tip, width 5-7 px for black, 4-5 px for blue and red at 1080p; round caps,
  slight ink pooling at stroke starts and ends (width +15 %), 92 % opacity with darker overlap where strokes cross.
- Edges: a tiny low-frequency wobble along each stroke (amplitude 0.6 px) so nothing is ruler-straight.
- Boil: three variants of every drawing built from the same seeds, differing only by a boil term (up to 1 px along
  the normal), cycled on twos. Letters do not boil.
- Hatching: runs of short flicks; arrows are a shaft then two head strokes; dashes drawn one by one.

## 3. Colour

| Role | Hex |
|---|---|
| Paper | `#FBFAF6` |
| Black marker (structure) | `#1E1E1E` |
| Blue marker (givens) | `#2459C7` |
| Red marker (unknown, answer) | `#D62F2F` |
| Paper shadow (peel underside) | `#E6E2D8` |

Rules: only these three inks. A quantity keeps its colour everywhere it appears, picture and equation alike. Red is
used sparingly: the unknown, a scribble over a wrong idea, and the final circle.

## 4. Type and on-screen text

- Handwriting face Kalam (OFL): Bold for questions, labels and answers, Regular for small notes.
- Sizes at full frame: question 92-112 px, answer 100-120 px, labels 40-60 px, notes 30-40 px.
- Each glyph gets a fixed tiny tilt, baseline and size drift (up to 1.3 degrees, 1.7 %, 2 %); no outline, no shadow.
- Letters are written, not faded: questions at about 12 characters per second, labels 8-10.
- Algebra is written in the drawing's colours piece by piece (A = pi x r x r, with r in blue because it was given).
- No subtitle box: the narrator's key words are already on the sheet; if subtitles are needed, Kalam Regular 34 px
  in grey ink at the bottom margin of the paper.

## 5. Motion

- Drawings change on twos (12 drawings per second at 24 fps); the camera moves smoothly at 24 fps.
- Speeds: a long arc is one sweep of 0.4-0.6 s; a hatch is a run of 10 ms flicks.
- Order: black, then blue, then red. The red stroke lands on a musical beat and holds for at least 1.5 s.
- Nothing slides or scales on the paper; marks only appear, get scribbled out, or leave with the whole sheet.

## 6. Camera

- Follow the pen: the line being made is the subject.
- Lean in, up to 2x: this part matters.
- Pull back: the whole picture, or a comparison read at once.
- Push through a drawn shape into a new sheet where the same mark sits at the same size: "look closer".
- Peel: the corner lifts and the sheet is pulled away to reveal a fresh one, a new question.
- A text is always wholly in frame or wholly out, never cut by the edge.

## 7. Music

A small ensemble that thinks, under a narrator. Jazz-combo at 108-116 BPM, swung eighths: walking pizzicato double
bass, staccato clarinet and staccato bassoon trading short phrases, harp arpeggios on chord changes, a woodblock on
two and four. No piano, no violins. Harmony is simple ii-V-I turns in F major. The band drops to bass alone while the
calculation is written, and plays a short tag on the final red circle.

## 8. Sound

- Felt tip on paper: a soft squeak-scratch on each stroke, quicker clicks for hatches and dashes.
- A cap click when the colour changes from black to blue to red.
- The peel: a paper lift and slide.
- Sounds sit 12-15 dB below the voice; no ambience.

## 9. Signature moves

- The unknown in red: the situation in black, givens in blue, then one red mark and "A = ?".
- Same colour, same quantity: algebra reads as a re-drawing of the picture.
- Scribble it out: a black back-and-forth over a wrong guess with a small note ("no").
- Bars to scale, even when one is a dot: quantities drawn honestly in red at true size.
- The last red circle: the film's final stroke rings the number worth remembering.

## 10. Pitfalls

- Too many colours or decorative fills; three inks only.
- Typed text or a font that looks digital.
- Fading drawings in, or animating them with slides and bounces.
- Boiling letters, or boil so strong that it reads as shaking.
- Equations that do not keep the picture's colour coding.

## 11. Building it

- 2D canvas with stroke data per mark (path, ink, start time, duration); reveal by path length.
- Generate three boil variants at load time; pick one per twos frame.
- Glyphs from Kalam, rendered once with their per-glyph drift; revealed with a left-to-right clip per letter.
- Camera as a 2D transform keyed to the pen position with eased follow (critically damped spring).
- CC0: Freesound CC0 marker and paper sounds.

## 12. Range

- Worked maths problem: percentages on a shop receipt, area of a garden bed.
- Physics lesson: how long a pendulum takes to swing, drawn and solved.
- Personal finance: the real cost of a loan, with interest in red.
- Science myth check: a common belief scribbled out and the right numbers circled.

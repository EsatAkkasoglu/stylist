# Bauhaus Shapes

> Circles, squares and triangles in three primaries roll, stack and lock on a visible grid, so an abstract idea
> becomes a small machine you can watch working.

## 1. Essence

A modernist teaching board brought to life. Every idea is built from three primitive shapes, three primary colours
and black on warm paper, and every move obeys simple physics: shapes roll, slide, drop and lock. The feeling is
clarity with a little wit, the pleasure of seeing a principle snap together.

It is not flat corporate vector illustration (no characters, no gradients, no rounded "friendly" icons), and it is
not a loose collage poster (no torn edges, no photo cut-outs, no random angles). Every placement is measured.

## 2. Materials and rendering

- 2D canvas or SVG. Pure fills, no gradients, no textures except a 3-4 % paper grain overlay (static noise tile,
  multiply) and a soft offset shadow under lifted shapes (4 px down-right, 15 % black, no blur).
- Shapes: perfect circles, squares, equilateral and right triangles, half-discs, quarter-discs, bars. Corners are
  sharp; no stroke on filled shapes.
- Construction lines: 1.5 px ink at 35 % opacity on a 12-column grid with an 8 px baseline. They are drawn first
  (stroke-dashoffset, 0.4 s) and stay as the scaffold; arcs are drawn by a visible compass radius line.
- Black bars 12-24 px thick act as rules, axes and levers. Dots are 18-28 px discs.
- Depth is overlap only: a later shape sits on top, multiply blending is forbidden (colours stay opaque).

## 3. Colour

| Role | Hex |
|---|---|
| Paper background | `#EFE8D8` |
| Ink (bars, type, outlines) | `#1B1B1B` |
| Red (the protagonist, the thing that changes) | `#D7372B` |
| Yellow (fields, areas, gains) | `#F2C230` |
| Blue (structure, the base amount, slopes) | `#1F4FA3` |
| Warm grey (ghosts, past states) | `#8C8A84` |

Rules: one red thing per scene, it is the subject. Yellow is area, blue is structure. Never more than four colours
in a frame including paper. Ghost states drop to warm grey outlines at 2 px.

## 4. Type and on-screen text

- Jost (OFL, variable). Key numbers and words 800, tracking -4; companion line 300, tracking +15; small caps labels
  600 at 22-28 px, tracking +5. Key numbers 120-220 px on a 1920 frame.
- Type sits on construction lines: a number stands on the bar it measures, a label slides out from under the edge
  of its shape (clipped by it).
- Letters rise out of a slot on the baseline in 6 frames, one word block at a time. Never typewriter, never fade.
- Subtitles: Jost 500, 40 px, ink on paper, left-aligned on the grid's bottom baseline, max two lines, a 4 px red
  square bullet before each new line.

## 5. Motion

- 24 fps on ones. Moves last 4-8 frames, settle with one overshoot (snapSettle: 110 % then 100 % over 3 frames).
- Rolling is true rolling: rotation = distance / radius. Drops squash once (95 % height for 2 frames).
- Squares slide along the grid and lock with a 2 px overshoot and a thud; slopes swing up about one corner.
- Holds of 12-24 frames after each lock so the eye can read the result.
- Never moves: the grid, the paper, a finished shape that is not part of the current point.

## 6. Camera

- Locked frame while a composition builds; a slow 5 % push once it is complete (24 frames, ease-in-out).
- Through a shape: push into a colour field until it fills the frame, cut, pull out of the same colour elsewhere.
- Whip: a fast lateral move (6 frames) to the adjacent scene with construction lines streaking past.
- Grid match cut: the pieces fall out of frame, the lines stay and re-form as the next scene's grid.
- Each scene enters differently; a film never sits on one fixed frame.

## 7. Music

Narrated format; the score is a light minimal pulse under the voice. Vibraphone lead, marimba ostinato, harp pulse
in eighths, kalimba sparkles on locks, pizzicato contrabass on roots. 120 bpm (12 frames per beat at 24 fps),
C major with a Lydian raised fourth for the reveal. Arc: sparse pulse, add one voice per new idea, full band at the
answer, then drop to a single vibraphone note for the last card. Silence for one beat before the key number lands.

## 8. Sound

Soft wooden thuds on every lock (-18 LUFS short-term under voice), a dry click when a compass closes, a felt tap
when a dot drops. No whooshes; the whip is carried by the music. Effects sit 6 dB under the narration.

## 9. Signature moves

- The snowball: a red dot rolls up a blue slope, gains a ring at each step, and ends as a disc that breaks the frame.
- The ruler: a slope swings flat and ticks rise from it to the heights reached, so the grid draws the curve.
- The ghost: a finished shape drains to a grey outline and a second run grows inside it as the comparison.
- Operators built from shapes: plus is two crossed bars, equals is two bars, a decimal point is a dot.
- Swept area: a turning lever leaves a yellow wedge, and a longer lever sweeps a larger one.

## 10. Pitfalls

- Gradients, drop shadows with blur or rounded corners make it look like a template.
- Too many shapes at once; if the eye cannot find the red thing in half a second the scene has failed.
- Fades and typewriter text break the mechanical logic.
- Rotating shapes that slide (fake rolling) look wrong immediately.
- Sticking to one composition for the whole film; vary entries and scales.

## 11. Building it

2D canvas with a small scene graph: each shape has position, angle, scale and a `lockAt` frame. Grid and
construction lines are their own layer, drawn first. Physics is scripted, not simulated: rolling angle derived from
path length, drops with a fixed squash curve. Type uses canvas `measureText` with clip rectangles for slot reveals.
No external assets; fonts self-hosted.

Demo film, "Interest on Interest" (30 s, narrated): a blue square of savings drops onto a bar; each beat-year a red
triangle of interest lands on top; from year three the triangles grow their own small triangles; a ghost outline of
simple interest shows the gap; the stack becomes a red disc that rolls off the edge of the frame on "and it keeps
going".

## 12. Range

- Finance lessons: compounding, inflation, budgets as areas.
- Physics principles: levers, gears, pendulums drawn as shapes.
- Chapter cards and titles for longer documentaries.
- Product principles: three promises as three shapes that lock into one logo-free mark.
- School maths: fractions, ratios and probability on the grid.

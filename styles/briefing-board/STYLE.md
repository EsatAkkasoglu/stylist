# Engineering Briefing Board

> Options are pinned side by side on a drafting board, a red pen rides each dimension line, and a stamped verdict closes the argument.

## 1. Essence

An engineer's pin-up review, filmed. Sheets of drafting film sit on a grey-green board under even studio light; each sheet
holds one option, one view or one number. The pen measures, compares and annotates in front of you, so the viewer feels
the decision being reasoned out rather than announced. The single feeling: calm, checkable confidence.

It is not a blueprint (white lines on saturated blue, a single heroic drawing) and it is not a slide deck (bullets,
templates, logos in corners). Every claim on the board is a drawn quantity with a unit and a dimension line.

## 2. Materials and rendering

- Board: matte cork-grey surface, faint fibre noise (value noise at 2 px, 3% contrast), four steel pins per sheet.
- Sheets: translucent drafting film, warm off-white, 2-4 px soft drop shadow offset down-right, very slight curl at the
  free corner (a quadratic corner bend, 6-10 px).
- Line work: technical-pen weights only, three of them: 0.35 mm (2 px at 1080p) for construction and hatching, 0.5 mm
  (3 px) for outlines, 0.7 mm (4 px) for section cuts and the governing member.
- Dimension lines: thin line with closed 30-degree arrowheads or 45-degree ticks, extension lines stopping 6 px short of
  the object, the value centred above the line.
- Annotations: red pen, slightly irregular (stroke width modulated 2.5-3.5 px by pressure noise), circles never closed
  perfectly, a 6-10 degree overshoot where the stroke ends.
- Verdict stamp: a rectangular rubber stamp, 2-colour edge erosion (threshold noise mask), 4-degree rotation.
- 3D mode A: an extruded wireframe of the chosen option may lift off a sheet in isometric, drawn with the same pen
  weights and no shading, then lay back down.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Board | #5E6A63 | background, always |
| Sheet | #F2EFE6 | drafting film |
| Ink | #1E2326 | all drawing lines and text |
| Construction | #8C9499 | hidden lines, grids, extension lines |
| Red pen | #C8352B | annotations, the deciding number, circles |
| Option B tint | #2F6E8F | the second option's fills and bars |
| Caution | #E2A93B | over-limit zones, hatched |
| Stamp | #A3281F | the verdict stamp only |

Rules: only one option carries the blue tint; red appears only where a person would mark the sheet; no gradients on
sheets; hatch instead of fill for anything over a limit.

## 4. Type and on-screen text

- Lettering: Barlow Condensed Medium for labels and dimension values, set in caps, 0.08 em tracking, 28-34 px at 1080p.
- Titles on sheets: Barlow Condensed SemiBold, 54 px, caps, with a title block box in the lower right of each sheet
  (sheet number, scale, date) at 18 px.
- Handwritten notes: Caveat at 40 px in red pen, maximum five words.
- Units always shown (m, kN, mm, days, k). Numbers use tabular figures.
- Subtitles: Barlow Medium 34 px on a #1E2326 band at 85% opacity, bottom 8%, never over a dimension line.

## 5. Motion

- Lines draw on at a constant pen speed of about 900 px/s, never eased mid-stroke; pen lift between strokes is 3 frames.
- Sheets slide in from off-board on 12-16 frame moves with softLand easing, then a 2-frame settle as pins press in.
- Bars and dimensions grow from their origin; the value counts up in step with the line, landing on the final frame.
- The deciding number holds still for 18-24 frames before the pen circles it.
- Wipes between readings travel in the direction of the line just drawn.
- Never moves: the board itself, the pins, the title blocks. Sheets do not wobble or float.

## 6. Camera

- Ride a line: the camera tracks the pen tip along a span or timeline, 2-3x zoom, to say "measure this".
- Tilt along projection lines from plan to elevation, so one quantity reads in two views.
- Slow push-in with a 2-degree Dutch tilt toward a clash or overrun, 3-4 s.
- Pull back and sideways to the full board when a rule or constraint is stated.
- Whip along the line with a 6-frame overshoot and settle when a result exceeds the limit.
- Rise along a leader line to the verdict box for the conclusion.
- Base framing is a locked top-down orthographic view; perspective appears only for the 3D lift.

## 7. Music

Narrated format; the score sits under the voice at -20 LUFS short-term. A small jazz combo at 112-124 bpm: marimba carries
a light walking figure, staccato trombone answers on comparisons, brushed kit, upright jazz bass, vibraphone pads on
the held numbers. Key of B-flat major, ii-V movement that lands on the tonic exactly when the verdict stamps. Mood arc:
curious, then a minor-key bar for the problem, then resolved. Silence: one full bar of nothing but the pen before the
stamp, then the stamp on beat one.

## 8. Sound

- Pen on film: a fine continuous scratch, level tied to stroke speed, about -30 dB.
- Pin press: a short dull thump per pin, -24 dB.
- Paper: a soft slide and flap as sheets arrive.
- Stamp: one heavy thump with a short tail, the loudest effect in the film (-14 dB).
- No electronic beeps or UI clicks; everything sounds like a desk.

## 9. Signature moves

- A dimension line that draws itself while its value counts up and lands together on the last frame.
- Two options pinned side by side with matched scales, so a difference is visible before it is read.
- A red circle that overshoots its start and an underline that comes back for a second pass.
- A plan view that projects down into an elevation along visible construction lines.
- A stamped verdict that lands on the downbeat after a bar of silence.

## 10. Pitfalls

- Mismatched scales between options: the whole style depends on fair comparison.
- Glossy UI effects, glow, gradients or drop shadows heavier than paper thickness.
- Too many sheets at once; four is the maximum on screen.
- Red used decoratively; it loses its meaning as "the reviewer marked this".
- Numbers without units, or dimension values that do not match the drawn lengths.

## 11. Building it

- 2D canvas or SVG with a path-length draw-on (stroke-dasharray) driven by a single timeline; one layer per sheet so
  sheets can slide independently, and an annotation layer above all sheets.
- Store each option as data (spans, loads, costs) and draw dimensions from the data so lengths stay truthful.
- The 3D lift: three.js EdgesGeometry of a simple extrusion, orthographic camera matched to the sheet scale, line
  width faked with screen-space quads.
- Board texture is procedural noise; stamp erosion is a thresholded noise mask. No external assets needed.
- Scene order: board establishing, option sheets in, measurement rides, problem push-in, comparison table, verdict.

## 12. Range

- Sample film: "Two Bridges for Merrow Creek" (30 s, narrated). The board is bare; two sheets slide in: a steel arch and a timber truss footbridge over an invented creek. The pen rides the 42 m span on both. A push-in finds the truss mid-span deflection going past the hatched limit; the red pen circles it. A pull-back shows a cost table where the arch costs more but lasts twice as long. One bar of silence, then the stamp "ARCH - APPROVED" lands on the downbeat.
- Infrastructure options: two routes, two bridges, two pipe sizes argued with drawn numbers.
- Product trade-offs: battery versus weight, drawn as competing dimension lines.
- Post-incident reviews: a timeline sheet with the failure circled in red.
- Budget briefings: cost bars on drafting film with a stamped approval.
- Teaching statics or tolerances to apprentices.

# Swiss Motion Graphics

> Bold sans-serif type, a strict grid and a single red block snap into place on the beat, so the message is clear, rhythmic and confident.

## 1. Essence
The international typographic style, animated: an objective grid, flush-left asymmetric layouts, large grotesque
type, photographs or flat shapes cropped hard, and lots of white. Motion follows the grid like a metronome.
The feeling is clarity and confidence, design that respects the viewer's time. It is not corporate flat
illustration (no characters, no gradients, no rounded friendly icons), and it is not kinetic typography for
its own sake (words never wobble, bounce or fly in from random angles; they slot into columns).

## 2. Materials and rendering
- Grid: 12 columns with 24 px gutters at 1920 x 1080 and 96 px outer margins; baseline grid 12 px. 9:16 uses
  6 columns, 1:1 uses 8. Every edge snaps to a column or baseline.
- Surfaces: flat colour fields, no texture, no shadows, no gradients. Optionally a faint paper white for print feel.
- Shapes: rectangles, circles and quarter-circles in solid colour; rules (lines) at 2 px or 8 px only.
- Images: black-and-white photos (user-supplied, optional) cropped to column widths, high contrast.
- Diagrams: thick lines, arrows with 45 degree heads, numbers large and set in tabular figures.
- The grid itself may be shown as hairlines (1 px at 12 percent) at the start and then hidden.

## 3. Colour
| Role | Hex | Use |
|---|---|---|
| White | #F5F4F0 | background |
| Black | #111111 | type, rules |
| Signal red | #E3241B | the one accent field |
| Mid grey | #8A8A86 | secondary type, grid lines |
| Light grey | #D9D8D3 | blocks, alternate ground |
| Optional blue | #1F4FBF | second accent for a second chapter only |
Rules: black, white and one accent per scene. The accent covers 5 to 25 percent of the frame. Inverted scenes
(white on black or on red) are allowed as a beat change.

## 4. Type and on-screen text
- One grotesque family: Inter (or Inter Tight for display), weights 400, 500, 700, 800 only. Archivo for a
  condensed variant.
- Display sizes: 160 to 320 px, tracking -2 to -4 percent, line height 0.9. Body: 34 to 44 px, line height 1.25.
- Flush left, ragged right, never centred, never justified. Hanging punctuation.
- Numbers as heroes: dates, counts and sizes set huge in tabular figures.
- Subtitles: Inter 500 at 34 px, black on white, left-aligned to column 2 at the bottom, no box.

## 5. Motion
- Every move snaps: 4 to 8 frames with a hard settle (ease snapSettle), on the beat at 120 BPM (one beat is
  15 frames at 30 fps).
- Reveal by tracking: type slides along its baseline from behind a mask edge; blocks extend from one edge.
- Rotations only in 90 degree steps, and they stop dead.
- Holds of 2 to 4 beats on each composition. No idle wobble.
- Lists build one row per beat. Counters roll digits on a vertical mask.
- What never moves: the grid, the margins. Things move along the grid, never off it.

## 6. Camera
- Locked spread: the poster as a composition.
- Hard pan by exactly one page or one column: the next idea.
- Rotate 90 degrees and stop: a change of perspective.
- Pull out to a wall of printed pieces: the body of work.
- Push into one module: the detail.
- The grid extends past the page: scale, continuation.
- Split frame into equal cells: comparison, a series.
- Vertical scroll through a column: reading.

## 7. Music
Promo; a minimal motorik pulse that is itself a grid. 120 BPM, 4/4, major or Mixolydian.
- Drums: tight kit, straight eighth hi-hats, kick on every beat. Bass: electric bass in steady eighths.
- Pad: marimba patterns in interlocking 3 against 4. Lead: vibraphone motif of four notes.
- Sparkle: glockenspiel on the bar line when the accent block lands.
- Drop drums for 2 bars before the final title, then everything together on the last lockup.

## 8. Sound
- Mechanical: a soft stapler, a paper cutter, a printing press stroke on big lockups.
- Paper: a sheet slide when a module enters.
- Thump: a low muted hit when the red block lands. Typewriter keys for typed-on small text only.
- Effects tight and short, -20 LUFS, quantised to the beat.

## 9. Signature moves
1. A giant number snapping into column 1 while the red block slams to the right edge on the same beat.
2. A 90 degree rotation of the whole layout that turns a line into a column.
3. A list building row by row exactly on the beat.
4. The grid hairlines briefly shown, then everything aligned to them.
5. Split into equal cells, each cell showing one fact, then merging back into one poster.

## 10. Pitfalls
- Centred text, many fonts, or decorative fonts.
- Gradients, drop shadows, glows, 3D extrusions.
- Easing with long bouncy overshoots; moves must land hard.
- More than one accent colour in a scene.
- Elements off the grid by a few pixels; misalignment is visible in this style.

## 11. Building it
- 2D canvas or HTML/CSS with a grid helper that converts (column, row) to pixels; all layout through it.
- A beat clock drives every animation start; moves are keyed in beats, not seconds.
- Fonts: Inter, Inter Tight and Archivo (OFL), self-hosted. No external images required.

## 12. Range
- Brand identity reveal: the logotype assembled from grid modules.
- Event ident: date, place and speakers set as a moving poster.
- Design education: how a grid works, shown by building a page.
- Annual report: five numbers, five beats.
- Exhibition trailer: a wall of posters, push into one.

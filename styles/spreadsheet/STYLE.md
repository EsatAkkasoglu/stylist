# Spreadsheet Film

> The camera flies through a living grid where a typed number ripples through formulas, fills down a column and rises into a chart.

## 1. Essence

The everyday spreadsheet turned into a stage: cells, column letters, a formula bar and a fill handle, but filmed with
swooping camera moves and bouncy reactions. The story is always a chain of cause and effect: change one cell and watch
every dependent cell recalculate. The single feeling: the satisfying "click" of numbers adding up.

It is not a generic dashboard (cards, donuts, KPIs floating in space) and not a screen recording of a real app (logos,
menus, ribbons). It is a clean invented grid with only the parts the story needs.

## 2. Materials and rendering

- Grid: white cells 160x44 px at 1080p, 1 px #D9DEE3 gridlines, column headers (A, B, C...) and row numbers in a pale
  grey header band, frozen at the top and left.
- Selection: a 2 px accent border with a small square fill handle at the bottom-right corner.
- Formula bar: a single strip above the grid showing "fx" and the active formula in mono.
- Dependency arrows: thin curved arrows from precedent cells to the formula cell, 2 px, accent colour, arrowhead 8 px.
- Conditional formatting: cell fills blooming from the cell centre outward; data bars as flat fills inside cells.
- Charts: flat bars and lines rising out of the grid plane; in 3D mode A the grid tilts into perspective and bars
  extrude upward as simple boxes with flat shading (top face 8% lighter).
- No skeuomorphic chrome: no window frame, no menus, no app name.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Canvas | #FFFFFF | cells |
| Header | #F1F3F5 | column and row headers |
| Grid | #D9DEE3 | gridlines |
| Ink | #1F2933 | values and text |
| Accent | #1F8A5B | selection, arrows, active formula |
| Warm | #F59E0B | highlighted result, warnings |
| Bad | #D64545 | negative or costly values |
| Good | #3BA776 | positive or saved values |

Rules: one accent green for interaction; result cells turn warm only once, at the payoff; red and green strictly for
meaning, paired with a sign (+/-) for colour-blind viewers.

## 4. Type and on-screen text

- Cell values: Inter Regular 24 px, numbers right-aligned with tabular figures, text left-aligned.
- Formulas: DM Mono Regular 24 px in the formula bar and while typing in a cell, with cell references coloured to
  match their precedent highlights.
- Callouts: Inter SemiBold 40 px in a rounded label floating above the grid, pointing to a cell.
- Subtitles: Inter Medium 32 px, bottom centre, on a white pill with a soft shadow.

## 5. Motion

- Typing: characters appear at 18-24 per second with a caret; Enter commits with a 6-frame snapSettle pop (scale 1.0 to
  1.06 to 1.0).
- Recalculation ripple: dependent cells update in dependency order, 2-3 frames apart, each with a brief flash of the
  accent at 30% that fades over 10 frames.
- Fill handle drag: the selection border stretches down the column at constant speed; values appear cell by cell.
- Chart rise: bars grow from zero in 8-12 frames each, staggered by 3 frames, overshoot 4% and settle.
- Number count-ups only for the payoff cell.
- Never moves: the gridlines and headers stay rigid; cells never wobble or rotate on their own.

## 6. Camera

- One-take flythrough: the camera glides from cell to cell at a low angle above the grid plane, as if flying over a
  city of cells.
- Snap zoom into a single cell (8 frames) to read a formula, then pull back.
- Tilt from top-down to a 35-degree perspective as a chart rises out of the range.
- Long pull-back to show the whole sheet at the end, with the key cell highlighted.

## 7. Music

Narrated; the score is office pop at 118 bpm, bright and light under the voice. Marimba plays the main hook, xylophone
answers in a counter-line, piano stabs on the offbeats, electric bass in syncopated eighths, a tight drum kit with
closed hi-hats, and glockenspiel on each recalculation ripple. C major with a lift to D major for the payoff. Arc:
small and plucky while typing, fuller on the fill-down, a drum fill and full chorus as the chart rises. Silence: one
beat of nothing before the payoff number lands.

## 8. Sound

- Soft keyboard clicks while typing, -28 dB.
- A tiny ratchet for the fill-handle drag, one tick per cell.
- A light thump when the chart bars land.
- A single bright ding on the payoff cell.

## 9. Signature moves

- One typed number rippling through every dependent cell in order.
- The fill handle dragging a formula down a column at speed.
- Dependency arrows that show where a number comes from.
- A chart rising physically out of the cells it is built from.
- A low flythrough over the grid as if it were a landscape.

## 10. Pitfalls

- Copying the look of a real spreadsheet product (its green, its ribbon, its icons).
- Too many cells filled with meaningless numbers; keep the sheet sparse.
- Math that does not add up; the viewer will check.
- Over-bouncy cells that make data feel silly.
- Tiny text that cannot be read on a phone in 9:16.

## 11. Building it

- three.js with the grid as a plane textured by a canvas (redrawn when cells change), so the camera can fly and tilt;
  bars as BoxGeometry with flat materials.
- Keep a small dependency graph in code (cell -> formula -> dependents) and drive ripple timing from a topological
  order.
- Text sharpness: draw the canvas texture at 2x and update only dirty regions.
- No external assets needed.

## 12. Range

- Sample film: "What a Dripping Tap Costs" (30 s, narrated). In cell B2 someone types "12" drips per minute. The ripple
  runs at 0.25 ml per drip: 4.32 litres per day, 1,577 litres per year, each cell flashing in turn as arrows draw
  between them. The fill handle drags the formula down for ten flats in an invented building with different drip
  rates, and the totals column fills. The grid tilts, a bar chart rises, one beat of silence, and the building total
  lands in warm orange.
- Data literacy lessons: how a formula chain works.
- Finance and costs: budgets, savings, price changes rippling through.
- Analytics explainers: from raw rows to a chart.
- Planning films: what-if scenarios by changing one input.

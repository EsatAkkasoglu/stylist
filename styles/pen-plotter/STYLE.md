# Pen Plotter

> A small machine drags fineliner pens across a single sheet, line after constant line, until contours, hatching and numbers add up to a drawing.

## 1. Essence

The output of an XY pen plotter, filmed while it works. Everything is a stroke of constant width laid down by a real
pen: no fills, no tone, no gradients, only density of lines. The pen carriage is part of the picture, so the viewer
watches order and patience produce an image. The single feeling: mesmerising precision with a hand-made warmth from ink.

It is not a hand-drawn line sketch (varying pressure, wobble) and not a laser or vector-screen look (glowing lines on
black). The paper is real, the ink is real, and the machine is visible.

## 2. Materials and rendering

- Paper: smooth bright cartridge paper, slight warm white, very fine tooth (noise 1 px, 2% contrast), a soft shadow
  where it lifts at the corners, held by two strips of masking tape.
- Pen line: constant width 2.2 px (0.3 mm) at 1080p with round caps; ink density 92%, with a small dot of pooling
  (+0.6 px radius, 100% density) at every pen-down and pen-up point.
- Overlap darkening: where lines cross, multiply blending so crossings read slightly darker.
- Hatching: parallel lines at 4-6 px spacing for fills, rotated per region; cross-hatch for dark areas.
- Pens: up to four colours, each a separate pass; slight registration error between pens (0.5-1.5 px offset).
- Carriage (3D mode A): a simple grey gantry rail across the sheet and a pen holder block that moves in X and Y; the pen
  lifts 2 mm (a small shadow change) between strokes.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Paper | #F7F4EC | the sheet |
| Table | #2B2D30 | around the sheet |
| Black pen | #1B1D22 | primary linework |
| Blue pen | #2652A3 | water, secondary data |
| Red pen | #C93A33 | highlights, the key line |
| Green pen | #2E7D4F | land, vegetation |
| Carriage | #8E949B | gantry and pen holder |

Rules: colours come only from pens; each pen colour has one meaning in a film; never more than four pens.

## 4. Type and on-screen text

- All text is plotted with a single-stroke vector font (a public-domain plotter font), drawn by the pen at the same line width,
  letter height 28-60 px.
- Labels follow contours or sit horizontally with a short leader; a title block is plotted last in the corner.
- Overlay subtitles if needed: DM Mono Regular 28 px in table-grey on the table margin, never on the paper.

## 5. Motion

- Pen speed constant while down: 600-900 px/s on the sheet, accelerating only over the first and last 4 frames of each
  stroke; pen travel while up is faster (1500 px/s) along straight moves.
- Drawing order is plausible: an optimised path that clusters nearby strokes, not random jumps.
- Pen change: the carriage parks at the edge, a 12-frame pause, the new colour returns.
- Time compression is allowed (speed ramps up to 8x) but the pen's motion stays mechanical and linear.
- Never moves: the paper. Lines never animate after they are drawn.

## 6. Camera

- Continuous camera over the one sheet: slow drifts that follow the pen, 10-14 frame re-framings with softLand easing.
- Top-down orthographic for the main view; a low raking-angle shot shows the pen tip and the wet line catching light.
- A slow pull-back at the end to reveal the whole sheet on the table with the machine parked.
- No cuts away from the sheet; the film is one drawing.

## 7. Music

Music-led minimal pulse at 112 bpm. One instrument per pen: vibraphone for black, marimba for blue, harp for green,
glockenspiel for red. Each voice plays an interlocking ostinato only while its pen is down, so the arrangement is the
drawing order. Pizzicato contrabass holds the root on each pen change. Key of A major in a slowly shifting modal frame
(A Lydian to F-sharp Aeolian). Silence: all voices stop while the carriage parks for a pen change, a beat of only
machine sound.

## 8. Sound

- Stepper motor whir under each move, pitch tied to speed, -30 dB.
- Pen down and pen up: small plastic ticks.
- Pen on paper: a faint felt scratch.
- A metallic click on each pen change; a soft bell when the drawing finishes.

## 9. Signature moves

- Tone built only from line density and hatching angle.
- The arrangement of the music following which pen is down.
- Ink pooling dots that betray every start and stop.
- Speed ramps that compress hours of plotting into a few seconds while staying mechanical.
- The final pull-back to one finished sheet and a parked machine.

## 10. Pitfalls

- Variable-width or tapered strokes, which break the machine logic.
- Filled areas, gradients or soft shadows on the drawing.
- Random drawing order that no plotter would follow.
- Glow or neon colours.
- Too many pens; it becomes a colouring book.

## 11. Building it

- 2D canvas for the sheet, drawing segments incrementally each frame up to the current pen position; keep the drawn
  image on an offscreen canvas so cost stays flat.
- Generate content as polylines: contours via marching squares on a noise height field, hatching via clipping
  parallel lines to polygons, text via a single-stroke font table.
- Sort paths with a greedy nearest-neighbour pass to get a believable order.
- The carriage: three.js boxes with an orthographic camera matched to the canvas, or flat 2D shapes with a shadow.
- No external assets needed.

## 12. Range

- Sample film: "Contours of Ness Island" (30 s, music-led). The carriage starts in the corner of a blank sheet. The
  black pen plots the coastline of an invented island, then contour rings climb toward its peak, the vibraphone
  playing as it goes. The pen parks, silence, and the blue pen hatches the sea in long strokes over a marimba
  ostinato; green hatches the forested slopes; red plots a single walking trail to the summit with its height, 412 m.
  The plotter writes the title block and parks, and the camera pulls back.
- Maps and terrain: elevation, routes, coastlines.
- Measurements and records: a year of temperatures plotted as a spiral.
- Generative art pieces and album visuals.
- Engineering plots: a part outline and its dimensions drawn by machine.

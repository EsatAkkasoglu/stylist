# Tablet Sketch Explainer

> A stylus sketches an idea live on a cream digital page, grainy pencil lines first and offset blocks of flat colour after, while the camera pinches and pushes across one sheet.

## 1. Essence

The look of a drawing being made on a tablet: one stylus, a textured pencil brush, flat colour blocks laid slightly
off the line like a misregistered print, and handwritten notes in the margins. The whole film lives on one big
sheet the camera roams over, so ideas connect by place. The feeling is friendly curiosity, like watching a clever
friend explain something on the back of a menu.

It is not a whiteboard animation (no disembodied hand, no black marker on white, no stop-and-start reveal) and
not a polished vector explainer (lines have grain and pressure; colour is flat but imperfect).

## 2. Materials and rendering

- Page: cream paper with a fine tooth texture (multiplied grain, 4 % contrast), sized as one large canvas, 6000 x
  4000 px, with the frame a window onto it.
- Pencil line: drawn as a polyline with pressure (width 2-6 canvas px), then put through a grain threshold so the
  edge breaks up like graphite on tooth; the same seeds every frame so lines never boil.
- Colour blocks: flat fills with soft-cornered shapes, offset 6-14 px down-right from the line, a thin darker edge
  on one side; the line always sits on top.
- Construction lines: light graphite at 40 % opacity, drawn first and fast, left visible.
- Magnifier: a pencil circle drawn around a detail, with a larger copy of it elsewhere on the page.
- No paper shake, no lighting, no 3D; the only depth is the line over the block.

## 3. Colour

| Role | Hex |
|---|---|
| Paper cream | `#F6F0E3` |
| Graphite line | `#2E2B28` |
| Mustard block | `#E2B33C` |
| Coral block / underline | `#EE6F57` |
| Sage block | `#9DB89A` |
| Sky block | `#8CB7D9` |
| Shadow paper (chips, offsets) | `#D9CDB6` |

Rules: never more than three block colours in one drawing; colour comes after the line, as a pass; the coral is
the emphasis colour, used once per idea.

## 4. Type and on-screen text

- All lettering is handwriting written stroke by stroke along each glyph's skeleton, then given the pencil grain:
  Caveat (OFL) Bold for titles, Medium for notes.
- Title about 100 canvas px with a mustard block under one word and a coral underline.
- Notes 32-50 px with a short pencil leader to what they name, placed in empty space beside their object.
- Chapter capsules: a circled number and one word on an offset block.
- Subtitles live outside the canvas as a small paper chip (cream strip over a darker offset block), handwriting face
  40 px, bottom left by default; the chip wipes in like a colour block in 0.2 s, then the words fade in.

## 5. Motion

- Marks appear at the speed of a sped-up drawing: a long line 0.3-1.4 s, small strokes 0.03-0.1 s, a block
  0.05-0.4 s. One stylus: marks are mostly sequential; the stylus lifts and travels in an arc between them.
- Order is construction, outline, colour. A group is drawn in line first, then coloured as a group.
- 24 fps on ones; the stylus leaves the frame in pauses longer than a second.
- Things the story animates (bubbles, steam, particles) move in screen space after the drawing is done.

## 6. Camera

- Extreme push on a line (2.5x): the grain and pressure of a mark being made.
- Pinch out: "now see what it was".
- Two-finger turn of the page by a few degrees: settling into the next drawing.
- Pan along the page: the next idea on the same sheet.
- Follow the stylus: being led.
- Punch-in of about 0.15 s and settle: an event.
- Whole page at the end: the answer, every drawing in place.

## 7. Music

Warm, small and acoustic under a narrator. Folk-acoustic at 92-100 BPM in G major: fingerpicked nylon-string guitar
carries the harmony, pizzicato double bass walks gently, a soft vibraphone plays a short melody between spoken lines,
a kalimba adds sparkle on reveals, a woodblock taps the off-beats. No piano, no strings. Keep it light enough that a
voice sits clearly above it; drop to guitar alone under the most complex drawing, and land the final pinch-out on a
full-band chord with a vibraphone roll.

## 8. Sound

- Stylus on glass with a pencil texture: soft scratch on lines, a quick shading rasp on blocks, panned with the
  stylus position.
- A tick when a colour block snaps into place; a tiny pop when a note's leader lands.
- No room tone; sounds sit 12 dB under the voice.

## 9. Signature moves

- Line, then colour: a group drawn in line and then coloured as one pass in a new "pencil".
- Re-register a block: the line stays while its colour is swapped, showing change (bread browning, leaves turning).
- Holes as layers: cut-outs in stacked blocks reveal a cross-section.
- Colour flood: push into a block until it fills the frame, sweep a new colour, shrink it into the next object.
- Match cut to the magnified copy: a small drawing becomes its larger twin elsewhere on the page.

## 10. Pitfalls

- Perfect vector lines or uniform stroke width.
- Colour fills that sit exactly inside the line; the offset is the look.
- Boiling or wobbling lines; this is a digital drawing, steady once made.
- Text centred in stacks or in header bars.
- Showing a real tablet, app interface, or brand.

## 11. Building it

- 2D canvas: one offscreen page canvas, a camera transform for the window, a grain threshold shader or pixel pass.
- Each mark is data: type (construction, line, block, letter), path, start time, duration.
- Letters: single-line skeleton fonts or traced centrelines of Caveat, revealed by path length.
- CC0: ambientCG paper texture for the tooth; Freesound CC0 pencil and tap sounds.

## 12. Range

- Food and drink explainer: why coffee crema forms, why onions make you cry.
- Craft how-to: the steps of a knot, a fold, a stitch, each drawn and coloured.
- Lifestyle science: sleep cycles or hydration as a single annotated page.
- Product onboarding: three features drawn as a map on one sheet.

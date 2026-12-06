# Instruction Manual Art

> Wordless flat-shaded line drawings on white paper, where arrows come first, parts follow them, and the one new
> piece is always yellow.

## 1. Essence

The calm authority of a good assembly booklet: isometric line drawings, generic people with no faces, numbered steps,
arrows that tell parts where to go, and almost no words. The feeling is "you can do this": patient, clear, a little
dry, and quietly funny when a figure looks puzzled. It is not a technical CAD render (no shaded 3D, no dimensions)
and not a whiteboard explainer (no hand-drawn wobble, no marker). Lines are even, the paper is clean, the drawing
explains itself.

## 2. Materials and rendering

- One long white sheet; steps laid out left to right in rows like a booklet spread.
- Isometric projection (30 deg axes) for objects; people drawn in the same projection.
- Line weights: 3 px outer silhouette, 1.8 px internal edges, 1.2 px detail, dotted guide lines 1.5 px with 4 px
  dash and 5 px gap.
- Fills: flat light grey on side faces only (one face lighter, one darker) so form reads without shading.
- People: rounded capsule limbs, a plain oval head, no features except an optional question mark or speech bubble
  with a symbol.
- Arrows: flat, wide (14 px), drawn in the isometric plane, with a solid triangular head; curved arrows for rotation.
- Magnifier: a small ring on the spot, a leader, and a big circle (3-4x) with a thicker 4 px rim.
- Do/don't box: a white rounded rectangle split in two cells, a red cross and a blue tick drawn as strokes.
- Mode A: parts can be three.js meshes with a toon material and an outline pass to match the line weights.

## 3. Colour

| Role | Hex |
|---|---|
| Paper | `#FAFAF7` |
| Line ink | `#1E1E1E` |
| Side face grey | `#D9D9D4` |
| Wood or body fill | `#EFE6D6` |
| New-part yellow | `#FFD400` |
| Tick blue | `#1F6FD1` |
| Cross red | `#E0322B` |

Rules: only the newly added part is yellow, and it fades to the body fill once fitted (0.6 s). Red and blue appear
only in do/don't boxes. No other colour on the page.

## 4. Type and on-screen text

- Step numbers: Inter 700, about 150 px at 1:1, top left of each step's area, printed on the paper and moving with it.
- Parts counts in boxes: Inter 600 ("4x").
- No other words on the page; drawings and the voice explain.
- Subtitles bottom left, left-aligned, Inter 500 36 px, ink at 85 %, an 8 px yellow bar on the left of the spoken
  line, on a soft paper-coloured bed. Keep subjects out of that corner.
- A title, if any, is printed like a booklet cover or footer, never a card over the picture.

## 5. Motion

- 24 fps, smooth and calm.
- Arrow first, motion second: the arrow draws (0.4 s), holds a beat, then the part follows it once in a straight path
  (10-14 frames, ease in, small settle) and the arrow fades.
- A beat of stillness after each part lands.
- Line art grows in order: floor line, object, people, arrows, magnifier; fills flood in last.
- People move between a few key poses with eased interpolation (0.3 s per pose), short shuffling steps when carrying.
- Screws turn with a curved arrow and a 3-step rotation; nothing spins freely.

## 6. Camera

A 2D camera over one long sheet.
- Push into the parts box: "this one".
- Pan or whip along the page to the next step: progress.
- Tilt to the next row, step number entering first: a new stage.
- Locked frame on a do/don't box: judging.
- Push through the tick cell or a magnifier circle into the next picture: going into the detail.
- Shape-matched cut (a bolt head to a round knob): jumping to the consequence.
- Pull back to the whole page: the full sequence.

## 7. Music

Minimal pulse, 100 bpm, G major, a small tidy ensemble that counts steps. Glockenspiel plays a short four-note motif
at each step number; piano answers with a gentle counter line; marimba keeps an eighth-note bed; pizzicato violins
tick on beats 2 and 4; pizzicato contrabass on roots. Each step adds or swaps one voice. A minor chord and a pause
under the "don't" cell; the motif returns brighter on the tick. Ends on a clean I chord as the page pulls back.

## 8. Sound

Paper rustle on page moves, a ratchet for screws, a knock when a panel seats, a soft click for latches. Foley sits
close and dry at -22 LUFS, well under the voice.

## 9. Signature moves

- Parts explosion: the box opens and parts fly along dotted lines to a counted parts list.
- Arrow-driven assembly: the arrow is drawn, then the part follows it and lands.
- New part yellow: the new part is yellow, then turns to the body colour once fitted.
- Magnifier circle: a ring, a leader, a big circle redrawn at 3-4x with a hand and a rotation arrow.
- Do/don't box: two ways side by side, red cross beside blue tick.
- The whole page: a final pull-back shows every step on one sheet.

## 10. Pitfalls

- Words on the page explaining what the drawing should show.
- Perspective or shaded 3D renders.
- Faces with expressions beyond a question mark.
- More than one new part per step.
- Brand marks on parts or copying a known booklet's characters; invent the product.

## 11. Building it

SVG or 2D canvas with an isometric helper (iso(x, y, z) -> screen). Each step is a group placed on the sheet; parts
have a start, an arrow path and a landing pose. Optional three.js layer with an outline pass for one rotating part.
No external assets.

Demo shot list, Box for a Wren (32 s, narrated):
0-4 s: push into a flat carton on the page; it opens; parts explode along dotted lines into a list: 6 panels, 8 screws,
1 hook, "8x" printed beside the screws.
4-12 s: step 1: an arrow draws, the back panel slides onto the base, yellow, then pale wood; step 2: two sides follow.
12-17 s: magnifier circle on a screw: a hand and a curved arrow turn it three steps.
17-23 s: step 3: the front panel with the round hole; tilt to the next row; step 4: the roof hinges down.
23-28 s: do/don't box: box on a wall in full afternoon sun (red cross) vs in light shade (blue tick); push through the
tick into the garden.
28-32 s: the box on a post; a small bird lands on the hole; pull back to the whole page.

## 12. Range

- Product onboarding: setting up a router in four steps.
- Safety: how to lift a heavy box, with do/don't boxes.
- Kitchen: assembling a coffee press.
- Office: changing a printer cartridge.
- Kids: building a paper plane, page by page.

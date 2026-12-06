# Sketchnote

> A notebook page fills itself with hand-drawn icons, bold lettering and one yellow highlighter thread as the camera rides the pen from idea to idea.

## 1. Essence

Visual note-taking: a dotted notebook page where a fine black pen draws simple icons, boxes, arrows and
banners, a grey brush marker adds shadow, a single highlighter colour marks what matters, and handwritten
words of three or four sizes make a clear hierarchy. The page grows as the voice explains. The feeling is
a clever friend's notes that suddenly make the lesson make sense. It is not a whiteboard explainer (no hand
holding a marker, no white glossy board, no erasing) and not a polished infographic (lines wobble, letters tilt,
nothing is set in a grid of perfect vectors).

## 2. Materials and rendering

- Page: off-white paper with a 5 mm dot grid (dots 1.4 px, #D6D1C4), a faint paper tooth texture, and the page
  edge visible only in the final pull-back.
- Pen: black fineliner strokes, 2.2 px at 1080p for outlines, 1.4 px for details, round caps, with a fixed-seed
  wobble (perlin offset 0.6 px along the normal) that boils on twos.
- Grey brush marker: wide (10-18 px) semi-transparent strokes in #BDB8AE for shadows on one side of every icon,
  multiplied, with darker overlaps where strokes cross.
- Highlighter: flat yellow swashes behind keywords and numbers, slightly wider than the word, ends angled.
- Icons are simple: a lightbulb, a cloud, a seed, a coin, a person as a star shape, a box with a lid. Each is
  outline, paper fill, marker, shadow, label, in that order.
- Connectors: arrows with hand-drawn heads, dashed paths, numbered circles, speech bubbles, banners with folded ends.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Paper | #FBF8F1 | the page |
| Dot grid | #D6D1C4 | dots, faint guide lines |
| Ink | #1E1E1E | all pen lines and text |
| Marker grey | #BDB8AE | shadows, secondary fills |
| Note grey | #6F6A62 | thin secondary notes |
| Highlighter | #FFD23F | the one accent: keywords, key numbers, the thread |
| Fill white | #FFFFFF | inside icons, over the dots |

Rules: black, greys and one yellow. The yellow follows one thing through every block so the page can be read
by colour alone; it never decorates.

## 4. Type and on-screen text

- Hand lettering only: Kalam Bold for titles, banners and keywords (34-84 px), Patrick Hand for notes (26-32 px).
  At most four sizes on a page.
- Each letter has a small tilt (plus or minus 2 degrees) and baseline bob (plus or minus 1.5 px) from a fixed
  seed; words write on at handwriting speed (about 12 characters per second).
- Hierarchy: title on a banner with a yellow swash; keywords bold; notes thin and grey; important numbers get a
  yellow swash or a loop.
- Micro notes (about 3 px on the page) may live inside an icon, readable only when the camera dives in.
- Subtitles, if burned: Patrick Hand 40 px on a paper-white rounded label, bottom 12 percent of frame.

## 5. Motion

- 24 fps; the camera moves on every frame; only the line wobble boils on twos.
- Speed is the pen's speed: outlines in a quarter to half a second per element, words as fast as a person writes.
  Later sections may use two or three pens at once; never instant appearance.
- Order inside an element: outline, paper fill, marker, shadow, label.
- Bars in small charts grow from the base with ease-out; liquid fills rise from the bottom.
- Reframes 8-12 frames, softLand; the whole page never shakes.

## 6. Camera

- Ride the pen (the frame centre trails the pen tip slightly): being there while it is made.
- Slow push while words are written: attention and reading time.
- Pan along the page between blocks: the next idea follows from this one.
- Whip across empty dots (quintic ease): a jump in thought, a question.
- Dive 10-15x into an icon: the detail inside the thing.
- Shape match cut: push into a round shape until it fills a set screen size, cut to another round shape of the
  same size elsewhere, pull back.
- Pull back to the whole page: the parts add up.
Transitions are camera moves over the same page; no page turns, no fades.

## 7. Music

Narrated; the score is small, wooden and plucked in a minimal-pulse frame: kalimba lead motif, marimba
ostinato, pizzicato violins as a pulse, pizzicato contrabass on roots, glockenspiel for the yellow highlights.
No pads, no drums. 100-110 bpm, D major, 4-bar phrases that add one voice per new block. Drop to kalimba alone
under a dense explanation; full ensemble for the final pull-back. One beat of silence before the summary line.

## 8. Sound

- Pen scratch on paper for each stroke, varying with stroke speed (louder and brighter when fast); a softer,
  breathier marker sound for shadows and swashes.
- A small tick when a numbered circle or checkbox closes.
- Close and intimate, 12-14 dB under the voice; no whooshes on camera moves.

## 9. Signature moves

- The page writes itself: outline, marker and words, timed to the voice.
- One colour as the thread: the yellow follows one thing through every block.
- Shape match cut: a seed becomes a tree, a coin becomes a vault.
- Dive into an icon: a micro note readable only at 10x and more.
- Ride the pen: the camera follows the tip around an outline while a second pen fills nearby.
- The pull-back poster: the last strokes finish in parallel and the final frame is a page you could print.

## 10. Pitfalls

- Perfect vector lines or system fonts: it stops looking hand-made.
- More than one accent colour; colouring icons in.
- Text appearing instantly or faster than a hand could write it.
- Cluttered pages with no white space between blocks; more than four type sizes.
- Page turns or cuts to new pages: the whole lesson must live on one sheet.

## 11. Building it

- 2D canvas with a large page (for example 6000 x 4000 px) and a camera transform; every element is a list of
  strokes (polylines) with start time and duration; draw-on by truncating each stroke by arc length.
- Wobble: perturb points with seeded noise, re-seeded every 2 frames for the boil.
- Lettering from the OFL fonts converted to outlines (opentype.js), then drawn as fills that reveal left to right.
- No external assets needed; paper texture from ambientCG optional.

## 12. Range

- Lecture notes: one chapter of biology as a single page.
- Science explainer: how vaccines teach the immune system.
- One-page summary: a company's yearly report in six blocks.
- Meeting recap: decisions and owners, drawn live.
- Book summary: the five ideas of a book with a yellow thread.

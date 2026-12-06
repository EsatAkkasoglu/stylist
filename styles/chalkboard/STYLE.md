# Chalkboard

> A teacher's hand chalks words, arrows and quick drawings onto a dusty green board, and every idea appears in the order you would explain it aloud.

## 1. Essence
A slate-green wall of a classroom, half-erased ghosts of earlier lessons still visible, and fresh chalk lines that
draw themselves in time with a calm voice. The feeling is a good teacher thinking out loud: patient, a little
playful, unafraid to cross something out. It is not a whiteboard explainer (no marker colours, no glossy white,
no clip-art hands), and it is not a blueprint diagram (no precise ruled geometry; chalk wobbles and breaks).

## 2. Materials and rendering
- Board: deep green with low-frequency mottling (two octaves of value noise, amplitude 4 percent) and a top-to-
  bottom gradient 6 percent darker near the chalk ledge.
- Erasure ghosts: 2 to 4 previous drawings at 6 to 10 percent opacity, smeared by a horizontal blur of 18 px,
  with eraser arcs (curved bands 120 px wide of +3 percent lightness).
- Chalk stroke: a polyline with width 5 to 7 px at 1080p, drawn as overlapping stamps of a grainy disc.
  Each stamp's alpha is multiplied by a paper-tooth noise mask (blue noise, threshold 0.35) so the line is broken
  and dry. Pressure varies 0.7 to 1.0 along the stroke; the start of a stroke is heavier, the tail lighter.
- Line wobble: add perpendicular Perlin offset of 1.2 px at 40 px wavelength. Never perfectly straight.
- Fill: diagonal scribble hatching at 35 degrees, 9 px spacing, never a solid flood.
- Dust: tiny white particles drop from the stroke tip (2 to 4 per 100 px drawn), fall 30 to 60 px and fade.
- Wooden frame and ledge with chalk stubs and a felt eraser appear only in the wide shot.

## 3. Colour
| Role | Hex | Use |
|---|---|---|
| Board | #2F4A3A | background |
| Board dark | #24392D | vignette, ledge shadow |
| Chalk white | #EDEBE3 | main writing |
| Ghost | #4A6455 | erased earlier lessons |
| Yellow chalk | #F2D46B | the key word, the answer |
| Pink chalk | #E89AA8 | a correction, a "myth" crossed out |
| Blue chalk | #9CC7E0 | secondary labels, arrows of time |
| Frame wood | #7A5236 | border in wide shots |
Rules: white carries the explanation. Only one coloured chalk per idea. The answer is always yellow.

## 4. Type and on-screen text
- Handwriting is the type: Kalam (OFL) for body writing at 64 to 90 px; Cabin Sketch for big chalk titles.
- Every word is drawn on, not faded in: reveal letters along their outline with a mask at 12 to 18 letters per
  second, synced so a word finishes as the voice says it.
- Underline once for emphasis, circle for "this one", strike through in pink for "not true".
- Subtitles (when needed): small chalk captions at the bottom third, Kalam 42 px, no box; they are erased with a
  smear when replaced. Hold each at least 1.6 s.

## 5. Motion
- Draw-on is the main motion. A stroke of 300 px takes 0.35 to 0.5 s; ease-in at the start, a tiny settle at
  the tail.
- Between ideas: hold 0.6 to 1.0 s on a finished drawing before the next stroke starts.
- Erase: a felt-eraser smear wipes left to right in 0.4 s, leaving a ghost.
- Small drawings can "come alive" with 2 to 3 frame boil at 8 fps (redraw the stroke with new wobble noise).
- Panels: a second board on rails can slide in, 10 to 12 frames, landing softly.
- What never moves: the board itself, and the camera between its deliberate moves (no wobble, drift or follow-cam).

## 6. Camera
The camera is calm: a viewer standing still in front of the board. It is a locked frame most of the time and moves
only on purpose, with slow eased moves (ease in and out, no overshoot). It never wobbles, drifts, breathes or shakes
like a handheld camera, and it never chases the chalk tip; the chalk moves, the camera waits.
- Locked frame on one region of the board: the default. The writing itself is the motion.
- Slow push-in to a detail (a root being circled, a word being crossed out): 1.5 to 3 s, ending 10 to 30 percent closer.
- Slow pan to the next part of the board when the reasoning moves there: 1 to 2.5 s, eased, then lock again.
- Pull back to the whole board: 1.2 to 2 s, eased; at the end it shows everything built, with ghosts of other lessons.
- Locked frame while a sliding panel brings the next board.
- One quicker reframe (0.4 to 0.5 s, eased, soft landing, light motion blur) is allowed for a contrast, not more than
  one or two per film.
- Pacing: a frame may hold as long as chalk is being written in it. If a stretch would sit still for more than 3 s
  with nothing being written, start the next slow move or the next stroke there; never add jitter or a drift to fake
  life.

## 7. Music
Narrated; the score is a quiet thinking pulse beneath the voice. 96 to 104 BPM, major or Dorian.
- Lead: nylon guitar plucks, sparse, answering the voice between sentences.
- Pad: marimba rolls, soft. Pulse: glockenspiel ticks on offbeats when an idea clicks.
- Bass: pizzicato contrabass walking slowly.
- No drums. Drop the music to nothing for the myth being stated, bring it back on the correction.

## 8. Sound
- Chalk scratching on every stroke, matched to stroke speed (squeak on fast curves, rarely).
- A knuckle knock on the board for "look here". A chalk tap for dots and full stops.
- Eraser felt swish (soft, not a whoosh effect). A small school bell chime for the final answer.
- Room tone of an empty classroom. Effects at -22 LUFS under a -16 LUFS voice.

## 9. Signature moves
1. The myth written in white, then struck through in pink while the voice says "not quite".
2. A word broken into its roots, with arrows fanning back through time across the board.
3. Ghosts of the previous idea staying faintly behind the next one, so the argument has memory.
4. A tiny drawing that boils to life for two seconds, then freezes back into chalk.
5. The final pull back that reveals the whole board as one picture.

## 10. Pitfalls
- Clean vector lines or a smooth font that looks typed: chalk must break and wobble.
- Pure black or bright saturated green board.
- Too much text at once; the board should hold one idea per frame.
- Words fading in instead of being written.
- Hands drawing on screen: the chalk writes itself, no clip-art hand.

## 11. Building it
- 2D canvas. Strokes are authored as SVG paths (or generated from a font's outlines for text), sampled to
  points, and stamped incrementally per frame with the grain mask.
- Layer order: board texture, ghosts, current drawings, dust particles, vignette.
- Keep a per-scene "board state" so erasures leave the right ghosts.
- Fonts: Kalam and Cabin Sketch (OFL), self-hosted. Board texture is procedural noise.

## 12. Range
- Word origins: a word split into roots, each root a small drawing.
- Myth-busting: the claim written, tested with a quick diagram, crossed out.
- Maths or physics lesson: a derivation written in steps with a doodled diagram.
- Team onboarding: "how our system works" drawn as boxes and arrows.
- Book summary: three ideas, three boards.

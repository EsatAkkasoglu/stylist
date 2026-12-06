# Whiteboard Explainer

> A marker writes an explanation stroke by stroke on a clean board, finishing each word as the narrator says it, while the camera rides the pen.

## 1. Essence

A teacher's whiteboard, filmed close: dry-erase marker lines appear in the order a person would write them, timed so
each word lands exactly when it is spoken. The camera travels over one big board; ideas live in regions of it.
The feeling is "oh, I get it": clarity at the speed of speech.
It is not a hand-drawn doodle video with a disembodied hand drawing pictures nonstop, and not a slide deck with
bullet points. No hand is shown; the pen exists only as its tip and shadow.

## 2. Materials and rendering

- Board: a large off-white plane with a subtle cool sheen (a soft vertical gradient highlight at 4 %), faint ghost smudges from earlier lessons (8 % grey blotches), and a thin aluminium frame visible only when the camera pulls past the edge.
- Marker line: 5-6 px at full zoom, round caps, slightly translucent at stroke ends (pressure taper over the first and last 4 % of length), a 1 px darker core.
- Ink texture: tiny value variation along the stroke (1D noise) so lines are not perfectly flat.
- Pen: a small marker tip shape with a soft shadow offset down-right; it lifts between strokes (shadow slides and blurs with height).
- Magnets: round coloured discs with a soft drop shadow; the only objects that move.
- Eraser: a felt band that leaves a ghost (90 % strength wipe).

## 3. Colour

- `#F7F7F4` board white (background)
- `#1F2A36` black marker (main writing)
- `#2364AA` blue marker (second pen, variables)
- `#D7263D` red marker (the answer, one key term)
- `#3FA34D` green marker (checks, the "better" side)
- `#C9CCD1` ghost grey (erased traces, old lessons)
- `#F2B134` magnet amber (the hero magnet)
- Rule: black writes; one other colour per idea; red appears once for the answer. Magnets add colour; markers never fill large areas.

## 4. Type and on-screen text

- All board text is handwriting: a single-line hand font (EMS Tech or another OFL single-stroke font) so letters draw as real strokes; titles 120-200 px cap height, labels 30-70 px.
- Title and end card are written on the board in the same hand.
- Burned subtitles: an off-white rounded label at 90 %, Architects Daughter about 44 px, dark text, a short accent-colour marker dash at the left. Split at clauses, at most 44 characters per line. Keep the bottom 12 % of every shot free for them. Hold at least max(1.8 s, speech + 0.6 s).
- Writing finishes on the word: a term completes exactly when the narrator says it.

## 5. Motion

- Hand speed: each stroke follows a slow-fast-slow curve, u - sin(2 pi u) / (2 pi) x 0.8. Strokes are scheduled into a time window and the engine solves the speed so writing always finishes on time.
- Pen hops between strokes lift in proportion to distance; long gaps send the pen off-frame to park and back.
- Magnets: drop with a shrinking shadow; slide with a small lift; lift off or sink.
- Eraser: constant speed along a path.
- Camera moves 8-12 frames with a soft landing ease, motion blur on.
- Nothing else moves: drawn lines are permanent until erased.

## 6. Camera

- Ride the line the pen is drawing: one idea leads to the next.
- Hold still: read now (an equation, a definition).
- Pull back from a tiny drawing: scale.
- Whip to a new region: a twist, a "but".
- Return to an earlier region: a callback.
- Split view of two regions: two things at once.
- Slow push into one symbol: this term is the point.
- Pull back past the board edge to the wall: the whole lesson as one picture.
- No cuts on the board; if a cut is needed it is a whip.

## 7. Music

- Narrated: the voice leads; the music is a light clockwork bed at -22 dB.
- Minimal pulse at 100 bpm in C major: vibraphone lead, marimba pad in interlocking eighths, pizzicato violins pulse, pizzicato contrabass, woodblock on offbeats, glockenspiel on each result.
- The pattern thins to marimba alone while an equation is written; it adds the pulse back when the answer appears.
- Silence: one beat before the red answer is written.

## 8. Sound

- Marker squeak and drag (FOLEY/PAPER, marker), tied to stroke length and speed, -24 dB; lower pitch for long strokes.
- Cap click (UI/CLICK) when the colour changes.
- Magnet clack (FOLEY/MECHANICAL) when a magnet lands, -18 dB.
- A soft thump (IMPACT/HIT) for the final underline.

## 9. Signature moves

- Writing in stroke order: a formula term by term as it is spoken.
- The pen leads the camera: transitions are drawn lines the camera rides.
- Magnets: the hero is the only thing allowed to move.
- The eraser rewinds: wiping a trail backwards reads as undoing time.
- Two pens at once: a live duet comparing two quantities.
- The full-board view: every region seen together at the end.

## 10. Pitfalls

- A drawn hand in frame; it hides the writing and screams template.
- Text appearing letter by letter at constant speed; strokes need slow-fast-slow.
- Words finishing before or after they are spoken.
- Filled colour areas and clip art; it is a marker on a board.
- Subtitles colliding with board writing.
- Wrong maths; check every number on screen.

## 11. Building it

- 2D canvas or SVG over one large board coordinate space (for example 8000x4500 px); the camera is a 2D transform.
- Text as single-line font strokes converted to paths; drawings as hand-authored paths with stroke order.
- A scheduler assigns each stroke a time window from the narration timestamps (word timings from forced alignment) and solves pen speed.
- Pen tip and shadow follow the active stroke head; magnets and eraser as separate layers.
- No external assets besides the OFL fonts.

## 12. Range

- Finance lesson: compound interest written term by term.
- Science explainer: the water cycle drawn as one long path the camera rides.
- Online course intro: the syllabus as regions of one board.
- Software undo explained by the eraser rewind.
- Comparison of two plans with two pens.

Demo film, "Two Small or One Large?" (narrated, 32 s): the board titles itself "Pizza night: 2 small or 1 large?" Two
circles draw at once, blue 25 cm twice and black 40 cm; a guess "2 small?" is written. The camera rides a line to
A = pi r squared, written term by term. Blue: 2 x pi x 12.5 squared = 982 square cm. A beat of silence. Black: pi x 20
squared = 1257 square cm. The eraser wipes the guess; red circles +275, more than half a small pizza. Green check.

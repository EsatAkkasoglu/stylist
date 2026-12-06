# Woodcut Print

> Black ink pulled from a carved block forms a world of gouged white lines, and each new shot lands like a fresh impression on rough paper.

## 1. Essence

Relief printmaking: a plank of wood is carved with gouges and knives, inked with a roller and pressed onto
paper, so the image is made of what was not cut away. Bold black masses, white lines that follow the form,
stab cuts for texture, and the grain of the wood showing in big black areas. The feeling is weight, labour and
old stories told plainly, like a wordless novel in pictures. It is not a copperplate engraving (no fine
cross-hatching, no silvery tones) and not a linocut poster (no flat bright colours, no smooth gouge marks);
it is rough, black, grained and serious.

## 2. Materials and rendering

- Two values only: ink and paper. Tone comes from the density and width of white cuts, never from grey fills.
- Cuts: tapered strokes (wedge-shaped, starting thin, swelling, ending sharp) 1.5-8 px wide at 1080p, following
  the form of each body part in its local space (contours on round forms, parallel lines on flat ones).
- Stab cuts: short tapered dots for texture (stars, rain, gravel); wood grain in large blacks as faint lighter
  streaks (a stretched noise at 6 percent).
- Print shader over everything: ink coverage noise (small paper-white speckles where the ink missed), a soft
  edge spread of 0.5 px, paper fibre texture, and a slight emboss at line edges.
- One colour plate allowed: a warm red or ochre printed as a second block, slightly out of register (2-3 px).
- Frames: images sit as plates with a printed border and a paper margin around them, like pages of a book.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Ink | #16130F | the block: masses and lines |
| Paper | #EDE3CF | cuts, margins, light |
| Aged paper | #D8C9AA | margin edges, paper texture lows |
| Plate red | #A8322A | the single colour plate, used sparingly |
| Ochre | #C08A3E | alternative colour plate (light, fire) |
| Grain | #2A241D | wood grain in large black areas |

Rules: black on paper first; the colour plate is a story device (one lit window, fire, blood, sunrise), spread
and withdrawn deliberately. Never grey on grey: every area is either black mass with white cuts or white with
black lines.

## 4. Type and on-screen text

- Captions are letterpress in the paper margin below the plate, never over the image: IM Fell English 40-44 px
  in ink, through the same print shader. Ink comes up in 0.1 s with no slide and fades over 0.15 s. Hold at
  least max(1.8 s, speech + 0.6 s).
- Titles are carved, not typed: IM Fell English SC cut into the block, mirrored when the block is shown before
  the print is pulled.
- Closing text is a fresh print: letterpress in the margin or carved out of a black panel.

## 5. Motion

- Characters on twos (12 fps); camera, particles, fire and light on ones (24 fps). Cuts move with the limb and
  do not boil; only fire and water re-cut every 2 frames as deliberate boil.
- Every key action has anticipation (a few frames back), a 2-frame strike, a settle with a short shake.
- Carve reveal: each stroke has its own start time and speed (0.08-0.35 s); reveal keys can be light-first
  (bright areas, coarse to fine), radial from a point, or top-down.
- A hard cut is a new impression: two frames of misregistration (a few pixels), then back.
- Registration jumps slide in over 10-14 frames with snapSettle.

## 6. Camera

- Track with the knife tip: making, the line as the story.
- Continuous pull-back as cuts spread: a line becomes a world.
- Locked plate: a page of a wordless novel, reading time.
- Slow macro push on a carved close-up: patience, hands at work.
- Snap zoom and hold: shock, the detail that breaks.
- Frame within a frame (door, window, arch): distance, waiting.
- Hard cuts on the beat, each a new impression: accumulation, days passing.
- Rack between two plates via the peel: one state printed over another.
Transitions are hard cuts or the peel of a sheet from the block; never a dissolve.

## 7. Music

Art or music-led, with a drone-sparse score: low cellos holding long tones, spiccato cellos for tense
passages, pizzicato contrabass like footsteps, a log drum and woodblock for carving and cuts, timpani for
the turning point, one tam-tam stroke at the climax. No synths or pads. 60-72 bpm, D dorian, with long
silences between phrases. Arc: a single cello line over room tone, woodblock enters with the first carving,
the strings thicken to the storm, then silence, then one warm low chord for the final print.

## 8. Sound

- Gouge and knife foley: a dry scrape through wood, short chips falling; the hiss of a roller spreading ink;
  the slap and peel of paper lifted from the block.
- Metal tool clinks when a blade is set down; a low drone under dark plates.
- A quiet workshop ambience (a stove, wind at a shutter) at low level between phrases.

## 9. Signature moves

- Light is carved: a burst of radial cuts from one point brightens the scene.
- Carving is time: patient work on screen, cut by cut, stands for months or years.
- Mirrored block to true print: a backwards word reads true when the sheet is pulled.
- Stab cuts as texture: white dots freeze in the air, or are inked back in until the black is clean.
- The one colour plate spreads and withdraws, carrying a single feeling.
- Wordless sequencing: self-contained plates, few or no words, a silent gap between them.

## 10. Pitfalls

- Grey fills or soft gradients: it becomes an ink filter, not a print.
- Uniform, untapered lines; cuts that ignore form; hatching that boils.
- Too much colour, or the colour plate in perfect register.
- Smooth dissolves; type floating over the image.
- Fine engraving detail that no gouge could cut.

## 11. Building it

- 2D canvas or WebGL: draw each body part as an ink shape, then cut white tapered strokes generated from a
  direction field (contour lines of a distance field, or flow along the part's axis), stored in local space.
- Reveal: per-stroke start times sorted by a key (luminance, distance from a point), each stroke drawn by arc
  length.
- Print pass: ink-coverage noise, fibre texture (ambientCG paper), grain streaks in large blacks.
- No images needed.

## 12. Range

- Folk tale: a ferryman and the river that rose, in seven plates.
- Craft brand: a cooper's workshop, barrel by barrel.
- Book trailer: a novel's opening carved into the block.
- History short: a mining town in a long winter, wordless.
- Music video: a ballad told as a series of prints, one per verse.

# Midcentury Toon

> Flat paper-cut characters snap between crisp poses on bold colour fields, their fills printed a hair off their ink, while a deadpan narrator explains the modern world one wry gag at a time.

## 1. Essence

A 1950s modernist cartoon: the world reduced to circles, rectangles, triangles and long thin lines, drawn by
designers rather than illustrators. Characters are graphic signs with attitude: a tall rectangle in a hat, a
triangle skirt, two dots for eyes. Nothing pretends to be round or lit. The charm is economy: a few shapes, a few
poses, a confident narrator, and a joke the picture tells before the voice does.

The one feeling: **dry amusement**, the smile of someone who just watched a very tidy plan go slightly wrong.

It is not:
- **rubber-hose cartoon** (1930s): no bouncing limbs, no pie-cut eyes, no endless squash and stretch. Here things
  hold still and then snap.
- **modern flat vector explainer**: no clean gradients, no rounded-corner icons, no perfect registration, no
  pastel UI palette. This look is printed, cut and a little imperfect.

## 2. Materials and rendering

- **Paper ground.** Every frame sits on warm uncoated paper: a flat base colour plus a fine grain (value noise at
  two scales, ±4 % luminance) and a few fibres. Pre-draw it once into an offscreen canvas; shift it by a whole
  pixel offset every second frame so it lives without swimming.
- **Flat fills, no shading.** Shapes are single flat colours. Depth comes from overlap, size and a darker
  second tone of the same hue as a hard-edged shadow shape, never a gradient.
- **Off-register print.** Each colour fill is drawn 3-6 px off its ink outline (a fixed offset per shot, e.g.
  +4, -3). The ink line and the fill disagree slightly, like a two-pass print.
- **Ink.** Lines are near-black, 3-5 px at 1080p, with square or butt caps, used sparingly: some shapes have no
  outline at all. Thin lines (1.5-2 px) for windows, rain dashes and diagrams.
- **Dry-brush texture.** Large fills get a scumble: a clipped pass of short, semi-transparent strokes in a lighter
  or darker tone of the fill, drawn from a seeded random so it is stable per frame.
- **Line boil (optional).** On held shots, outlines can wobble by 0.5-1 px, re-seeded every 4 frames.
- **Backgrounds are designs, not places.** A skyline is a row of thin rectangles with dotted windows; a room is a
  colour field, a door shape and one picture frame. Floating starbursts, boomerangs and dot clusters fill gaps.

## 3. Colour

| Role | Hex | Notes |
|---|---|---|
| Paper | `#EFE4CC` | warm cream ground, title cards |
| Ink | `#1E1B18` | outlines, type, eyes |
| Primary red | `#D2412C` | hero accents, stamps, the punch word |
| Primary yellow | `#E9B23A` | sun, signs, warm fields |
| Primary blue | `#2F6DA8` | rain, the city, cool fields |
| Muted teal | `#5E9C94` | background fields, buildings |
| Muted olive | `#9A9A5B` | secondary fields, ground |
| Dusty pink | `#E3A99A` | skin, soft accents |

Rules: one muted field per shot as the ground, one or two primaries on top, ink and paper everywhere. The ground
colour changes on every cut (that change *is* the transition). Primaries are reserved: red marks the joke or
the key word, blue marks water or the city's machinery. Never more than four colours in a frame besides paper
and ink. No gradients, no glows.

## 4. Type and on-screen text

- **Titles and signs:** Bowlby One SC (OFL): heavy, chunky capitals, set with wide tracking. Letters sit on a
  slightly uneven baseline (±4 px) and each one tilts a degree or two, as if cut and pasted by hand.
- **Labels and diagram notes:** Josefin Sans (OFL), semibold, all caps, tracked +8 %, 28-44 px at 1080p.
- In-scene text belongs to the world: on a sign, a stamp, a ticket, a clock face, an arrow tag. It appears on the
  spoken word, enters letter by letter with a small rise, and holds at least 1.5 s.
- Subtitles are never burned in; they ship as separate files and sit in the bottom 15 %, so keep that band free
  of labels.

## 5. Motion

- **Limited animation.** Characters move on twos (12 drawings a second): pose time is `floor(t * 12) / 12`.
  Most of the time only one part moves (an eye, a hat, a hand) while the rest holds.
- **Pose to pose.** A move is 4-8 frames between two strong poses, with a snap and a 2-frame overshoot
  (`snapSettle`). Anticipation is one frame in the opposite direction.
- **Walks are cycles**: 8 drawings, legs as two scissoring lines, the body bobbing 6 px.
- **Holds breathe.** A held character still blinks (every 2-4 s, 3 frames) and the paper grain still lives.
- **Smear and speed lines.** Fast exits get 3-5 parallel speed lines behind the shape for 3 frames, never a blur.
- The camera and the background move smoothly at 30 fps; only character drawing is stepped.
- What never moves: type once landed (except its exit), horizon lines, the sun's position within a shot.

## 6. Camera

- **Flat truck (side track):** follows a walking character across a long layered background; the default.
- **Push-in on the gag:** a slow push of 6-10 % onto the face or object at the punch line.
- **Graphic cutaway:** a top-down diagram (map, cross-section) with dotted routes and tags: the explainer's
  "how it works" shot.
- **Insert:** a close-up of a single object (a clock, a ticket, a watch) filling the frame, for the fact the
  joke depends on.
- **Colour-card wipe:** a flat panel of the next shot's ground colour slides in on a hard edge, carrying the cut.
- Layers move in parallax: far skyline ×0.3, the street ×1, foreground props ×1.6.

## 7. Music

A cool small jazz combo carries the film under the narrator: walking upright bass, brushes on the ride with
the hi-hat on two and four, piano comping on the offbeats, a muted trumpet stating a short hook and a tenor
saxophone answering it. Swing feel, 120-140 BPM, major key, a ii-V-I-vi turnaround. The arc follows the story:
bass and brushes alone for the setup, the hook enters when the plan is explained, the kick and full combo for
the confident middle, a drop to a near whisper for the suspense, **one clean silence** before the gag lands,
then the hook in full and a short final button.

## 8. Sound

Dry, close and few: a rubber-stamp thunk, a time-clock punch, a door, a small bell, a single water drop. Each
sound marks a gag beat, never a camera move. Sit them at or just under the music bed, never over a word. At most
two sounds in any ten seconds. No whooshes, no cartoon slide whistles, no laugh track.

## 9. Signature moves

1. The ground colour flips on the cut, and the new shot's shapes snap into their poses on top of it.
2. Fills printed a few pixels off their ink lines, so every shape looks hand-pulled.
3. A tidy explainer diagram (dotted routes, numbered tags, an arrow that draws itself) that the next shot
   promptly undermines.
4. A character who holds perfectly still while one small part (an eyebrow, a hat brim) tells the joke.
5. Weather, machines and cities as pure geometry: rain as a strict rectangle of dashes, a cloud as three circles.
6. Hand-cut title lettering that pops in letter by letter on an uneven baseline.

## 10. Pitfalls

- Smooth 30 fps character motion: it reads as modern vector, not as this look.
- Gradients, soft shadows, glows, rounded UI icons.
- Perfect registration and clean edges everywhere: the frame looks digital.
- A busy palette: five saturated colours in one frame lose the muted-ground-plus-primary rule.
- Big, empty paper with one small character in the middle for seconds: fill the frame with design.
- A narrator who explains the joke; the picture should land it a beat before or after the words.
- Constant bouncing idle on everything: holds are part of the style.

## 11. Building it

- **2D canvas**, one `renderFrame(f)` that draws everything from time: no state between frames.
- **Kit `motion/mid_toon.js`** (copy it into the film's `web/` with `hand.js`, `hose_char.js`, `cel_char.js`, `rig2d.js`; recipe in
  guide "draw" §12 midcentury-toon) holds the print and motion layer: `paper` (pre-drawn grain), `shape` (off-register fill + ink),
  `scumble` and `sponge` (dry brush, sponge dabs clipped inside a fill), `word` (letter-by-letter hand-cut type), `cardWipe`,
  `castShadow` (one flat shadow slab per figure and prop), `blink`, `walkCycle` (8-drawing scissor walk on twos), `keyed`
  (key poses held on twos: one anticipation drawing, a few in-betweens, an overshoot, then an exact hold; only changed parts move),
  `smearMatrix` + `speedLines` (the smear drawing of a fast move), and the set-dressing method `scatter` + `coverage` with
  `starburst`, `boomerang`, `atom` (motifs placed around keep-out boxes, the frame measured as filled).
- **Characters are designed per film** with `makeFigure(spec)`: a few strong graphic shapes (slab/egg head with a wedge nose,
  trapezoid or triangle body, straight tapered limbs), one designed shadow cut per part, real elbows and knees (`checkFigure`
  rejects hyperextension), flat angular hands with the thumb on the correct side (`handShape`, `checkHand`). The kit holds no
  characters. At the emotional beat draw the same head big with `drawHead` (a native close-up, never a zoomed small figure).
- A seeded hash for every random value (`hash(i, shot)`), keyed on `floor(f / 2)` for stepped things.
- Shots are functions `shotN(lt, f)` with local time; a camera transform (truck, push) wraps each.
- Load the fonts with `document.fonts.load` before signalling ready.
- No external assets needed: everything is drawn. Fonts from the OFL catalogue.

## 12. Range

- **Product explainer:** a gadget's three features, each a pose and a diagram tag.
- **Public-service notice:** recycling day, fire drill, a new bus line, told with a wink.
- **Onboarding film:** a new employee's first day as a series of tidy diagrams and small mishaps.
- **Kids lesson:** how a letter travels, how a seed grows, in shapes a child can draw.
- **Brand story:** a company's origin as a mock-serious 1950s "film of tomorrow".
- **Event promo:** a jazz night or a design fair, with the title card as the hero.

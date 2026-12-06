# Chinese Ink Wash

> Black ink blooms into wet rice paper, mountains rise out of empty mist, and a whole story is told with a few decisive brush strokes and a great deal of white.

## 1. Essence
The classical ink-and-wash painting tradition, set in motion: graded ink from deep black to the palest grey,
paper left empty as sky, water and fog, and strokes that are made once and never corrected. The feeling is
stillness charged with intent, like a breath held before a single movement. It is not a calligraphy slideshow
(no characters or text as decoration), and it is not cel animation coloured in grey (forms are suggested by
wet and dry brush, never outlined and filled).

## 2. Materials and rendering
- Paper: warm off-white with long fibre texture (stretched noise along one axis, amplitude 3 percent) and very
  slight edge yellowing. A faint mounting border of silk in the wide shots.
- Ink tones: five values from wet black to pale wash. Mix them, never use flat fills.
- Wet strokes: a pressured brush path whose ink keeps spreading for about a second after it lands (a closed-form
  spread over the stroke's age, never a frame-to-frame diffusion loop), leaving a darker ring at the drying edge.
- Dry brush: split bristles; the stroke is broken by paper tooth into streaks, white gaps showing through.
  Use 6 to 12 parallel sub-strokes with jittered pressure that drop out toward the tail.
- Mist: layered translucent white planes between depth layers, drifting slowly; mountain bases always fade
  into mist, never touch the ground.
- Depth: mountains and trees as flat painted planes at different parallax (far planes move less), each one darker
  than the plane behind it, with a mist band at every base. 2D only, no 3D.
- A red seal: an irregular vermilion square with knocked-out abstract lines and paste speckles, drawn in code.

## 3. Colour
| Role | Hex | Use |
|---|---|---|
| Paper | #F1EBDD | background |
| Mist | #E6E0D2 | fog layers |
| Pale wash | #BDB8AD | far mountains |
| Mid ink | #6E6A64 | middle distance |
| Deep ink | #1B1A19 | foreground, figures, the decisive stroke |
| Vermilion | #B5322A | the seal and at most one other accent |
| Faded indigo | #4B5A6B | optional, a single tinted wash for dusk |
Rules: ink tone carries depth (darker is nearer). Vermilion appears once or twice per film, never as decoration.
At least 40 percent of every frame is empty paper.

## 4. Type and on-screen text
- English only. Titles in Cormorant Garamond Italic, ink coloured, set in a short vertical stack of two or three
  words in the empty paper, with a small seal beside them.
- Subtitles as inscriptions: Cormorant Garamond Italic 36 px, ink colour, no box, at most two lines, placed in
  each shot's empty paper; a tiny vermilion square starts each line. Text appears by a quick wet-to-dry fade
  (6 frames). Hold at least 1.8 s or speech plus 0.6 s.
- No decorative pseudo-calligraphy, no Asian-looking display fonts.

## 5. Motion
- Slow and staged. Camera moves take 16 to 24 frames to start or stop; most shots hold 3 to 5 s.
- Brush strokes are fast in contrast: a decisive stroke lands in 6 to 10 frames, then its ink keeps spreading
  for a second.
- Figures move little: a sleeve, a hat brim, a step. Cloth and hair move in 2 frame holds, like painted cels.
- Mist drifts at 4 to 8 px per second; snow or petals fall in slow parallax.
- What never moves: the paper grain (camera moves cross it, the grain stays attached to the painting).

## 6. Camera
- Locked frame on the paper: contemplation.
- Right-to-left pan as if unrolling a handscroll: a journey in time.
- Vertical tilt as on a hanging scroll: from peak to valley.
- Lateral tracking with lead room and slow far parallax: walking.
- High wide with a tiny figure in blank paper: solitude, scale.
- Low angle on a dark mass with a slow push and small shake: threat.
- Hard cut to an extreme close-up: the moment of decision.
- Push into an ink bloom or mist as a transition; pull back until one mark becomes part of the whole painting.

## 7. Music
Art piece; the score is a plucked zither line over long silence. Free tempo or 60 BPM, pentatonic.
- Lead: plucked zither with slides and harmonics, few notes, long decay.
- Counter: a breathy low flute entering in the second half.
- Drums: one large drum strike for the decisive moment, nothing else rhythmic.
- No piano, no orchestral strings. Silence fills the gaps between phrases (2 to 4 s).

## 8. Sound
- Ambience: wind across a valley, distant water, snow hush.
- A soft thud of a footstep on wood; a metal ring of a blade drawn, kept quiet and short.
- Brush on paper: a dry rasp for dry-brush strokes, a soft wet tap for blooms.
- All effects low (-26 LUFS); the big drum is the only loud event.

## 9. Signature moves
1. A single wet drop blooms into a mountain range as the camera pushes through it.
2. The decisive dry-brush slash across the whole frame, streaked with white.
3. A tiny ink figure in a vast field of empty paper.
4. Mist parting layer by layer to reveal depth.
5. The final pull back until the film becomes one mounted painting, closed with a vermilion seal.

## 10. Pitfalls
- Grey vector shapes with hard edges; ink must bleed and dry.
- Filling the frame: empty paper is the composition.
- Using fake or real CJK characters as decoration; this style uses English only.
- Stereotyped costume or faces; draw figures as brush gestures, with dignity.
- Fast cutting or busy camera work.

## 11. Building it
- 2D canvas with kit `motion/ink_brush.js` (copy it next to the page). Every mark is a pure function of
  (seed, prog, age), so frames render in any order.
- `stroke(g, path, {w, value, wet, dry, prog, age})`: a pressure profile (blunt landing, belly, lift-off), a wet
  body that bleeds and dries with a pooled rim, and dry-brush bristle clumps that run out of ink along the arc.
- `bloom` for drops and storm cells, `ridge` + `mountain` for boneless far peaks and textured near ridges, `mist`
  for the bands that own every base, `paper` (fibre fixed to the painting), `seal` (vermilion, abstract marks).
- `valuePlan` before drawing (darker is nearer; value 0 only for the subject and the decisive stroke);
  `paperFraction` on every hero frame (>= 0.40).
- Static planes (far peaks, ridges, banks) painted once with `cached` and moved with parallax; strokes that are
  being made, blooms, mist and figures drawn live. Guide "draw" §12 ink-wash.

## 12. Range
- Poetry film: one poem, three strokes, one landscape.
- Martial-arts short: two figures, one movement, told in a single slash.
- Tea or craft brand story: water, steam, a bowl, empty space.
- Cultural heritage lesson: how this painting tradition uses empty space.
- Meditation or wellbeing loop: mist drifting over mountains.

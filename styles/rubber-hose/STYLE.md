# 1930s Rubber Hose Cartoon

> Pie-eyed characters with noodle limbs and white gloves bounce on the beat in a flickering black-and-white world where even the walls dance.

## 1. Essence

Early sound-era cartoons: characters built from circles with bendy hose limbs, white gloves and wide shoes,
pie-cut eyes, everything squashing and stretching in time with a hot dance band. The world is a stage and
every object performs. The feeling is giddy, slightly anarchic joy. It is not a modern flat cartoon (no clean
vector perfection, no modern colour) and not later full-colour golden-age animation (no realistic anatomy,
no soft painted depth); it is graphic, rhythmic and a little rough, printed on old film.

## 2. Materials and rendering

- Characters: black fills with white faces and gloves, ink outlines 4-6 px at 1080p with slight
  pressure variation (thicker on curves' outer side). Limbs are bezier hoses with constant width and no
  elbows or knees (a limb shorter than its reach bows in one arc that keeps its length); gloves have three fat
  fingers and a thumb, and a rolled cuff wider than the wrist with two stitch lines on the back.
- Bodies are simple solids (ball, bean, pear, or the object itself: a cork, a bottle, a clock) whose silhouette is the
  same from every side; personified objects keep their material (pores, glass, numerals) and gain only a face, hose
  limbs, gloves and big shoes.
- Eyes: black ovals with a pie-wedge cut highlight; mouths wide, with a tongue shape on big reactions.
- Backgrounds: painted grey wash (watercolour-like value steps, 4-5 greys) with simple perspective; a
  rotating tabletop set (a 3D model rendered in greyscale) can sit behind flat characters for depth. Studied in the
  era's own work: deep "stereoptical" sets (a few planes moving at different speeds) behind flat characters, props
  drawn with the same ink as the characters, floors in perspective boards or tiles that give the bounce a ground.
- Film: monochrome grade with a slight warm or silver tint, grain 6-8 percent, flicker (frame brightness
  plus or minus 3 percent at random), gate weave (1-2 px, low frequency), occasional scratches and dust,
  a rounded-corner vignette like an old projector gate.
- Colour variant (allowed): early two-strip colour, limited to reds, teals and flesh tones, only if asked.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Film black | #121110 | character fills, outlines, deep shadows |
| Paper white | #F2EEE4 | faces, gloves, highlights |
| Light grey | #C9C4B8 | sky, far background |
| Mid grey | #8D887E | walls, ground |
| Dark grey | #4A4741 | near shadows, foreground props |
| Silver tint | #DAD6CC | overall highlight tint |
| Title-card black | #1A1918 | subtitle plates |

Rules: pure value design; any shape must read in silhouette. Characters are the highest contrast in frame,
backgrounds stay in the middle greys. If the two-strip variant is used: #B9473A red and #4E8C86 teal only.

## 4. Type and on-screen text

- Subtitles are period title cards: a small near-black plate with a white double-rule border and dot-and-ring
  corner ornaments, IM Fell English SC about 36 px, paper white. Drawn in the scene layer so they weave and
  flicker with the film; they pop on and off with no fades.
- Titles: Shrikhand, white face, heavy ink outline (about 14 percent of cap height), ink drop shadow down-right;
  letters can hop in a travelling wave on the beat. Sub-lines in Limelight caps.
- Product names in promos are painted on signs, crates and bottles in the world.

## 5. Motion

- Acting on twos; the beat-locked bounce, breathing and fast actions (pops, snaps, takes) on ones, so every hit lands
  on a beat frame; camera on ones. At 30 fps, 150 bpm = 12 frames a beat (twos = 15 drawings a second).
- Tempo grid: choose a tempo where one beat is a whole number of frames (8, 10, 12, 16 or 20 frames at 24 fps),
  so every beat lands on a drawing. 144 bpm = 10 frames is the default.
- Breathing: every idle object squashes and stretches with cos(2 pi x beats), stretch on the beat, squash on the
  off-beat, amplitude 5-7 percent, all in phase. At the peak of joy the amplitude triples and the background
  itself squashes around the floor line.
- Walk: one step per beat with a body bob; run: legs as a windmill, lean forward, speed lines.
- Snap zooms (6-10 frames, snapSettle) for reactions; takes with eyes popping 1.3x for two frames.

## 6. Camera

- Stage-wide, locked, eye level: a proscenium where everyone performs.
- Hard cut to a face close-up: the reaction is the joke.
- Trucking pan beside a runner with eased start and stop: pursuit.
- Medium follow shot (character a quarter to a third of frame height): every step is a note.
- Tilt with a fall or a rise: gravity as rhythm.
- Tabletop pan: flat characters in front of a model set turning in depth.
- Iris in and out, which a character can grab and pull shut.
Transitions: iris, hard cut on a beat, a title card rolling up like a window shade. No dissolves.

## 7. Music

A hot dance band of the early 1930s: clarinet lead, muted trumpet with wah for the counter-line, stride
piano (honky-tonk voice), banjo on the off-beats, staccato tuba on the downbeats, xylophone for runs and
hits. 144 bpm, B flat major, 32-bar song form shortened to 16. Every on-screen action is caught by the band
(a step is a woodblock, a fall is a slide whistle line on clarinet, a hit is a cymbal choke). Arc: a vamp
intro, the tune, a breakdown where one character plays a prop as an instrument, the full band out. One beat
of silence before the final button chord.

## 8. Sound

- Cartoon foley locked to the beat: metal clangs (pots, pipes) as percussion, bells for a light-bulb idea,
  pops for corks and caps.
- Sounds sit inside the band's mix as if the drummer played them; nothing realistic or ambient.
- A faint projector hiss and crackle under everything at low level.

## 9. Signature moves

- Everything breathes on the beat: the setting is a character, and at the peak the walls dance too.
- Every step is a note: stairs as a piano, fence posts as a xylophone, a prop becomes an instrument.
- Hose stretch: a limb reaches any length in one unbroken shot.
- Transformation: anything becomes something else mid-motion (a tail into a question mark).
- The bouncing-ball singalong: lyrics on a title card, a ball hopping word to word on the beat.
- The film is an object: the iris is grabbed, title cards roll up, the frame line slips.

## 10. Pitfalls

- Clean modern vectors with no film texture or flicker.
- Smooth on-ones character motion: it loses the hand-drawn bounce.
- Actions off the beat; a tempo that does not divide into whole frames.
- Copying recognisable classic characters: invent your own (a cork, a teapot, a cat with a bowler).
- Racial caricature, which marred the era: never.

## 11. Building it

- 2D canvas with kit `motion/hose_char.js`: bodies of revolution, hose limbs that bow in one length-keeping arc,
  four-digit gloves (hand.js limits, handedness and wrist checked), pie-cut eyes, big shoes, `drawSheet` for the model
  sheet (score silhouette, proportions, appeal and era before animating); backgrounds painted procedurally with value
  washes or a greyscale three.js set rendered behind.
- A global beat clock (`beatAt`, `breathe`, `bounce`) drives the breathing and bounce cycles; kit `motion/film_gate.js`
  is the film: weave, flicker, grain, dust, scratches, a rounded gate and the title-card plate.
- CC0: none required; a film-scratch overlay can be generated.

## 12. Range

- Food and drink promo: a dancing lemonade bottle and its singalong jingle.
- Retro ad: an old bakery's opening day with breathing loaves.
- Kids' lesson: a safety rhyme with a bouncing ball.
- Mascot introduction: the pen draws the hero, who argues back.
- Event teaser: a swing night poster that comes alive.

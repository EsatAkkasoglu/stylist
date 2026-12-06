# Camcorder Home Tape

> A family's 1990s birthday tape, date stamp and tracking errors intact, turns into a 70th-birthday tribute.

## 1. Essence

Consumer analog videotape shot by a family member: handheld, warm, a little soft, with a blocky date stamp in the
corner and all the faults of a tape played too many times. The flaws are the emotion: they say "this really happened".
The feeling is tender nostalgia that turns into the present.
It is not phone-camera found footage (no vertical framing, no digital compression blocks, no autofocus pulses of a
modern sensor) and not cinema film (no grain clumps, no gate weave, no 24 fps cadence). It is interlaced tape at 30 frames.

## 2. Materials and rendering

- Source: the user's own clips or staged photos/scenes; the look is a WebGL tape shader applied over them.
- Resolution: downsample to about 330 lines of luma and roughly 40 % of that horizontal chroma detail, then upscale with a soft filter.
- Chroma bleed: shift and smear the chroma channels right by 3-5 px with a horizontal blur of 6-10 px; saturated reds bloom past their edges.
- Interlace: alternate field lines on fast motion (a 1 px comb on horizontal movement), 60 fields a second shown as 30 frames.
- Head-switching noise: a ragged 6-10 line band at the bottom of the frame, horizontally displaced by 10-30 px with noise.
- Tracking roll: a horizontal noise band (40-80 px tall) that rolls slowly up the frame, tearing lines sideways; on cuts it sweeps through fast.
- Dropouts: occasional white horizontal streaks 1-2 px tall, 20-200 px long, lasting 1 frame.
- Tape wobble: whole-frame horizontal jitter of 0.5-1 px and slow vertical bounce; colour saturation breathing by 3 %.
- Autofocus hunting: a radial blur that drifts out and back over 0.6-1 s when the subject changes.
- Exposure: auto-iris lag; blown highlights bloom; shadows lift to a muddy grey floor.
- Present-day footage: same shader at 30 % strength for the story's second half, then clean in the final shot.

## 3. Colour

- `#FFE9A8` stamp yellow-white (date stamp fill)
- `#1A1A1A` stamp shadow (1 px offset, hard)
- `#D94B3D` tape red (saturated, bleeding: candles, cake, shirts)
- `#E8C9A0` warm skin cast (overall warm white balance)
- `#4E6E58` faded garden green
- `#2B2F3A` lifted shadow floor (blacks never go below this)
- `#0000AA` deck blue (a blank-tape blue frame, used once at most)
- Rule: whites are warm, blacks are lifted, reds bleed. The present day is cooler and cleaner by comparison.

## 4. Type and on-screen text

- Date stamp: VT323 (an OFL pixel face), uppercase, about 44 px at 1080p, bottom right, with a 1 px hard dark offset. Format: JUN 14 1994 and 3:12PM on a second line.
- The stamp has the same chroma bleed as the picture and wobbles with the frame.
- Optional deck OSD in VT323: PLAY with a triangle, top left, white, for the opening second only.
- Subtitles (narration): Atkinson Hyperlegible 36 px, white with a soft black shadow, bottom centre, outside the tape effects (clean layer). Hold at least max(1.8 s, speech + 0.6 s).
- No other titles until the end card: a clean, quiet name and date line on black.

## 5. Motion

- 30 frames per second with interlace on movement.
- Handheld rig: low-frequency drift (0.3-0.8 Hz) plus a breathing bob; occasional overcorrected pans that overshoot and settle back in 6-12 frames.
- Digital zoom snaps: the operator zooms in steps with a rocker, visible as stair-stepped scale changes over 10-20 frames.
- Tape-stop: picture freezes with a jittering field, slows to a stretched pitch drop over 0.5 s, then blue or black.
- Cuts happen through tracking rolls or tape-stops, never clean.
- Never moves: the date stamp position.

## 6. Camera

- Handheld medium on faces at the table: being there, the operator's love.
- Clumsy pan from the cake to a laughing parent: the moment the operator forgot to film themselves.
- Digital zoom on a detail (a candle flame, small hands): attention, the shaky closeness of a zoom.
- Low angle from a child's height: the past as seen by someone small.
- Locked on a tripod-like table rest (slightly crooked): the final present-day shot, calm.
- Over-the-shoulder of today's operator holding a camera: who films whom.

## 7. Music

- Narrated: the voice is the grandchild, close and soft.
- Lo-fi chill at 76 bpm in C major: felt-muted upright piano lead with tape wobble (pitch drift of 0.3 Hz, plus or minus 12 cents), soft nylon guitar counter, a faint cello pad, pizzicato contrabass, celesta touches. No drums.
- Harmony: I, vi, IV, V with added ninths; the melody is a simple four-bar phrase that repeats with one new note each time.
- The tracking roll cut drops the music out for one second (only tape hiss); it returns cleaner and slightly fuller in the present day.
- The final candle blow lands on a held tonic; the piano plays the opening phrase once more, without wobble.

## 8. Sound

- Tape hiss (MISC) under the old footage, -36 dB; camera motor whine faint at -40 dB.
- Deck mechanics (FOLEY/MECHANICAL): a cassette clunk and the play button at the open, tape-stop slowdown at the transition.
- Button clicks (UI/CLICK) for the zoom rocker.
- Garden birds (AMBIENCE) in both eras, so the place stays the same.
- On-camera audio of the past is compressed and slightly distorted (band-limited 200-6000 Hz).

## 9. Signature moves

- The date stamp as narrator: the corner tells you when, before anyone speaks.
- Tracking roll as time travel: the noise band rolls through and the same place returns decades later.
- The operator is the missing person: the past footage never shows who held the camera, until the present does.
- Autofocus hunting on the face that matters.
- Tape-stop as an ending or a held breath.

## 10. Pitfalls

- Overdoing artefacts until faces disappear; the face always wins.
- Modern 16:9 wide framing in the old footage: the past is 4:3 in a pillarbox (16:9 output) or cropped for 9:16.
- Digital glitch effects (block corruption, RGB split from cyberpunk looks); tape fails in lines, not blocks.
- A clean modern font for the date stamp.
- Using real family faces without consent; check before rendering.
- For horror teasers: do not copy known analog-horror cards, characters or catchphrases.

## 11. Building it

- Photo-based: the user's clips or stills, or staged scenes; needs_images is true.
- A WebGL fragment shader with uniforms for chroma shift, noise seed, roll position, head-switch band, dropout list, wobble and focus blur; applied per frame.
- Stills get a handheld virtual camera (drift, zoom steps) before the shader.
- Date stamp drawn into the image before the shader so it degrades with it; subtitles composited after.
- Audio: tape hiss and deck sounds from CC0 sources (Freesound CC0 filter), music written in notes.
- Kit: `motion/tape_look.js` does all of the above for a drawn or photo 4:3 canvas: `operator` (handheld from a believable
  person), `rocker` (stepped zoom), `afHunt`, `exposure` (auto-iris lag), `lens` (AF and iris before the stamp), `drawStamp` /
  `stampText` / `clock`, `drawOSD` (deck PLAY/STOP or viewfinder REC/battery, never both), `daylight` (warm key + surface
  detail for drawn sets), `roll` / `tapeStop` / `fx` and `createTapePass` (the WebGL tape). Recipe: guide "draw" §12 camcorder-tape.

## 12. Range

- Birthday or anniversary tribute from family tapes.
- Memorial film: a life told through home video.
- Family archive digitised: a reel for a reunion.
- Retro ad: a product appearing in a 1990s home video.
- Analog-horror teaser: an original eerie tape, with invented cards.

Demo film, "Every Birthday But His Own" (narrated, 30 s): PLAY, then the stamp JUN 14 1994 3:12PM. Wobbly handheld:
a cake with candles, small hands, a young father laughing behind the table, the camera bobbing as he holds it. A
tracking roll tears through; the same garden today, cooler and cleaner. An old man in front of 70 candles. Grandchild:
"Grandpa filmed every birthday but his own. So we filmed this one." He blows; the last shot is clean, on a tripod.

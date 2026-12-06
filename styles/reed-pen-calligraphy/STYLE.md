# Reed-Pen Calligraphy

> An original four-line poem is written right to left in ink, each letter swelling with the reed pen's angle while the oud answers.

## 1. Essence

Kinetic Arabic-script calligraphy (the upright Naskh book hand, the hanging Nastaliq line and angular geometric scripts) written with a cut reed pen: right to left, black ink on warm burnished paper,
every stroke thickening and thinning with the fixed angle of the nib, dots placed last, connecting strokes stretched
to fill a line. The film is the act of writing set to music.
The feeling is contemplative and exact, a slow breath.
It is not Latin kinetic typography (fast cuts of words) and not East Asian brush-and-wash painting (no wet blooms,
no pressure-flexible brush). This is a hard, square-cut nib: width comes from angle, not pressure.
Respect: the craft is honoured as a living art. No sacred text, no cliches of deserts, lamps and magic carpets.

## 2. Materials and rendering

- Paper: warm cream burnished sheet with a soft sheen (a broad low-contrast highlight), faint fibre, slightly darker edges; framed by a gilded and coloured margin (illumination band).
- Margins: a 2-4 % inset border of thin gold rule (two lines, 1.5 px and 0.75 px), with a band of soft blue-green between them and small gold dots at corners; drawn before the poem.
- Ink: carbon-black with a faint warm brown at thin edges; strokes slightly glossy (a 1 px lighter inner edge where the ink pools).
- Reed nib model: a flat nib of width W (about 1/8 of the letter height) held at a fixed angle (about 70 degrees to the baseline for the main script); the stroke is the Minkowski sweep of that segment along the skeleton path, so width = W x |sin(theta_path - theta_nib)|.
- Ink load: each dip starts dark and full; over 3-5 words ink thins (alpha 1.0 to 0.85, edges slightly dry and broken), then a new dip.
- Dots and diacritics: rhombic dots, each the size of one nib-width square turned 45 degrees, placed after the letter body.
- Stretched connections: a horizontal joining stroke extends to justify the line, at constant nib angle.

## 3. Colour

- `#F3E9D2` burnished cream (paper)
- `#15110E` carbon ink (letters)
- `#B08D3C` leaf gold (margin rules, corner dots, final ornament)
- `#2F6F73` deep teal (illumination band)
- `#8C2F2B` madder red (vowel marks or a single accent dot, sparingly)
- `#E6D8B8` translation ivory (small English text background)
- Rule: ink is black; gold frames, never fills letters. Red is optional and only for small marks.

## 4. Type and on-screen text

- Letterforms come from OFL Arabic-script fonts used as outlines: Amiri or Noto Naskh Arabic for upright Naskh, Noto Nastaliq Urdu for the hanging Nastaliq line, Aref Ruqaa for a compact line. Outlines are revealed along hand-authored stroke skeletons; the nib model drives width.
- The poem is original or public domain and secular; the user supplies the Arabic-script text, and a native reader checks shaping, joining and spelling before render.
- Writing direction is right to left; each word's dots and marks come after its body.
- The English translation appears only at the end: Cormorant Garamond italic, 30-36 px, ink on ivory, centred under the composition, fading in over 1 s (the one fade in the film).
- No other on-screen text.

## 5. Motion

- 30 fps; the pen moves at calligraphic speed: about 1.2-1.8 s per word, slow on curves, quicker on straight strokes (speed proportional to curvature^-0.3).
- Strokes ease at both ends; the pen lifts between disconnected letters with a small hover.
- Dots drop in on the music: each one a quick press (4 frames) with a tiny ink spread.
- The reed pen is shown as a cut cane shape with its shadow; it dips into an ink pot at the frame edge (2 s round trip) between lines.
- Camera drifts 14-20 frames per move, soft landing; no shake.
- Never moves: the margin frame and the paper.

## 6. Camera

- Close follow behind the nib, slightly ahead in the writing direction (right to left): the act of writing.
- Locked medium on the whole line: reading the shape as it completes.
- Slow rotation of the frame 8-12 degrees for the diagonal hanging line, so it reads on its slant.
- Pull back to the full sheet for the circular composition.
- Overhead macro on a dot landing: precision.
- No cuts; one sheet, one continuous gaze.

## 7. Music

- Music-led: the instruments answer the pen; no voice.
- Drone-sparse texture at 72 bpm in 4/4, Bayati-flavoured mode on D with a quarter-flat E (lowered about 50 cents): oud lead (sampler stand-in guitar_nylon, with pitch bends for the quarter tone), ney counter (stand-in flute, breathy), qanun runs as sparkle (stand-in zither), a low cello drone on D, pizzicato contrabass on D and A, and daf on beats 1 and 3 (stand-in frame_drum).
- Each plucked phrase answers a written word; dots land on oud plucks.
- The long ney note holds while the third line's connections stretch.
- Silence: everything except the drone stops as the circle closes; one qanun run and the daf return for the translation.
- The quarter tone requires pitch bend in the notes engine; check tuning by ear before render.

## 8. Sound

- Pen scratch (FOLEY/PAPER): the reed's dry rasp on the paper, intensity following stroke speed, -22 dB.
- Paper (FOLEY/PAPER): the sheet settling at the start.
- A liquid touch (MISC) when the pen dips, -28 dB.
- Evening room tone (AMBIENCE) at -40 dB.
- No reverb on the pen; the music carries the space.

## 9. Signature moves

- The swelling stroke: width comes from the nib angle, so curves breathe thick and thin as they turn.
- Dots placed last, on the beat, as the music's percussion.
- The stretched connection that justifies a line, held on one long note.
- The hanging line that steps down on a diagonal.
- A circular composition where four lines close into one shape.

## 10. Pitfalls

- Disconnected or wrongly shaped letters; Arabic script joins, and a wrong form is a spelling error. Always native-checked.
- Writing left to right, or placing dots during the body stroke.
- Pressure-based brush width; the reed is rigid.
- Sacred text, divine names or religious formulas without the user's request and supplied text.
- Exotic cliches: lanterns, sand dunes, belly dancers, "mystic" smoke.
- Random gold glitter or sparkles over the letters.

## 11. Building it

- 2D canvas at 2x resolution; each line is a list of glyph outlines (from the OFL font via opentype.js) plus hand-authored skeleton paths in writing order.
- Reveal: the outline is clipped by the swept nib shape accumulated along the skeleton up to time t.
- Dot timing from the score's pluck onsets; line timing from phrase lengths.
- Margin and illumination drawn as vector paths before the poem.
- Fonts are OFL, not CC0: include their licence files with the project.

## 12. Range

- Lyric film: a song's verses written as the song plays.
- Secular holiday greeting with an original line.
- Cultural event opener: the event's name written in a circle.
- Brand title for a right-to-left market, written then settled.
- Poetry evening trailer: one couplet per poet.

Demo film, "Four Lines at Dusk" (music-led, 30 s): an original secular poem about lamps lit one by one along a
street at dusk. The reed dips. Line one is written right to left in upright Naskh, black on cream; its dots
drop on the oud's plucks. Line two hangs on a Nastaliq diagonal. On a long ney note, line three's connections stretch
to the full width. Line four closes the lines into a circle. Silence, then the English: "One by one the lamps say evening."

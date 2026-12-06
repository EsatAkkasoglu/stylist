# 1920s Newsreel

> A silent-era cinema news bulletin: flickering monochrome stills and headlines that spin in and slam, a brisk announcer, and a hot dance band trading bars with the projector.

## 1. Essence

A between-features news reel from the late 1920s and early 1930s, rebuilt from stills and documents: newspapers
spin in, maps spread dotted routes, photographs are dealt onto the screen one per beat and flip into motion.
The announcer is fast, upbeat and slightly arch. The feeling is breathless period energy with a wink: "the whole
nation has gone mad for it".

It is not:
- **A modern documentary with an old filter**: no slow pan-and-zoom drift over sepia and no solemn piano. The period
  grammar is fast, cut to the band, with ritual openings and buttons.
- **Silent slapstick**: there is a voice and a band, and the pictures are evidence, not gags.

## 2. Materials and rendering

- **Pictures**: monochrome stills (archive scans or generated period-style images) graded to a warm silver: lifted
  blacks (`#14110D` floor), soft highlights and a slight S-curve.
- **Film gate**: 4:3 picture centred in a 16:9 frame, with rounded gate corners (r 18 px) and a black surround.
  In 9:16 the gate stacks vertically with the place card above it.
- **Projection artefacts**: exposure flicker (brightness +-4 % at 18 Hz, random), gate weave (0.6 px x, 1 px y),
  dust specks (3-6 per frame, 1-3 px), vertical scratches (one every 2-4 s, lasting 6-20 frames), grain at 6 % and
  a vignette.
- **Paper**: newspapers and letters are real textures or procedural: off-white, slightly yellowed, with a fold line,
  and set in tight serif columns.
- **Maps**: a projected outline map in cream on dark grey, with dotted arcs and star pulses.
- **Grease pencil**: a soft-lead mark in white-cream, 5-7 px wide with a rough edge, drawn on over 10-14 frames.
- Render the composition on a 2D canvas at 24 fps, then add the projection pass.

## 3. Colour

| Hex | Role |
|---|---|
| `#0A0908` | surround and title-card black |
| `#14110D` | picture black floor |
| `#E8DFC8` | silver-cream highlight, card text |
| `#9C9384` | mid grey |
| `#D9CDB0` | newsprint |
| `#C8B98F` | aged gold, frame lines on title cards |

Rules: the film is monochrome. The only "colour" is the warm cast of the print and the aged gold of title-card
frames. Do not tint whole shots sepia orange; keep it silver with a warm bias.

## 4. Type and on-screen text

- **Place card** (the segment title): top left of the gate (gate x + 48, y 56), a dark box with an inset 2 px cream
  frame, "PLACE · DATE" over one short English line in Josefin Sans. It is pulled out left to right in 0.22 s and
  fades 0.15 s before it leaves. Keep both lines short.
- **Item title card** (at most one per film, to turn to a new story): black, a double geometric frame drawn in
  0.35 s with quarter-fan corners, a Limelight line plus a smaller Josefin Sans line, a slow push, at least 2.5 s.
- **Headlines** inside newspapers: a condensed bold serif (Playfair Display Black, OFL), invented papers and
  invented mastheads only.
- **Subtitle strip**: subtitles sit on a dark strip across the bottom of the gate (180 px, transparent at the top
  edge, about 93-96 % `#0A0908` below), in Josefin Sans 600 at 40 px. It fades in 0.25 s before the first cue of a
  run and holds through gaps under 1 s, so it never blinks.

## 5. Motion

- Stills never sit still: each has a push, a pan or a punch-in.
- **Spinning paper**: it grows by `u^2.3` while the rotation decays by `(1-u)^1.25` over 2.5 turns, with three ghost
  copies 18 ms apart as motion blur. On the slam: a vertical jolt (damped sine, 16 px) and a 3 % bounce, then a
  push and a punch-in on the next beat.
- **Grid deal**: stills land one per beat, each with a 4-frame drop and a 2 % settle.
- **Flip-book**: a series of stills played on the beat (on twos at 12 fps) becomes stop-motion.
- **Freeze and jolt**: freeze the frame, 6 px jolt, then the grease-pencil ring draws on.
- Exits accelerate (`accelExit`); entries land hard.
- **Never moves**: the gate and the place card once out.

## 6. Camera

- **Spin-and-slam**: the paper arrives as news.
- **Slow push, then a punch-in on a beat**: from the whole page to the one detail.
- **Pan across a wide print**: a crowd, a parade, a skyline.
- **Tilt to reveal**: the landmark behind the subject.
- **Map push**: from the country to one city, into the next story.
- **Split or quad**: two or four places at once.
- Cuts are camera-led: slide or push-through on motion, cut on the band's accents.

## 7. Music

Narrated, with a band that is a character. The score is hot dance-band jazz at 180-200 bpm, heard through a
small cinema speaker: open trumpet lead (muted for asides), clarinet counter-lines, honky-tonk piano, banjo four to
the bar and tuba on beats 1 and 3. Harmony is major with ragtime turnarounds (I-VI7-II7-V7) and stop-time breaks
under the announcer's punchlines.

Arc: the opening ident is a fanfare with cymbal; the band drives under the story; split screens trade 2-bar phrases
between two keys; the button is one stab, then silence with only the projector rattle and the announcer's last line.

## 8. Sound

- A constant projector rattle at -30 dB, rising to -22 dB in the silences.
- Telegraph clicks on map arcs; a shutter click on each dealt still.
- A paper thump on each slam; a page rustle on document turns.
- The announcer is band-limited (300 Hz - 4 kHz) with light saturation to sit in the period speaker.
- Never use modern whooshes or risers.

## 9. Signature moves

- **The ident ritual**: searchlights snap on, a globe turns, the reel's name lands with overshoot and an iris
  closes. The same ident reprises as the sign-off.
- **The spinning paper**: a headline spins in and slams.
- **The map spread**: dotted arcs from a source city, drawn on the beat with clicks, with an odometer of years.
- **Grid deal to flip-book**: stills land one per beat, then the camera dives in and they play as motion.
- **Grease-pencil freeze**: freeze the telling frame and ring the detail by hand.
- **Band stop and button**: one stab, silence, one short line.

## 10. Pitfalls

- Sepia-orange tint, heavy fake scratches every frame, or a jittering image so strong it hurts.
- Slow drifts and sad piano: wrong era grammar.
- Real newspaper mastheads, real reel brands or real company logos.
- Modern fonts (geometric sans with modern spacing) for headlines.
- An announcer with modern intonation and no pace.
- Pictures that are clearly in colour or clearly modern.

## 11. Building it

Photo-based plus 2D canvas: stills from public-domain archives (cleared scans), or period-style generated stills
for invented places, laid in a gate compositor. Helpers: `spinSlam(img,t)`, `gridDeal(imgs,beats)`,
`flipBook(imgs,bpm)`, `mapSpread(geo,arcs)`, `pencilRing(x,y,r,t)`, `placeCard(text)`, then a projection pass
(flicker, weave, dust, scratches, grain). Maps come from public-domain outline data in an equal-area projection.
Period recordings may be used only when they are verifiably public domain in the user's country.

## 12. Range

- **History story**: an invention arriving in a town, told as the week's news.
- **Fads and eras**: a craze sweeping the country, map arcs and all.
- **Anniversary**: a company's founding day as a reel.
- **School project**: a local event retold as period news.
- **Event recap with a wink**: a club's season told as breathless headlines.

# Text Flash Cuts

> Giant words slam onto red, black and white cards for a few frames at a time, cut hard against symmetric
> architecture, so the edit itself becomes the suspense.

## 1. Essence

A trailer built from rhythm. Single words or short phrases fill solid-colour cards for 2-9 frames, alternating with
brief, rigidly composed shots of corridors, stairs and windows drawn as flat graphics. The edit is locked to a fast
musical grid; nothing stays on screen longer than a second. The feeling is tension and urgency: something is
coming, and the words tell you only enough.

It is not kinetic typography (no words flying, rotating or bouncing in 3D) and not a lyric video (no sentences
read at reading speed). Words do not move; they appear, slam and are gone.

## 2. Materials and rendering

- 2D canvas. Cards are solid fields; architecture is flat graphic drawing: one-point perspective, hard edges, no
  textures, 2-3 values only.
- Card slam: frame 0 at 108 % scale, frame 1 at 102 %, then 100 %; whole-pixel jitter of 10-14 px on the first two
  frames, 1-3 px after. No motion blur.
- Architecture: corridors as nested rectangles scaled 1/(z*0.32+0.08), stairs with treads scaled by a constant ratio,
  window walls as grids, a single red light climbing one element.
- Inversion flashes: 1-6 frames of colour inversion at transitions.
- Figures (optional) are flat silhouettes in layers (head, body), moved by steps, not tweens.
- A red slit opening on black replaces any fully black frame between shots.

## 3. Colour

| Role | Hex |
|---|---|
| Black field | `#0A0A0A` |
| White field | `#F2F0EB` |
| Red field and light | `#CC1F1F` |
| Grey (architecture mid tone) | `#6E6E6E` |
| Dark red (shadow on red) | `#7A1010` |

Rules: three fields only, black, white and red. Text is white on black, black on white, white or black on red.
Each card differs in colour from the one before. Red is for the one thing that matters in a shot.

## 4. Type and on-screen text

- Noto Serif (OFL) Black 900 for cards: single words 400-900 px tall, allowed to bleed off the frame edges.
- Cormorant Garamond Italic 600 (OFL) for one small English companion line, about a quarter of the card size.
- Small vertical counters and tags: Noto Sans (OFL) Black, 40-64 px, rotated 90 degrees on the frame edge.
- Speaker rails: a full-height column at one edge in the speaker's field colour, with a short line set vertically.
- No subtitles; any spoken line becomes a rail or a card.

## 5. Motion

- The edit is the animation. 30 fps; 150 bpm gives 12 frames a beat, 6 an eighth, 3 a sixteenth.
- Flash cards last 2-9 frames; architecture shots 9-48 frames; nothing static over 30 frames.
- Card, image, card in a saw-tooth that accelerates toward the title: quarters, then eighths, then sixteenths.
- Stepping approach: a figure redrawn larger once per beat, never tweened.
- Rails slam in from the edge in 3 frames.
- Never: fades, dissolves, wipes, easing on type.

## 6. Camera

- Fast push into a perfectly symmetric corridor or staircase: inevitability.
- Extreme offset framing with half the frame empty: absence.
- Hard push into one cell of a grid (one window, one locker): this one out of many.
- Beat-locked step push: the camera jumps one step per beat, climbing.
- Insert at frame-filling scale (an eye, a hand, a key) for 6-24 frames.

## 7. Music

Promo format; a driving baroque-motor score. Harpsichord ostinato in sixteenths, pizzicato contrabass in eighths,
a woodblock ticking like a clock, a fragile glockenspiel lullaby melody on top, trombone stabs on chapter cards,
timpani hits on the biggest slams. 150 bpm, C minor with a Neapolitan chord before the title. Arc: woodblock and
glockenspiel alone, harpsichord enters with the first cards, trombones with the countdown, everything cuts to
silence for 12 frames on a black-to-red slit, then one timpani hit and the title.

## 8. Sound

Every card slam has a short, dry hit layered with a paper snap; metallic clicks on architecture cuts; a bell tone
on the title. Hits are tight (under 150 ms) and tuned to the key; silence is used as hard as sound.

## 9. Signature moves

- Flash card: one giant word slammed and jittered for a handful of frames.
- The saw-tooth: type, image, type, accelerating until it becomes a flicker.
- Symbolic architecture: endless stairs or window tunnels with one red light climbing.
- Count-up: numerals as cards against ever-shorter shots.
- The red slit: a thin red line opening on black to start the next shot.

## 10. Pitfalls

- Holding cards long enough to read comfortably kills the tension.
- Easing, motion blur or 3D rotation on type.
- More than three colours, or gradients.
- Cuts that drift off the beat grid.
- Words that give away the whole story; cards should raise questions.

## 11. Building it

2D canvas with a cut list generated from a beat grid: each entry has start frame, length, type (card, shot, rail,
insert) and parameters. Cards render text with `fillText` and per-frame jitter from a seeded random. Architecture
shots are procedural drawing functions with a push parameter. No external assets.

Demo film, "The Clockmaker's Debt" (30 s, promo): a woodblock tick; cards "SHE", "OWES", "ONE", "HOUR" between
shots of a spiral stair and a wall of clock faces; one face turns red; a hand insert pulls a key; a count from 12
down to 1 accelerates into flicker; a red slit opens; title card "THE CLOCKMAKER'S DEBT" and a small line
"every second is borrowed".

## 12. Range

- Thriller, mystery and drama trailers.
- Title sequences for series and podcasts.
- Manifesto films with a few strong words.
- Event countdowns and launch teasers.
- Theatre and book announcements.

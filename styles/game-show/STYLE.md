# Rhythm Game Show

> A bright rhythm-game stage where every fact is a round, every hit lands on the beat, and outlined words pop at an
> angle when a round is won.

## 1. Essence

A variety show built like a music game: a frontal stage, a beat you can see, contestants that hop in time, and a
story told as rounds. Every event is a hit on the grid; the joke is repetition that speeds up. The feeling is
playful momentum, a crowd clapping along. It is not a slot-machine casino look (no gold, no glitter rain) and not a
retro pixel game (vector shapes, smooth curves, thick outlines). Everything is on or popping; nothing fades.

## 2. Materials and rendering

- Flat vector shapes with a thick ink outline (6-8 px at 1080p) and one cel shadow (darker tone, hard edge, offset
  down-right).
- Stage: a frontal set with a floor band (bottom 22 %), a back wall with big geometric patterns (stripes, dots,
  sunburst) and a proscenium frame.
- Contestants and props are round and chunky: blobs with two eye dots, objects simplified to 3-5 shapes.
- Highlights: one white crescent on round props.
- Stickers and stamps: shapes with a white 10 px border and a drop shadow, placed at angles of +/-6-14 deg.
- Background patterns scroll slowly (20 px/s) on the bar; no blur, no texture, no gradients except a radial spotlight.

## 3. Colour

| Role | Hex |
|---|---|
| Ink (outlines, shadows) | `#1B1530` |
| Stage purple (floor, frame) | `#5A2D91` |
| Hot magenta (accents, banners) | `#FF3D8B` |
| Sky cyan (back wall) | `#29C5F6` |
| Sun yellow (telops, stars) | `#FFD23F` |
| Lime (success, growth) | `#8CE04A` |
| White (telop fill, highlights) | `#FFFFFF` |

Rules: each round owns one wall colour (cyan, magenta, lime, yellow) and the wall flips on the bar line. Telops are
white or yellow with an ink stroke. Never more than four saturated colours in one frame.

## 4. Type and on-screen text

- Fredoka 700 for all words and numbers; Patrick Hand only on handwritten props.
- Telop style: white or yellow fill, ink stroke about 14 % of the font size painted under the fill; built glyph by
  glyph so each character pops (scale 0 -> 1.15 -> 1, 6 frames, 1 frame apart).
- Round cards: "ROUND 2" (120 px) over a name (72 px) and a tag (48 px).
- Judgement words: 160-220 px, tilted 8-12 deg, pop with a back ease and a starburst behind.
- Subtitles, if narrated: telop plates at the bottom in the same outlined type. Hold at least 1.8 s.

## 5. Motion

- 30 fps, stepped feel through hard timing, not low frame rate.
- Idle is a hop on the beat: a parabola per beat, 8-30 px; neighbours hop on the off-beat so a crowd ripples.
- Hits are squash and wobble: a damped sine (~30 rad/s, decays in 0.35 s) after each hit; a small squash on every
  downbeat.
- Entrances drop from the sky with ease-in and land exactly on their beat; crowds drop one per beat or half-beat.
- Pops use back ease (overshoot 1.15); exits use ease-in and leave the frame in 6 frames.

## 6. Camera

- Locked frontal wide: the stage as a game board, the default.
- Beat punch: zoom 0.8-5 % around centre, decays in ~0.16 s; several per bar in a chorus.
- Hard cut on the bar line with a 2-frame white flash: a new round.
- Split stage: two halves answering each other.
- Snap zoom onto one prop (hard cut to 2x, back on the next bar): this detail is the joke.
- Vertical scroll of the set, floor to sky: rising stakes.
- Shrink to thumbnail: a finished round scales into a slot along the bottom.
- Hard cuts only; no dissolves.

## 7. Music

Music-led future pop, 128 bpm, C major, four-on-the-floor. Square-wave lead hook, supersaw chord stabs on the
off-beats, a woody marimba pluck in eighths, slap-style electric bass in octaves, a sine bell on judgement words.
Each round has a 1-bar jingle (rising bell arpeggio). The pattern speeds up within rounds (quarters -> eighths) as
the plot. Arc: intro jingle, four 8-bar rounds with a key lift to D for the last, 2-bar break of only claps before
the remix board, final hit and a 1 s ring.

## 8. Sound

Pitched pips for each crowd drop (rising scale), stamps on judgement words, a typewriter for the report card, a
bell on round cards. Effects are part of the music: tuned and quantised, sitting just under the lead.

## 9. Signature moves

- Rounds with a card: a 1-bar card flies in on a jingle, then play.
- Crowd drop: many contestants drop in one per beat, each with a pitched pip.
- Call and response: anything with a turn becomes a rhythm pattern that speeds up.
- Judgement word: a big outlined word pops at an angle on the round's last hit.
- Remix board: each item gets a few bars centre stage, then shrinks into a slot; at the climax all slots bounce.
- Report card: a typewritten recap with a grade stamp.

## 10. Pitfalls

- Anything off the beat; a pop one frame late reads as broken.
- Slow fades and crossfades.
- Thin outlines or gradients; the look needs chunk.
- Too much text; telops are short.
- Copying a known game's interface or mascot; invent the set and contestants.

## 11. Building it

2D canvas or SVG with a beat clock: compute beat = (t - offset) * bpm / 60 and drive every hop, punch and pop from
beat phase so everything locks to the score. Contestants are small objects with idle(beat) and hit(beat) functions.
The remix board is a slot array along the bottom. No external assets.

Demo shot list, Our Garden, Round by Round (32 s, music-led):
0-2 s: intro jingle; the stage lights; a watering can contestant hops in.
2-9 s: ROUND 1 SPRING card; seed packets drop one per beat, each with a pip; sprouts pop on the off-beats.
9-15 s: ROUND 2 SUMMER; tomatoes drop in a ripple; the pattern doubles speed; snap zoom on a giant tomato; judgement
word "JUICY!".
15-21 s: ROUND 3 AUTUMN; split stage: pumpkins vs squirrels call and response; "HARVEST!".
21-26 s: ROUND 4 WINTER, key lift; a snowman drops; each round shrinks into a slot on the remix board.
26-32 s: all slots bounce together; report card types "GARDEN YEAR" and a stamp lands: "A+".

## 12. Range

- Year in review: a company's releases as rounds on a remix board.
- Tech timeline: each version a contestant dropping in.
- Lesson: a quiz on the planets, each one a pitched pip.
- Event promo: a festival line-up announced round by round.
- Fundraiser update: a counter racing to a target per beat.

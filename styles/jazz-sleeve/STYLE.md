# Jazz Record Sleeve

> A late-night quintet plays one tune, and every chorus becomes a new square record sleeve: duotone photo, huge
> type, one bold colour.

## 1. Essence

Mid-century North American jazz sleeve design set to a live tune. Each sleeve is a 1:1 composition: a tightly
cropped high-contrast photograph printed in two inks, enormous condensed type, a single bold colour block, a little
small text in a corner. The music structures the film: each four-bar phrase shifts the layout, each solo flips to a
new sleeve. The feeling is cool, confident and swinging.

It is not a Swiss grid poster (no strict modular grid, no small neutral type) and not a spy-film title sequence (no
silhouettes running through abstract shapes). It is photographic, square and built from big type and ink.

## 2. Materials and rendering

- 2D canvas. Each sleeve is a 1080 x 1080 composition placed into 16:9 (sleeve left, shelf or spinning record
  right) or 9:16 (sleeve top, record below).
- Duotone shader: luminance of a photo mapped between a dark ink and one bright colour, contrast curve steep
  (black point 0.2, white point 0.8); optional coarse halftone (dot screen 45 degrees, 6-10 px cells).
- Off-register printing: the colour block shifted 3-6 px from the black plate; ink edges slightly rough
  (displacement noise 1 px).
- Paper: off-white sleeve stock with light wear at the corners and a ring-wear circle at 4 % (multiply).
- The record: a black disc with fine concentric grooves (procedural radial lines), a coloured centre label, a
  moving specular streak as it spins at 33 rpm (0.55 turns per second).
- Photos: close crops of instruments and hands, never full faces of identifiable people.

## 3. Colour

| Role | Hex |
|---|---|
| Sleeve paper | `#F1EADB` |
| Black ink | `#111111` |
| Duotone shadow ink | `#1A1A2E` |
| Signal orange | `#E8562A` |
| Club blue | `#2F6DB5` |
| Mustard | `#E2B33C` |
| Teal | `#2A8C82` |

Rules: one bold colour per sleeve plus black and paper. Consecutive sleeves never share the bold colour. The
duotone highlight is the sleeve's bold colour.

## 4. Type and on-screen text

- Bebas Neue and League Gothic (OFL) for giant words, set 300-700 px, tight tracking, often cropped by the sleeve
  edge; Oswald (OFL) for medium lines; Libre Baskerville (OFL) italic for small liner text.
- One giant word per sleeve ("AFTER", "BLUE", "HOURS", "NINE"), never more than three words of display type.
- Small text in a corner: an invented catalogue number, invented player names, a side label.
- No subtitles; the film has no voice.

## 5. Motion

- 24 fps. Swing at 168 bpm: compute cut times from the beat clock in seconds and land each cut on the nearest
  frame; never count fixed frames per beat.
- Type blocks slide in whole steps every four bars (a 6-frame slide with a firm stop), as if a designer is
  shuffling paste-ups.
- A solo change flips the sleeve over on its vertical axis (8 frames) to reveal the next one.
- The duotone colour can pulse slightly brighter on accented beats (5 %), never flashing.
- The record spins constantly; the tonearm moves only at the start and end.
- Never: bouncing type, rotations other than the flip and the record.

## 6. Camera

- Flat and frontal on the sleeve for most of the film: the sleeve is the frame.
- A slow push into the photograph's halftone dots at a solo peak.
- A lateral track along a shelf of finished sleeves filing into place at the end.
- Overhead close-up of the needle dropping to start and lifting to end.

## 7. Music

Music-led; a hard-bop quintet carries it. Muted trumpet and tenor sax play the head in unison, piano comps in
syncopated chords, upright bass walks in quarters, drum kit with ride cymbal swing and hi-hat on 2 and 4. A 12-bar
B-flat blues in swing 4/4 at 168 bpm (one bar is about 1.43 s). Form for a 35 s film (24 bars): pickup 2 bars,
head 8 bars, sax solo 4, piano solo 4, last 4 bars of the head, 2-bar tag. Longer films play full 12-bar choruses.
Cool and driving; a two-beat break before the head returns.

## 8. Sound

Needle drop and vinyl crackle at the start (crackle under the whole tune at -32 LUFS), a soft sleeve slide when
records file into the shelf, the tonearm clunk at the end. Nothing else; the band is the sound.

## 9. Signature moves

- The chorus sleeve: every solo becomes a new complete sleeve design.
- Phrase shuffle: type blocks jump to a new layout every four bars, in time.
- Duotone close-up: an instrument or hands in two inks with a steep contrast curve.
- The off-register block: a bold colour plate printed slightly out of line with the black.
- The shelf: all sleeves of the tune filing into a record shelf, spines showing the title.

## 10. Pitfalls

- Recreating any real album cover, label logo or recognisable label trade dress.
- Showing real or identifiable musicians.
- Clean digital type with no ink character; it looks like a template.
- Too many colours or gradients in a sleeve.
- Cuts that drift away from the phrase structure.

## 11. Building it

2D canvas: each sleeve is a layout object (photo rect, crop, type blocks with position steps, colour block, small
text) rendered to an offscreen 1080 canvas, then composited into the frame with the paper, wear and record layers.
The duotone and halftone are a small WebGL shader on the photo. Photos: CC0 instrument photos from a public-domain
image search, or staged photographs; if none are available, render simple CC0 instrument models in three.js under a
hard key light and pass them through the same duotone shader.

## 12. Range

- Jazz and live-music promos and gig posters in motion.
- Podcast and album visualisers.
- Club nights and festival line-ups.
- Cafe and bar brand films with a soundtrack.
- Music history lessons about an era of sleeve design.

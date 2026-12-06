# Sports Telestrator

> A match moment is frozen, spotlit and drawn over in glowing marker lines, so one run or one pass becomes readable in seconds.

## 1. Essence

The look of a broadcast analyst breaking down a play: live action, a sudden freeze with a flash and a punch-in, the
picture desaturates, a spotlight isolates the key player, and bright marker lines draw runs and passes over the
frozen pitch. Then it plays on. Graphics are bold, fast and functional. The feeling is the "now I see it" of a good
replay.

It is not a tactics board animation (the picture is the match, not dots on a diagram, until the very end) and not a
highlight reel (it slows down and explains instead of hyping).

## 2. Materials and rendering

- Picture: either the user's own match footage, or a coded broadcast render: a three.js pitch (striped grass in two
  greens, white lines at regulation proportions), capsule players in two kit colours with simple run cycles, a ball,
  and a high side camera with a long lens (focal 120 mm equivalent) panning with play.
- Freeze entry: white flash 0.1 s at 55 %, punch 1.035 to 1.0 over 0.35 s (ease-out), desaturate 42 %, cool cast,
  heavier vignette; then a slow 1.2 % creep. Overlays share the picture's transform.
- Spotlight: everything outside a focus ellipse darkens to 42 % over 0.3 s.
- Marker line: dark outline (width + 6 px, black at 55 %), a coloured core with 18 px glow, a thin white highlight at
  28 % width; drawn along its length; arrowhead pops over the last 10 %. Dashed for intended runs, solid for what
  happened.
- Ring: a perspective ellipse under the player's feet (ry = 0.36 r), drawn clockwise, an outer dashed ring rotating.

## 3. Colour

| Role | Hex |
|---|---|
| Grass light / dark | `#2E7D3A` / `#1F5A29` |
| Packaging yellow (wipes, key numbers) | `#FFD21F` |
| Attack (our side's runs) | `#29C5F6` |
| Defence (opponent, danger) | `#FF4B4B` |
| Pitch lines, highlights | `#FFFFFF` |
| Packaging navy (score bar, boards) | `#0D1B2A` |

Rules: cyan is always the attacking side, red the defending side, yellow is reserved for packaging and the single
key number. Lines never use the kit colours.

## 4. Type and on-screen text

- Labels: Barlow Condensed 800 (OFL), 40 px (30 px for a name), with a 21 px sub-line in 600 weight, letter-spacing
  2 px, in the role colour.
- Packaging numbers (score, minute, stopwatch): Barlow Condensed 800 Italic; clock and frame numbers Source Code Pro.
- Score bar top left on navy with invented team abbreviations; it flips on the goal frame.
- Subtitles for the commentary: bottom centre, Barlow Condensed 600 34 px, white on navy at 80 %.

## 5. Motion

- Order inside one breakdown: live at 1x, rewind 0.6 s with tracking bars, freeze one, slow play at 0.6-0.85x,
  freeze two, slow play with a stopwatch, freeze three, play on to the finish.
- A freeze lasts 1.8-2.4 s; longer needs a second drawing inside it. Two to four freezes per action.
- Lines draw in 0.35-0.6 s with a small deterministic wobble at vertices so they feel hand-drawn.
- The stopwatch starts on the receiving frame and turns yellow on the strike.

## 6. Camera

- Wide broadcast angle panning with play: the match as viewers know it.
- Punch-in on freeze: attention.
- Dual-angle freeze: two windows arriving at the same instant, the same player ringed in both.
- Perspective flatten: the frozen frame morphs into a top-down chalk board, other moments' positions dropping on.
- Cuts between segments use only a yellow slanted packaging wipe crossing in 0.34 s; inside a segment, hard cuts.

## 7. Music

Narrated by an analyst's voice, with a sampled studio band. Cinematic-pulse at 120 BPM: drum kit and electric bass
drive the live play, staccato trumpets punch on graphics, a horn holds the theme, glockenspiel on each ring, a soft
string bed under explanations. The drums stop dead on every freeze and the band holds a single chord while the
lines draw; drums return on play. The final goal gets a full-band hit, then a short tag over the score bar flip.

## 8. Sound

- Freeze: a camera-shutter click and a low thump.
- Marker lines: a short felt-marker squeak per line; a tick when a ring closes.
- Live play under the commentary: crowd bed at -30 dB, ball kicks, a whistle; the crowd ducks to near silence
  inside freezes.

## 9. Signature moves

- Freeze and draw: flash, punch, desaturate, spotlight, then lines drawn over the still frame.
- Tracked ring: a ring that follows a player's feet with a light beam while they move.
- Frame-counting stopwatch: how little time the play really took.
- Perspective flatten into a shot map: the broadcast frame folds down into a top-down board.
- Data card: the counted numbers restated on a board page, the key one circled in red.

## 10. Pitfalls

- Overlays that slide off the players when the picture moves.
- Too many lines on one freeze; one idea per freeze.
- Real league, club or broadcaster logos, real players' names or faces.
- Music that keeps going through freezes; silence is what makes the freeze land.
- Using broadcast footage the user does not own.

## 11. Building it

- three.js for the coded match (pitch, capsule players, ball path splines), rendered to a canvas that a 2D overlay
  layer draws on; or a video element with hand-tracked feet points for real footage.
- Overlay functions keyed to segment progress (ring, line, spotlight, stopwatch).
- Homography from four pitch corners for the flatten; mesh-warp the frame into board space.
- CC0: Freesound CC0 crowd beds and whistle; Poly Haven grass texture.

## 12. Range

- Match recap: three key moments from a club or school game, each frozen once.
- Coaching clip: the right and wrong run in the same move, side by side.
- Fan explainer: why one rule matters, shown on a play.
- Esports or racing breakdown: the same freeze-and-draw grammar on a different field.

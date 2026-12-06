# One-line Drawing

> A single unbroken ink line that draws, morphs and keeps travelling, so a whole life or a whole process reads as one
> stroke of the pen.

## 1. Essence

One pen, one line, never lifted. Every picture is drawn by the same continuous stroke, and every new picture grows
out of the last stroke of the old one. The feeling is tenderness and continuity: time as a thread, the act of making
visible. It is not a whiteboard explainer (no hand, no marker, no erasing) and not a minimalist icon animation (no
geometric shapes snapping into place). The line is alive: it has speed, hesitation and character.

## 2. Materials and rendering

- Warm off-white paper with a faint fibre texture (static noise 3 %, never boiling).
- One ink line, round caps and joins, base width 3.5 px at 1080p, varying 2.5-5 px with speed (slower = thicker,
  like ink pooling).
- Ink is near-black with a 6 % darker core and a 0.5 px soft edge; where the line crosses itself it darkens slightly
  (multiply).
- The nib is the drawing head: a small dark dot 6 px with a 2 px ink bead.
- Old parts of the line can fade to pencil grey (50 %) as the story moves on, but are never erased.
- One accent colour used once per film for a single meaningful mark.
- Optional: a soft shadow of a hand (blurred 30 px, 10 % ink) for a handoff moment.

## 3. Colour

| Role | Hex |
|---|---|
| Paper | `#F5F1E8` |
| Ink | `#1C1C1C` |
| Faded line (past) | `#9A968C` |
| The one accent | `#C8412E` |
| Paper shadow at edges | `#E6DFD0` |

Rules: one line colour. The accent appears exactly once (a heart, a sunrise, a signature) and stays to the end.
No fills; enclosed shapes stay empty.

## 4. Type and on-screen text

- Text is written like the line: Caveat for subtitles, ink at ~84 %, centred near the bottom, written on left to right
  (~0.2 s + ~17 ms per character) behind a soft paper-coloured halo; fade out ~0.45 s; hold at least 1.8 s.
- Titles in a monoline connected script (Sacramento), written on in empty paper away from the drawing, gone before
  the camera moves there.
- In music-led films, at most a title and an end line.

## 5. Motion

- 24 fps on ones; the continuous act of drawing is the appeal and stepping breaks it.
- Timing by chapter windows and curvature: inside a window, time per point is weighted by 1 + K*turn (K ~2.5), so
  sharp turns get more time; speed changes are smoothed so they never jump.
- Speeds: 300-700 units/s for travelling lines, 50-150 for details; the most important stroke is the slowest.
- Pin beats with marks along the path (arc-length fraction); a stop is two marks at the same place.
- Morphs: the last stroke of a picture becomes the first stroke of the next; the line is resampled to equal point
  counts and interpolated over 0.8-1.4 s.
- Never moving: the paper; drawn lines stay where they are unless morphing.

## 6. Camera

- Follow the nib with high follow weight: travel, momentum.
- Composed frame with low follow weight: a vignette that must read whole.
- Macro on the nib: intimacy, a first touch.
- Hold with a slow push-in (3 % over 3 s): weight, a decision.
- Mirrored framing: rhyme across time.
- Lateral scroll with the line running ahead: a road, a graph.
- Continuous pull-back: everything was one picture.
- No cuts; the camera is a smoothed spring on the nib (critically damped, 0.6 s).

## 7. Music

Music-led, ambient wonder. One solo cello plays one unbroken melodic line, legato, 66 bpm, D major moving to B minor
and back. The melody's phrases follow the drawing's chapters; corners of the line (speed minima at sharp turns) are
candidate note onsets. Hand chimes add a single sparkle when the accent appears. Silence (1.5-3 s) when the nib
stops; the cello re-enters on the next stroke. Ends on a long open D held through the pull-back.

## 8. Sound

A soft nib scratch that follows the line's speed (filtered noise, louder on slow strokes), paper rustle at the start,
one chime on the accent, a gentle swell under the pull-back. Very quiet: -30 LUFS, nearly subliminal under the cello.

## 9. Signature moves

- The pen never lifts: anything that is one continuous thing.
- Transformation: one image morphs into the next through its own last stroke.
- The line is time: the stroke's character changes with age, mood or strain.
- Stopping is an event: the nib stops, ink pools, music drops to silence.
- Reverse-designed scale reveal: every vignette is part of one big picture seen at the end.
- Handoff: the pen passes to another hand's shadow and a new line begins.

## 10. Pitfalls

- Visible breaks or a second line; it must be one stroke.
- Constant speed; the line needs hesitation and rush.
- Fills, colour patches or geometric primitives.
- Cuts between scenes.
- Erasing; the past fades, it does not vanish.

## 11. Building it

2D canvas. Author the whole film as one long polyline (hand-drawn in an SVG editor or generated), split into
chapters with mark points. Compute cumulative arc length and a time-warp from curvature, so pos(t) and drawnLength(t)
are pure functions of t. Render the drawn portion as a variable-width stroke (quad strip). The camera is a damped
spring on the nib, evaluated by fixed-step simulation from t = 0 for determinism. No external assets.

Demo shot list, The Long Way Round (34 s, music-led):
0-5 s: macro on the nib; the line draws a seed in soil; the cello begins.
5-11 s: the seed's line rises into a sapling, then a tree; one branch extends.
11-16 s: the branch morphs into a cradle rocking; the nib stops beside it; silence for 2 s.
16-22 s: the cradle becomes a child's swing; the swing's rope runs out into a road; lateral scroll as the line races
ahead; the accent red draws a small sun over the road.
22-28 s: the road ends at a park bench with two figures, one large, one small.
28-34 s: continuous pull-back: tree, cradle, swing, road and bench are revealed as the outline of a large hand holding
a smaller hand; the red sun sits at their wrist like a watch.

## 12. Range

- Brand story: a founder's sketch becoming the product, one stroke.
- Life milestone: a wedding or birthday montage as one line.
- Minimal ad: a line that becomes the logo at the end.
- Lesson: a river from source to sea, drawn continuously.
- Data: a heartbeat line that becomes a mountain range.

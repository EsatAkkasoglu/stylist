# Dot-Loop Threshold Drawing

> A grid of dots on a morning doorstep becomes one unbroken white line, and the loops turn out to be an algorithm.

## 1. Essence

The threshold drawing practised every morning in many South Indian homes (kolam): a grid of dots is laid on
swept ground with white rice or stone powder, and a line is looped around the dots, often as one continuous
path that closes on itself, with mirror symmetry. It is a living daily craft with care and hospitality in it,
and also a quiet piece of mathematics: grids, symmetry groups, single-stroke paths. This style shows both.
The feeling is calm, bright morning order. It is not a one-line portrait (the line obeys a dot grid and a rule,
it does not draw objects freely) and not a pen plotter (powder, stone and morning light, not ink on paper).
Credit the tradition by name in narration, avoid deities and sacred symbols unless asked, and avoid exotic
cliches (no elephants, no incense haze, no generic temple music).

## 2. Materials and rendering

- Ground: dark, slightly damp stone or packed earth, seen straight from above (ambientCG stone texture,
  darkened, with a faint wet sheen where it was swept). Sweep marks as subtle curved streaks.
- Dots: small powder mounds, radius 4-5 px at 1080p, slightly irregular, with a soft shadow on one side.
- The line: a powder stroke, not a vector. Render as thousands of tiny grains (particles of 0.6-1.4 px,
  white to warm white, random alpha 0.5-1) scattered across a stroke 6-8 px wide with denser centre and
  ragged edges; a faint dust halo (2 px blur, 15 percent) beside it.
- Loops: generated on a dot grid by the mirror-curve rule (a line bouncing between the grid edges and
  internal two-sided mirrors), giving smooth arcs around each dot; one path visits every dot gap.
- Hand: a simple warm-toned hand silhouette (no face), fingers pinched, letting powder fall at the line head
  with a small stream of grains.
- Diagram mode: the same pattern can turn into clean vector graph lines (nodes, edges in 2 px lines) and into
  code text, cross-fading through the powder grains.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Stone | #2B2A28 | ground |
| Damp stone | #1E1D1C | swept wet areas, shadows |
| Powder white | #F6F2E8 | dots and the line |
| Warm grain | #E8DCC2 | grain variation, dust halo |
| Morning gold | #F2B35A | sunlight raking across, the first ray |
| Marigold | #E98A1F | rare accent: a single flower at the threshold, highlights in diagram mode |
| Diagram cyan | #6BC6D9 | graph edges and code accents only |

Rules: white powder on dark stone carries almost every frame. Gold is light, not paint. Coloured powders
exist in festival versions; use them only if asked, and then as fills, never replacing the white line.

## 4. Type and on-screen text

- Hind (Medium) for subtitles, 36-40 px, warm white with a soft dark shadow, low in frame, one line per cue.
- Space Mono for code and graph labels (28-34 px) in diagram mode.
- Numbers (5 by 5, 81 dots) set in Hind SemiBold where they matter, placed beside the grid, not over the line.
- Hold at least max(1.8 s, speech + 0.6 s). No titles over the drawing; the end title is drawn in powder
  dots or set small at the bottom edge.

## 5. Motion

- The line head moves at a steady, unhurried speed (about 1 grid cell per 0.4 s at the start), with a slight
  slow-down around each dot and a pause where the hand lifts to refill.
- Grains land with a tiny scatter (each grain eased from the hand to its place over 4-6 frames).
- Later, a larger grid can grow quickly: the same rule runs faster (up to 12 cells per second), still on a
  continuous path, never appearing instantly.
- Diagram morph: grains drift into straight graph edges over 1 s with an ease-in-out; nodes snap to the dots.
- Never moves: the grid itself once laid; the camera stays locked overhead except for slow reframes.

## 6. Camera

- Locked overhead (straight down): the whole threshold, the pattern as a map. The default.
- Slow push toward the line head: the act of drawing, attention.
- Low raking angle at ground level, sun behind the line: texture of powder, morning.
- Pull back to show the doorstep, a door frame and passing feet: the drawing in daily life.
- Reframes 14-22 frames, softLand; no cuts inside a drawing; a single cut on a downbeat between scenes.

## 7. Music

Narrated, with a bright plucked score in a mode on C with a flat second and flat sixth, in an 8-beat cycle at
90 bpm. A plucked zither voice with bends as the lead (standing in for a veena-family lute), a bamboo-flute-like
flute for the counter-melody, a drone (strumstick, sustained) on C and G, a frame drum and a low hand drum
pattern keeping the cycle, hand chimes on each loop closing. Arc: drone alone at dawn, the drum cycle starts with
the first dot, melody enters with the line, a pause at "one rule", the cycle doubles in speed for the large
grid, then a held drone under the final pull-back.

## 8. Sound

- Powder: a soft dry sifting hiss while the line is drawn, louder when the hand presses, with tiny pats on dots.
- Morning birds, a distant broom, a door opening; footsteps stepping around the drawing at the end.
- A small tick when a loop closes in diagram mode.
- Everything natural and close, under the voice.

## 9. Signature moves

- Dots first: the grid is laid in silence before any line, and its size is the promise.
- One unbroken line: a single path loops every dot and returns to where it began.
- The rule made visible: mirrors on the grid appear as faint lines that the path bounces from.
- Craft to graph: the powder pattern straightens into a graph, then into three lines of code.
- Growing the grid: the same rule fills a 9 by 9 grid in seconds.
- Life steps around it: feet pass and avoid the drawing at the end.

## 10. Pitfalls

- A perfectly smooth vector line: the powder is the soul of the look.
- Paths that cross through dots or leave gaps; asymmetric mistakes in a symmetric pattern.
- Deities, sacred symbols or ritual objects added for flavour; costume cliches.
- Generic "exotic" music, sitar stereotypes or incense smoke.
- Rushing: the drawing must take visible human time before the speed-up.

## 11. Building it

- 2D canvas: compute the pattern with the mirror-curve algorithm on an n by m grid (place mirrors with a
  symmetric seed, trace the path cell by cell, emit arcs around dots), or search an Eulerian circuit on the
  grid graph; check that the path is a single closed curve.
- Rasterise the path as a polyline, then scatter grains along it (precomputed, seeded) and reveal them by arc
  length; draw the hand at the head.
- Diagram mode: interpolate grain positions toward their nearest point on straight graph edges.
- CC0: ambientCG stone texture; everything else procedural.

## 12. Range

- Maths lesson: symmetry groups shown on four patterns.
- Graph theory and coding: Eulerian paths and why the line never repeats.
- Morning or festival greeting: a threshold drawn as the sun comes up.
- Museum or craft film: how a family's pattern is passed down.
- Generative art piece: grids growing endlessly, each one closed.

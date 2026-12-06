# Tilt-Shift Miniature

> A whole town seen from a high angle turns into a toy model under a narrow band of focus, its traffic stuttering in time-lapse until one small moment drops to real time.

## 1. Essence

The tilt-shift miniature effect: a real-scale place shot from high above, with a thin horizontal band of sharp
focus, heavy blur above and below, boosted saturation and contrast, and time-lapse motion that stutters. The
eye reads the world as a model railway layout. The feeling is affection for a busy system and its tiny people.
It is not a toy-brick world (nothing here is literally plastic or studded) and not a drone travel reel (no
sweeping hyperlapse glamour, no ultra-wide lens); the camera stays high, oblique and gentle.

## 2. Materials and rendering

- Build the place in three.js as a low-detail model town: boxes with bevelled roofs, trees as clustered
  spheres, roads as decals, cars as rounded boxes, people as capsules 1.7 units tall. Simple materials,
  roughness 0.6-0.8, a slight plastic sheen (clearcoat 0.2) that sells the model look.
- Light: a strong low sun (shadows long and crisp, PCF soft 2 px), a sky dome, ambient occlusion in corners.
- The tilt-shift pass: a depth-independent screen-space blur whose radius grows with distance from a focus
  band (band height 12-20 percent of frame, blur ramp to 14 px at the edges, bokeh-shaped kernel), plus
  saturation 1.25, contrast 1.15, slight vignette.
- Camera: high oblique (35-55 degrees down), long lens feel (vertical FOV 18-28 degrees).
- Lights at dusk: car headlights and windows as emissive points; long exposures draw trails.
- Cloud shadows: a scrolling noise texture multiplied over the ground.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Sunlit roof terracotta | #D9683E | roofs, warm accents |
| Toy green | #6FB04A | grass, parks, trees |
| Pool cyan | #3CC4D8 | water, pools, harbour |
| Road grey | #7C8087 | streets, rails |
| Paint yellow | #F3C93C | taxis, road lines, umbrellas |
| Cream wall | #EFE4CF | building faces |
| Shadow blue | #3B4A63 | shadows, dusk |
| Dusk orange | #F29A4A | windows and trails at dusk |

Rules: push saturation so the world looks painted; shadows stay cool blue, light warm. One hero colour (often
the yellow) marks the subject that the band follows.

## 4. Type and on-screen text

- Subtitles belong to the place's own signage: a panel styled like the place's road or platform signs, in
  Overpass (Bold for headings, Regular for text, 38 px), sitting inside the lower blur band. Hold at least
  max(1.8 s, speech + 0.6 s).
- A time-lapse clock with a speed readout (x24 TIME-LAPSE, x1 REAL TIME) in Overpass Mono, top corner; use it
  whenever speed changes carry meaning.
- Titles live in the world: letters painted on a roof, laid out on a field, or lit on a sign on the beat.

## 5. Motion

- Time-lapse stutter is the soul of the look: in fast-forward the world updates at a low rate and holds each
  position for several frames (8 Hz = 3 frames at 24 fps), chosen so every jump lands on the musical grid.
  The camera stays smooth on every frame.
- Below about x2 the stutter disappears and motion becomes silky, so a drop to real time hits hard.
- Systems run on simple pre-computed simulations (car following, signal cycles, crowds gathering), with cycle
  offsets set so changes land on bar lines. Hero actors get scripted paths through beat times.
- Close-up acting: anticipation squash, stretch, land squash, settle; a failed try before success is the joke.
- Camera moves 12-18 frames for reframes; long glides of 4-8 s.

## 6. Camera

- High oblique wide, very slow slide: the whole system at a glance.
- The focus band follows one subject across a wide: "this one."
- Rack of the band from one subject to another: attention changing hands.
- Slow push on an intersection or station: the system heating up.
- Straight top-down, slowly rotating: the place as a game board.
- Continuous dive from high to actor height with a speed ramp: the one small thing that matters.
- Band narrowing to a sliver: intimacy, one decision.
- Vertical rise with logarithmic height: scale, letting go.
Transitions: cuts on the beat, speed ramps, dives and rises; avoid dissolves that reveal the fake lens.

## 7. Music

Music-led. Phase-pattern minimalism with a light, toy-like touch: marimba ostinato, glockenspiel pulse in
interlocking eighths, vibraphone melody, a clarinet counter-line, pizzicato contrabass on roots. Voices enter
one at a time as the town wakes. 120 bpm (so the 8 Hz stutter, 3 frames, is exactly one sixteenth), A major with lydian
colour. At the speed drop everything stops except one sustained clarinet note and the real-time ambience; the
ensemble returns, slower, for the rise.

## 8. Sound

- Town ambience thinned to a toy scale: birds, a distant bell, soft clicks of signals changing.
- In time-lapse, small ticks and bells mark system events (signals, boats docking) on the beat.
- At real time, true-scale foley appears for the hero moment only (a footstep, a door), close and clear.
- Bells and clicks sit light and bright, below the music.

## 9. Signature moves

- The speed drop: time crashes from x40 to x1 on one detail.
- The band as pointer: slide or narrow the sharp strip to steer the eye.
- God's-eye system: the place runs like a sequencer, signals and boats on the beat.
- Long-exposure light: at dusk, lights draw trails over the model.
- The scale reveal: rise until the place becomes a pattern.
- Cloud shadows sweeping: weather crossing the model, a mood change.

## 10. Pitfalls

- Blur based on real depth (it looks like normal depth of field, not a miniature): use the screen band.
- Eye-level or low angles: the miniature illusion needs height.
- Smooth time-lapse with no stutter; stutter that ignores the beat.
- Dull, realistic colour; sharp edges all over the frame.
- Too many heroes: the band can follow only one at a time.

## 11. Building it

- three.js scene with instanced buildings, cars and people; simulations pre-computed into arrays of positions
  per tick; playback samples at floor(t x rate)/rate in time-lapse.
- Post: a custom tilt-shift ShaderPass (two-pass separable blur weighted by distance from the band centre),
  colour grade and vignette.
- CC0: Poly Haven sky HDRIs; ambientCG ground textures; models built procedurally.
- A real drone or rooftop photograph can be used instead, but the look does not need images.

## 12. Range

- City promo: an old town from first bus to last light.
- Real estate: a new district, homes lighting up one by one.
- Transport: an airport turnaround as a sequencer.
- Event film: a festival field filling from setup to crowd.
- School film: a playground at recess seen as a system.

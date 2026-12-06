# Memphis Diorama

> A tiny street of candy-coloured geometric buildings sits on a round plinth and breathes through days and seasons
> in a seamless, endlessly calm loop.

## 1. Essence

A miniature world built from bold 1980s postmodern design language: cylinders, cones, checkerboards, terrazzo,
squiggles and confetti dots in pastel and primary colours, all set on a small floating plinth. Everything lives in
loops: water, cars, clouds, birds. The feeling is warm, playful calm, a place you could watch for minutes.

It is not a realistic tilt-shift model (no photographic textures, no depth-of-field gimmick) and not a hard-edged
corporate isometric diagram (no labels everywhere, no grey). It is decorative, joyful and soft.

## 2. Materials and rendering

- three.js in perspective with a long lens (fov 18-24) for a near-orthographic miniature feel.
- Shapes are primitives with bevelled edges (0.02-0.05 units): boxes, cylinders, cones, half-spheres, arches.
- Materials: matte (roughness 0.7-0.85) with flat colour; patterns as small procedural textures: terrazzo specks,
  black-and-white checkerboard, zig-zag stripes, squiggle decals.
- Lighting: soft warm key (directional, shadow map 2048, PCF soft), cool hemisphere fill, gentle ambient occlusion.
- The plinth: a round or rounded-square slab with a coloured edge band and a soft contact shadow below.
- A soft organic frame mask (blob-shaped vignette in the background colour) that can grow open and close.
- Film grain boiling at 12 fps is the only stepped element.

## 3. Colour

| Role | Hex |
|---|---|
| Background cream | `#F3EEE6` |
| Mint | `#9ED9C6` |
| Pink | `#F4A6B7` |
| Sunny yellow | `#FFD35C` |
| Cobalt | `#2D4BD8` |
| Coral | `#FF6B4A` |
| Pattern black | `#161616` |

Rules: each building uses two body colours and one pattern. Cobalt and black are for small accents only (window
frames, squiggles). Night is a second palette state: everything multiplied toward `#2B2F5E` with lit windows in
yellow. Seasons shift only the trees, ground and sky tint.

## 4. Type and on-screen text

- Inter Tight (OFL) for the title line, Source Code Pro (OFL) for small data.
- Up to three centred lines under the frame: title 600 at 26 px dark; one sentence 400 at 18 px grey; data line
  (season, time, place) in mono 15 px light grey. Empty lines keep their space.
- Lines cross-fade (0.4 s out, 0.4 s in) and never move. No subtitles inside the scene.

## 5. Motion

- 60 fps, every frame moves, all eased. Vehicles accelerate, brake and nod on curved paths.
- Natural motion is procedural and periodic: tree sway, water ripples, cloud shadows, smoke, flocks, snow. Every
  object has its own phase; nothing marches in step.
- Loop length is fixed (for example 32 s) and every period divides it, so the loop is seamless.
- People are tiny distant walkers or a kite flyer; no close-ups, no acting.
- Squash and spring: a landmark squats 8 % and springs back, and a change radiates from it.

## 6. Camera

- High slow orbit or drift (one-quarter turn per loop): the place breathing.
- Straight-down slowly turning: the street as a map.
- Locked three-quarter frame: calm and comparable for seasons side by side.
- Slow push to one detail: a lit window, a cat on a roof.
- Lateral move along a cutaway: above and inside at once.

## 7. Music

Music-led; a warm lo-fi loop carries it. Piano melody with soft hammers, electric piano chords as the pad, a music
box sparkle at each season change, a round synth bass, brushed drums with a lazy swing. 80 bpm, F major seventh
chords, four-bar phrases that loop exactly with the picture. Arc: a gentle cycle without a climax; one bar of only
music box at the winter-to-spring turn. No hard stops.

## 8. Sound

Low birdsong ambience by day, crickets at night, a small bell for the season wave, soft clicks for windows lighting,
a thump when a landmark springs. Everything is quiet (-28 to -22 LUFS) and loops with the picture.

## 9. Signature moves

- The wave: a ring spreads from one point and everything it passes takes its next state (night, snow, blossom).
- Squash and spring: a landmark bounces and starts the change.
- Grow the frame: the organic mask opens from the centre and closes as a chapter break.
- Living loop: every motion periodic, so the film can loop forever on a website.
- Cutaway: the ground slab sinks and slides away to show pipes, roots or a cellar as hatched sections.

## 10. Pitfalls

- Hard cuts, white flashes or spins break the calm.
- Random colour on every surface turns it into noise; keep two body colours per building.
- Stepped or jittery motion; this style is smooth.
- Labels and callouts everywhere; it is ambient first.
- A loop with a visible seam.

## 11. Building it

three.js scene composed from primitive helpers (`building(w, d, h, colours, pattern)`), patterns from small canvas
textures. A global `phase = t / loopLength` drives all periodic motion. The season wave is a shader uniform: radius
from an origin point, mixing palette states per fragment. Optional CC0 low-poly props recoloured to the palette.

Demo film, "Four Seasons on Plinth Street" (32 s, music-led): a round plinth with five pastel buildings, a canal and
a striped tram; the frame grows open on spring; a fountain springs and summer washes outward; autumn leaves confetti
the street; a bell rings and snow spreads; a cat on a cone roof watches it all; the frame closes on the seam back
to spring.

## 12. Range

- Website heroes and screensavers that loop.
- Seasonal greetings and calendars.
- City or neighbourhood introductions.
- Calm data maps: coverage spreading street by street.
- Livestream backgrounds and waiting screens.

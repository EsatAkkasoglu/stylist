# Firefly Pointillism

> Thousands of tiny warm lights pour into a dark night, gather into creatures and landscapes, breathe, and scatter again on the wind.

## 1. Essence

Every image is made only of points of light on deep night: a meadow, a figure, a river, a title. Points flow in,
swirl, settle and pulse; then a gust blows the picture away and it re-forms somewhere else. The feeling is
hushed wonder, many becoming one.

It is not a particle screensaver (no random fountains, no physics demos) and not a starfield (the points are warm,
alive and form readable silhouettes). Shapes must always read as clear, simple silhouettes.

## 2. Materials and rendering

- Background: a vertical gradient of night with a faint, very low-contrast horizon mist band (4 % brighter).
- Points: additive sprites, 1.5-4 px core with a soft halo 3-5x the core radius; a handful (about 2 %) are much
  brighter with a strong halo, the pointillist sparkle.
- Silhouettes are sampled on a jittered grid inside a mask (not random), so edges read clean. A figure
  filling half the frame needs 1,800-3,000 points.
- Breathing: each point's brightness pulses slowly (plus or minus 22 %) with its own phase.
- Free fireflies are mostly dark: a narrow pulse so only about a quarter are lit at any moment.
- Motion blur on fast flights becomes streaks; a light bloom pass (threshold 0.7, radius 12 px) ties it together.

## 3. Colour

| Role | Hex |
| --- | --- |
| Night background | #05070D |
| Deep blue mist | #0E1A2E |
| Firefly warm | #FFD36B |
| Hot core | #FFF6D8 |
| Green-gold (meadow, leaves) | #B8E07A |
| Cool star (sky, distance) | #A9C8FF |
| Ember | #FF7A3A |

- Warm means alive and near; cool means distant, in the sky or remembered.
- The background never goes lighter than the mist band. No coloured backgrounds, no daylight.

## 4. Type and on-screen text

- Titles and credits are made of points: text is rendered to a mask and sampled on a jittered grid. A 30-40 px
  line needs about 800 points; a 140 px title about 3,000.
- Landed text holds still (sub-pixel shimmer only) with a short flash on landing; place it in empty sky,
  left-aligned, never over a character.
- Subtitles, if any narration is used, are plain type for legibility: Nunito Light, 30 px, warm cream at 85 %,
  bottom centre, no plate, only a faint glow; keep subjects above the band.

## 5. Motion

- 60 fps, every frame, no stepping. Particle paths are always curves; straight flights get a swirl or scatter.
- Floating drift is a sum of slow sines (0.3-1.4 rad/s), not physics. Ease-out to land, smootherstep elsewhere.
- A pour-in takes 2-4 s; a re-forming 1.5-3 s; a held tableau 3-5 s.
- Figures act with big silhouette actions only: look up, reach, bow, leap, run, kneel, raise an arm. Fingers and
  blinks cannot be drawn.
- What never moves: landed text, and the horizon line within a scene.

## 6. Camera

- Slow push: closeness, attention, an encounter.
- Lateral tracking with parallax across three depth layers: travelling together.
- Locked wide: smallness, quiet, a lone figure, reading time for titles.
- Focus pull from bokeh to sharp: a character appearing, "it is real".
- Fast pull-back: the scale of a crowd across the whole horizon.
- No hard cuts, dissolves or page turns; scenes change by gust, swirl or going dark.

## 7. Music

- Format is music-led or art: the score carries the film, with no narration or very little.
- Flute melody, sustained violins pad, harp glissandi as the pulse, glockenspiel and hand chimes for single lights.
- 60-72 bpm, rubato feel, major with suspended chords (sus2, add9); harp runs mark every pour-in.
- Silence or a single held note when the lights go out; the theme returns softly when they re-form.

## 8. Sound

- Night ambience: soft wind through grass, distant water, at -36 LUFS.
- A tiny glass chime for the guiding light, a gentle swell under each gathering.
- No crackles or electric buzz; light is silent except for the music.

## 9. Signature moves

- The pour-in: a stream of light enters from off-frame and lands point by point as the world.
- The guiding light: the single brightest point leads the eye and can become a character's eye.
- Synchronous flash: a ripple of brightness travels outward by distance, the world answering.
- Swirl gathering: points rotate around a new form's centre as they fly and focus.
- Gust change of scene: points leave by screen x, one side first, and re-form elsewhere.
- Identity swap: the same points change role without a break (a lantern becomes a moon becomes the title).

## 10. Pitfalls

- Random point placement; silhouettes turn to fog.
- All points lit at once and the same brightness; it reads as a flat stencil.
- Linear flights and hard stops.
- Small details (hands, faces); keep to silhouettes.
- Coloured confetti; stay in the warm and cool families.

## 11. Building it

- three.js Points or a WebGL instanced quad shader; each particle has a home position per scene, a phase,
  a brightness and a role.
- Targets come from canvas masks (shapes, figures, text) sampled on a jittered grid; a figure rig moves groups of
  points by limb.
- Transitions interpolate from current to target with per-particle delay (by screen x, by distance or by swirl angle).
- Additive blending, an UnrealBloom-style pass, and per-frame motion blur via accumulation.
- No external assets.

## 12. Range

- Picture-book stories told without words.
- Memorials and farewells: a person's silhouette dispersing into stars.
- Charity appeals where many small gifts make one thing.
- Music videos for slow, lyrical songs.
- Event openers where a crowd of lights becomes a name.

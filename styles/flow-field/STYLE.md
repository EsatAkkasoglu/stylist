# Flow-field Wind Lines

> Thousands of thin white lines stream across a dark map like combed hair, and when the wind crosses a threshold the lines turn amber and the danger becomes visible.

## 1. Essence
Invisible flow made visible: every line is a short trail traced through a vector field of wind, current or flood
water, and together they show direction, speed and turning at a glance. The feeling is watching weather breathe:
calm first, then gathering, then a spiral, then release. It is not a TV weather map (no icons, no cartoon suns,
no presenter graphics), and it is not generative art for its own sake (every line is driven by a field that
stands for real data, and a threshold always gives it meaning).

## 2. Materials and rendering
- Base map: a dark, near-flat land/sea mask with coastlines as 1 px lines at 25 percent opacity; land 4 percent
  lighter than sea. No terrain shading, no labels except a few place dots.
- Particles: 8,000 to 30,000 seeds advected through the field each frame (RK2 integration), each drawing a
  segment from its last position. Line width 0.8 to 1.4 px; alpha proportional to speed.
- Trails: draw into a persistent buffer faded by multiplying 0.94 to 0.97 each frame, so lines leave tails of
  0.5 to 1.5 s. Particles respawn at random after 60 to 140 frames to avoid clumping.
- Field: authored as layered curl noise plus analytic features (a vortex, a jet, a river channel) whose
  strength is keyed to the timeline. Interpolate between field keyframes for smooth weather.
- Threshold layer: a speed contour (marching squares) drawn as a 2 px amber line, and particles above it
  re-coloured.
- Gentle bloom on the brightest lines (radius 4 px, 0.25), no other glow.

## 3. Colour
| Role | Hex | Use |
|---|---|---|
| Night sea | #070B12 | background |
| Land | #10161F | land mask |
| Coast | #3A4757 | coastline lines |
| Flow white | #E8EEF4 | normal flow |
| Cool blue | #7FB3D9 | slow flow, below half the threshold |
| Threshold amber | #F4A63A | the contour and flow above threshold |
| Extreme | #FF5A3C | above twice the threshold, used rarely |
| Town light | #FFE7B0 | settlements as small warm dots |
Rules: speed maps to a single ramp blue to white to amber. Colour means only "above or below the threshold".

## 4. Type and on-screen text
- Inter Medium for labels (26 to 32 px), JetBrains Mono for numbers (gauges, km/h, m3/s).
- One live gauge at most, in a corner: the measured value counting up with the field, the threshold shown as a
  tick. When it crosses, the number turns amber.
- Place names in small caps beside town dots, 22 px, 70 percent opacity.
- Subtitles if narrated: Inter 34 px, bottom centre, white at 85 percent, with a 30 percent black underlay blur.

## 5. Motion
- Continuous: there are no cuts inside a weather event. Build changes over 12 to 20 frames minimum, usually
  over several seconds.
- Field strength keys ease in and out with long soft curves; the lines themselves never jump.
- Draw reveals: the threshold contour is drawn along its length over 1.5 s.
- Holds: let a calm field breathe for 3 s at the start so the change has a baseline.
- Motion blur from the trail fade, never from a post blur.
- What never moves: the map, labels and town dots. Only the flow moves.

## 6. Camera
- High oblique push over a calm field: setting the scene.
- Orbit round a storm centre while descending: the spiral tightening.
- Pull up to the whole map, north up: the system's size.
- Near-nadir lock with a slow creep: watching a threshold being crossed.
- Dive to a grazing pass over the surface: feeling the speed.
- Top-down follow of a moving feature (eye of a storm, a flood crest).
- Long pull back with a hold: aftermath, the lines calming.

## 7. Music
Music-led or narrated; a sparse drone that tracks the field's energy. 66 to 72 BPM, D minor or modal.
- Pad: low cellos holding a single long tone that rises a tone as the threshold nears.
- Lead: harp arpeggios, rare, like gusts.
- Pulse: soft marimba notes, faster as the wind rises (quarters to eighths to triplets).
- Sparkle: glockenspiel when town lights appear.
- At the crossing: an empty bar, then a low boom, then the full pad. Aftermath returns to a single cello note.

## 8. Sound
- Wind ambience whose level and brightness follow mean field speed (low-pass from 600 Hz up to 4 kHz).
- A deep boom when the threshold is first crossed, nothing else percussive.
- Effects sit at -24 LUFS; wind may rise to -18 at the peak.

## 9. Signature moves
1. A calm field where every line drifts parallel, then curls into a spiral as a storm forms.
2. The threshold contour drawn live, and every line inside it turning amber.
3. A gauge in the corner crossing its tick at the same frame the contour closes around a town.
4. Lines slowing and fading back to blue in the aftermath, leaving the town lights.
5. A grazing pass where the lines rush past the camera like rain.

## 10. Pitfalls
- Rainbow speed scales; noisy fields with no structure.
- Too few particles (looks like worms) or too many with no fade (white mush).
- Cuts mid-event, or text cards breaking the flow.
- Real place names attached to invented data; label demo data as illustrative.
- Lines that wrap at screen edges visibly.

## 11. Building it
- 2D canvas with a persistent trail buffer works up to about 15,000 particles. For more, use WebGL with
  particle positions in a float texture (ping-pong) and the field in a second texture.
- Field: a function `v(x, y, t)` combining curl noise and analytic vortices; for real data, load a gridded
  u/v wind or current field and interpolate bilinearly.
- Coastlines: public-domain vector data (Natural Earth, 1:50m) simplified to a path.

## 12. Range
- Monsoon arrival over a coastline, rainfall threshold crossing.
- Ocean currents carrying a drifting buoy home.
- River flood: a crest moving downstream past towns with alert levels.
- Air pollution plume spreading from a source under a wind shift.
- Abstract music visual: a song's loudness driving the field.

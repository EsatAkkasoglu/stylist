# Grid Sunset

> A night drive across an endless glowing grid toward a striped sun that never sets, with wireframe mountains, palm silhouettes and chrome lettering on the horizon.

## 1. Essence

1980s retro-futurist synth art as one continuous drive: a perspective grid floor streaming toward the viewer, a
huge banded sun sitting on the horizon, wireframe mountains glowing at the edges and a chrome title catching the
sky. The music is the story and the picture moves with it. The feeling is melancholy drive: speed with nowhere to
arrive, a warm light that will never quite set.

It is not:
- **Neon signage or glass tubes**: the light here is a horizon glow and grid lines, not lettered tubes on walls.
- **80s cel animation**: no painted city, no characters with faces, no tape story. The world is abstract geometry
  and silhouettes.

## 2. Materials and rendering

- **Grid floor**: a GLSL shader on a large plane. Lines are anti-aliased with `fwidth`; width 1.5 px near, fading
  with distance; cell size 2 units. Lines glow (an additive halo of 6-10 px at 35 %). The grid scrolls toward the
  camera at the drive speed.
- **Sun**: a disc with a vertical gradient (yellow at top to hot pink at bottom), cut by horizontal gaps that widen
  toward the bottom (gap height from 2 % to 14 % of the radius). A soft halo (radius x1.6) and a horizon glow band.
- **Mountains**: low-poly ridges rendered as wireframe (edges only) in cyan or magenta with a faint dark fill so they
  occlude the sun. The ridge line glows brighter.
- **Sky**: a gradient from deep indigo at top to violet and then magenta at the horizon; a sparse starfield in the top
  third (tiny points that twinkle at 0.2-0.6 Hz).
- **Car**: a black silhouette seen from behind, with two red tail-light rectangles that bloom and a thin magenta rim
  light from the sun.
- **Palms**: flat black silhouettes passing at the roadside, in two parallax distances.
- **Chrome type**: extruded letters with a sky-reflection environment map (a procedural gradient cube: blue top, white
  horizon line, magenta and orange below), a thin pink outline and a star glint on arrival.
- **Post**: bloom (threshold 0.7, strength 0.9, radius 0.6), 1 px chromatic offset at the edges, light scanlines at
  6 %, 3 % grain.

## 3. Colour

| Hex | Role |
|---|---|
| `#0B0A24` | top sky, night indigo |
| `#2B1055` | mid sky violet |
| `#FF2E88` | hot pink, sun bottom, horizon glow |
| `#FFD23F` | sun yellow, top of the sun |
| `#00E5FF` | cyan, grid and mountain lines |
| `#B026FF` | electric violet, secondary lines |
| `#F5F0FF` | chrome highlight, title light |
| `#050505` | silhouettes |

Rules: lines are cyan or violet, the sun is yellow to pink, silhouettes pure black. No green and no white sky. The
horizon is always the brightest place in the frame.

## 4. Type and on-screen text

- **Chrome title**: Monoton or Audiowide (OFL) for the track name, extruded with the chrome map; sizes 140-220 px.
  A smaller line in Orbitron (OFL) at 36 px with 30 % tracking for the artist or subtitle.
- Text appears at most twice: the title near the end and an optional small credit.
- No script or brush-script lettering, and no pink handwritten titles.
- **Subtitles** (rare, music-led): Orbitron 500 at 34 px, white with a cyan glow, bottom centre. Hold for at least
  max(1.8 s, speech + 0.6 s).

## 5. Motion

- Smooth 30 fps on ones; the drive never stops.
- **Grid speed** is tied to the tempo: one grid cell passes per eighth note (100 bpm means 3.33 cells per second).
- **Sun stripes lift** one by one on the beat: each gap opens from 0 to its full height over 6 frames with a soft
  overshoot.
- **Mountains glow** on the snare: line brightness +40 %, decaying over 0.3 s.
- **Palms** pass on the bar: one per bar, alternating sides.
- **The drop**: the road curves up into the sky (a vertex bend that lifts the far grid upward over 2 bars) and the
  camera pitches up 18 deg with it.
- **Never moves**: the sun's position on the horizon.

## 6. Camera

- **Locked chase** behind the car, 3 units back and 1.2 high: the drive, steady and endless.
- **Low skim** at 0.3 units over the grid: speed and pure line.
- **Slow lateral drift** of 2 units over 8 bars: time passing.
- **Pitch-up into the sky** at the drop: the road becomes a climb.
- **Push to the horizon** for the title: the sun fills a third of the frame.
- No cuts in the main film; at most one hard cut on a downbeat into the title.

## 7. Music

Music-led. The score is electronic, written by hand note by note (no presets): an analog-style sixteenth-note
arpeggio, a sawtooth lead, a warm pad answering a third below the lead, side-chained bass on every kick, gated
snare on 2 and 4. A minor in 4/4 at 100 bpm. Progression: Am-F-C-G for the verse, F-G-Em-Am for the lift.

Arc: pad and arpeggio alone for 8 bars as the sun stripes lift; kick and bass enter; the lead tune at bar 17; one bar
of only the pad before the drop; full texture as the road curves up; the arpeggio alone again under the title. The
melancholy comes from the lead ending each phrase on the second or fourth degree, not the root.

## 8. Sound

- A low engine hum under the mix at -30 dB, rising in pitch slightly at the drop.
- A soft synth chime on each sun stripe lift, tuned to the chord.
- A long riser of filtered noise only into the drop, -20 dB.
- Night wind at -34 dB in the intro.
- No other effects.

## 9. Signature moves

- **Stripes on the beat**: the sun's bands open one by one with the music.
- **Grid as tempo**: one cell per eighth note, so the floor is the metronome.
- **Mountains that breathe**: wireframe ridges flare on the snare.
- **The road into the sky**: at the drop the grid bends upward and the drive becomes a climb.
- **Chrome title on the horizon**: the track name rises in front of the sun with a star glint.

## 10. Pitfalls

- Preset arpeggios and stock synth loops: generic and recognisable.
- Pink script titles that echo a famous film's poster, or car artwork copied from known album covers.
- Using the arcade-racer genre name anywhere.
- Aliased, flickering grid lines (always anti-alias with `fwidth`).
- Too much bloom, so the horizon becomes a white smear.
- Cuts that break the drive.

## 11. Building it

three.js: a `ShaderMaterial` grid plane (scroll offset uniform driven by the beat clock), a sun as a shader quad with
stripe gaps as uniforms, wireframe mountains via `EdgesGeometry` over a noise-displaced plane, silhouette planes for
car and palms, chrome text from `TextGeometry` with `MeshStandardMaterial` (metalness 1, roughness 0.15) and a
procedural env map. Post: bloom, a chromatic offset pass and scanlines. All procedural; the music is hand-written
MIDI rendered with the kit's electronic synth engine.

## 12. Range

- **Electronic music video**: one track, one drive.
- **Retro game trailer**: the grid leading to a title screen.
- **Event visual loop**: an endless drive for a stage screen.
- **Station or channel ident**: the logo in chrome on the horizon.
- **Countdown**: sun stripes lifting one per second.

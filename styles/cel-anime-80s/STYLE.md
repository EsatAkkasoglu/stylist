# 80s Cel Anime

> Hand-painted night cities, flat-shaded characters with hard shadow shapes and sweeping bands of neon light, played back through a warm, slightly worn video tape.

## 1. Essence

Late-1980s cel animation as seen on a home tape: painted backgrounds full of light, characters in flat colour
with one hard shadow tone and a thin brown-black line, and limited animation that saves its drawings for the
moments that matter. The feeling is nostalgic momentum: a city at night, a song on the radio, someone about to
leap. Stillness and light do most of the acting.

It is not:
- **Modern digital anime**: no soft gradients on skin, no glossy specular eyes, no 60 fps smoothness, no clean
  4K line.
- **Synth-grid retro art**: no wireframe floors or striped suns. This is a painted, inhabited city, not an
  abstract horizon.

## 2. Materials and rendering

- **Backgrounds (B mode, 3D world)**: a three.js scene whose geometry is rendered flat, then painted over in
  screen space. Use a posterised 4-5 tone ramp, a soft gouache texture (multiply, 18 %) and window lights as
  emissive quads that bloom. Distant layers get atmospheric violet haze.
- **Cels**: characters on separate 2D planes. A 2 px line in `#2A1E24` (not pure black), one base tone and one
  hard-edged shadow tone, plus a 1-2 px rim of sky colour on the lit side at night.
- **Eyes**: large, with two flat highlight shapes (a big oval and a small dot) that never move relative to the iris.
- **Hair and cloth**: ribbons driven by a travelling sine; 4-drawing cycles (6 when calm).
- **Light bands**: soft-edged coloured bars (cyan, magenta, amber) swept across a held cel with `source-atop`, so
  light moves while the drawing stays still.
- **Tape pass** (always last): a slight chroma shift (red +1.5 px), a soft 0.6 px blur, 3 % luma noise, a faint
  head-switching band in the bottom 2 % and very rare dropout lines (at most one every 6 s). An optional CRT
  curvature and scanlines at 8 % for title shots.
- **Impact frames**: 2 frames of an inverted or single-colour silhouette over radial speed lines.

## 3. Colour

| Hex | Role |
|---|---|
| `#1B1433` | night violet, sky and deep shadow |
| `#3B2A6B` | dusk purple, mid background |
| `#FF5FA2` | neon magenta, signs and light bands |
| `#3FE0E8` | neon cyan, signs and rim light |
| `#FFB547` | sodium amber, street lamps and interiors |
| `#F6D9C4` | skin base (shadow tone `#C98F8A`) |
| `#2A1E24` | line colour |
| `#FFF4C8` | subtitle cream |

Rules: night scenes carry two neon hues plus amber, never more. Character shadows take the colour of the main
light source's opposite (violet under amber light). A colour-model change (the same place repainted for another
hour) swaps the whole palette at a cut, never by a fade.

## 4. Type and on-screen text

- **Subtitles** live on the tape, inside the tape pass: Barlow Semi Condensed 600 at 50-56 px, cream with a 4 px
  dark outline and a soft shadow, about 96 px above the bottom. A second speaker may take light cyan. Hold for at
  least max(1.8 s, speech + 0.6 s).
- **Titles**: a heavy italic Latin face (Russo One or Exo 2 Black Italic, both OFL) filled with a chrome gradient
  (sky blue, a white horizon line, violet, pink, gold). Dark plus neon outlines, glowing through the emissive layer,
  flickering on at 12 fps with a light sweep and a star glint at the top-right corner.
- Signs in the city carry invented shop names in simple Latin capitals.

## 5. Motion

- Characters move on twos (12 fps). Performance beats (blinks, eye openings, lip flaps, small gestures) move on
  threes (8 fps). Camera, light sweeps, flares and rain run on ones at 24 fps; a stepped camera judders.
- **Limited animation** is a virtue: hold a pose for 1-2 s and move only the hair, a light band or the rain.
- A blink takes 3 drawings (open, half, closed) held for 1, 1 and 2 frames.
- **Lip flaps**: 3 mouth shapes cycled on threes, driven by the voice envelope.
- **Bounce**: a 12 fps jitter of 2-4 px for vehicles and running.
- **Impact**: 2 frames of silhouette, then the result held for 6 frames, then the camera settles.
- **Never moves**: the painted sky and far skyline, except through camera parallax.

## 6. Camera

- **Multiplane crane** down a tall painted plate: a world revealed layer by layer.
- **Side tracking** with 3-4 parallax layers: steady momentum, a journey.
- **Rear view into a pseudo-3D canyon** of buildings: speed and pressure ahead.
- **Held bust with light bands** sweeping across it: tension with no drawing change.
- **Insert with bokeh** and a sliding highlight: this object matters (a ticket, a tape, a key).
- **Extreme close-up on eyes**: resolve.
- **Slow pan across a painted still**: awe, a held breath.
- **Truck-in through a window or screen**: into another world, a flashback, a broadcast.

## 7. Music

Music-led. The score is late-80s city pop and synth funk at 112-120 bpm: alto sax lead, glassy FM electric
piano chords, slap electric bass, gated snare with a big plate reverb and bright synth brass stabs. Harmony uses
major sevenths, ninths and the IVmaj7-V-iii-vi turnaround with a key change up a whole tone for the last chorus.

Arc: a filtered intro as if heard from a car radio; the full band opens when the hero moves; a breakdown to
electric piano alone for the held close-up; the key change on the leap. Silence falls once, for the 2 impact
frames and the 6-frame hold after them, before the downbeat returns.

## 8. Sound

- A low city ambience (traffic hush, distant train) at -28 dB under the score.
- A small bell or chime when a light band crosses a face.
- Hits only on impact frames; clicks for tape buttons and cassette doors.
- A short tape wobble (pitch dips 30 cents for 0.3 s) on tape-related cuts.
- Never use whooshes. Speed is shown by lines and bands, not air.

## 9. Signature moves

- **Small flat hero in a huge painted world**: the city dwarfs one drawn figure.
- **Light-band sweep on a held cel**: the drawing holds while coloured light travels across it.
- **Stillness as drama**: a held close-up with only hair and light moving.
- **Speed grammar**: speed lines, looping background plates and impact frames.
- **A song as an object**: a cassette or radio changes the score inside the story.
- **Tape artefacts as punctuation**: a dropout or tracking wobble marks a memory or a cut.

## 10. Pitfalls

- Pure black lines, soft airbrushed skin, or glossy modern eyes.
- Animating everything on ones; it loses the cel feel.
- A tape pass so heavy that faces smear, or dropout every second.
- Copying a recognisable character design, mecha or city skyline from a real series.
- Japanese text used as decoration. Keep all signage invented and in Latin letters.
- Neon everywhere; the painted darks are what make the light glow.

## 11. Building it

three.js for the B-mode city (box buildings, window emissive maps, posterise and gouache post-pass), with
characters as 2D canvas cels (kit `motion/cel_char.js`: model-sheet drawings per view on the `rig2d.js` skeleton,
checked with `checkAnatomy` and `drawSheet`) mapped onto planes and stepped by a frame-hold timer. Then a final fullscreen tape
shader (chroma offset, noise, head-switch band, dropout lines). Light bands are a canvas layer composited
`source-atop` over each cel. City textures and props are procedural; background music is hand-written MIDI
rendered with the kit's synth engine.

## 12. Range

- **Music video**: one night drive, cut on bars.
- **Game trailer**: a speed-grammar chase ending on a title flicker.
- **Nostalgia piece**: a family tape found in a drawer, its song becoming the score.
- **Event opener**: the city lights spell the event date across windows.
- **Band origin story**: the cassette passed hand to hand.

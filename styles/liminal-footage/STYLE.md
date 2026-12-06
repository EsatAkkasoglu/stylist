# Liminal Found Footage

> A found camcorder tape walks through empty fluorescent rooms where the notices slowly stop making sense and the timestamp is the only witness.

## 1. Essence

One consumer camcorder, one continuous handheld take, and a place that should be ordinary: a corridor, a waiting
room, an office floor after hours. Nothing jumps out. The dread comes from sameness, from fluorescent hum, from
notices that drift from helpful to wrong, and from the on-screen display that quietly records the evidence.
The feeling is "I should not be here, and nobody else is."

It is not a polished horror film (no score stings, no monsters in full light, no grading) and it is not glitch
art (the tape damage is physical and rare, never decorative pixel-sorting).

## 2. Materials and rendering

- Picture: a 4:3 frame (1440x1080 inside 1920x1080, black pillars), 480-line softness: render at 720x540, upscale
  with bilinear filtering, then a 0.6 px horizontal blur and a 1-px chroma offset (red right, blue left).
- Spaces: three.js boxes with repeated modules (2.4 m ceilings, 60 cm ceiling tiles, low-pile carpet, painted
  drywall). Lighting is only ceiling tubes: rect area lights in a grid, every 7th tube dimmer, one tube flickering.
- Auto exposure: global exposure eases toward scene luminance over 0.8 s, with a slight overshoot; walking into a
  darker room crushes then recovers.
- Tape layer, every frame: luma noise (sigma 0.03), chroma noise twice that, a soft head-switching band in the
  bottom 8 px, occasional dropout lines (1 px white, 20-80 px long, 1 in 40 frames).
- Tracking tear (only at cuts): 6-12 frames of rolling horizontal shear, a white band, colour loss, then lock.
- On-screen display (OSD): blocky bitmap digits, white with a 1-px black shadow: "REC" with a red dot top left,
  battery icon top right, date and 12-hour time bottom right, never anti-aliased.

## 3. Colour

| Role | Hex |
|---|---|
| Wall, sick beige-yellow | `#C9B66B` |
| Carpet, damp mustard | `#8A7A3E` |
| Tube white, slightly green | `#F2F0D8` |
| Shadow, olive-black | `#3B3A26` |
| Tape black (crushed) | `#0B0B0A` |
| OSD white | `#FFFFFF` |
| REC dot | `#E0322B` |

Rules: white balance is always a little wrong (green-yellow). Blacks lift to `#141410` from tape gain. The only
saturated colour in the film is the REC dot and, at most, one out-of-place object (a red chair, an exit sign).

## 4. Type and on-screen text

- OSD in a bitmap pixel face (draw it from a 5x7 grid in code), 36 px digits, fixed positions.
- Title: camcorder title-generator text over the first shot, centred, all caps, the same bitmap face at 64 px.
- Closed captions: a monospace at 600 weight (Source Code Pro, OFL), about 42 px, white on a solid black box per
  row, 32 characters max, centred above the OSD. Tape noise never touches them.
- Notices inside the world are the main text: printed A4 sheets, laminated signs, a take-a-number display. Set them
  in a plain grotesk (Inter, OFL) as textures. Hold each readable notice 3-4 s, lens parallel to the page.

## 5. Motion

- Handheld is three summed signals: walking gait (1.8 Hz bob, 2-3 cm, plus sway), breathing (0.27 Hz), and tremor
  noise (several frequencies) whose amplitude follows a fear curve from 0.2 to 1.0. A held breath freezes all.
- Autofocus is animated: blur, lock, slip, lock, with overshoot on the focus distance; zoom narrows field of view.
- Nothing in the world moves on its own except lights, a display, a door already ajar, and once, far away, a
  shape. When something moves, the camera stops first.
- Time is real: 30 fps, no slow motion, no speed ramps. A jump in time is only a tape tear plus a changed clock.

## 6. Camera

- Walking POV down a corridor: routine, the endless.
- Slow pan off a detail to the room: the space goes on.
- Glance down at the feet: only shoe toes and carpet, never legs; obedience, not looking.
- Crouch and hold on a notice: reading, rules.
- Zoom with focus hunt into the distance: is something there?
- Identical framing after a tear with only the OSD changed: time taken away.
- Camera set down on a chair, static, still recording: abandonment.
- Whip toward a sound, then nothing: expectation denied.

## 7. Music

There is no score. The only music lives inside the world and sounds like it: a hold-music loop from a ceiling
speaker band-passed to 300-3,000 Hz, a three-note public-address chime, a radio behind a wall. Write any such
cue as a short, cheerful, slightly detuned loop (a single tinny electric piano or music-box voice through a small
speaker model), and let it repeat past the point of comfort. Silence (room tone only) carries the climax.

## 8. Sound

- Bed: fluorescent hum at 120 Hz with harmonics, carpet footsteps, cloth rustle near the microphone, the
  camcorder's own motor whine at -45 dB.
- Events: a ceiling tube tick before a flicker, a distant thud, a paper notice rustling in air from nowhere,
  a display beep. Keep events 6-12 dB above the bed, never louder.
- Microphone is on the camera: everything is mono, close sounds boom, far sounds lose their highs.
- On a tape tear, sound tears too: 4 frames of warble and a drop to silence.

## 9. Signature moves

- The OSD is plot: battery, date and time code are the evidence of what happened.
- Notices start ordinary, drift wrong, contradict each other, and finally address the person holding the camera.
- The same room returns with one detail changed, and the viewer notices it before the operator does.
- Autofocus decides reality: the figure is only there while the focus is correct.
- A tape tear removes time: identical framing, the clock has jumped, a light has died.

## 10. Pitfalls

- Music, stingers or bass drops: the illusion of a found tape collapses at once.
- Clean 16:9, sharp 4K edges, cinematic depth of field or lens flares.
- Constant glitching; damage should appear two or three times in a film, and mean something.
- Showing a creature clearly or for long. A silhouette wrong by 15-40 % in its proportions, far away, is enough.
- Gore, real locations or real brands on the signs.

## 11. Building it

- three.js scene from modular rooms (box geometry, tiled UV textures generated on canvas: carpet noise, tile grid,
  wallpaper stripes), rect area lights in a grid, fog for depth.
- Post pass in a fragment shader: downsample, chroma offset, noise, head-switching band, dropout lines, tear.
- OSD and captions drawn on a 2D canvas on top, after the tape shader.
- Drive one camera path with a handheld function `shake(t, fear)`; author the take as a spline plus events.
- CC0: ambientCG carpet and ceiling tile textures; Freesound CC0 fluorescent hum and room tone.

## 12. Range

- Game teaser: a single take through one level of an unreleased game, ending on its title in the OSD font.
- Mystery or alternate-reality puzzle: clues hidden in timestamps and notices for viewers to decode.
- Short horror anthology opener: one tape per episode, same camcorder, different building.
- Safety or onboarding parody: a building tour where the rules go strange.

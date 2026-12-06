# Inked 3D Comic

> A free-flying 3D city drawn in hand-inked contours and halftone shade, animated in punchy stepped frames, with colour plates slipping off register on every hit and sound words lettered into space.

## 1. Essence

A printed comic you can fly through. The world is real 3D, but it renders like ink and offset print: confident
black contours of varying weight, halftone dots for shade, flat colour fills, and colour plates that slide off
register when something hits. Motion switches between 12 and 24 fps for effect. Sound words are physical letters in
the scene. The feeling is cocky and kinetic: youth, speed, a trick landed.

It is not:
- **Flat comic panels**: the camera is free and moves through depth; panels appear only as rare framing devices.
- **Cel-shaded game graphics**: lines vary in weight like a brush pen, shade is printed dots (not smooth bands),
  and frame rate is deliberately uneven.

## 2. Materials and rendering

- **Fills**: a toon ramp with 2 bands (lit, shade) in flat colour; shade is not darker paint but halftone dots of
  the ink colour laid over the lit colour.
- **Halftone**: screen-space dots on a 45 deg grid, cell 7-9 px at 1080p, dot radius from the light ramp (0 in full
  light, 0.5 cell in deep shade). A second, finer dot set (cell 5 px, 15 deg) for cast shadows.
- **Contours**: an inverted-hull outline (2-4 px) plus a depth and normal edge pass for creases (1-2 px). Weight
  thickens in shadow and on near objects, thins on the lit side. Edges are slightly wobbled (noise 0.6 px) per drawn
  frame.
- **Hatching**: optional speed hatching on fast objects, parallel to motion.
- **Misregistration**: cyan, magenta and yellow plates offset by 0-6 px in random directions on hits, settling back
  in 6 frames. Normally 1 px.
- **Paper**: a faint warm newsprint texture multiplied over everything (5 %), with tiny ink specks.
- **Sound words**: extruded 3D letters with a heavy outline and halftone shade, placed in the scene and lit like
  everything else.
- **Speed lines**: a tunnel of tapered black strokes converging on the subject.

## 3. Colour

| Hex | Role |
|---|---|
| `#F4EBD8` | paper |
| `#141414` | ink |
| `#E8473B` | print red, the hero's colour |
| `#2D6FD1` | print blue, sky and cool shade |
| `#F6C626` | print yellow, sound words and light |
| `#3BB58C` | teal, city secondary |
| `#C64FA0` | magenta, accents and plate slips |

Rules: flat fills only, all from this print set; no gradients anywhere. The hero carries print red and nothing else in
the city may be that red. Night is made by shifting fills toward blue, never by darkening to black.

## 4. Type and on-screen text

- **Sound words**: Bangers (OFL), extruded in 3D, yellow fill with a red side and a black outline, 1-3 words.
- **Captions**: Bangers at 48-60 px in ink on a paper-coloured, slightly skewed tag (rotated 3-5 deg), placed in
  frame corners and never in rectangular boxes with tails.
- **End card**: the product name in Bangers at 180-240 px with halftone shade and a plate slip on arrival.
- **Subtitles** (rare, promo format): Bangers 44 px, ink on paper tag, bottom centre. Hold for at least
  max(1.8 s, speech + 0.6 s).

## 5. Motion

- **Two frame rates**: characters animate on twos (12 fps) for snap and weight; the camera runs on ones (24 fps)
  during travel and drops to twos with the characters on action peaks, for a punch.
- **Smear frames**: one-frame stretched poses (up to 2.5x along motion) instead of motion blur.
- **Impact**: 2 frames of held pose, a 6 px plate slip, a 4 px camera jolt, then a 4-frame recovery.
- **Hits** land on the snare; every major action is on the beat.
- **Ink-in**: the world can draw itself: contours appear first (0.3 s), then flat fills, then halftone.
- **Never moves**: the halftone grid itself (it is screen-fixed, like print) and the paper texture.

## 6. Camera

- **Low wide tracking** at knee height beside the hero: speed and swagger.
- **Speed-line tunnel push** along a street: commitment, no way back.
- **Overhead drop**: the hero small on a map of rooftops.
- **Whip around the hero** in a 180 deg orbit on a jump, freezing at the apex for 4 frames.
- **Dutch angle** (12-20 deg) for trouble.
- **Panel freeze**: the frame shrinks into a single inked panel with a border for one beat, then expands back.

## 7. Music

Promo. The score is breakbeat drums, slap electric bass, brass stabs and a scratchy electric guitar in E Dorian
at 172 bpm with a half-time feel (the snare on beat 3). A rising three-note trumpet and trombone motif (E-G-A)
returns every 8 bars. The attitude is cocky. A riser-free drop: the band stops dead for one bar, then everything hits
at once on the landing.

Arc: drums and bass from the first frame; guitar enters at the speed-line tunnel; brass motif on each big move; one
bar of silence at the leap; the full hit on the landing; a tag of the brass motif on the end card.

## 8. Sound

- Wheels on concrete, a board clack, a railing grind, -16 dB.
- Punchy hits on impacts and plate slips.
- A light city ambience (traffic, voices) at -28 dB.
- A paper flick when a panel freeze happens.
- Never use whooshes; speed is in the lines and the drums.

## 9. Signature moves

- **The city inks itself**: contours, fills and dots arrive in that order as the hero runs through.
- **Plate slip on impact**: colour plates jump off register and snap back.
- **Frame-rate shift**: twos for punch, ones for flow, switching on the beat.
- **Sound words in space**: 3D letters the camera can fly around.
- **Speed-line tunnel**: the street collapses into converging strokes.
- **Panel freeze**: a moment frozen into one inked panel, then released.

## 10. Pitfalls

- Smooth gradients or soft shadows; everything must be flat fill plus dots.
- Uniform line weight, which looks like a game shader.
- Constant misregistration, which looks like a broken file.
- Masked heroes, spider motifs or caption boxes that echo a famous comic film series.
- Halftone dots stuck to surfaces so they swim (keep them screen-fixed).
- Motion blur on characters instead of smears.

## 11. Building it

three.js: `MeshToonMaterial` with a 2-step gradient map, an inverted-hull outline mesh per object, then post passes
(depth and normal edges, screen-space halftone driven by a lighting buffer, RGB plate offset, paper multiply). A
stepped clock holds character poses for 2 frames; the camera can run stepped or smooth by flag. Sound words are
`TextGeometry` meshes in Bangers. CC0 assets: Kenney city kit for streets and buildings, Quaternius characters
for the hero (re-shaded).

## 12. Range

- **Sneaker or sportswear launch**: a trick landed, then the product.
- **Bike or skate brand**: a downhill line through a city.
- **Game trailer**: a chase through an inked level.
- **Festival promo**: sound words for each act's name.
- **Social short**: a 10 s single trick with one plate slip.

# 1-bit Dither

> Every image is made of only black and white dots, and patterns of dithering turn them into night skies, faces and machines that shimmer as they move.

## 1. Essence
A display that can show exactly two colours: on or off. Grey exists only as a pattern of dots, and the choice of
pattern tells you which machine made the picture: ordered grids for early screens, error-diffusion grain for
scanners, round halftone dots for newsprint. The feeling is quiet and a little cold, like a museum of signals
at night. It is not pixel art (no colour palette, no sprites, no game UI), and it is not a glitch aesthetic (no
datamosh, no RGB splits; every dot is placed on purpose).

## 2. Materials and rendering
- Render the scene in greyscale at full resolution, then quantise to 1 bit at a chosen dot size (2, 3 or 4 device
  pixels per dot). Never show the greyscale.
- Dither modes (switch them per era or material):
  - ordered Bayer 8x8 matrix: crisp crosshatch grids, for screens and machines;
  - Floyd-Steinberg error diffusion: organic grain, for photographs and nature;
  - blue-noise threshold: smooth even stipple, for skies and night;
  - round halftone at 45 degrees, 8 px cells: for print and newspaper.
- Stabilise the pattern: dither in world or object space (pattern attached to surfaces), not screen space, so
  dots do not crawl when the camera moves; screen-space only for a deliberate shimmer.
- Lighting matters more than in colour work: strong key light and rim light so shapes read in two tones.
- 3D mode A: simple 3D objects (a camera, a fax machine, a dish antenna) lit and dithered inside a 2D layout.
- Optional faint paper or glass layer: dark mode on glass, light mode on paper.

## 3. Colour
| Role | Hex | Use |
|---|---|---|
| Off (dark mode) | #0B0B0C | background on glass |
| On (dark mode) | #E9E6DC | lit dots |
| Off (paper mode) | #EFEBE1 | background on print |
| On (paper mode) | #161514 | ink dots |
| Optional tint | #9BB7C7 | replace "on" for a cold night chapter |
Rules: two colours per frame, always. A chapter may switch between glass mode and paper mode, never mix them
within a frame. The optional tint replaces "on", it is never a third colour.

## 4. Type and on-screen text
- Pixelify Sans or Silkscreen for labels at exact multiples of the dot size; Space Mono for captions.
- Text is also 1-bit: no anti-aliasing, crisp dot edges.
- Captions in the lower third, 30 to 36 px, one line, solid "on" colour with a 2 dot gap from the image.
- Era labels (a year, a device name) appear as small stamped tags with a 1 dot border.

## 5. Motion
- Snap zooms with a hard settle (8 to 12 frames); a one-take flythrough between screens.
- No velocity cliffs: a sudden stop or a short hold mid-move makes the pattern freeze or jump at once and reads
  as a stutter. Join camera segments with continuous velocity (Hermite or Bezier blends) and slow an orbit down
  rather than stopping it. Keep turns under about 3 degrees per frame.
- Dither mode changes as a wipe: a vertical line crosses the frame, changing the pattern behind it.
- Light sweeps across objects are the main animation: the dot pattern flows as the light moves.
- Stars twinkle by toggling single dots at random, 2 to 5 per second.

## 6. Camera
- Macro locked to a surface: the dots themselves are the subject.
- Fall through the dots: a push so deep that one dot becomes a whole new image.
- Low glide centimetres above the ground: night landscapes, an antenna field.
- Orbit to backlight: a rim of dots outlining an object.
- Exponential pull back: from one dot to a screen to a room to a city at night.
- Locked frame for a comparison; hard cuts on the beat for a list of machines.

## 7. Music
Narrated; a small, slightly cold chamber group. 72 to 84 BPM, minor or modal.
- Lead: clarinet, low register, a short melody per chapter.
- Pad: cellos in soft sustained chords. Bass: pizzicato cellos.
- Pulse: detuned upright piano notes, sparse. Sparkle: glockenspiel for stars and signals.
- Brushes on a snare very quietly in the final chapter only.
- Silence on the "fall through the dots" moments, filled by mechanical sound.

## 8. Sound
- Mechanical: fax motor whirr, a printer head stepping, a relay, a scanner carriage.
- Scratch: a stylus on paper, a needle on a drum.
- Stamps: a rubber stamp for era tags. Ticks: a soft tick when a dot pattern changes.
- Effects at -22 LUFS under a -16 LUFS voice.

## 9. Signature moves
1. A wipe that turns the same picture from ordered grid to error diffusion to halftone, era by era.
2. Fall through one dot into the next medium in the chain.
3. A rim-lit object turning, its dot pattern flowing like liquid light.
4. A night sky where single dots twinkle and one moves.
5. The exponential pull back from one dot to a sleeping city of lit windows.

## 10. Pitfalls
- Any grey or any third colour on screen.
- Screen-space dither on moving 3D objects (crawling dots) unless intentional.
- Low-contrast lighting that dithers into mush.
- Dot sizes that are not integer multiples of device pixels (moire).
- Retro clutter: fake window chrome and icons from real operating systems.

## 11. Building it
- Kit `motion/dither.js` (guide "draw" §12 one-bit-dither, test `test/test_dither.mjs`): draw greys + a dither-mode
  mask on 2D canvases, then `sampleDots` → `quantise` → `paint` gives exactly two colours on whole dots. It holds the
  value plan (`PLAN5`) and the value check (`valueStats`: solid black + white >= 0.5 on hero frames), world-anchored
  Bayer / R2 stipple / halftone (no crawling on pans), `diffuse` for error diffusion baked once per still plate,
  hard light (`bands`, `lightSide`) and cast shadows (`wallShadow`, `floorShadowM`), `snap`, `lineW`, `twinkleOff`.
- Light is the design: one hard key per shot, every figure casts a shadow on wall and floor, faces in hard bands,
  the payoff face large. No preset characters: draw the film's own, lit by these rules.
- three.js (mode A) objects: render them to a greyscale target and feed the same quantiser; for world-space
  dithering on a turning object, sample the threshold with surface UVs instead of screen coordinates.
- Blue noise textures are CC0 (several free sets exist; pass one to `quantise({ noise })`); everything else is procedural.

## 12. Range
- History of a medium: one image passing through glass plate, newspaper, fax and screen.
- Space story: a probe's first picture arriving dot by dot.
- Printing and scanning explainers: how halftone or a scanner works.
- Night city poem: windows switching off one by one.
- Album visual: a looping dithered object turning under moving light.

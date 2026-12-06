# Sci-fi Hologram HUD

> A product is scanned into a glowing wireframe, locked by targeting boxes, opened part by part and labelled with rolling numbers on a dark heads-up display.

## 1. Essence

The film is a technical display from the near future examining one real object. A scan plane builds it out of
light; boxes snap onto parts; parts slide apart along their own axes; values roll in and lock. The feeling is
precision and confidence: every number has a reason, shown on the part it describes.

It is not a cyberpunk city (no rain, no neon signs, no crowds) and not a plain CAD turntable (no grey shading,
no software chrome). Light lines on near-black, with restraint.

## 2. Materials and rendering

- Background: near-black with a faint perspective floor grid (1 px lines, 6 % alpha, fading to 0 at 40 % depth)
  and a soft vignette.
- The object: wireframe edges (1-1.5 px, additive cyan) over a translucent fresnel shell (rim 60 %, face 6 %),
  plus internal parts visible as dimmer outlines. Hidden-line style, not every triangle.
- Scan: a horizontal plane sweeps through the object; above it the model exists, below it nothing; the plane edge
  is a bright ring where it cuts the surface.
- Target boxes: four corner brackets only, 2 px, with a tiny label tab.
- Data chips: dark plates (#07131B, 85 % alpha) with a 1 px cyan border and a 4 px clipped corner.
- Bloom: threshold 0.6, radius 8 px; a 1 px chromatic offset on the brightest edges only.
- Scanlines are optional and faint (3 % alpha, 3 px period); never noisy.

## 3. Colour

| Role | Hex |
| --- | --- |
| Void background | #040A10 |
| Primary line cyan | #2BD9F5 |
| Dim cyan (grid, inactive) | #0F5866 |
| Accent amber (the value that matters) | #FFB547 |
| Alert red (a flaw, a limit) | #FF4D5E |
| Near-white (labels, flashes) | #E9FBFF |
| Chip plate | #07131B |

- Cyan is the system; amber is the answer. A value turns amber only when it lands on the downbeat.
- Red appears once at most, for a single limit or warning.

## 4. Type and on-screen text

- Rajdhani, all caps: Light for big numbers and the product name with wide tracking (0.12 em), Medium and
  SemiBold for labels at 22-30 px.
- Share Tech Mono for micro data: coordinates, counters, zoom readouts at 14-18 px.
- Numbers are monospaced so rolls never jitter; the decimal point is a small square.
- Subtitles: a dark plate with corner brackets and small voice-level bars moving with speech, Rajdhani Medium
  32 px near-white, bottom centre; in just before the voice, held at least max(1.8 s, speech + 0.6 s).
- The title is part of the scene: the name rolls in like a value, then the code and the tagline.

## 5. Motion

- 24 fps on ones; only glyph scrambling steps every frame.
- Target lock: the box appears oversized, rotated 45 degrees and faint, snaps to fit in about 0.2 s with a cubic
  ease-out, flashes white for 3 frames on the downbeat.
- Explode along each part's assembly axis over one or two beats; close fast (half the time).
- Leaders: anchor ring, then a diagonal, then a horizontal to the chip, in about 0.5 s.
- Rolling values lock right to left and turn amber on the downbeat with a one-frame flash.
- What never moves: the floor grid's horizon, and a chip once placed until the scene ends.

## 6. Camera

- High three-quarter view with a slow orbit craning down: examination; the scan plane reads as an ellipse.
- Top-down plan view: a parts inventory.
- Push in then drift: this part matters.
- Whip following the target box to the next part: attention jumps.
- Orbit around a part's own axis: rotors, hinges, lenses.
- Pull back with a loupe inset: where it is (wide) and what it is (close).
- Turntable 360: the whole object, every side.

## 7. Music

- Format is promo; the cut is built on the music's grid.
- Saw arpeggio lead, string-machine pad, square or saw pulse, analog bass, machine drums with claps and hats.
- 100-112 bpm, minor key, four-bar phrases; every lock and every chip lands on a beat.
- A two-beat drop to bass only before the final solid-hologram reveal, then the full band.

## 8. Sound

- Soft ticks for each glyph lock, a short beep for a target lock, a low thump on each explode, a metallic
  slide as a shell opens.
- Keep effects tight and dry, 6-10 dB below the music; never a whoosh on a whip.

## 9. Signature moves

- Scan growth: the object is built by a plane of light, saying "this is real data".
- Target lock: the box is the camera; it tells the eye where to look next.
- Local explode: only the parts that explain a number open, along their true axes.
- Rolling digits: the payoff value scrambles, locks right to left and turns amber.
- Chip accumulation: three to five facts stack beside the object, holding long enough to read.
- Solid hologram and beam: once, at the end, the wireframe fills to a solid glowing form.

## 10. Pitfalls

- Every surface wireframed at full density; it becomes noise.
- Random hexagons, fake code rain and spinning rings that carry no data.
- Numbers that do not match the part they point to.
- Heavy glitch and chromatic aberration everywhere.
- More than one accent colour.

## 11. Building it

- three.js with the product as a GLB (or simple primitives for a concept); EdgesGeometry for lines, a fresnel
  ShaderMaterial for the shell, a clipping plane for the scan.
- Exploded views: each part's group moves along a stored axis vector by a 0-1 parameter.
- HUD in an orthographic overlay scene or DOM layer, with a world-to-screen function keeping leaders attached.
- Post: bloom and a light vignette.
- Assets: the user's CAD export; otherwise CC0 models from Poly Haven or Quaternius.

## 12. Range

- Product launches: the one spec that matters, proven on the part.
- Trade show loops: a turntable with rotating spec chips.
- Engineering explainers: why a tolerance or a material was chosen.
- Robotics and drones: joints, sensors, ranges.
- Architecture: a building scanned floor by floor.

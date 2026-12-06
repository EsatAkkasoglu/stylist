# LiDAR Survey

> A laser sweep paints a forest in millions of coloured points, then strips the trees away to show the shape of the ground beneath.

## 1. Essence

The working view of an airborne or terrestrial laser scan: a world made only of points, coloured by height or return
intensity, with scan lines, cross-section slices and classification passes. The power is in revelation: a dense canopy
is peeled away by filtering until the bare earth shows something people could not see standing on it. The single
feeling: quiet discovery through measurement.

It is not a sci-fi hologram (glowing blue wireframes, scanlines over faces) and not a photogrammetry flythrough (solid
textured meshes). Points stay points; measurement overlays stay sparse and exact.

## 2. Materials and rendering

- Point cloud: 300k-2M points rendered as round screen-space sprites 1.5-3 px, size attenuated by distance, additive
  blending off (opaque points with depth test) so structure reads.
- Eye-dome lighting: an edge-darkening post pass on depth (strength 0.8, radius 1.5 px) so surfaces read without
  meshes; this is the key to the look.
- Colour modes: height ramp (low to high), intensity greyscale, or classification (ground, low vegetation, high
  vegetation, buildings) with flat class colours.
- Scan sweep: a moving plane or fan whose leading edge is bright; points appear only after it passes.
- Cross-section: a thin slab (0.5-1 m equivalent) isolated and shown flat as a profile with an elevation scale.
- Measurement overlays: thin 1 px lines, small square handles, and values in a mono face; a north arrow and a scale bar.
- Background: near-black with a faint radial lift; no sky, no ground plane beyond the points.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Void | #07090C | background |
| Ramp low | #1E3A8A | lowest ground, water |
| Ramp mid | #22A39F | mid elevations |
| Ramp high | #E8D44D | ridges, treetops |
| Ramp peak | #E2553B | highest points only |
| Canopy class | #3E7D4C | vegetation classification |
| Ground class | #B08A5E | bare-earth classification |
| Overlay | #E9EEF2 | measurement lines and text |

Rules: one colour mode on screen at a time, except during a deliberate transition; overlays are always neutral white;
the "find" may be highlighted with a single thin #E2553B contour, nothing more.

## 4. Type and on-screen text

- Overlay values and labels: Space Mono Regular 20-24 px, white at 90%, with units (m, deg, pts/m2).
- Section titles: Inter SemiBold 36 px caps with 0.06 em tracking, top-left, appearing with a 1 px rule.
- A small data panel bottom-left: point count, density, colour mode, updating live.
- Subtitles: Inter Medium 32 px, centred, bottom 10%, on a 70% black band.

## 5. Motion

- Sweeps travel at a steady rate; a full scene sweep takes 3-4 s, with points fading in over 6 frames behind the edge.
- Classification passes: points of one class fall away (drop 2-3 m and fade over 16 frames) in a sweep, never all at
  once.
- Colour mode changes wipe across the cloud along the height axis in 10-16 frames with softLand easing.
- Cross-section slab: the slab plane slides in, the rest of the cloud dims to 15%, then the slab rotates to face camera.
- Numbers count up only while the measuring line is drawing.
- Never moves: the ground itself; the cloud never wobbles, breathes or glitches.

## 6. Camera

- Slow orbit at 15-25 degrees elevation around the area of interest, about 6-8 degrees per second.
- Top-down orthographic for plans and measurements, cross-fading from perspective.
- Low glide just above the canopy points, then descending through them as they are removed.
- Lock to a side view for cross-sections; the profile reads left to right.
- Final pull-up to show the find in its full landscape context.

## 7. Music

Narrated; the score is drone-sparse at 70 bpm, mostly texture. A detuned pad holds an open fifth on D, a bell-like sine
voice pings at irregular intervals like returning pulses, a soft marimba enters as the one wooden, earthly timbre when
the bare ground appears, a low synth bass pulses quietly, glockenspiel sparkles for counts, and a single timpani stroke
marks the reveal. Harmony stays suspended until the find, then resolves to D major. Silence: the pad drops out while
the last canopy falls away.

## 8. Sound

- Laser ticks: very fine rapid ticks during sweeps, -32 dB.
- A ratchet click for each classification pass or tool change.
- A slow swell under the reveal, ending in a soft low impact.
- No wind, birds or forest ambience: the scan is silent data.

## 9. Signature moves

- The canopy dissolving class by class until the bare earth remains.
- Eye-dome-lit points that read as surfaces without ever becoming meshes.
- A cross-section slab that turns a landscape into one readable profile line.
- Height-ramp colour that makes subtle earthworks pop.
- A measuring line that draws while its value counts up.

## 10. Pitfalls

- Glow, bloom and cyan hologram colouring, which turns survey into sci-fi.
- Too few points; sparse clouds read as noise. Keep density visibly high.
- Random camera shakes or glitch effects.
- Claiming a real site's discovery; invent sites or use openly licensed data with credit.
- Too many overlays at once.

## 11. Building it

- three.js Points with a custom ShaderMaterial (round sprites, per-point attributes: class, intensity, height, reveal
  time); eye-dome lighting as a post pass reading the depth buffer.
- Generate terrain procedurally: a height field (layered noise) with an invented earthwork stamped in (a ring ditch,
  field banks), trees as clusters of points above it, buildings as point-sampled boxes.
- Open national LiDAR datasets under open licences can replace procedural terrain; credit the source.
- Animate reveal and classification through uniforms (sweep position, class visibility) so the GPU does the work.

## 12. Range

- Sample film: "Under the Beech Wood" (32 s, narrated). A scan sweep paints a dense invented beech forest in green
  points; the camera glides over it. The narrator explains that each pulse that reaches the ground is kept. Treetops
  fall away in a sweep, then the undergrowth; the colour wipes to a height ramp, and a perfect ring bank and ditch,
  "the Harrow Ring", emerges from the forest floor. A section slab cuts through it and the profile shows a 1.8 m bank.
- Heritage: hidden field systems, old roads and earthworks.
- Environment: river channel change, landslide scars, canopy height.
- Site surveys: a building or quarry measured for a plan.
- Infrastructure: power line clearance shown as distances to vegetation.

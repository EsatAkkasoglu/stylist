# Under the Microscope

> One continuous dive takes the viewer from a glass slide in the hand down to a single cell, and every reading on the way is measured live on the stained tissue.

## 1. Essence

A scientific instrument as the camera: brightfield and fluorescence micrographs, a turret that clicks at each
change of magnification, scale bars that jump as the view dives, and measurements that are made in front of
the viewer rather than claimed. The feeling is honest evidence and quiet wonder. It is not a sci-fi HUD (no
neon wireframes, no fake targeting, no scanning lasers) and not a glossy 3D bio-render (no floating shiny
blobs; everything is a plate seen through glass).

## 2. Materials and rendering

- Plates: procedural tissue or real micrographs. Procedural: Voronoi cells (jittered, relaxed twice) with a
  noise-warped membrane line, nuclei as soft ellipses with chromatin speckle, fibres as flow-field strokes.
  Each magnification level is its own plate with detail appropriate to that scale.
- Brightfield stain look: pale pink-violet background, eosin pink cytoplasm, haematoxylin purple nuclei;
  fluorescence look: black ground with cyan, green and magenta channels added.
- Optics: a circular vignette at low power that opens to full frame at high power; chromatic aberration of
  1 px at the edges; a slight field curvature blur outward; dust motes on the cover glass (fixed seed) that
  stay put while the specimen moves.
- Focus: depth of field simulated with a blur radius from a focal-plane value; a focal sweep moves a sharp
  band across the plate.
- Marks drawn on the glass: 2 px lines in the accent, circles drawn as arcs, scan fronts as a thin bright line
  with counted pixels lighting behind it.
- Instruments in frosted panels: background blur 12 px, white at 70 percent, 1 px light border.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Brightfield ground | #F2E6EC | slide background |
| Eosin | #E79BB5 | cytoplasm, fibres |
| Haematoxylin | #5B3C8C | nuclei, dense structure |
| Fluor black | #07090C | fluorescence ground |
| Fluor cyan | #3FD0E0 | first channel, nuclei in fluorescence |
| Fluor green | #7BE36A | second channel |
| Reading accent | #FFB020 | marks, measured numbers |
| Panel ink | #1F2329 | instrument text |

Rules: the specimen's colours come from the stain and are never recoloured for drama. The reading accent is
the only designed colour and appears only on marks and the numbers they produce.

## 4. Type and on-screen text

- Barlow Condensed Light for readings and the scale bar (40-72 px); Source Code Pro for instrument values and
  pixel counts (20 px); Barlow Regular for labels (22-34 px); Newsreader only for the title.
- Instruments in one frosted panel in a corner: scale bar with value, field of view, magnification with a small
  nosepiece glyph that turns a quarter on every change. Source credit in a small panel opposite.
- Readings in a frosted panel beside what they measure, joined by a leader: small label above, number large in
  the accent, method or raw counts below.
- Subtitles in a frosted strip at the bottom, Barlow Regular 36 px; split long lines into two cues.

## 5. Motion

- The camera is a similarity transform (zoom, roll, position) interpolated as a log spiral between keys, so every
  push is a true dive toward one point with roll built in. Ease softLand, 10-16 frames for short moves.
- During holds the view creeps 2-5 percent; never a frozen frame longer than a second.
- Magnification changes happen where the plates change, each with a breath of focus (blur in and out over
  8 frames), a turret click and the new magnification shown once, large.
- Marks arrive by being made: dimension lines grow from the centre, circles draw as arcs, scan fronts count
  pixels as the reading rolls up and lands with a small spring.
- Never moves: the specimen under its marks, the instrument panel positions.

## 6. Camera

- The dive (log zoom with roll): going to look for yourself; from the slide to the cell.
- Locked frame with a slow creep: evidence, a measurement being taken.
- Truck at one magnification: a second sample of the same thing, the counter-example.
- Pull back to frame two marks: comparison and verdict.
- Focal-plane sweep: arriving, depth inside one frame.
- The climb (reverse dive, scale bar jumping back): consequence, a return to the eye's scale.
Transitions are scale changes, trucks and focus; never cuts or crossfades between samples.

## 7. Music

Narrated, over minimal-pulse. Hard-mallet vibraphone in eighths and sixteenths as the pad, marimba ostinato as
the pulse, a glass-harmonica motif for discoveries (rising fourth, then a held fifth), glockenspiel on each
magnification change, soft synth bass, one timpani roll under the deepest level. 108 bpm, F sharp minor,
modulating to A major at the verdict. Layers are added one at a time with each magnification step and removed
in the climb back. Silence for one beat as the final reading lands.

## 8. Sound

- A precise turret click (metal, small) on each magnification change, and a soft fine-focus ratchet during
  focus breaths.
- Gentle UI clicks for readings landing and marks closing.
- A faint lab room tone (air handling, very low) under the instrument shots.
- Everything small and clean, 10-14 dB under the voice.

## 9. Signature moves

- The dive: from the slide in the hand to a cell in one camera, the turret clicking at each level.
- Counting the colour: draw a circle, a scan front crosses it, counted pixels light up and the share rolls to
  its value with raw counts beneath.
- Two circles, one verdict: measure one place, truck to another at the same scale, frame both, judge.
- The focal sweep and the ring: land, sweep focus, ring one structure and give its size.
- The climb back: pull out to the eye's scale with the scale bar jumping backwards.

## 10. Pitfalls

- Recolouring stains for drama, or neon sci-fi overlays: credibility gone.
- Cuts between magnifications; zooms that drift instead of diving toward a fixed point.
- Readings that appear without a measurement being shown; numbers with no units or method.
- Plates that reuse the same texture at every scale (a cell looking like a tissue looking like a slide).
- Busy instrument panels; more than one reading on screen at once.

## 11. Building it

- WebGL: each plate is a fragment shader (Voronoi cells, noise membranes, flow-field fibres) or a real image
  texture; a camera uniform holds the similarity transform, interpolated log-spirally between keys.
- Optics in a post pass: vignette radius tied to magnification, chromatic aberration, focal blur, dust layer.
- Measurement: count pixels in the stain mask inside a circle on the CPU at build time; animate the scan front
  and roll the number to the measured value.
- Real micrographs are welcome when public-domain or CC0 and credited; procedural plates also work.

## 12. Range

- Biomedicine: a biopsy from slide to the cells that changed.
- Materials science: porosity in a ceramic, measured on two samples.
- Skincare science: the layers of skin and how thick each one is.
- Food science: starch grains in raw and cooked potato.
- Classroom lesson: what a leaf looks like at 10x, 40x and 400x.

# Radar Sweep Documentary

> A rotating beam paints a dark field in fading green, and every return it finds becomes a clue in a slow, serious investigation.

## 1. Essence
The film looks through instruments: a radar scope, a ground-penetrating survey, a telescope survey plate.
Darkness is the default; knowledge arrives as light written by a sweep and fades unless it is confirmed.
The feeling is the night watch of a scientist: hushed, careful, awed by what was always there.
It is not a sci-fi HUD (no hexagons, no glowing cyan targeting, no fake data noise), and it is not a
true-crime thriller (no red alarms, no ticking clocks, no dramatised reconstructions of people).

## 2. Materials and rendering
- Scope face: circular or rectangular display with a dark glass surface; a faint graticule of range rings every
  1/5 radius, bearing ticks every 10 degrees, lines 1 px at 18 percent opacity.
- Sweep: a rotating radial line with a trailing wedge of 40 degrees whose alpha decays exponentially
  (half-life 0.8 s). Rotation 1 turn per 4 s.
- Returns: points or blobs written when the sweep passes, then decaying with the same half-life unless refreshed.
  Persistent features build up over several sweeps: draw into an accumulation buffer, multiply by 0.985 each frame.
- Survey data: ground-radar sections drawn as vertical slices of hyperbolic echo arcs, greyscale on dark.
- Terrain and objects (3D mode A): low-poly meshes rendered as wireframe or depth-shaded point clouds,
  lit only by the sweep colour, with fog to black at 60 percent of the view distance.
- Texture: faint film grain (0.025), slight phosphor bloom (radius 6 px, 0.3), and a 1 px chromatic offset
  only on the brightest returns.

## 3. Colour
| Role | Hex | Use |
|---|---|---|
| Night | #05080A | background |
| Deep slate | #0E1A1F | panels, ground plane |
| Sweep green | #5CE1A0 | sweep line, fresh returns |
| Decay green | #1E6B4D | fading returns |
| Bone | #D8D2C2 | labels, confirmed features |
| Signal amber | #F2A541 | the one anomaly the story is about |
| Star white | #F4F7FA | astronomy points |
Rules: green means measured, amber means it matters, bone means confirmed. No red. Keep 80 percent of the frame dark.

## 4. Type and on-screen text
- Labels: Source Code Pro 22 to 28 px, upper case, letter-spaced 6 percent, bone colour, with a thin leader line
  to the feature. Coordinates and depths in the same face: `DEPTH 1.4 M`, `BEARING 212`.
- Titles: Barlow Condensed Medium, 72 to 96 px, bone, set left with generous margin.
- Subtitles: Source Sans 3 34 px, bone at 90 percent, bottom centre, no box, one or two lines.
- Labels type on at 30 characters per second after the sweep finds the feature, never before.

## 5. Motion
- Everything is slow and measured. Moves take 10 to 16 frames to start and settle with a soft landing.
- The sweep is the clock: cut or reveal on a sweep pass, not between.
- Wipe reveals follow the sweep line; a new reading slides in from the side over 14 frames.
- Holds of 2 to 3 s on a returning feature let the viewer see it build up.
- Data never animates faster than an instrument could plausibly record it.
- What never moves: graticules and labels once placed (they ride with the world, not with the camera).

## 6. Camera
- Slow dolly with fixed orientation across a site: the survey line itself.
- Low camera near the ground with a slow push: scale and quiet.
- Side medium with a slow orbit around a reconstructed object: understanding its shape.
- Handheld close-up (a 2 px breathing drift) on the instrument display: the human in the loop.
- Overhead or space view drifting around a globe: where this sits in the world.
- Interior hold, then a fast lateral track to the next reading: a change of evidence.
- Pull back and up at the end: the find within the whole landscape.

## 7. Music
Narrated; the score is a held drone with almost no melody. 60 BPM feel, often unmetered.
- Pad: low cellos sustained in open fifths, D or C, very slow swells (6 to 8 s).
- Lead: bowed vibraphone tones, one at a time, ringing out.
- Pulse: soft struck vibraphone every other bar, like a sonar ping in pitch.
- Sparkle: glockenspiel only for stars or the moment of discovery.
- Silence for the reveal: let the sweep sound carry it, then bring the cellos back a fifth higher.

## 8. Sound
- Ambience: a low room hum of equipment and wind outside. The sweep has a soft tick on each pass.
- Mechanical: a metallic click of an instrument switch, a hard drive seek, a cart wheel on gravel.
- Beep: a short pure tone (880 Hz, 60 ms) when a return is confirmed. A bell tone for the final discovery.
- Everything sits low: effects at -26 LUFS, voice at -16 LUFS.

## 9. Signature moves
1. A buried shape appears only after several sweeps, building up from faint dots to a clear outline.
2. The amber anomaly: one return that does not fade when everything else does.
3. A survey slice turns into a 3D reconstruction, echo arcs lifting into a point cloud.
4. Cut on the sweep: the line passes and leaves a different place behind it.
5. The final pull back from the find to a dark landscape lit only by one fading green ring.

## 10. Pitfalls
- Busy HUD dressing: too many numbers, blinking boxes, fake scrolling data.
- Bright full-frame colour, or red for danger.
- Speculative reconstructions shown as if measured; always label a reconstruction as one.
- A fast edit. This style earns trust by waiting.
- Lens flares and glossy bloom that look like a game.

## 11. Building it
- three.js for terrain and objects (mode A: 3D objects inside a 2D instrument frame) with a custom
  material that lights fragments only near the sweep angle; a 2D canvas overlay for graticule, labels and decay.
- Decay: render returns into a float render target and fade it every frame.
- Terrain: procedural heightfield from noise; buried features as simple meshes (rings, walls, hulls).
- Optional CC0 assets: public-domain elevation tiles from national survey agencies, public-domain space-agency starfields.

## 12. Range
- History of engineering: a sunken ship's hull mapped by sonar sweeps.
- Archaeology: a lost wall line found by ground radar and reconstructed.
- Astronomy: a survey that finds one moving point among fixed stars.
- Infrastructure: a pipe network found under a city street.
- Climate: ice thickness profiled by an aircraft radar line.

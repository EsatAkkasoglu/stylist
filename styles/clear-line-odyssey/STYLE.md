# Clear-Line Desert Odyssey

> Two travellers ride a six-legged walking machine across a pastel desert of giant fossils, all drawn in one even ink line.

## 1. Essence
A science-fiction comic-album landscape: one unvarying ink line around every shape, flat pastel colour fields
with no hatching and no gradients, enormous alien vistas and tiny human figures. Clarity is the whole aesthetic:
every object reads instantly, depth comes from overlap and colour value, not from shading. The feeling is quiet
wonder and long distance. It is not a single-line drawing (many closed shapes, fully coloured), and it is not a
comic-history page (no panels, no captions, no gutters; this is one continuous world). Do not imitate any known
comic hero, vehicle, city or world; every design here is invented.

## 2. Materials and rendering
- Line: uniform 3 px at 1080p for everything near and mid; 2 px for far; never tapered, never broken, round joins
  and caps, colour dark ink not black. Line weight does not change with zoom (scale stroke inversely).
- Fills: flat solid colour per shape. Shadows, when used, are a single flat darker shape with its own outline-free
  edge (a cast shadow is a flat violet shape on the sand), never a gradient.
- Depth: 5 to 7 parallax layers; far layers lighter and cooler, lines thinner. Atmospheric fade by mixing the fill
  towards the sky colour by 15 percent per layer.
- Sky: one flat colour, maybe a second flat band at the horizon; moons as flat discs with a single crescent shape.
- Forms: long horizontal dunes, enormous fossil arches (ribs, skulls, vertebrae) with smooth simplified curves,
  pale towers with rounded domes on the horizon.
- Walking machine: a boxy cabin on six long jointed legs, each leg 3 segments, simple pin joints drawn as circles.
- Figures: about 1/7 of the machine height; long coats, scarves, round goggles, no faces in detail (dots and a line).

## 3. Colour
| Role | Hex | Use |
|---|---|---|
| Sky pink | #F2C4C0 | flat sky |
| Horizon peach | #F6DCC0 | horizon band |
| Sand | #EBCF9E | near dunes (far dunes #E9D6C4) |
| Bone | #F4EEDD | fossils, towers |
| Shadow violet | #A58CB3 | flat cast shadows |
| Coat teal | #3E8C8A | travellers' coats |
| Machine rust | #C46A44 | the walker's cabin |
| Ink | #2B2530 | all lines |
Rules: pastel ground, two saturated accents (teal and rust) reserved for the travellers and their machine, so the
eye always finds them. Storm sand is the sand colour darkened by 20 percent, flat.

## 4. Type and on-screen text
- Art piece: no subtitles. A title at the end in Righteous (OFL) or Patrick Hand set in ink colour, small, on the
  sky, like an album cover title. One line.

## 5. Motion
- Slow parallax pans; layers move at ratios 0.05 to 1.0. The world is huge, so movement is slow.
- The walker gait: 6 legs in two tripods alternating, a full cycle every 1.6 s, body bobbing 4 px; legs animated
  with simple inverse kinematics on a ground line. Animate on 1s for smoothness, but keep lines crisp.
- Coats and scarves flap with 3 drawn positions on 2s.
- Sandstorm: a flat wall of darker sand rising from the horizon over 3 s, with flat curling shapes at its edge and
  streaks of 3 px lines crossing the frame; it swallows layers from the back.
- Clearing: storm layers slide away to the right over 4 s, revealing new layers behind.
- What never moves: the sky colour (except in the storm), the line weight.

## 6. Camera
- Long lateral pan over the dunes: the journey, scale.
- Low wide with the walker silhouetted on a ridge: arrival.
- Medium on the travellers in the cabin: their calm.
- Push in under the skull's arch: shelter.
- Slow pull back and up after the storm: the towers and two moons revealed.
All moves 4 to 8 s, ease in-out, and no handheld; the camera is a steady observer.

## 7. Music
Art piece; warm, spacious and a little hypnotic. D Mixolydian in 7/8 at 88 BPM (grouped 2+2+3).
- Lead: slide electric guitar, long bends. Counter: vibraphone answering phrases.
- Pad: soft organ drawbars and breathy flute pads like desert wind. Pulse: electric-piano-like chords played on
  piano with soft attack, on the 2+2+3 grouping.
- Bass: electric bass, round, on the group accents. Sparkle: glockenspiel for the moons.
- The storm: the band drops to pad and wind; the full groove returns as the sky clears.

## 8. Sound
- Desert wind ambience, low and steady; rising roar for the storm, then near silence in shelter.
- Walker footsteps: soft mechanical thuds and joint creaks on each tripod step.
- Sand hiss in the storm, a single bone creak under the skull.
- Effects at -24 LUFS; the music leads.

## 9. Signature moves
1. A long lateral pan across dunes shaped like rib cages, with the tiny walker crossing them.
2. A flat-coloured sandstorm wall swallowing the parallax layers one by one.
3. Shelter under a giant fossil skull, the storm streaking past the eye sockets.
4. The clearing that reveals pale towers and two moons in a flat pink sky.
5. Even line weight at every scale, so the world feels drawn by one patient hand.

## 10. Pitfalls
- Hatching, gradients, or tapered brush lines: they break the clear-line rule.
- Black outlines and saturated primaries everywhere; keep pastel ground and two accents.
- Copying known comic characters, vehicles or worlds; invent everything.
- Too much detail: clear-line art is simplified, every shape purposeful.
- Fast cuts or busy camera; the vastness needs time.

## 11. Building it
- 2D canvas with vector paths: each layer a list of closed shapes (fill then stroke), drawn with `lineJoin` and
  `lineCap` round and `lineWidth` divided by the layer's scale.
- The walker as a small skeleton (body, 6 legs x 3 segments) solved with 2-bone IK per leg against the dune line.
- Procedural dunes from low-frequency noise; fossils authored as hand-made Bezier shapes.
- No external assets; OFL fonts, self-hosted.

## 12. Range
- World-building film for a novel or game setting.
- Travel or adventure brand mood film.
- Album visual: a looping journey across the cover world.
- Game art reveal: the first look at a new region.
- Children's science-fiction story opening.

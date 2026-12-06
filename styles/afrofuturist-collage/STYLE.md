# Afrofuturist Collage

> A girl braids a star map into her hair, and her patterned city lifts into orbit, cut from textiles, chrome and cosmos.

## 1. Essence
A forward-looking collage: bold patterned grounds, cut-out portrait figures, metallic foil, deep star fields and
geometric architecture, assembled with visible scissor edges and moving to a cross-rhythm. It draws on
Afrofuturism as an art and music movement and on contemporary studio portraiture with patterned backdrops.
The feeling is euphoric and proud: the future as something made by hand. It is not a vintage engraving collage
(no archival paper, no sepia, no looking back), and it is not a sci-fi render (no glossy 3D spaceships, no HUDs).
Respect: invent every pattern from geometry; do not reproduce kente, adinkra or other specific traditional symbols
that carry meaning or protection; draw people with dignity and specific, original features; avoid imagery of
any fictional nation from a well-known film and any named musician's iconography.

## 2. Materials and rendering
- Grounds: full-frame repeating patterns generated in code: concentric diamonds, stepped triangles, interlocking
  zigzags, dot grids, checker with offset rows. 2 to 3 colours each, pattern scale 40 to 120 px.
- Cut-out edges: every piece has an irregular scissor or torn edge (noise-displaced outline, amplitude 2 to 5 px),
  a 2 px white paper margin on torn edges with a fibrous inner line, and a hard drop shadow (6 px offset, no blur,
  30 percent black) for a stacked-paper feel.
- Portrait: the girl is an original flat illustration: skin as 2 to 3 flat tones, hair as a dark mass that becomes
  braids drawn as chains of beads; braids end in small bright dots that become stars.
- Foil: a shader for metallic gold and silver pieces: base colour plus a moving specular band driven by a
  normal map of crinkles (Voronoi noise) and the camera or tilt angle; glints are 4-point stars of 6 frames.
- Cosmos: a star field (procedural or public-domain space imagery) cut into shapes, as if printed on paper.
- Architecture: geometric towers, domes and stepped buildings, each wrapped in its own pattern.
- Halftone: optional coarse halftone on the space imagery to tie it to print.

## 3. Colour
| Role | Hex | Use |
|---|---|---|
| Night indigo | #1B1340 | space, deep ground |
| Saffron | #F2A900 | pattern accent, sun |
| Magenta | #D6336C | pattern accent, energy |
| Malachite | #1F8A70 | pattern ground, plants |
| Terracotta | #C4572B | buildings, earth |
| Cream | #F4E9D2 | paper margins, light |
| Gold foil | #D9B45A | foil pieces (shader adds highlights) |
| Silver foil | #C9CED6 | chrome pieces |
Rules: patterns use 2 to 3 palette colours each, never all at once. Gold and silver are materials, not flat colours.
Skin tones are painted with care from warm browns (#5A3825 to #A26B47), never as flat brown.

## 4. Type and on-screen text
- Music-led: minimal text. A title at the end in Unbounded Bold or Syne ExtraBold, cream or gold foil, set in
  a cut-paper shape. Credits small in Syne.
- Any lyric or chant line appears as cut-out letters glued on beat, one word per beat.

## 5. Motion
- Collage motion: pieces slide in on straight paths and stop with a 2 frame overshoot; rotations of up to 6 degrees.
- Patterns scroll slowly inside their shapes (10 to 30 px per second) so grounds feel alive.
- Everything locks to the beat at 112 BPM: entries on the quarter, foil glints on the off-beat, and the
  3-against-2 cross-rhythm shown by two groups of pieces moving at different subdivisions.
- Braids: dots appear along the braid one per eighth note, then lines join them into a constellation.
- Lift-off: the city rises as one collage block, 8 px shake, then smooth acceleration over 4 s.
- Stop-motion feel: shapes animate on 2s (12 fps) while the camera moves on 1s.

## 6. Camera
- Locked studio frame with the patterned backdrop: portrait, presence.
- Slow push into the braids: the star map forming.
- Pull back as buildings slide up around her: the city.
- Tilt up following the lift-off: ascent.
- Wide orbit view: the city ship among the stars, then the ring.
Moves 2 to 4 bars long, eased, starting on a downbeat.

## 7. Music
Music-led; a euphoric groove with a cross-rhythm. F minor pentatonic, 4/4 at 112 BPM, 3-against-2.
- Lead: harp ostinato in a kora-like pattern (fast plucked broken chords). Counter: balafon answers.
- Pad: violas sustained, warm, as a wordless choir stand-in. Pulse: frame drum in the talking-drum role, pitch
  bends played by hand.
- Bass: electric bass, syncopated. Sparkle: kalimba on star dots.
- A breakdown of 2 bars with only harp and drum before lift-off, then the full band.

## 8. Sound
- Paper and scissor snips for cut-outs; a foil crinkle for metallic pieces.
- A deep riser under the lift-off, then a single chime as the ring closes.
- Effects at -22 LUFS; the music carries the film.

## 9. Signature moves
1. Braid beads becoming star-chart dots that connect into a constellation.
2. Patterned buildings sliding up in rhythm, each a different geometric textile.
3. Foil glints sweeping across gold pieces on the off-beat.
4. The whole city lifting off as one collage ship, its paper margins catching the light.
5. A final patterned ring around a planet, cut from the same textiles as the city.

## 10. Pitfalls
- Copying sacred or protected symbols; invent geometric patterns.
- Stereotyped figures, tribal cliches, or "safari" imagery.
- Glossy 3D renders or chrome without the paper cut-out edge; everything is collage.
- Too many patterns touching without a calm ground; use indigo space as a rest.
- Muddy colour: keep patterns crisp and saturated.

## 11. Building it
- 2D canvas: each piece is a path with a pattern fill (`createPattern` from a generated tile), a torn edge
  (displaced path) and a hard shadow.
- Foil: a small WebGL pass per foil piece, or a canvas gradient band moved by time and tilt.
- Star fields: procedural, or public-domain space-agency images (check each image's credit line).
- Fonts: Unbounded, Syne (OFL), self-hosted.
- Where possible, involve African creatives as collaborators and credit them.

## 12. Range
- Music video: a track's verses as chapters of a patterned city.
- Festival or culture ident: the event name cut from patterns.
- Tech-for-good campaign: a community building its future.
- Art short: one portrait and one transformation.
- Museum or exhibition trailer on futurism in art and music.

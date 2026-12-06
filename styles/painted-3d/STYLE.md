# Painted 3D

> Two sisters cross a lantern market on a canal at dusk, modelled in 3D but painted stroke by stroke, with light laid down like oil.

## 1. Essence
A real 3D world with volume, depth and a moving camera, whose every surface is covered in visible brush strokes
that follow the form, and whose effects (sparks, smoke, ripples) are hand-keyed 2D drawings on top.
The feeling is tender and warm: a painting you can walk into. It is not a flat impasto painting (that is 2D with no
camera depth), and it is not a stylised game render (no clean toon outlines, no metallic tech-punk dressing, no
neon signage, no gadgets). Keep the world handmade: wood, paper, cloth, water and fire.

## 2. Materials and rendering
- Geometry: simple, chunky forms (low to mid poly, bevelled), proportions slightly exaggerated, figures with
  large hands and heads at 1:6.
- Painterly shading: a stylised two-to-three band diffuse ramp with soft transitions, plus a warm rim light.
- Brush stamps: in screen space, place oriented brush-stroke stamps (elongated, 12 to 40 px long) aligned to a
  flow field from surface normals or a structure tensor of the shaded image; stamp colour sampled from the
  shaded render. Larger stamps for far surfaces, smaller near the face and hands.
- Filter: a Kuwahara-style (anisotropic) filter of radius 6 to 10 px before stamping to merge colours into patches.
- Temporal coherence: anchor stamps to object-space points so strokes move with surfaces, re-seed slowly; never
  let strokes swim across a still surface.
- Canvas: a fine linen weave texture multiplied at 6 percent; stroke edges show bristle streaks.
- 2D FX layer: sparks, lantern glow halos, smoke curls and water ripples drawn as hand-keyed vector shapes,
  animated on 2s (12 fps), coloured from the palette, slightly overlapping their 3D sources.
- Lighting: a dusk HDRI for ambient; lantern point lights (warm, small radius, strong falloff) do most of the work.

## 3. Colour
| Role | Hex | Use |
|---|---|---|
| Dusk violet | #3B2E4F | sky top, deep shadows |
| Canal teal | #24494F | water, cool shadow |
| Twilight rose | #C77A7A | sky horizon, skin shadow |
| Lantern gold | #F2B544 | lantern light, sparks |
| Ember orange | #E0702F | flame cores, warm rim |
| Linen | #EBDFC8 | highlights, paper lanterns |
| Moss | #5E6B3E | plants, boat paint |
Rules: shadows go cool (violet, teal), light goes warm (gold, ember). Pure black and pure white never appear.
Every lit surface keeps at least two hues mixed in its strokes.

## 4. Type and on-screen text
- Art piece: no subtitles, no labels. If a title is needed, Cormorant Garamond Medium, linen colour, small, at
  the end over the canvas frame, painted on with a brush-reveal mask.
- The last frame may carry a small signature-like title in the lower right corner of the painted canvas.

## 5. Motion
- The camera glides; motion is calm and continuous. 24 fps for 3D, 2D FX on 2s.
- Character animation is restrained and weighted: a reach takes 14 to 18 frames, with a 4 frame hold at the apex.
- Lantern ignition: each flame is a 2D drawing that blooms over 8 frames; neighbours follow at 6 frame intervals.
- Ripples: concentric painted rings, 3 to 5, expanding over 1.2 s, broken into strokes.
- Paint-in: areas of the background start as loose underpainting (big flat stamps) and refine to full detail as
  the camera reaches them, over 1 to 2 s.
- What never moves: stroke textures on still objects.

## 6. Camera
- Slow glide behind characters on the water: companionship, journey.
- Low over the water surface, lanterns passing overhead: wonder.
- Close on hands: the drop, the catch.
- Crane up to see the market canal from above: the whole festival.
- Pull back to reveal the frame as a canvas on an easel: the story becomes a painting.
Moves are 3 to 6 s long, ease in and out, no cuts mid-move.

## 7. Music
Art piece; tender solo cello leads. D Dorian, 5/4 at 80 BPM.
- Lead: solo cello, a singing melody with slides. Counter: violas answering in the second half.
- Pad: low violins sustained, very soft. Pulse: a hang-drum-like pattern played on kalimba with long reverb.
- Bass: contrabass on the downbeats of each 5/4 bar. Sparkle: celesta on lantern ignitions.
- Silence for the drop of the lantern (one bar), the full phrase returns on the catch.

## 8. Sound
- Canal water lapping, a wooden oar creak, distant market murmur (no clear words).
- Lantern flame catching: a soft paper rustle and a small puff.
- A water plop for the drop; a soft cloth rustle for the catch.
- Effects at -24 LUFS, intimate and dry; music carries the film.

## 9. Signature moves
1. Lanterns igniting one after another along the canal, each a 2D bloom on a 3D street.
2. A ripple drawn in painted strokes spreading across a 3D water surface.
3. The background painting itself in from loose underpainting as the camera arrives.
4. A warm rim light breaking into gold strokes along a character's cheek and hair.
5. The final freeze where the camera pulls out and the scene becomes a canvas on an easel.

## 10. Pitfalls
- Swimming strokes (screen-space noise that crawls over still objects).
- Toon outlines, plastic speculars or physically accurate render look under a thin filter.
- Tech-punk vocabulary: neon, metal implants, goggles, industrial pipes, graffiti.
- Over-detailed models that fight the brush; keep forms simple.
- Cold or grey palette; the light must be warm.

## 11. Building it
- three.js scene rendered to a target, then a painterly post pipeline: Kuwahara-style filter, flow field from the
  structure tensor, then instanced brush-stamp quads sampling the filtered colour; stamps seeded in object space.
- A 2D canvas FX layer on top for ripples, sparks and glows, keyed by hand in code.
- Assets: CC0 low-poly boats and market props (Quaternius packs), a dusk HDRI from Poly Haven; brush stamps
  generated procedurally (elongated noise ellipses with bristle streaks).

## 12. Range
- Art short or gallery loop: a single moment in a painted world.
- Game cinematic: an opening of a cozy adventure game.
- Music video interlude: a verse played over a painted journey.
- Picture-book adaptation: a children's story told in painted 3D.
- Festival ident: lights and water for a cultural event.

# Glass Product Render

> A clear, precise object floats in a dark studio while light travels through it, bends in it and spills out of it
> as moving colour.

## 1. Essence

A premium studio render where transparency is the story: you see the inside of the product, light passes through
its glass and resin, and every part is shown honestly. The feeling is calm precision and a little awe at clean
engineering. The camera always drifts; the object always floats.

It is not a white-background e-commerce turntable (no flat lighting, no seamless white) and not a neon cyberpunk
render (no glowing circuits everywhere, no fog-and-laser clutter). Light is controlled and sparse.

## 2. Materials and rendering

- three.js with physically based materials: `MeshPhysicalMaterial` with transmission 1, thickness 0.5-3, ior 1.45-1.52,
  roughness 0-0.08 for clear glass; roughness 0.35-0.6 for frosted parts; small dispersion where supported.
- Inner parts: brushed aluminium (metalness 1, roughness 0.3, anisotropic streaks), matte ceramic, soft-touch black.
- Studio: an infinite dark floor with a 0.6 roughness reflection, fading to black at 6 m.
- Lighting: one large soft key from above-back (area light), a thin rim strip light behind, and a moving sweep
  light (narrow rect light) that crosses the object to reveal edges. Environment map: a dim studio HDRI (CC0).
- Caustics faked with an animated light-cookie texture projected on the floor under the object.
- Post: ACES tone mapping, bloom only on speculars (threshold 0.9), subtle chromatic aberration at the frame edge,
  2 % film grain.

## 3. Colour

| Role | Hex |
|---|---|
| Studio black | `#07080B` |
| Floor grey | `#1A1D22` |
| Glass edge highlight | `#DDE6F0` |
| Accent light (energy inside) | `#5FD3F3` |
| Warm spill (second accent) | `#FFB36B` |
| Title white | `#F5F7FA` |

Rules: the frame is 80 % near-black. Only one accent colour is lit at a time; the warm spill appears only at the
climax. Colour comes from light, never from painted surfaces.

## 4. Type and on-screen text

- Inter Tight (OFL). Titles weight 200, 100-140 px, tracking +0.2 em, centred in the upper third, with a diagonal
  glint passing across them in sync with the sweep light. Kickers in tracked caps, 18-20 px.
- The product name and line are title cards in negative space, never subtitles.
- If there is a voice, subtitles sit on a frosted-glass bar: a rounded rectangle filled with the blurred live frame,
  a thin top highlight, Inter Tight 300, 40 px, near-white.

## 5. Motion

- 24 fps on ones. Camera orbits ease-in-out over 3-6 s; parts ease out into a float.
- Exploded view: parts spread along one axis to about twice the product size with small deterministic tilts; long
  ease-out apart (18 frames), a drifting hover (1-2 s), a short ease-in snap back (6 frames) on a downbeat.
- Lids hinge at the back; objects lift tilted toward camera, then settle upright.
- Frost to clear: roughness and tint animate to zero over 1 s and the inside appears.
- Never moves: the floor, the key light. Never handheld; at most 2 frames of micro-shake on an impact.

## 6. Camera

- Sweep over a dark object with a slow push: contour before content.
- Slow high three-quarter orbit: the whole object in one move.
- Macro rack focus from the shell to the part inside: nothing to hide.
- Exploded view at about 40 degrees to the axis, orbiting: technical beauty.
- Straight-on front with a slight push for the name; slow pull back into negative space for a claim.

## 7. Music

Promo format; a minimal electronic score carries it. Sine-bell lead with long release, glassy sparkle pad on top,
a warm string-machine pad under, a round sub-bass, soft machine kicks and a tight snare from the second phrase.
Never piano and strings. 96 bpm (15 frames per beat at 24 fps), F major with suspended chords. Arc: a single
sustained bell over darkness, the pulse arrives with the first sweep, a full bar of silence before the snap back,
then the hit with the warm spill and the title.

## 8. Sound

Crystal chimes on light events, a fine tick when a part locks, a low drone riser into the exploded view, one deep
soft impact on the snap. Effects are clean, close and dry with short reverb tails; no whooshes on camera moves.

## 9. Signature moves

- Transparency: rack focus from the outer glass to the working part within.
- Lensing: a thick dome magnifies and bends what is behind it as the camera passes.
- Dispersion: the sweep light crossing a thick edge breaks into a moving spectrum.
- Light that travels inside: energy runs as light through internal channels.
- Caustic ring: an internal pulse becomes a ring of light spreading across the floor.

## 10. Pitfalls

- Glass with no thickness or no refraction looks like grey plastic.
- Too many lights flatten the transparency; keep the studio dark.
- Bloom on everything reads as cheap.
- A static camera or a spinning turntable at constant speed.
- Fake product claims on screen; keep text to name, one line and invented figures marked as illustrative.

## 11. Building it

three.js scene: the product built from simple modelled parts (lathe and extrude geometry, or a CC0 glTF), physical
materials, area lights, and an `EffectComposer` with bloom and grain. Sweep light animated on a timeline; caustic
cookie is a scrolling noise texture. Render at 24 fps with deterministic time. CC0 HDRIs from a public HDRI library.

Demo film, "Clear Through" (25 s, promo): an invented glass speaker called Orrin rests in darkness; a sweep light
finds its edges; frost clears to show the driver inside; parts float apart and hover; on the downbeat they snap
back and a ring of light spreads across the floor; title "ORRIN" with the line "Sound you can see".

## 12. Range

- Consumer tech launches: earbuds, lamps, chargers, watches.
- Beauty and fragrance: bottles, droppers, refills.
- Kitchen tools and filters where the inside matters.
- Scientific instruments for a lab or school.
- Event openers with an object as the emblem.

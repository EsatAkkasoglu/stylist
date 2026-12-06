# Liquid Chrome

> A fragrance bottle melts into liquid silver, flows into letters and cools into brushed steel.

## 1. Essence

Metal as the subject: mirror chrome, molten silver, brushed steel and iridescent titanium, all in a black studio void.
Shapes are fluid and blobby while liquid, then harden into crisp machined forms; the transformation itself is the
spectacle. The single feeling: cool, sensual luxury.

It is not glass product rendering (transparent refraction, studio tech objects) and not a dark keynote reveal (hero
product on black with slow rim light, no transformation). Here the material changes state, and every surface reflects.

## 2. Materials and rendering

- Mirror chrome: metalness 1.0, roughness 0.02-0.06, base colour near white; its look comes entirely from the
  environment, so the HDRI is the lighting design.
- Liquid silver: same metal with roughness 0.05 and a surface built from metaballs (SDF smooth union, k = 0.3-0.6),
  wobbling with low-frequency noise; droplets split and merge.
- Brushed steel: roughness 0.25-0.35 with anisotropy 0.7 along one direction, fine directional streak normal map.
- Iridescent titanium: thin-film interference (film thickness 300-700 nm) that shifts gold-violet-teal with viewing
  angle; used as a passing sheen, not a permanent finish.
- Environment: a studio HDRI with two long softboxes and a strip light, rotated slowly to move highlights; background
  rendered black, the HDRI used only for reflections.
- Floor: an optional black mirror floor with 30% reflection and a quick fade.
- Bubble lettering: letters as inflated rounded volumes (SDF text with rounding radius 15-20% of stroke) in chrome.
- Post: subtle bloom on highlights (threshold 0.9), chromatic edge fringe 0.5 px, film grain 2%.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Void | #050506 | background |
| Chrome highlight | #F4F6F8 | specular peaks |
| Chrome mid | #8E959C | reflected mid-tones |
| Chrome shadow | #1C1F23 | reflected darks |
| Steel | #A9AEB3 | brushed steel base |
| Thin-film gold | #D9B45A | iridescent sheen band |
| Thin-film violet | #7A5BC7 | iridescent sheen band |
| Thin-film teal | #3FB3A8 | iridescent sheen band |

Rules: the frame is monochrome until the iridescent pass; colour only ever appears as reflection or thin-film, never
as paint; keep one bright highlight streak dominant per shot.

## 4. Type and on-screen text

- The brand word is the hero object, built in 3D chrome; any flat type is secondary.
- Supporting text: Syne Medium or Outfit Light 28-36 px, wide tracking 0.2 em, caps, soft white at 80%, placed with a lot
  of black around it.
- One line maximum per card ("EAU DE PARFUM", "AVAILABLE NOW"); appears with a 12-frame fade, no motion.
- No subtitles in the promo format; if voice is added, captions in Outfit Light 30 px bottom centre.

## 5. Motion

- Liquid: slow and heavy, viscosity high; drops fall with gravity then slow on contact; blobs settle with damped
  wobble (2-3 oscillations, 0.6 s).
- Melts: a solid form loses its edges over 1-1.5 s, sagging from the top, then flows sideways as a single stream.
- Cooling: liquid to brushed steel over 20-30 frames: roughness and anisotropy ramp up, the wobble freezes to zero,
  edges sharpen.
- The iridescent sheen travels across a surface as a band in 30-40 frames.
- Cuts land on the beat; many shots are continuous.
- Never moves: the void. No particles or dust.

## 6. Camera

- Slow macro dolly very close to the surface, catching highlight streaks rolling over curves.
- A locked frontal shot for the droplet splash, then a slow crane up as the pool rises.
- An orbit of 30-60 degrees around the cooled letters to sweep the reflections.
- Final frontal hero frame, letters centred, slight push-in over 3 s.

## 7. Music

Promo; music carries the film. Electronic at 100 bpm in 4/4, F-sharp minor: a deep sub bass on the root, metallic
percussion (glass hits and closed hi-hat ticks), a granular shimmer pad, and a sliding three-note lead (C-sharp, D, F-sharp
with portamento) played by a synth saw voice, doubled softly by bowed vibraphone. Harmony: i - VI - III - VII. Arc:
sparse drops for the droplet, the beat enters with the melt, a breakdown for the cooling, a full hit for the hero
frame. Silence: one beat before the droplet hits the pool.

## 8. Sound

- A single deep liquid drip and splash, close and full (-16 dB).
- Viscous pours and glossy stretching sounds during the melt, -24 dB.
- A metallic tick and a faint ring as the metal cools and hardens.
- A soft high shimmer as the iridescent band passes.

## 9. Signature moves

- A solid object melting into a stream that writes a word.
- Liquid metal freezing into brushed steel on screen.
- Highlight streaks rolling across chrome as the light rig turns.
- An iridescent sheen sweeping across cold steel.
- A droplet splash rising into a new form.

## 10. Pitfalls

- A grey, flat environment: chrome needs strong contrast in its reflections or it looks like plastic.
- Copying real bottle shapes or real brand names; design an original bottle.
- Too fast, splashy motion that feels cheap; liquid metal is heavy.
- Rainbow colours everywhere instead of a single thin-film pass.
- Visible marching-cubes faceting or low-resolution SDF banding.

## 11. Building it

- three.js: SDF raymarching in a full-screen fragment shader for the liquid phases (smooth-union metaballs, SDF text),
  with reflection lookups into a prefiltered environment map; switch to meshes (MarchingCubes or extruded text with
  bevel) for brushed-steel phases.
- MeshPhysicalMaterial for steel (anisotropy) and the thin-film pass (iridescence, iridescenceThicknessRange).
- Assets: Poly Haven studio HDRIs (CC0) for reflections.
- Keep shots short and render at high sample counts for clean highlights.

## 12. Range

- Sample film: "ONDRELLE" (22 s, promo). A black void. A chrome droplet falls in silence and splashes into a pool that
  rises into an original faceted bottle. The bottle melts from the top and flows across the floor as one stream that
  writes the invented name "ONDRELLE" in bubble letters. The letters cool from liquid to brushed steel, edges
  sharpening, and an iridescent sheen passes across them on the final hit.
- Fragrance and cosmetics launches.
- Fashion and jewellery: a logo or monogram poured in silver.
- Single covers and album art loops.
- Watch or accessory reveals where metal finish matters.

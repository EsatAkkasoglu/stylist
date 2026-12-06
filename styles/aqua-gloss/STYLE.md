# Aqua Gloss

> One water drop falls from a glossy cloud through shining bubbles, over green hills and down a bright stream into a glass, in the sunny, shiny optimism of mid-2000s screens.

## 1. Essence

The bright, glassy look of mid-2000s interfaces and adverts, now loved again as nostalgia: aqua gradients,
jelly-like glossy buttons with a white highlight across the top, translucent bubbles, lens flares, green
rolling fields under a perfect blue sky, fish and leaves as shiny icons, rounded type. The feeling is clean,
buoyant optimism, as if technology and nature were the same friendly thing. It is not a studio product render
(no dark sweep, no moody rim light; everything is daylight and sky) and not modern flat design (nothing is
flat: every shape has gloss, depth and a reflection). No operating-system logos, default wallpapers or real
brands: invent everything.

## 2. Materials and rendering

- three.js with physical materials. Gloss icons: MeshPhysicalMaterial with clearcoat 1.0, roughness 0.1,
  a vertical gradient base, and a separate white highlight shape (a rounded crescent covering the top 45
  percent at 70 percent opacity) floating just in front.
- Bubbles: spheres with transmission 1.0, IOR 1.33, thickness 0.2, iridescence 0.6 (thin-film 300-600 nm),
  a bright specular dot and a rim highlight; they refract the hills behind them.
- Water: the drop is a stretched sphere (teardrop on fall, squashed on landing) with transmission and a
  caustic sparkle; the stream is a ribbon mesh with scrolling normal map and bright speculars.
- Landscape: smooth rolling hills (low-frequency noise, very soft), saturated grass with a bright rim where it
  meets the sky, a few round trees; sky from a clear-day HDRI, plus soft white puffy clouds with a glossy top.
- Post: bloom (threshold 0.8, strength 0.6), anamorphic lens-flare sprites on the sun and big highlights,
  slight chromatic fringe on flares only, a reflective floor under the final glass.
- Everything has a reflection: icons and the glass sit on a mirror floor that fades out over 20 percent height.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Sky top | #1E8FE1 | upper sky, gradient start |
| Sky light | #9FDCFF | horizon, gradient end |
| Aqua | #2DD4E6 | water, buttons, glass tint |
| Grass | #6CCB2D | hills |
| Lime highlight | #C8F25A | grass rims, leaf icons |
| Cloud white | #FFFFFF | clouds, highlights, bubbles |
| Deep blue | #0B4F9C | type, outlines, shadows |
| Sun gold | #FFD54A | sun, flares, one warm accent |

Rules: every surface is a gradient from a lighter top to a deeper bottom; shadows are blue, never grey or black.
Keep the palette cool and green with only the sun warm.

## 4. Type and on-screen text

- Nunito ExtraBold for the invented brand logo and titles, lowercase, with a glossy fill (aqua gradient), a
  white top highlight and a soft deep-blue drop shadow; Varela Round for small text.
- Very little text: the brand name and one short line at the end. If there are words, they float as glossy
  pills (Varela Round 36 px, deep blue on white gloss) in the sky.
- Logos sit on the reflective floor with their mirror image.

## 5. Motion

- On ones, smooth, everything bouncy but soft: springs with low damping (overshoot 8-12 percent) for icons
  popping in; ease-in-out sine for floating.
- Bubbles drift upward with a slow wobble (1-2 Hz, 2 percent scale) and pop into a small ring of droplets.
- Icons float on a gentle bob (2-3 s period, out of phase) and rotate slightly toward the camera.
- The drop's fall follows a curved path with stretch along velocity (up to 1.4x) and a squash and splash on
  landing (crown of 8-12 droplets).
- Lens flares slide opposite to camera moves; highlights glint across glossy surfaces every couple of seconds.

## 6. Camera

- One continuous fall: the camera rides beside the drop from cloud to glass, never cutting.
- Slow crane down from sky to hills: the world opening up, optimism.
- Pass through a bubble: the view refracts and flips for a moment, then clears.
- Low glide over the stream, fish icons passing: travel, freshness.
- Orbit around the final glass on the reflective floor: the product hero shot and logo.
Moves are long (12-20 frames for adjustments, 3-6 s for glides), eased softly.

## 7. Music

Music-led, a buoyant electronic future-pop cue in E major, 4/4 at 118 bpm. Bell lead (a glassy, sine-like
voice) with a motif that rises a fifth then steps up, celesta counter-line, bowed vibraphone as an airy pad,
marimba arpeggios as the pulse, round electric bass, music box sparkle on bubble pops, and a softened
four-on-the-floor kick with a light shaker. Arc: pad and bells alone in the clouds, beat drops in as the drop
falls, a lift (IV to V) over the stream, a one-beat stop at the glass clink, then the motif resolves on the logo.

## 8. Sound

- The water drop: a bright plip on landing in the stream, a deeper plunk into the glass.
- Bubble pops: small, soft, high (pitched to the key); a stream burble under the low glide.
- A clear glass clink on the final pour, followed by a soft chime.
- Light, sparkling, never harsh; effects sit under the music except the clink.

## 9. Signature moves

- The glossy highlight: every icon and button wears a white crescent across its top.
- Refraction through bubbles: the hills bend and flip inside floating spheres.
- Nature as icons: fish, leaves and drops rendered as shiny app-like objects living in a real landscape.
- Lens-flare sun: a flare sweeps across the frame as the camera turns toward the light.
- The reflective floor: the final product and logo sit on a mirror that fades out.

## 10. Pitfalls

- Flat colours, matte surfaces or muted grading: it loses the gloss.
- Using operating-system logos, default wallpapers, real brands or the trademarked typeface the style is often
  named after.
- Grey or black shadows; dark scenes.
- Overloaded bloom that washes out the shapes; flares on everything.
- Harsh electronic sounds or aggressive drops; this is gentle and sunny.

## 11. Building it

- three.js with MeshPhysicalMaterial (transmission, iridescence, clearcoat), an HDRI environment for
  reflections, UnrealBloomPass, and lens-flare sprites (Lensflare add-on) on the sun.
- Bubbles as instanced spheres with seeded drift; the drop path as a CatmullRom curve; the splash as a short
  particle burst.
- The reflective floor: Reflector add-on with a gradient alpha mask.
- CC0 assets: Poly Haven clear-sky HDRIs; everything else procedural.

## 12. Range

- Water or wellness brand: the journey of a drop into a bottle.
- App ident: the app's icon bobbing in a sky of bubbles, then popping open.
- Nostalgia music video: a looping glossy landscape timed to a sunny track.
- Eco campaign: rain to river to tap, every step shiny and clean.
- Product launch for a filter jug or smart bottle.

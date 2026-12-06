# Chiaroscuro Still Life

> Bread, a lemon, oysters and wine gather on a dark table, and one window of light turns the meal into a painting.

## 1. Essence

A seventeenth-century Northern European table painting brought to life: a dark, almost black ground, a single high
window light from the left, and humble food rendered with jewel-like precision: a lemon peel hanging in a spiral, the
sheen on an oyster, reflections in pewter and glass. Things appear because light finds them. The single feeling: hushed
abundance, a moment made precious.

It is not impasto painting (thick visible brushstrokes, city scenes, bright daylight) and not glass-and-studio product
rendering (clean seamless white or black, crisp tech lighting). The light is old, warm and directional; the surfaces
are varnished, not glossy-plastic.

## 2. Materials and rendering

- Light: one rectangular area light, high and to the left (about 45 degrees down, 60 degrees off-axis), slightly warm
  (4200 K); a very faint cool fill from the right at 3%; everything beyond the light's falloff drops to near-black.
- Ground: a deep olive-brown wall that fades into darkness, a dark wooden table with a bevelled edge catching one line
  of light, optionally a folded white linen cloth.
- Food materials: bread with a matte crust and a soft open crumb; lemon with an oil-pore bump map and translucent pith;
  oysters with nacre (a slight iridescent sheen) and wet flesh; wine with deep ruby absorption.
- Metal and glass: pewter (metalness 1, roughness 0.35, dull grey), a ribbed glass with clear refraction and a crisp
  window reflection shaped like the light source.
- Varnish grade: warm the highlights, push shadows toward olive-brown, add a faint yellow varnish layer (overlay 6%),
  a soft craquelure texture at 3% in the shadows only.
- Painterly post: a slight edge-aware sector smoothing filter (radius 2-3 px) so surfaces read as painted, not
  photographed; keep highlights pin-sharp.
- A gentle vignette; no bloom except a tiny glow on the brightest glass highlight.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Ground dark | #141210 | background, deep shadow |
| Olive umber | #3A3324 | wall, transitional shadow |
| Table wood | #4A3122 | table top |
| Lemon | #E7C23A | lemon skin, peel |
| Linen | #E9E1CF | cloth, bread crumb highlight |
| Wine | #6B1420 | wine, grapes |
| Pewter | #8A8C88 | metal plates and jug |
| Gilt | #B88A3E | painted table-edge lettering, warm highlights |

Rules: the lemon is the brightest saturated note; everything else stays earthy; no pure white except the window
reflection in glass; no blue anywhere except a hint in the oyster nacre.

## 4. Type and on-screen text

- The restaurant name is painted on the front edge of the table in gilt, as if part of the painting: Cormorant Garamond
  SemiBold small caps, 64 px, with a slight brush texture and wear.
- Supporting text (address, opening date): Cormorant Garamond Italic 30 px, linen colour at 85%, below the table edge
  in the dark.
- No subtitles in the promo cut.

## 5. Motion

- Everything slow and stately, in step with a 3/4 sarabande at 66 bpm: each action takes one or two bars.
- Objects arrive by rolling, sliding or settling into the light, with soft ease-out (no bounce).
- The lemon peel unwinds into a spiral over 3 s and hangs, swinging gently.
- Oysters open with a small lift of the shell over 1.5 s; wine pours in a smooth stream with a slight swirl.
- One fly lands on the bread rim near the end: the only quick motion in the film, 4 frames of flight then stillness.
- Light can widen slowly at the start (the window shutter opening) but never flickers.
- Never moves: the window light's direction and the table.

## 6. Camera

- Start on black; the light opens on a locked frontal medium shot at table height, as in a painting.
- Slow push-in throughout the film (about 15% scale over 25 s), centred slightly left toward the light.
- One cut to a close detail (the peel, the oyster) at the same angle, then back.
- Final framing lands on the painted table edge with the name legible.

## 7. Music

Promo; the score carries it. A D minor sarabande in 3/4 at 66 bpm: solo harpsichord with ornamented chords, and a solo
cello standing in for viola da gamba playing a slow line with a stress on beat two, as a sarabande has. Harmony:
i - iv - V - i with a Picardy third (D major) on the final chord as the name appears. Arc: harpsichord alone as light
opens, cello joins as objects gather, both thin out for the fly, full cadence on the name. Silence: the music holds a
bar of rest when the fly lands.

## 8. Sound

- Soft and close: a loaf rolling on wood, a knife cutting crust, the wet peel of lemon, an oyster shell click.
- Wine pour with a small glass ring at the end.
- A tiny fly buzz that stops on landing.
- A faint room tone, an old house at dusk, -40 dB.

## 9. Signature moves

- One window of light that makes objects exist only where it falls.
- A lemon peel spiralling down from the table edge.
- The window's reflection appearing in pewter and glass as they settle.
- A fly as the single living note in a still world.
- The name revealed as painted lettering on the table itself.

## 10. Pitfalls

- Multiple light sources or flat studio light, which destroys the chiaroscuro.
- Plastic-looking food (uniform specular, no subsurface in lemon, grapes or flesh).
- Tracing or recreating a specific historical painting's composition; compose your own table.
- Too many objects; four to six is enough.
- Fast cuts or bouncy motion that break the stillness.

## 11. Building it

- three.js PBR: MeshPhysicalMaterial for lemon (sheen, transmission in the pith), oysters (iridescence), glass
  (transmission, ior 1.5); a RectAreaLight as the window; shadows from a matched spot light.
- Post chain: tone mapping (filmic), varnish colour grade, edge-aware painterly filter, vignette, light grain.
- Assets: Poly Haven food models and textures (CC0, confirm asset IDs with its API); public-domain museum scans of
  old still lifes as lighting reference only, never traced.
- The lemon spiral: a helical ribbon geometry unwinding via a progress uniform.

## 12. Range

- Sample film: "Table 17" (25 s, promo). Black. A window of light opens on a dark table. A loaf rolls into the light
  and a knife cuts it. A lemon peels itself into a spiral that hangs over the edge, oysters open, and wine pours into a
  ribbed glass, catching the window's reflection. The music rests as a fly lands on the bread. The slow push-in settles
  on the invented restaurant's name, "Table 17", painted in gilt on the table edge.
- Restaurant and wine promos.
- Bakery launches: one loaf in one beam of light.
- Menu reveals: a dish per bar, each arriving into the light.
- Luxury goods: a watch or bottle placed among humble objects.

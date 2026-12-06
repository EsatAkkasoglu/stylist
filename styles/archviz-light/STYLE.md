# Architectural Light Walkthrough

> Morning sun travels through an empty apartment as furniture appears room by room, from floor plan to lived-in home.

## 1. Essence

Photoreal architectural visualisation in motion: a clean floor plan becomes walls, sunlight sweeps across bare
plaster and wood, then materials and furniture arrive room by room until the space looks lived in. Light is the
protagonist: soft daylight bouncing off floors, long golden beams through windows. The feeling is calm, airy
anticipation, "I could live here".

It is not a white-model presentation (materials and furniture matter; it ends fully dressed) and not a tilt-shift
miniature (real human scale, eye-level camera, deep focus, no toy blur).

## 2. Materials and rendering

- three.js physically based rendering with an HDRI sky, a directional sun with soft shadows (shadow map 4096, PCF
  soft, radius 3), and approximate global illumination: baked lightmaps for the static shell or SSAO plus a bounced
  fill light near the floor.
- Filmic tone mapping, exposure tuned so walls sit at 75-80 % and windows bloom gently.
- Shell: walls extruded from the 2D plan polylines (2.7 m high, 12 cm interior, 30 cm exterior), window and door
  openings cut, ceilings added last.
- Materials appear in order: plaster walls, oak parquet (herringbone or planks), stone on kitchen tops, linen on
  the sofa, ceramic and glass.
- Small imperfections: slight roughness variation, soft dust in sun beams (volumetric cone at 3 % density).
- The plan: thin dark lines on white (0.8 px walls double-lined, dimension ticks), rendered as a texture on the
  floor plane so extrusion grows out of it.

## 3. Colour

| Role | Hex |
|---|---|
| Plaster white | `#F3F0EA` |
| Oak parquet | `#C49A6C` |
| Linen grey | `#CFC8BC` |
| Sage (plants, cushions) | `#8FA382` |
| Plan ink | `#2A2D31` |
| Morning sky | `#CFE0EE` |
| Golden hour light | `#F5C27A` |

Rules: neutral shell, warm wood, one soft accent (sage); the colour temperature of the light tells the time:
cool white morning, neutral noon, amber golden hour.

## 4. Type and on-screen text

- One face: Manrope (OFL) or Inter, light and medium weights.
- Room labels on the plan in Inter 500 caps 18 px, tracking 0.1 em, with areas ("LIVING 32 m2").
- End card: invented address and a short line in Manrope 300 at 56 px, left-aligned, with a small "Illustrative
  render" note at 16 px; on a plaster-white ground or over the last frame with a soft gradient.
- No subtitles; the film is music-driven with at most two short text lines.

## 5. Motion

- Walls extrude upward from the plan in 0.8 s per room, staggered 0.15 s, ease-out.
- Sun path: the sun rotates from morning to golden hour across the film; shadows sweep smoothly over floors.
- Furniture arrives in place by a short drop and settle (12 cm, 0.4 s, gentle overshoot) or a fade from
  transparent with a scale 0.98 to 1.0; plants and books last, as the "lived-in" layer.
- No fast motion: every move eases in and out over 2-4 s.

## 6. Camera

- Top-down on the plan: the idea.
- Slow crane from top-down to eye level as walls rise: plan becomes place.
- Continuous dolly at 1.6 m eye height through rooms, 24-28 mm lens: walking through.
- Slow lateral slide along a wall as furniture arrives: abundance.
- Final dolly to the window at golden hour, view outward: the promise.

## 7. Music

A short promo carried by music. Ambient-wonder at 90 BPM in D major, 4/4: a soft, damped piano plays a simple rising
motif, cellos and violins hold airy long chords, light glitch percussion made from chopped glass tones and stick ticks
keeps a gentle groove, double bass enters when the furniture arrives, glockenspiel sparkles on the final reveal. Build
from piano alone on the plan, add strings on the extrusion, percussion with the sun, full band at golden hour,
then cut to piano alone under the end card.

## 8. Sound

- A soft wooden knock when furniture lands, a door swing, a curtain stir.
- Room tone that grows warmer as the room fills: empty echo at the start, damped once soft furnishings arrive.
- Birds outside the window at golden hour, very low.

## 9. Signature moves

- Plan to place: the line drawing extrudes into walls under a moving camera.
- The sun path: a time-lapse of light sweeping through empty rooms.
- Material arrival: surfaces turning from grey clay to real wood, plaster and stone in sequence.
- Lived-in layer: books, plants and a throw arrive last and change the mood.
- Window at golden hour: the final dolly to the view.

## 10. Pitfalls

- Flat, shadowless lighting or overexposed windows.
- Furniture popping in with bounces or spins like a game.
- Fisheye wide lenses or tilted verticals; keep verticals straight.
- Presenting a render as a real property, or using a real address.
- Overdressing: clutter, too many accents, showroom kitsch.

## 11. Building it

- three.js: walls from plan polylines (ExtrudeGeometry or custom quads), openings by subtracting rectangles,
  PBR materials, HDRI environment, sun as directional light; baked lightmaps for quality or SSAO plus fill.
- A timeline drives extrusion progress, sun angle, material swaps and furniture drops.
- CC0: Poly Haven interior HDRIs, furniture models, wood and plaster textures; ambientCG materials; Kenney furniture
  for blocking before final models.

## 12. Range

- Property listing: an empty flat furnished in 30 s, ending on contact details.
- Architecture studio: a concept from sketch plan to daylight study.
- Renovation before and after: old layout fading to the new one under the same sun.
- Hotel or co-working promo: a room or desk area dressed for the day.

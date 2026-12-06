# Painted Road Ornament

> A long-haul lorry's hand-painted panels come alive on a mountain road: a peacock fans out, mirror inlay flashes and the chain fringe swings to the drum.

## 1. Essence

The film borrows the grammar of South Asian truck-art decoration: every surface of a working lorry framed into
panels of saturated sign paint, scalloped borders, mirror mosaic, reflective tape and a fringe of chains and
bells hanging from the bumper. The panels hold small painted worlds (rivers, birds, mountains, flowers) that move
with the road. The feeling is joy, pride and the rhythm of a long drive.

It is not neon signage (no glowing tubes, no night-city mood) and not an art-deco poster (no geometric metal
elegance). It is hand-painted, layered, generous and alive. This is a living craft practised by named painters:
credit the tradition, never caricature drivers or painters, and use no religious verses, political symbols or flags.

## 2. Materials and rendering

- Base: enamel sign paint, glossy and saturated, flat colour with a slight brush texture (directional streaks,
  3 % contrast) and a clear-coat specular sheen (a soft moving highlight band).
- Panels: framed rectangles and arches with layered borders: a dark outline (3 px), a bright inner stripe, a
  scalloped or zigzag edge, small painted dots at corners.
- Mirror work: small cut pieces (triangles, diamonds, circles, 6-14 px) set in patterns, rendered with a glitter
  specular shader: each piece flashes when its normal faces a light.
- Reflective tape: thin strips that light up white-hot under headlights.
- Chain fringe: rows of short chains ending in leaf-shaped pendants and tiny bells, simulated with verlet ropes,
  swinging with the road.
- Painted scenes inside panels: simple, bold, flat landscapes with one moving element each.
- The road world around the lorry: soft painted mountains in layered flat tones, dust in warm light.

## 3. Colour

| Role | Hex |
| --- | --- |
| Lorry body red | #C8102E |
| Marigold yellow | #F6B21B |
| Peacock blue | #0F6CBD |
| Parrot green | #1FA34A |
| Hot pink | #E5307A |
| Panel cream | #FFF1D0 |
| Outline near-black | #1A1414 |
| Mountain dusk violet | #4B3B6B |

- Complementary pairs sit next to each other (red against green, blue against yellow) inside every border.
- Night: the world drops to violet and blue; only headlights, mirror flashes and reflective tape stay bright.

## 4. Type and on-screen text

- Music-led: no narration, few words.
- Titles are hand-painted lettering on a panel: Rozha One for display (80-160 px) with a painted drop shadow in a
  contrasting colour and a thin outline; small lines in Kalam.
- Any phrase painted on the lorry is an invented, friendly road motto in English (for example "Slow Is Safe,
  Home Is Waiting"), never a religious verse or slogan.
- Credits on a final panel, framed like the others.

## 5. Motion

- Panels animate at 12 fps (painted, hand-made feel); the road, camera and fringe physics on ones (24 fps).
- The lorry body sways with the road (a 1-2 degree roll on curves, a small bounce on bumps every 2 beats).
- The fringe swings with the body: verlet chains with gravity and damping 0.98, pendants catching light.
- Painted elements loop in time with the 8-beat cycle: a river flows, a peacock fans over 4 beats and holds,
  a painted sun rises.
- Mirror flashes are short (2-3 frames) and land on off-beats.
- What never moves: the panel frames and borders.

## 6. Camera

- Low side tracking alongside the lorry on the mountain road: the canvas in motion.
- Push into a panel until its painted scene fills the frame and becomes the world: entering the art.
- High wide of the hairpin road with the lorry small: the journey.
- Rear view on the bumper fringe: rhythm and sparkle.
- Night: oncoming headlights sweep across the mirror work.
- Pull back at dawn in a market to show the whole lorry.

## 7. Music

- Format is music-led; the 8-beat cycle drives the edit.
- Darbuka and frame drum in a dholak-like groove, accordion as a harmonium-like drone and lead, nylon guitar and
  strumstick as a plucked lute (rubab-like) answer, tambourine shakes for the chimta's jingle colour.
- G major, an 8-beat cycle at 128 bpm; call and response between the reeds and the plucked lute.
- Arc: engine start, building groove on the climb, a softer night section with only drone and plucks, full return at dawn.
- One beat of silence before the new panel is unveiled.

## 8. Sound

- Engine start and a steady diesel hum (low, under the music), a horn melody at a hairpin, chain fringe jingle,
  small bells, a brush stroke for the painter's final panel.
- Market ambience at dawn: voices as a soft murmur, no intelligible words.

## 9. Signature moves

- Panels that live: each painted panel holds a small scene that moves to the beat.
- Mirror flash: mosaic pieces flash in sequence as a light sweeps across them.
- The singing fringe: chains swing and chime with every bump of the road.
- Into the panel: the camera enters a painted landscape and travels inside it.
- Night jewel: in the dark only reflective tape and mirrors light up under headlights.
- The new panel: the film ends as a hand paints one more framed scene.

## 10. Pitfalls

- Treating the craft as kitsch or exotic decoration; present it as skilled work.
- Caricatured drivers, painters or crowds.
- Religious text, political symbols or flags on the lorry.
- Muddy colour mixing; the palette is pure and outlined.
- Glitter everywhere; mirror flashes must be sparse and rhythmic.

## 11. Building it

- 2D canvas: the lorry side as a layered vector illustration; each panel is its own canvas scene composited into a
  framed slot with a mask.
- Mirror work: an instanced array of small quads with random normals; a fragment shader computes flash intensity
  from a moving light direction.
- Fringe: verlet integration with 6-10 segments per chain, anchored to the bumper, driven by body sway.
- Optional one 3D wide shot using a CC0 truck model from Quaternius with the panels as textures.
- Assets: procedural; no reference images of named painters' work.

## 12. Range

- Music videos with a road rhythm.
- Travel and road-trip films: each stop a new panel.
- Street-food and festival promos: the menu painted on panels.
- Idents for a radio show or a transport service.
- Craft documentaries about sign painting, made with painters' permission.

# Glazed Tile Painting

> A wall of blank white tiles paints itself in cobalt, turquoise and coral red, flower by flower, until it becomes one garden.

## 1. Essence

Hand-painted glazed ceramic tiles: a bright white ground, crisp dark outlines, flat fields of cobalt blue, turquoise
and leaf green, and a slightly raised coral red, all under a glassy glaze that catches the light. Motifs repeat,
rotate and mirror across tiles so that four tiles make one flower and a hundred make a garden. The feeling is calm,
graceful abundance, like a cool courtyard wall in the sun.

It is not stained glass (no lead lines, no backlight; this is opaque, reflective ceramic) and not a flat textile
pattern (there is grout, glaze sheen, slight relief and the hand of a brush).

## 2. Materials and rendering

- Tile: 20 x 20 cm square, 1 cm thick, softly rounded edges; grout lines 3 mm, a little recessed and warm grey.
- Ground: white slip, very slightly blue-white, with a few tiny pinholes and a soft edge where glaze thins.
- Outline: dark blue-black, 1.5-2.5 px at 1080p tile scale, brush-made (width varies 20 %, tapered ends).
- Fills: flat colour that stops just short of the line in places (a hair of white showing), slight pooling darker
  at the edges of each field.
- Coral red: raised slightly (normal map bump), more matte, as if thicker.
- Glaze: a three.js plane per tile with a clearcoat material (clearcoat 1, roughness 0.08), a normal map with a faint
  waviness so reflections wobble from tile to tile; a moving sun highlight slides across the wall.
- "Firing": when a tile finishes, its glaze sheen rises from matte to glossy in 0.5 s with a warm glow fading out.

## 3. Colour

| Role | Hex |
|---|---|
| White slip ground | `#F7F6F1` |
| Outline blue-black | `#1B2340` |
| Cobalt blue | `#1F4FA3` |
| Turquoise | `#2FA6A0` |
| Leaf green | `#3E8A4F` |
| Coral red (raised) | `#D2463A` |
| Grout warm grey | `#B8AFA2` |

Rules: cobalt is the main colour; turquoise and green share leaves and stems; coral red is used in small dots and
flower centres only, never large areas; no gradients except the glaze highlight.

## 4. Type and on-screen text

- An art film needs almost no text. If a title or end card is required: Cormorant Garamond (OFL) or Marcellus (OFL),
  cobalt on a white tile, centred, painted in by the same outline-then-fill reveal.
- Any text sits on its own tile or a row of tiles, never floating above the wall.
- No subtitles.

## 5. Motion

- Painting order per motif: outline drawn along its path (0.6-1.2 s per flower), then cobalt fill (spreading from
  one point, 0.4 s), then turquoise and green leaves, then the coral dot as a small raised pop.
- Neighbour tiles repeat the finished motif rotated 90, 180 or 270 degrees or mirrored, appearing 0.15 s apart in a
  spiral from the first tile, so a larger pattern forms across the grout lines.
- Borders paint last as a running band (a vine or a chain of small leaves) around the field.
- The wall itself never moves; only paint, glaze highlight and camera.

## 6. Camera

- Macro on one tile, lens parallel to the surface: the brush and the material.
- Slow pull-back, continuous, as tiles multiply: one flower becoming a garden.
- Raking side angle across the wall (15 degrees): the glaze and the slight relief.
- Wide on an arched wall in sunlight: the whole, the place.
- A single insert at the end: a child's hand touching the warm glaze.

## 7. Music

An art piece: picture and music carry it with no voice. Folk-acoustic in 7/8 (2+2+3) at 132 BPM in A harmonic minor:
a struck zither in fast tremolo stands in for a hammered dulcimer and lays the ostinato, a clarinet melody turns
around the fifth (E) with ornamented turns, a frame drum marks the 7/8 groove, low cellos drone on A, glass tones
ring when a tile is fired. It begins with the zither alone on the first tile, the clarinet enters as the motif
repeats, the drum enters with the pull-back, and everything stops on the wide shot except a single sustained
clarinet note while the sun crosses the glaze.

## 8. Sound

- A soft brush on bisque for outlines, a small wet sound for fills.
- A ceramic tap or light chink when a tile is fired, pitched into the scale.
- A quiet courtyard ambience at the end: a little water, distant birds.
- Effects sit 10 dB under the music.

## 9. Signature moves

- Line, then fill: a crisp outline drawn first, colour flooding in after, the raised red last.
- Rotate and repeat: one finished tile becomes four, then sixteen, forming a larger flower across the grout.
- Firing glow: a finished tile turns glossy with a brief warm light.
- Sun across the glaze: one highlight sliding over the whole wall, rippling tile by tile.
- Border close: a band of small leaves runs around the field to finish the panel.

## 10. Pitfalls

- Perfect vector lines and fills; the brush must show.
- Glaze highlights that are identical on every tile; each tile wobbles differently.
- Too much red, or red used in large fields.
- Copying or tracing museum pieces or named regional patterns; compose motifs from generic floral parts.
- Labelling the craft with a place, nation or language-specific name.

## 11. Building it

- 2D canvas per tile motif: outline paths and fill regions as data; a tile shader repeats and mirrors per tile index.
- three.js wall of instanced tile planes using the canvas as texture, a clearcoat material and a normal map; a
  directional light moving for the sun.
- Motif library made from generic parts: five-petal flower, tulip-like bud, serrated leaf, spiral tendril, dot.
- CC0: ambientCG ceramic tile PBR for glaze and grout normals; Freesound CC0 ceramic taps and courtyard water.

## 12. Range

- Hotel or cafe film: the venue's wall painting itself, ending on the name tile.
- Ceramic brand short: one motif from brush to kiln to installed wall.
- Heritage-style opener: a pattern that grows behind a title.
- Wall-sized loop for a lobby screen: tiles slowly repainting in a seamless cycle.

# 2.5D Pixel Art

> Crisp pixel sprites walk through a deep diorama of pixel-textured layers, lit by warm lamps, soft bloom and a tilt-shift blur that makes the world feel tiny and precious.

## 1. Essence

Retro pixel art staged like a toy theatre: characters and props are hard-edged sprites with limited palettes, but they
stand inside a deep space of parallax layers with modern light: bloom, god rays, fog, depth of field and glowing
particles. The contrast between the honest grid of the pixels and the lush light is the whole charm. The single
feeling: nostalgic wonder.

It is not flat retro pixel art (one plane, no lighting, no depth blur) and not voxel 3D (cubes, chunky geometry). The
pixels stay square and unfiltered; only light, fog and focus are allowed to be smooth.

## 2. Materials and rendering

- Native art resolution: sprites drawn at 1 px = 4 screen px at 1080p (a 480x270 logical grid for characters); always
  nearest-neighbour sampling, never bilinear on the sprites.
- Characters: 24-32 px tall, 3-tone shading plus outline (outline one shade darker than the fill, not pure black).
- Environment: 6-10 billboard planes at different depths (foreground foliage, path, buildings, mid hills, far
  mountains, sky), each a pixel-art texture, placed in a perspective camera so parallax is real.
- Light: point lights as additive radial sprites, then a bloom pass (threshold 0.75, radius 12-20 screen px).
- God rays: two or three soft additive wedges from a window or the moon, 8-12% opacity, slowly breathing.
- Depth of field: tilt-shift style, sharp band across the middle third, Gaussian blur rising to 6-8 px at top and
  bottom; the blur is applied after the pixel scale so the in-focus band stays crisp.
- Particles: fireflies, embers or dust as 1-2 logical-pixel squares with glow.
- Fog: a height fog gradient between depth layers, tinted by the time of day.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Night sky | #1B1F3B | sky top, deep shadow |
| Dusk violet | #4B3F72 | far mountains, fog at distance |
| Stone | #6E7A8A | walls, bridges, mid layers |
| Moss | #4F7A4A | foliage, grass |
| Lamp gold | #FFC861 | lamplight, windows, bloom core |
| Ember | #F07A3A | fire, warm rim light |
| Skin | #E8B796 | character faces |
| Sparkle | #E8F4FF | stars, glints, magic |

Rules: each sprite uses at most 8 colours from the palette; warm light only comes from visible sources; the far
layers lose saturation and shift toward dusk violet.

## 4. Type and on-screen text

- Titles: Pixelify Sans at an integer multiple of its pixel size (48 or 64 px), with a 2-pixel dark drop shadow.
- Dialogue or captions: Silkscreen 24-32 px in a pixel-bordered box (9-slice frame with 2 logical-pixel border),
  bottom third, text typed on at 30 characters per second with a blip per letter.
- Text is crisp and never blurred by the depth of field (drawn on a UI layer).
- Keep words few: place names and a title card, not narration.

## 5. Motion

- Sprites animate in stepped frames: walk cycles of 6 frames at 8-10 fps, idle breathing 2 frames at 2 fps.
- Sprite positions snap to the logical pixel grid; no sub-pixel drift on characters.
- Camera, light, fog and particles move smoothly at full frame rate, which makes the stepped sprites read as craft.
- Snap zooms: 4-8 frame zooms with snapSettle when something important appears.
- Lamps ignite in 4 frames: a white flash frame, then gold with bloom swelling over 12 frames.
- Water and fire tiles loop on 4-frame cycles.
- Never moves: the sprite pixel grid (no rotation or scaling of sprites by non-integer amounts).

## 6. Camera

- High three-quarter angle (about 30 degrees down) looking into the diorama, long lens to compress the layers.
- Slow lateral dolly along the path, 2-4 s per screen width, so the parallax unfolds.
- Push-in with the focus band riding onto a character for a quiet moment.
- Snap zoom to a discovered object, then hold.
- A crane up at the end to reveal the whole lit world, focus band widening.

## 7. Music

Music-led, chamber fantasy at 76-84 bpm. A wooden flute carries the melody, a horn answers in the low middle, harp
arpeggios provide the pulse, violins hold soft sustained chords, glockenspiel sparkles on each lamp ignition, and
timpani rolls mark the final reveal. Key of E-flat major with a modal turn to C minor for the dark stretch. Arc:
lonely flute at dusk, gathering warmth as lights appear, full ensemble at the reveal. Silence: two beats before the
last lamp, then the glockenspiel and full chord together.

## 8. Sound

- A small chime per lamp or discovery, pitched to the current chord.
- Footsteps as soft retro blips, quiet (-30 dB).
- Ambience: night insects, distant water, gentle wind, -32 dB.
- One deep boom with reverb for the final reveal.
- Text blips for each letter in dialogue boxes.

## 9. Signature moves

- Stepped pixel sprites inside a smoothly moving, lit, deep world.
- Lamps igniting with bloom that spills soft light across pixel stone.
- A tilt-shift focus band that makes the world look like a handheld model.
- Parallax dollies that reveal layer after layer of a hand-built place.
- A crane-up finale over a world that has come alight.

## 10. Pitfalls

- Bilinear filtering or rotation on sprites, which smears the pixels.
- Bloom so strong that the pixel art disappears.
- Mixed pixel scales (a 2x prop next to a 4x character).
- Pure black outlines and unlit flat colour, which drop it back to plain retro.
- Busy foreground layers that block the character's silhouette.

## 11. Building it

- three.js with an orthographic-feeling long-lens perspective camera; each layer is a PlaneGeometry with a
  NearestFilter pixel texture and alpha cutout. The film counts as 2D in its 3D mode: only flat planes, no models.
- Draw sprites and tiles procedurally on small canvases (palette-indexed arrays) and upload as textures.
- Post chain: render to a target, a threshold bloom pass, tilt-shift blur pass with a vertical mask, light fog
  and a slight vignette.
- Light: additive glow sprites plus lights affecting layers via a simple normal-free lambert tint.
- No external assets needed; any pixel tiles are drawn in code.

## 12. Range

- Sample film: "The Lamplighter of Fen Hollow" (30 s, music-led). At dusk a small pixel lamplighter crosses an
  invented stone bridge over a misty marsh, carrying a long pole. The camera dollies with her as she lights lamp after
  lamp; each one blooms gold and a glockenspiel note rings, and fireflies rise from the reeds. Two beats of silence
  before the last lamp atop a tower; it ignites, and the camera cranes up over a whole village glowing in the fog.
- Game trailers: a world tour along one long dolly.
- Fantasy story films: a short fable told in a few dioramas.
- Seasonal greetings: a snowy village lighting up for a holiday.
- App or event teasers that want warmth and nostalgia.

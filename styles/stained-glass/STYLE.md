# Stained Glass

> Coloured glass held in dark lead lines comes alive only when light passes through it, so a story is told by light itself, one window panel at a time.

## 1. Essence

A tall window in a dim stone room. Every picture is built from pieces of coloured glass cut to shape and held in
lead strips, and nothing in it is lit from the front: colour exists only where light comes through from behind. The
feeling is quiet wonder, like watching morning reach a window you have walked past a hundred times. The story is
read panel by panel, bottom to top, and light decides which part of it is "now".

It is not **flat vector art with thick outlines** (outlines there are drawn; here the lead is a physical frame with
weight, joints and a sheen, and the glass behind it is uneven), and it is not **a glowing neon or hologram look**
(the light is soft daylight filtered through thick glass, never emissive edges or additive cyan).

## 2. Materials and rendering

- **Glass pieces.** Every region is a closed polygon a glazier could cut: gentle curves, no deep inner corners, no
  piece longer than about five times its width. Fill each piece with its base colour, shifted a little in hue and
  value per piece, then inside a clip add: one or two broad streaks (low-alpha linear gradients at a random angle),
  a soft radial thickening (lighter centre, darker rim), and a scatter of seed bubbles (tiny light dots with a dark
  edge) at about one per 2,000 px² of texture.
- **Painted detail.** Faces, feathers, leaf veins and folds are painted on the glass in a brown-black trace line
  (#2a1a12 at 70-90 % alpha, tapered strokes), plus soft matting: a dark inner shadow along each piece's edge
  (a wide low-alpha stroke clipped to the piece). Detail never replaces a lead line where the glass would change colour.
- **Lead.** Lead strips are 0.9-1.2 % of the panel width, a near-black blue-grey (#16171b) with a thin lighter
  ridge (#3b3d45) offset toward the room light, and a round solder joint (#24252a) wherever three or more strips meet.
  Straight iron bars cross each panel once or twice and frame it: thicker and darker than the lead.
- **Unlit and lit.** Bake two versions of every panel at load: lit (full colour) and unlit (colour × 0.1, a faint grey
  sheen from the room). A frame mixes them through a soft mask: a light front that sweeps across the panel. Glass
  can also hold a middle "dim" state (× 0.3), which lets one piece glow while its neighbours rest.
- **Bloom and beams.** Downsample the lit window, blur it and add it back (screen, 25-40 %) so bright glass bleeds
  into the lead. In wide shots, coloured shafts of light fall from the panes to the floor (additive, 6-15 %) with
  slow dust motes inside them, and the window's colours land on the stone floor as a soft, stretched pool.
- **Stone.** The room is dark masonry and a moulded arch around the window, lit only by spill from the glass.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Room dark | #0d0c10 | background, unlit stone |
| Lead | #16171b | every lead line and iron bar |
| Ruby | #b3122a | borders, the hearth, accents |
| Cobalt | #1d3fa6 | skies and borders, the cold of the story |
| Amber | #e39a1f | autumn, lamplight, warmth |
| Leaf green | #3f8f2e | spring, growth |
| Sun gold | #f7d14a | the payoff only: the sun and its rays |
| Pearl | #e9e4d2 | faces, snow, white glass |

Rules: glass colours are saturated and deep; pale glass is rare and precious (faces, snow, the sun). Each panel has
its own temperature, and the film's colour script moves through them (warm fading to cold, cold to warm, then the
gold of the payoff). Gold is held back until the payoff. The room is never lit by anything but the window.

## 4. Type and on-screen text

Wordless by default. If a title is needed, set it in Cinzel (OFL) in small capitals, widely spaced, warm pearl,
low under the window or on a stone ledge, and reveal it by light passing across it (blur to sharp as a glow slides
over the letters). Subtitles sit in the bottom tenth in a plain sans (Inter or Source Sans 3, OFL), never in glass.

## 5. Motion

- Glass does not move; light does. Animation is made by **lighting fixed pieces in sequence**: a flock drawn at
  three positions flies when each position glows in turn and the last one dims; snow falls as small round panes
  light down a column; flowers open as clusters catch the light.
- A light front crosses a panel in 25-50 frames with a soft-landing ease; a single piece fades up in 8-12 frames
  and down in 15-20. Hold a lit story beat at least 1 s before the next.
- Everything breathes: the light level drifts ±4 %, motes drift, a glint travels along a lead line every few
  seconds. Lead lines and stone never move against each other.

## 6. Camera

- **Tilt up the window**: the main move. Each panel is a chapter; tilting up is turning the page.
- **Push in** on a painted face or a small creature to make it the subject; **pull back** to the whole window and
  the room for the payoff (the one large scale change).
- **Slow track** across a panel following a lit sequence; a constant calm drift underneath every shot.
- Depth: stone and wall ×0.25, the window ×1, motes and soft out-of-focus light near the lens ×1.8.

## 7. Music

A music-led style: the score carries the story the way a conductor would, with a small chamber orchestra in a
large hall. Organ, strings (violins, violas, cellos, contrabass), harp and a horn. Slow tempo (60-80 BPM), diatonic
harmony with modal colour (a shift to the minor for hardship, a plagal close for the ending). One motif, stated
quietly by the harp, answered by the horn, darkened in the minor, and given to horn and violins in octaves at the
payoff, with the organ entering full for the first time there. One silence of half a beat right before the payoff.
End on a held major chord that rings out in the hall.

## 8. Sound

Very sparse: small glass tinks or one soft chime when a panel first catches the light, a creature's call when it
moves, a deep resonant bell at the payoff if the score leaves room. Effects sit at or below the score. No whooshes,
no thunder by default, no ambience louder than a whisper.

## 9. Signature moves

1. A story beat arrives by light: a panel goes from dark glass to full colour as a soft light front crosses it.
2. Lit-sequence animation: fixed pieces glow one after another, so a bird flies without anything moving.
3. One piece glows while the rest of its panel rests in the dim state, singling out the hero.
4. The tilt up the window as a page turn, from one season or chapter to the next.
5. The pull back from glass to room: coloured beams, motes and the window painted across the floor.
6. Close enough to see the glass itself: bubbles, streaks, brush-painted eyes and the sheen on the lead.

## 10. Pitfalls

- Flat, uniform colour fills with outlines: it reads as a vector cartoon, not glass. Every piece needs its own
  variation, streaks and bubbles.
- A random mosaic everywhere: backgrounds made of identical Voronoi cells look like a filter. Cut backgrounds into
  large pieces that follow the forms (sky bands, hills, the tree's crown).
- Lighting the glass from the front, or making the room bright: the magic is that colour comes from behind.
- Sliding glass pieces around as if they were sprites. Move light, not lead.
- Figures too small for the lead: a creature made of four tiny pieces turns to noise at film size. Make heroes big.
- Religious or heraldic iconography by default, haloes, and caricature of any people.

## 11. Building it

2D canvas. At load, build each panel from polygons in panel units, then bake lit, dim and unlit textures to
offscreen canvases (glass fill, streaks, bubbles, matting, painted trace, lead, solder, bars) with a seeded random
generator, so every render is identical. A frame: dark stone wall, the panels drawn from their textures under the
camera transform, the unlit-to-lit mix per panel through a gradient mask on a scratch canvas, the lit sequence
pieces drawn by clipping the lit texture to their polygons, then bloom, beams, motes and the floor pool. Everything
is a function of time. No outside assets are needed; the title typeface is Cinzel (OFL).

## 12. Range

- **Seasonal greeting:** four panels, four seasons, a single light front that runs through the year.
- **Museum or heritage opener:** the history of a place told window by window, ending on its real building.
- **Music video:** panels light on the beat; the chorus lights the whole window.
- **Children's story:** a fable in six panels with a creature as the hero.
- **Event opener:** the window assembles piece by piece and the event's emblem lights at the top.

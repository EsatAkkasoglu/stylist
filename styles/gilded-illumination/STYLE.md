# Gilded Illumination

> A fable unfolds inside a hand-painted manuscript page, where burnished gold leaf lights up as the story touches it and the camera travels through foliate borders.

## 1. Essence

The page of a hand-made medieval-style book, painted on calfskin vellum: flat jewel pigments, black ink outlines,
patterned grounds, coiling vine borders, and raised gold leaf that flashes when light crosses it. Stories are told
as continuous narration, one figure appearing several times across one picture. The feeling is warm wonder, like
holding something precious and old.

It is not a fantasy game map (no glossy bevels, no parchment-coloured filter over a modern drawing) and not a
stained-glass window (no lead lines, no backlit glass; the light here is reflected from gold).

## 2. Materials and rendering

- Vellum: off-white with a faint warm mottle (two octaves of value noise, 3 % contrast), a visible hair-side grain,
  slight cockling done with a low-frequency normal map.
- Gold leaf: laid in squares about 8 mm with faint seams, on a raised red-brown base; render as a metallic
  material (metalness 1, roughness 0.18) with a normal map of tiny punches and burnish streaks. Gold stays dark warm
  ochre until a light crosses it.
- Pigment: flat matte fills (roughness 0.95) with a darker inner rim, then a crisp ink outline 2-3 px at 1080p,
  then white-lead highlights as thin parallel strokes on folds and faces.
- Grounds behind figures: diaper patterns (small diamonds, dots in triads), painted, not tiled perfectly.
- Borders: vine scrolls with ivy leaves, small gold balls on the tendrils, a quatrefoil frame for close-ups.
- Depth: three.js planes in layers (border, figures, ground) a few centimetres apart, so a camera push gives gentle
  parallax; lit by one moving point light and a soft ambient.

## 3. Colour

| Role | Hex |
|---|---|
| Vellum ground | `#EADBB8` |
| Gold leaf (shadow) / (flash) | `#C9A23F` / `#F3D98A` |
| Lapis blue | `#1F3F8F` |
| Vermilion | `#C2391F` |
| Verdigris green | `#3E7A5A` |
| Rose pink | `#B65A6E` |
| Iron-gall ink | `#3A2618` |

Rules: no gradients inside pigment areas except the inner rim; blue and red alternate in borders and patterns;
gold is used for haloes of light, the sky ground and key objects, never for text body.

## 4. Type and on-screen text

- Titles and inscriptions: Uncial Antiqua (OFL) for display capitals, or Grenze Gotisch for a lowercase book hand.
- Captions and subtitles: IM Fell English roman and italic (OFL), in brown ink, 32 px or more at 1080p; titles 40 px
  or more.
- A first letter of a title is a painted initial: a lapis or vermilion square with a gold letter and vine fill.
- Subtitles are a speech scroll: a vellum banderole fixed at bottom centre, one width for the whole film, which
  unrolls when a line is spoken; old words fade, new words are pen-wiped on.

## 5. Motion

- 30 fps, smooth. Things appear the way they are made: a figure is painted in layers (base, gold and its flash,
  colour, inner rim, ink, white lead), strokes are laid along their path, writing is wiped on.
- Easing is calm (ease-in-out, ease-out); small springs only on small things appearing.
- The painted picture and laid gold never move; only light, the hero figure and the camera move across them.
- Gold lighting: a sheen band follows the light across the leaf; each square flashes 120 ms as it passes.

## 6. Camera

- Exponential pull out of a macro of gold leaf to the picture: from material to story.
- Push through a quatrefoil frame into a scene: entering, changing chapter.
- Follow along the path of a continuous narration: a journey, time passing.
- A foreground cloud or tower wiping across: time elided without a cut.
- Locked frame while light rakes the gold: revelation.
- The big pull back to the whole page: the story was one picture.

## 7. Music

Narrated, with a small modal band underneath. Folk-acoustic in D dorian at 76-88 BPM: a fiddle (violin) carries a
slow tune, a recorder answers it, a harp keeps a plucked pulse, a quiet portative-style organ holds drones, hand
chimes ring on each gold flash, and a low drum marks scene turns. No piano and no lush string section. The tune
rests under each spoken line and fills the gaps; it swells once, at the moment the gold ignites, then settles back
to a single drone for the last words.

## 8. Sound

- Quill scratch when writing appears, brush soft on vellum, a bright small bell on each gold flash.
- One ambience per scene (wind over a hill, a mill wheel, birds), very low, never realistic enough to break the page.
- The gold-touch moment gets a soft, rising chime chord, not a boom.

## 9. Signature moves

- The touch: a small flame or spark meets a large field of gold and rings of light spread square by square.
- Gold laid, then lit: gold sits dark and warm until a moving light makes it flash while pigment stays matte.
- Continuous narration: the same figure appears several times in one picture, revealed by the final pull back.
- Painted in layers: a figure or title builds in the order a painter would make it.
- Through the frame: a quatrefoil close-up the camera pushes through into the larger scene.

## 10. Pitfalls

- A sepia "old paper" filter on a modern drawing; the look depends on flat saturated pigment and real gold.
- Gold rendered as yellow paint, or glowing all the time.
- Perspective, cast shadows or realistic anatomy; figures are flat and stylised, with expressive hands.
- Religious iconography copied from real books; invent motifs and scenes.
- Full-frame bloom or lens flare at the climax.

## 11. Building it

- three.js with layered planes; paint textures generated on canvas (fills, outlines, pattern grounds) and a
  separate gold mask that drives a metallic shader with a moving point light.
- Write strokes as paths (SVG or arrays) and reveal by progress; white-lead strokes last.
- A tiny state machine per figure for the paint-in order.
- CC0: ambientCG paper and leather textures for vellum mottle; Freesound CC0 quill and bell sounds.

## 12. Range

- Fable or picture-book short: a moral tale told across one page.
- Holiday or festival short: a winter night lit by a single lantern touching gold stars.
- Brand origin story: a founder's journey in stations across one page, ending on the product as a painted initial.
- Museum or heritage opener: how a craft was done, shown by painting in layers.

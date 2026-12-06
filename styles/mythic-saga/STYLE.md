# Mythic Quest Saga

> A lone traveller crosses fog-drowned mountain ranges, from an ink map lit by one candle to a golden-hour summit, and the land is so large she is a speck in it.

## 1. Essence

The look of a legend being retold: old paper, firelight, and a world that is vast, quiet and very old. Every frame
argues the same thing, that the land is huge and the walker is small and keeps going anyway. The feeling is awe
with a warm core: cold distance outside, one flame or one figure that carries warmth through it.

It is painted, not photographed. Ranges are stacked flat planes of colour that fade into the sky, fog sits in the
valleys like water, and light arrives low and from the side. The map and the land are the same world in two
media: the camera passes from ink into paint and back.

It is not:
- a pixel diorama or a tilt-shift miniature (no voxel edges, no toy depth of field, no game HUD);
- a flat gold-ground fable or illuminated manuscript (no gold leaf panels, no decorative border frames, no flat
  medieval perspective). This style keeps real aerial perspective and real scale.

## 2. Materials and rendering

- **Parchment.** Warm paper with low-frequency blotches (two octaves of value noise), fine fibres (short random
  hairlines at 4 % opacity), darkened edges (a radial vignette multiplied in) and two or three tea stains (soft
  rings, darker at the rim). Built once into an offscreen canvas, never regenerated per frame.
- **Iron-gall ink.** Lines are warm near-black with slight width variation along the stroke (width follows a slow
  noise, 0.7 to 1.3 of nominal) and a darker pool at stroke ends. Mountains on the map are drawn in profile as
  small peaked humps with hatching on their shadow side; forests as rows of tiny rounded tufts; rivers as a
  doubled wavy line; paths as dashes. Ink is revealed by drawing the path progressively, never faded in.
- **Painted land.** Each ridge is a polygon from 1D fractal noise (4 octaves, sharper at the top octave for crags),
  filled with a vertical gradient (lighter at the crest where the sky light catches it, darker at the foot). A
  thin darker rim along the crest gives the watercolour edge. A paper-grain texture is multiplied over the whole
  frame at 8 to 12 % so the paint reads as being on paper.
- **Fog.** Soft horizontal bands (pre-blurred gradient sprites) between ridges; each band slides at its own speed.
  The fog colour is the sky colour at that height, so far ranges dissolve into air, not into grey.
- **Carved stone.** Grey stone with a noise-based bump (two octaves), lichen speckles in olive, and glyphs cut in:
  each carved stroke is drawn three times (a dark offset for the inner shadow, the stroke itself in stone colour,
  a light offset on the lit side). Raking light is a moving linear gradient across the face.
- **Firelight.** A candle flame is a teardrop gradient (white core, gold body, transparent orange tip) whose height
  and lean follow layered sine noise of time. Its glow is a large radial gradient in `lighter` mode.
- **Bloom.** Only on sacred or destination places (a summit, the hidden valley, a lit glyph): a soft radial glow
  added in `lighter` mode. Never on ordinary highlights.
- **Depth.** Always three layers: far atmosphere (sky, farthest ranges), middle (the walker, the stone, the map),
  near (soft fog wisps, drifting embers or dust motes, a candle out of focus).

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Parchment | `#E6D2A4` | map paper, title cards |
| Iron-gall ink | `#2A1D13` | map lines, glyphs, title type |
| Candle gold | `#F2AE45` | flame, warm accents, lit glyphs |
| Golden-hour sun | `#FFD98A` | sun disc, sky near the horizon at the payoff |
| Homeland green | `#6F8C4C` | the valley at the payoff, map forests (as wash) |
| Mist lavender | `#8F92B4` | far ranges, evening fog |
| Storm slate | `#3B4352` | the danger realm, cloud walls |
| Stone grey | `#7B756A` | carved stone, crags |

Rules:
- **A colour key per realm.** Home and the map are parchment and candle gold. The climb is cool blue-green with
  lavender distance. The danger stretch drains to storm slate with only the walker's small warm light kept. The
  payoff is golden hour: gold sky, green valley, lavender shadows.
- Aerial perspective is mandatory: each farther ridge moves toward the sky colour and loses contrast.
- Black is never pure: the darkest value is the ink colour or the slate.
- Saturated colour is spent once, at the payoff.

## 4. Type and on-screen text

- **Titles:** Cinzel (OFL), all capitals, wide letter-spacing (0.12 em), ink colour on parchment or parchment
  colour on dark. Title size about 7 % of frame height.
- **Map labels:** Cormorant Garamond Italic (OFL), ink colour, 2.2 to 3 % of frame height, set along the land they
  name, revealed by a left-to-right ink wipe as if written.
- **Invented glyphs:** the style's own 24-glyph script (see `style.json` `stylist.glyphs`): open diamonds with
  terminal dots and one inner mark. Used on stones, seals and as a line under titles. Never as a cipher for English words
  on screen, never a real or fictional existing script.
- All place names are invented. Labels name things in the picture; subtitles carry the voice and sit low-centre on
  a soft dark band, outside the camera rig.

## 5. Motion

- Slow and weighty. Camera moves last a whole shot (3 to 7 s) on cosine easing; nothing snaps.
- The world breathes: fog bands slide, cloaks and grass sway, the flame flickers, motes drift. No frame is still.
- Ink draws at a steady rate (the one linear motion allowed); labels write on in 0.6 to 1 s.
- Light moves: the sun's raking angle shifts within a shot, a glyph lights in sequence, cloud shadows cross.
- Holds are long after a reveal (1.5 s or more). Transitions are dives, cloud wipes and match cuts, not hard cuts.

## 6. Camera

- **Long-lens wide:** ranges stacked flat, a tiny figure on a crest. Says scale and distance.
- **Lone figure from behind:** the walker on a crag facing the view. Says resolve and wonder; used once, at the payoff.
- **Map dive:** a push into an inked mountain until its profile becomes a painted ridge. The style's signature move.
- **Lateral track with parallax:** near rocks pass fast, far ranges barely move. Says travel.
- **Raking close-up:** the carved stone or the map, light crossing it. Says age and memory.
- **Crane up / pull back:** at the payoff, rising to reveal what lies beyond.

## 7. Music

Music-led: an original orchestral score carries the film; at most two or three short narrated lines, spoken by
a slow, warm storyteller. Instruments: strings, French horn, timpani, harp, a solo flute or oboe for the pastoral
theme, contrabass, a little glockenspiel for light. One motif stated by the woodwind, answered by the horn, raised
an octave at the climax. Mixolydian or Aeolian colour, 66 to 80 bpm. Arc: quiet harp and flute over the map, a
swell into the dive, a fuller walking theme on the climb, thinning at the stone, low and uneasy in the danger
stretch, a half-second of true silence, then the full orchestra at the reveal. The end returns to harp and a held
chord.

## 8. Sound

Natural and sparse, under the music: candle crackle on the map, quill scratch when ink draws, wind as a slow bed
on the heights, a low stone resonance when a glyph lights, one deep impact on the payoff. Effects sit 2 to 6 dB
under the music bed. No whooshes on camera moves; the dive is carried by the music alone.

## 9. Signature moves

1. The camera dives through an inked map mountain and comes out over the real, painted range.
2. Ridges stacked in aerial perspective with seas of fog between them, a tiny walker on the nearest crest.
3. A carved stone whose invented glyphs catch the last light one by one.
4. The colour key turns from cold storm slate to golden hour in one cloud-parting reveal, bloom only on the destination.
5. A candle-lit parchment map where the ink path keeps drawing itself as the journey goes on.

## 10. Pitfalls

- Generic fantasy kitsch: dragons, crowns, glowing swords, castles on every hill. The land is the hero.
- Photo-real terrain or 3D game look; it must read as painted on paper.
- Fog as flat grey overlay; fog must take the sky's colour at its height.
- Even, frontal light. Light is low, from the side, and moves.
- Bloom on everything, or saturated colour before the payoff.
- Busy text, modern sans-serif type, or labels that fade in instead of being written.
- Any borrowed name, script, emblem, costume silhouette or melody from existing fantasy works.

## 11. Building it

- **2D canvas only.** Everything is layered 2D: parchment, ink paths and candle on the map; ridge polygons, fog
  sprites, sun and figure in the land; a stone plate with carved glyphs. Pure function of time per frame.
- Pre-render at load: parchment texture, paper grain, each ridge layer (wider than the frame for parallax), fog
  band sprites, the stone face. Per frame only composite them with camera offsets, scales and gradients.
- Ridges: seeded 1D fractal noise; the crest rim drawn as a darker stroke. Fog: blurred gradients drawn once.
- Ink reveal: build each path as a polyline, draw up to an arc-length fraction.
- Glyphs: generated from `stylist.glyphs` (open-vertex direction plus inner mark) so every film uses the same script.
- Assets: procedural only. Optional CC0 blank-paper scans for the parchment. Fonts: Cinzel and Cormorant
  Garamond (OFL).

## 12. Range

- **Fantasy book trailer:** the map opens, the dive goes into the first chapter's land.
- **Tabletop campaign intro:** the party's route inks across the map between painted vistas.
- **Event opener:** a journey to the venue told as a saga, ending on the event's emblem as a wax seal.
- **Origin story for a brand or town:** the founder's walk across the land, the map completing at the end.
- **Game reveal:** realms shown one by one in their colour keys, the title carved in stone.

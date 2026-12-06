# Ukiyo-e

> A series of woodblock-print views prints itself colour by colour on fibrous paper, and a handscroll slide carries the viewer from one quiet scene to the next.

## 1. Essence

The film is a set of Edo-period-style woodblock prints: a key line block printed in ink, flat colour blocks laid
in slightly off register, bokashi gradients in sky and water, cartouches and seals. Each view is almost still,
with one or two small living details. Scenes do not cut; they slide like a handscroll or print themselves block
by block. The feeling is contemplative travel, with space left empty on purpose.

It is not a modern anime landscape (no glowing light rays, no lens flares, no soft painterly depth) and not an
ink-wash painting (no wet, spontaneous brush; every line is a carved, even-width block line). Respect the craft:
name the techniques, never caricature people.

## 2. Materials and rendering

- Paper: warm washi with visible long fibres (stretched noise streaks, 3 % contrast) and occasional tiny specks.
- Key block: ink outlines of even weight, 2-3 px at 1080p, with slightly rounded ends and small breaks where the
  carving lifted; hair and fine pattern at 1 px.
- Colour blocks: flat, with a faint wood-grain texture inside large areas (a directional noise at 2 % contrast),
  each block offset 1-3 px from the key line (misregistration).
- Bokashi: smooth graded wipes of a single pigment, usually indigo at the top of the sky or the edge of water.
- White is unprinted paper: foam, snow, mist and blank sky are the bare sheet.
- Mounting: each print sits on a darker mount with a thin border, for handscroll slides and triptychs.
- Depth is layered planes with flat colour, not perspective rendering; 3D mode uses flat-shaded planes in
  three.js for parallax only.

## 3. Colour

| Role | Hex |
| --- | --- |
| Washi paper | #F1E7D0 |
| Sumi ink (key line) | #22201D |
| Deep indigo (bokashi, water) | #2B4C6F |
| Pale blue | #8FB3C9 |
| Vermilion (seal, one garment) | #C8452C |
| Ochre (earth, roofs) | #C9A04A |
| Sage green (pines, hills) | #7E9A6B |
| Soft pink (dawn sky, blossom) | #E4B6A6 |

- Pigments are muted and matte; never saturated digital colour.
- Vermilion is rare: the seal and at most one object per view.

## 4. Type and on-screen text

- Subtitles sit in a horizontal cartouche: a cream slip with a thick and thin ink border and a small vermilion
  seal at the left; Cormorant Garamond 500 in sumi, about 34 px, near the bottom. It prints in with the reveal mask;
  held at least max(1.8 s, speech + 0.6 s). Keep figures and ground lines above it.
- View cartouche: a vertical cream slip with a pale tab for the series title, the view title in a brush-like
  face (Yuji Syuku), a seal beside it: the full stop of each view.
- Titles live on the print as cartouches and seals, never as floating type.

## 5. Motion

- Prints are still. Each view has one or two small actions: drifting snow, slanting rain, a lantern swaying,
  a sail moving, steam from a teahouse.
- Figures and nature step at 8 fps; rain and fast water at 12 fps; the camera moves on ones (24 fps).
- Printing reveal: each block appears over about 0.3 s with a diagonal baren sweep with a soft noisy edge,
  sliding 5-6 px into registration as it lands.
- Cartouches drop in with a fade and short slide; a seal stamps (scale 1.35 to 1 in 0.2 s).
- What never moves: the composition's key lines once printed.

## 6. Camera

- Locked frame on one sheet: reading a print on a wall.
- Handscroll slide right to left through the mounting gap: travel, the next station.
- Very slow push toward a framing device (a window, a gate, a bridge arch): attention narrowing.
- Tilt past the border into the mount: something larger than the print.
- Pull back from one sheet to the whole series: the collection seen whole.
- Pan across a triptych: one scene too wide for one sheet.
- Hard cut to a blank sheet: a held breath, ma.
- Allowed transitions: scroll slides, printing reveals, a wash back to paper, a cut to blank.

## 7. Music

- Format is art: image and sound first, little or no narration.
- A breathy end-blown flute lead, a plucked lute (pluck voice in a shamisen-like register), koto-like dan tranh
  for flowing water, a deep barrel drum (taiko-like) for weight, struck rarely.
- Free tempo or a slow 60-70 bpm, built on a pentatonic mode with half steps (in-scale colour).
- Silence is structural: each view ends with a rest; the blank sheet gets total silence.

## 8. Sound

- Paper rustle under scroll slides, the soft press of the baren for each block, a temple-bell-like chime for a
  seal, wind through pines, rain on a roof.
- Quiet and sparse; each view gets one sound bed and one accent.

## 9. Signature moves

- A series of views: one constant subject placed differently in each composition.
- The handscroll: the camera slides and the next print arrives instead of a cut.
- Printing block by block: key line first, then each colour lands slightly off and snaps into register.
- Paper is the white: snow or mist floods the frame and washes the print back to a blank sheet.
- The frame is an object: something big enough breaks out of the border into the mount.
- Alternate impressions: the same key block reprinted with day and night colour blocks.

## 10. Pitfalls

- Copying famous prints, especially a giant curling wave or a well-known mountain composition.
- Gradients everywhere; bokashi belongs to sky and water edges only.
- Smooth, constant animation; prints are still.
- Stereotyped figures or costume cliches; draw people with the same care as landscapes.
- Digital glows, drop shadows or lens effects.

## 11. Building it

- 2D canvas with each view built as ordered layers (key block, then colour blocks) drawn as vector shapes with
  texture masks; registration offsets animate on reveal.
- Bokashi as a vertical gradient clipped to its block; wood grain and paper fibre as shared noise textures.
- The handscroll is a long strip of mounted prints translated right to left; triptychs are three sheets on one mount.
- For 3D parallax, three.js planes with the same flat textures and an orthographic-leaning camera.
- Assets: none required; a CC0 paper texture from ambientCG is optional.

## 12. Range

- Travel films: the stations of a route as a print series.
- Poetry readings: one view per verse.
- Craft and culture explainers about printing itself.
- Seasonal greetings: one place through four seasons.
- A product's journey from maker to home as a handscroll.

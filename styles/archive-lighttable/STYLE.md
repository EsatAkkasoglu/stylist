# Archive Light Table

> Documents, glass negatives and photographs lie on a glowing table, and a loupe glides from one to the next so the viewer reads the evidence line by line.

## 1. Essence

The film is an archivist's desk seen from above: a backlit table, a few physical records, and one magnifying
loupe that does all the editing. The feeling is patient attention, the pleasure of finding the line that proves it.
Every claim is shown on its own source before it is said aloud.

It is not a scrapbook collage (no torn edges, no stickers, no playful overlap) and not a forensic crime board
(no red string, no pinned mugshots, no alarm). Objects are handled with care, laid square, and rarely moved.

## 2. Materials and rendering

- The table: a matte opal glass sheet lit from below, a soft radial falloff from centre (100 %) to corners (70 %),
  framed by a dark wooden or anodised rim 3-5 % of frame width. A faint dust layer (sparse 1-2 px specks, 4 % alpha).
- Paper: off-white sheets with a fibre noise texture (two octaves of value noise, 3 % contrast), soft contact
  shadow (8 px blur, 25 % alpha) where it meets the glass. Backlight shows through thin paper: a 6 % lighter
  halo near edges and a faint ghost of type from the reverse side.
- Glass negatives and slides: inverted tones, a cool cast, a dark emulsion border with a chipped corner,
  backlit so they glow more than paper does.
- Photographs: paper prints with a 4 px white border and slightly lifted corners (a 1-2 degree perspective tilt).
- The loupe: a circular lens with a black rim 6-8 px, a thin bright inner ring, 1.6-2.5x magnification inside,
  a gentle barrel distortion near the rim and a soft specular crescent at top left.
- Depth: the table is a flat plane; objects in three.js are thin boxes (A mode). Inside a photograph, a 3-4 layer
  parallax stack gives depth only when the loupe carries us in.

## 3. Colour

| Role | Hex |
| --- | --- |
| Table glow | #F4EEDC |
| Table rim and shadows | #1B1A17 |
| Paper | #E8DDC4 |
| Ink and type on records | #2A2620 |
| Signal accent (leaders, highlights, rings) | #E39B2D |
| Negative cool cast | #9FB4BF |
| Caption plate | #121417 |
| Sepia print tone | #8A6A45 |

- The records keep their own colours; the film adds only the amber signal colour, and only for marks it makes
  (rings, leaders, underlines, a develop edge).
- Never tint the whole frame. Never use a second accent.

## 4. Type and on-screen text

- Identifiers, dates and readings: Space Mono or DM Mono, 17-34 px; a hero reading 74-120 px.
- Labels: Inter, 21-36 px, medium weight.
- Titles and the single name a photograph carries: a text serif such as Fraunces or Libre Caslon, 60-76 px.
- Labels attach to objects with an amber anchor dot, a ring and a vertical leader; text wipes in from the leader.
- Subtitles: bottom centre on a dark caption plate with a 3 px amber top edge, Inter 30 px, held at least
  max(1.8 s, speech + 0.6 s).
- Quote the record when possible: crop the actual line rather than retyping it.

## 5. Motion

- 24 fps, on ones. Camera parameters move on smooth, monotone curves with no overshoot.
- The loupe lands with a fast ease-out (about 0.4 s) and lifts the same way.
- Leaders draw in 0.3-0.6 s; text wipes in after the leader reaches its end; numbers count up and land on the word.
- Holds are for reading: a held record stays 2.5-4 s.
- What never moves: the table, and the content of a record outside a photograph space. Papers are placed
  once and stay put.

## 6. Camera

- Table glide (slow pan with a slight roll): moving to the next piece of evidence.
- Loupe landing, then push into the lens: choosing one object.
- Tracking along a line inside the lens: reading.
- Dolly with parallax inside a photograph: being there.
- Rise out of the lens: the evidence is noted.
- Pull back to the whole table: everything at once, the closing index.
- No cuts, fades to black or page turns between objects; the loupe and the glide are the transitions.

## 7. Music

- Format is narrated; the score sits under the voice and breathes in the holds.
- Felt piano lead, sustained cellos as pad, soft vibraphone pulse, a glass sparkle when something is seen.
- 66-72 bpm, slow harmonic rhythm (one chord per bar or two), minor or modal colour that lifts to major at the find.
- Arc: quiet survey, a small rise toward the key record, one bar of silence just before the reveal, warm resolve
  on the pull-back.

## 8. Sound

- Room tone of a quiet archive at -38 LUFS: a ventilation hush, a distant clock.
- Paper slides and lifts, the soft click of the loupe touching glass, a faint metal tick when a reading lands.
- Effects sit 8-12 dB under the voice; no impacts, no risers.

## 9. Signature moves

- Negative to positive under the loupe: a develop front spreads from the lens centre with a thin warm edge.
- The line lights up: one line of type brightens while the rest dims, then one word lifts out into a reading card.
- Into the photograph: the lens rim grows past the frame and the print gains layered depth.
- Measuring on the photograph: a perspective ruler with ticks crowding toward the horizon lands on the recorded figure.
- Two records side by side: two cropped sources held until both are read before one is struck.
- The table becomes the index: each object's tag flies into one list on the closing pull-back.

## 10. Pitfalls

- Fake ageing: coffee rings, burnt edges and heavy sepia on everything read as a theme-park prop.
- Moving the records around to fill time; the camera moves, the evidence stays.
- Claims with no visible source line.
- Loupe magnification above 3x, which turns paper fibre to mush.
- Neon or saturated accents on archival material.

## 11. Building it

- three.js, orthographic-leaning perspective camera (fov 20-28) above a plane; each record a thin box with a
  canvas texture (type set in canvas, then noise and shadow applied).
- The loupe is a second render target sampled through a circular mask with barrel distortion in a fragment shader.
- The develop effect is a shader mixing negative and positive textures by a radial distance field from the lens centre.
- A photograph space is a separate scene of 3-4 parallax planes rendered into the lens target.
- Assets: the user's own scans are best; otherwise draw invented documents in canvas. Paper textures from
  ambientCG (CC0).

## 12. Range

- Brand history: the first order book, the first workshop photograph, the patent drawing.
- Museum guides: one object, its label, its story.
- Family stories: letters and prints from a single drawer.
- Science history: lab notebooks and plate photographs.
- Product lineage: every model's spec sheet laid out and indexed.

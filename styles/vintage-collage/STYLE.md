# Vintage Engraving Collage

> Cut-out engravings of hands, machines and animals slide across old cream paper, jumping like a misregistered print, to tell the life story of an everyday object.

## 1. Essence
A collage built from nineteenth-century style line engravings: fine cross-hatched illustrations cut out with
scissors, laid on aged paper, moved by an unseen hand and printed with slightly off registration. Wit comes from
scale and juxtaposition: a giant hand lifting a factory, a sheep beside a pencil the size of a tree. The feeling
is a clever magazine essay, curious and dry-humoured. It is not a modern photo collage (no colour photographs,
no glossy cut-outs), and it is not a forward-looking patterned collage (no foil, no star fields, no saturated
textile grounds).

## 2. Materials and rendering
- Ground: cream paper with foxing spots (sparse brown blotches, 2 to 6 per frame area, soft edges), fibre noise
  and a darker edge vignette of 10 percent.
- Engravings: drawn in code as line art made of hatching, never solid fills. Shade by line density:
  parallel hatching at 4 px spacing for mid-tones, cross-hatching at 3 px for shadow, stipple for skin.
  Line weight 0.8 to 1.6 px, varying with tone along the line (swelling lines).
- Cut-outs: each piece has a slightly irregular scissor edge offset 3 to 6 px from the drawing, a thin white paper
  margin, and a soft drop shadow (4 px offset, 6 px blur, 25 percent) to show it lies on the ground.
- Print registration: a second ink layer (the tint) offset by 2 to 4 px, jumping to a new offset on cuts.
- Tints: flat transparent colour blocks printed under some pieces, multiply blend, edges not matching the drawing.
- Data: comparisons drawn as engraved objects stacked or scaled (a column of coins, a row of sheep).

## 3. Colour
| Role | Hex | Use |
|---|---|---|
| Paper | #EFE6D2 | ground |
| Paper shadow | #D9CCB0 | vignette, folds |
| Engraving ink | #2A2420 | all line work |
| Tint red | #C2462E | one tint block, a highlight |
| Tint teal | #3F7E7A | second tint for a contrast |
| Ochre | #D4A548 | gold, light, a sun |
| Fox brown | #B8916A | foxing spots |
Rules: line work is always brown-black. Tints are flat and printed under, never on top. Two tints per scene at most.

## 4. Type and on-screen text
- Display: Playfair Display Black or IM Fell English for headings in the manner of an old masthead, 90 to 160 px.
- Labels: IM Fell English small caps 28 px, printed on small paper slips pinned or glued on the collage.
- Captions in the lower third set like an old print caption: italic, centred under the scene, 34 px, ink colour.
- Dates and numbers in old-style figures. Type can be cut out of paper too, with the same scissor edge.

## 5. Motion
- Pieces slide on and off as if pushed by a hand: 10 to 14 frames with a snap settle and a 1 degree rotation
  wobble on landing.
- Cuts are print-registration jumps: the tint layer jumps offset, then the scene slides.
- Rise reveal: a piece rises from below the frame edge.
- Limited animation: mechanical parts (a gear, a pump arm, a sheep's jaw) move on a pivot in 2 or 3 positions,
  at 8 to 12 fps, like a paper puppet.
- Paper flutter: a piece can lift and curl at a corner (a quick mesh warp) when replaced.
- What never moves: the paper ground, except when the camera moves over the table.

## 6. Camera
- Wide establishing on the assembled collage, then follow a moving piece, then push in to read a label.
- Through a shape: the camera moves through a cut-out window, a keyhole or the hole of a gear into the next scene.
- Whip pan sideways along the table, with a paper seam between the two scenes.
- Match cuts on the same piece at a new size; match on action as a piece leaves one scene and enters the next.
- Rise along a growing engraved data stack, then pull back so the whole comparison is in frame.
- Keep the view on the paper: never cut to a photograph or to a flat colour screen.

## 7. Music
Narrated; a music-hall chamber march with a wink. 104 to 116 BPM, 2/4, major with chromatic passing notes.
- Lead: clarinet tune, slightly comic. Counter: xylophone runs.
- Pad: pizzicato violins on offbeats. Pulse: staccato bassoon. Bass: staccato tuba oom-pah.
- Sparkle: glockenspiel for an "aha". Timpani for a big scale reveal.
- No piano. A full stop of the band for the punchline, then a single clarinet note.

## 8. Sound
- Paper: slides, a scissor snip on new pieces, a page turn between chapters, glue tap.
- Type: an old typewriter or letterpress clack when labels land.
- A small bell for a correct answer or a finished object.
- Effects at -22 LUFS under the voice.

## 9. Signature moves
1. A giant engraved hand enters the frame and moves a whole factory like a chess piece.
2. Misregistered tint blocks that jump on every cut, like a press slipping.
3. Pass through a gear's hole into the next century.
4. A comparison built as a rising stack of engraved objects, then a pull back.
5. A label slip glued on with a tap and a little bounce.

## 10. Pitfalls
- Using actual scanned historical engravings without checking they are public domain; drawing them in code is safer.
- Solid black fills or vector-flat shapes instead of hatching.
- Too many colours; tints are flat and few.
- Modern fonts or clean digital captions.
- Moving everything at once; collage reads when one piece moves at a time.

## 11. Building it
- 2D canvas. Each engraving is a set of hatching paths generated from simple shape masks (fill a shape with
  parallel lines clipped to it, density from a tone map), cached to an offscreen canvas with its cut-out edge.
- Scene graph of pieces with pivots for limited animation.
- Public-domain engravings (old encyclopaedias, patent drawings) may be used if their status is verified.
- Fonts: Playfair Display, IM Fell English (OFL), self-hosted.

## 12. Range
- History of an object: the zip fastener, the bicycle, the teacup.
- Magazine explainer on an idea: how credit works, why cities grew.
- Archive or collecting story: one item from a museum drawer.
- Science history: the instruments behind one discovery.
- Book trailer for nonfiction.

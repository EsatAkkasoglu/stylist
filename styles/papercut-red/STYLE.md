# Red Paper-cut

> Folded red paper is snipped once and opens into a lace of blossoms, fish and lanterns that glows when lamplight shines through its holes.

## 1. Essence

The folk paper-cut of East Asian festival windows: one sheet of thin red paper, folded and cut with scissors
or a blade into symmetric lace, then pasted on a window or lit from behind. Figures are flat cut-outs pinned
at rivet joints, moving in hard poses like shadow puppets made of paper. The feeling is warmth, luck and
handwork at the turn of the year. It is not a generic flat vector look (edges are cut, with tiny tabs and
uneven kerf, and every shape must hang together as one sheet) and not a shadow-puppet play (colour is red
on cream and light shines through holes, not silhouettes on a screen). Honour the craft; never caricature
people, and use no written characters, real seals or religious icons unless the user supplies and asks.

## 2. Materials and rendering

- Paper: a thin sheet with fibre texture (ambientCG paper, multiplied at 10 percent), a tiny edge darkening
  (0.5 px) on every cut, and slight translucency: lit from behind, red becomes a deep glowing orange-red.
- Cut language: crescent "moon" cuts, sawtooth borders (teeth 4-6 px), swirl curls, dot punches, scale and
  wave patterns; positive (yang) cuts keep lines, negative (yin) cuts keep areas. Lines are at least 3 px
  wide, and every island is connected to the sheet by a bridge.
- Layers: up to five paper planes in 3D (three.js) with real parallax and soft drop shadows (offset 6 px,
  blur 10 px, 25 percent) onto a cream or window-light ground.
- Folding: a flap split into about 16 strips, each compressed by cos(theta) and enlarged along the fold by
  1 + 0.28 x height, darker as it stands up, a lighter back colour past 90 degrees, a crease line after.
- Back-light: a warm lamp behind a cut-out turns its holes into light and projects the pattern on the world
  (a projected texture with blur proportional to distance).
- Motifs (invent arrangements): plum blossom, fish with curling fins, lanterns, clouds, waves, a rooster,
  rosettes with 8- or 12-fold symmetry, a moon gate, pine boughs.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Festival red | #C8102E | the paper, most figures |
| Deep red | #8E0C22 | shadow layers, subtitle banner |
| Glow red | #F0432F | red paper lit from behind |
| Cream | #F4E9D4 | ground, wall, window paper |
| Gold | #D9A441 | rare accents: lantern tassels, the seal, the title edge |
| Ink black | #1C1414 | night ground, deep background |
| Lamp | #FFC76B | light coming through holes |

Rules: red on cream by day, red and lamp on ink by night. Gold appears at most twice per frame. No gradients
on the paper itself; tone comes from layering, light and shadow.

## 4. Type and on-screen text

- Fraunces SemiBold for subtitles, about 44 px, cream on a deep red paper banner with sawtooth edges and
  swallow-tail ends, low in frame with a paper shadow. It drops in on two 12 fps steps, as if pasted.
- Titles are cut-out letters (counters are real holes) popping in letter by letter on 12 fps steps, framed by
  sawtooth strips and closed with a square seal cut from an invented geometric mark.
- Small credits may be printed ink on cream paper, Fraunces Regular 24 px.
- Hold at least max(1.8 s, speech + 0.7 s); cues never overlap.

## 5. Motion

- Characters step at 12 fps (pose sampled at floor(t x 12)/12); camera, light, weather, flames and flying
  pieces move on ones at 24 fps.
- Rigs pin pieces at rivets (neck, shoulders, elbows, hips, knees, jaws, tails). Hard poses, tiny eases,
  one-step overshoots (a pop to 1.15x for one step). Weight comes from size and camera shake.
- In profile, keep a raised near arm forward of the face or let a prop cover the overlap.
- Folds take about half a second each and land on a percussion hit.
- Camera moves are slow and staged: 16-24 frames for short moves, push-throughs for scene changes.

## 6. Camera

- Extreme close-up tracking the blade tip: making, attention to craft, a beginning.
- Flat front view, locked: the cut-out as an emblem, a title, a family portrait.
- Slow pan across paper layers with parallax: a village, a route, a timeline.
- Top-down tabletop: folding, cutting, sorting as the plot.
- Push toward one lit piece, pull back to many: one act spreading.
- Rotation around a rosette's centre: order, a cycle.
- Pull back to the paper-cut pasted on a real window: the film was a thing someone made.
Transitions are paper actions: fold, page turn, peel, a sheet flying off, a cut through the frame. No dissolves.

## 7. Music

A bright East Asian chamber ensemble in a pentatonic mode: plucked lute (pipa voice) for the lead, a two-string
bowed fiddle (erhu voice) for the counter-melody, a plucked zither (dan_tranh) for running patterns, and large
barrel drums for the folds and the climax. No piano, no Western strings. 96-112 bpm in duple metre, G major
pentatonic. Arc: zither alone with the first cut, lute enters as figures come alive, drums on each big unfold,
a full festive statement for the lantern ending. A two-beat silence before the final unfold.

## 8. Sound

- Paper foley carries the film: scissor snips (two-blade metallic click with paper tear), the soft thud of a
  sheet landing, crisp folds, a rustle when a banner drops.
- A small metallic chime when a lantern lights; a drum thud when a large figure lands.
- Snips are close and present (they are the craft); ambience is a quiet room or soft winter wind outside.

## 9. Signature moves

- Fold, cut, unfold: a sheet folded 2, 4 or 8 times, one cut, many shapes open on a strong beat.
- Holes are light: a back-lit cut-out glows and projects its pattern onto the world.
- Symmetry replicates: a rosette peels off and multiplies into window flowers, then fireworks.
- Scraps have a future: the bits that fall while cutting return as snow, confetti or stars.
- Everything is one sheet: a ridge stands up and becomes a creature; a wave becomes a road.
- Mirrored pair: two figures cut from one folded sheet move as twins.

## 10. Pitfalls

- Shapes that could not be cut from one sheet (floating islands, lines thinner than a blade can leave).
- Smooth vector gradients and perfect edges with no paper texture: it reads as clip art.
- Writing characters you cannot verify, real seals or religious symbols; stereotyped faces or costumes.
- Everything moving on ones: the paper loses its weight.
- Western orchestral scoring or a generic "oriental" riff.

## 11. Building it

- Generate cut patterns procedurally on a 2D canvas: draw one wedge (1/8 or 1/12) with crescents, sawtooth and
  dots, then mirror and rotate; check connectivity with a flood fill so no island floats.
- Render each layer as a texture on a three.js plane; back-light with a light behind a semi-transparent
  material and a projector texture onto the ground.
- Puppets: pieces as separate textures parented at rivet pivots; animation sampled on 12 fps.
- CC0: ambientCG paper textures, Poly Haven interior HDRI for a window ending.

## 12. Range

- Festive greeting: a family's window filling with paper flowers as the year turns.
- Folk tale: a clever fisher outwits a river spirit, all in cut paper.
- Craft film: how one fold makes eight petals, step by step.
- Brand story for a tea house or bakery: the shop's front cut from one sheet.
- Lesson on symmetry: 4-, 6- and 8-fold rosettes compared.

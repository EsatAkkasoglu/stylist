# Hand Block Print

> Carved wooden blocks stamp a shirt fabric in three colours, one pass per beat, until the pattern runs off the table.

## 1. Essence

The craft of hand block printing on cotton: a printer inks a carved wooden block, presses it onto cloth stretched over
a padded table, and repeats it along the length, one colour block after another, using small registration marks to
line up each pass. The beauty is in repetition with human variation: each impression slightly different in pressure,
alignment and ink load, the dye soaking into the weave. The single feeling: warm, rhythmic handwork.

It is not woodcut on paper (a single relief print, black ink, bold carving) and not stencil-duplicator print (grainy layered spot
colours on paper, misregistration as a digital effect). This style is repeat stamping on cloth, and the pattern goes
on forever.

## 2. Materials and rendering

- Cloth: undyed cotton, warm off-white, with a visible plain weave (a procedural crosshatch of threads at 3 px pitch,
  thread brightness varying 4%), soft folds where it leaves the table.
- Table: a long padded printing table covered with layered cotton, the cloth pinned at the edges.
- Blocks: carved wooden blocks (teak-like warm wood, end-grain texture) with a handle on the back; the carved face holds
  the motif in relief, darker where ink has soaked in over years.
- Impression: the motif composited onto the cloth with a multiply blend, an ink-load mask (noise, 75-100% coverage),
  slight edge bleed (0.6-1.2 px blur, then threshold at 60%), and thread-level breakup where ink skips high threads.
- Variation per stamp: position jitter 0.5-2 px, rotation 0.2-0.6 degrees, pressure gradient across the block
  (one side 10% lighter).
- Registration: tiny dot marks at block corners that the next block aligns to; outline block sits slightly off the
  fill (1-2 px) sometimes, as in real work.
- Dyes behave like natural dyes: translucent, overlapping colours mix (indigo over turmeric reads green).

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Cotton | #F1E8D6 | the cloth |
| Madder red | #A8322D | first block, ground motifs |
| Indigo | #253A6B | outline block |
| Turmeric | #E0A526 | fill block |
| Overlap green | #4F6B45 | indigo over turmeric, emerges naturally |
| Wood | #7A4E2D | blocks, table frame |
| Sunlight | #FFF2D2 | drying light, highlights |

Rules: only the three dye colours are stamped; overlaps are computed by multiply, never picked; the end card uses the
same dyes on cotton.

## 4. Type and on-screen text

- The label name is itself a carved block stamped on cloth: letters drawn as hand-cut shapes from Fraunces SemiBold
  outlines, with chisel nicks along the edges.
- Supporting text: Fraunces Regular 30-36 px in indigo on cotton, or Work Sans Medium 26 px for small details.
- Text stamps in with the same per-stamp jitter and ink breakup as the motifs.
- No subtitles in the promo cut.

## 5. Motion

- One stamp per beat at 108 bpm: the block lifts, moves to the next mark in 6-8 frames, presses down on the kick for 3
  frames (a slight squash of the pad), then lifts to reveal the print.
- The printer's hands stay mostly out of frame; the block itself carries the action.
- A full repeat runs at a steady march down the cloth; on the final pass the camera speeds up and the stamps blur into
  a running pattern.
- The cloth lift: the printed length rises off the table and billows in a breeze, gentle cloth simulation over 2 s.
- Never moves: stamped impressions never slide or animate after pressing.

## 6. Camera

- Top-down over the table for the stamping, the block entering and leaving frame.
- A low raking angle across the cloth to show the weave and ink sitting in the threads.
- A tracking shot moving with the repeat down the table.
- The lift: camera tilts up as the cloth rises into sunlight, then cuts to the finished shirt in motion.

## 7. Music

Promo; music carries it. 108 bpm in 4/4, D major, warm and bright. A hammered-zither melody (use dan_tranh with tremolo
as the stand-in for a santoor), a pair of hand drums carrying a tabla-like pattern (darbuka high and low with frame
drum strokes), electric bass locking with the kick, acoustic guitar strums on the offbeat, and a kalimba sparkle. Every
block stamp lands on the kick. Arc: a single drum and the zither for the first block, bass enters with the second, full
groove with the third, open and airy for the drying cloth. Silence: one beat before the cloth lifts.

## 8. Sound

- The stamp: a dull woody thump on the padded table, per beat, -18 dB.
- Ink tray: a soft tacky dab before each first press.
- Cloth: a rustle and flap as it lifts and dries.
- Outdoors: a light breeze and distant birds for the drying shot, -32 dB.
- A bicycle bell for the final shot.

## 9. Signature moves

- A block pressing down on the beat and lifting to reveal a crisp but imperfect impression.
- Three passes building one pattern: ground, outline, fill.
- The pattern marching on past the edges of the frame.
- Dyes overlapping into colours no one picked.
- The printed length lifting into sunlight.

## 10. Pitfalls

- Perfect digital repeats with no jitter or ink variation.
- Bright synthetic colours that do not read as natural dyes.
- Reusing specific workshops' heritage motifs or geographically protected patterns as brand marks; draw original motifs.
- Caricaturing people or the craft; show the work and the cloth, credit the craft tradition in words.
- Paper texture instead of a woven cloth texture.

## 11. Building it

- 2D canvas for stamping: each block is an alpha mask (procedural motif drawn in code: a vine, a leaf, a small bloom);
  composite with multiply, per-stamp transform jitter and a noise ink-load mask; draw the weave as a texture beneath.
- Keep the stamped cloth on one large offscreen canvas so each new impression accumulates.
- The lift: three.js cloth (a subdivided plane with verlet springs) textured with the printed canvas.
- Assets: Poly Haven and ambientCG cotton fabric and wood textures (CC0); motifs are procedural.

## 12. Range

- Sample film: "Weft & Block" (25 s, promo). A carved block dips into madder red and stamps a small bloom, then repeats
  down a length of cotton on every kick. A second block lays indigo outlines, and a third fills them with turmeric,
  turning leaves green where it overlaps. The camera tracks the pattern running off the table. One beat of silence,
  the cloth lifts and dries in the sun, then flutters as a shirt on a passing cyclist. End card: the invented label
  "Weft & Block" stamped in indigo on cotton.
- Fashion and textile launches.
- Home goods: cushions, table linen, wrapping cloth.
- Stationery brands: patterned covers stamped by hand.
- Artisan stories: a maker's process told in one rhythmic minute.

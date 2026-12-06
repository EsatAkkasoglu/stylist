# Crayon Picture Book

> A child's waxy crayon drawing draws and colours itself on a cream page, boiling gently, while a soft voice reads the story aloud.

## 1. Essence

The page is a real picture book drawn by a confident six-year-old: waxy outlines, colouring that overshoots the
lines, a sun with a face, a house with a wonky chimney. The feeling is safety and wonder at bedtime. Drawing,
colouring and washing are the actions; the story happens as it is drawn.

It is not a polished vector cartoon (no clean fills, no tweened limbs) and not a coloured-pencil illustration
(no fine shading, no realistic proportion). Child logic beats correctness every time.

## 2. Materials and rendering

- Paper: cream drawing paper with a visible tooth (a fine grain noise at 2-3 px, 4 % contrast) and a faint
  deckle shadow at the page edge.
- Crayon line: 6-10 px at 1080p, waxy, with a broken edge where the tooth catches (mask the stroke with the paper
  grain so 10-15 % of pixels drop out). Pressure varies along the stroke, thicker at the start.
- Colouring: back-and-forth hatching rows at a shared 25-35 degree angle, overshooting outlines by 4-12 px, with
  gaps of paper left inside. Layers of two colours show both.
- Wax resist: white crayon marks are invisible on the paper and appear only when a watercolour wash passes over them.
- Wash: a translucent watercolour layer with a soft, slightly granulated leading edge and pooled darker rims.
- Boil: every stroke re-jitters under 1 px each two frames, so a held picture still breathes.

## 3. Colour

| Role | Hex |
| --- | --- |
| Paper | #FBF6EA |
| Outline crayon (violet-black) | #3B2F5C |
| Red | #D9412B |
| Sun yellow | #F2C230 |
| Night wash blue | #3E6FB0 |
| Grass green | #5E9E4A |
| Orange | #EE8A2E |
| Pink | #EE9AB4 |

- A box of eight crayons: never mix to in-between hues; layer two crayons instead.
- No black outline: the darkest mark is the violet-black.
- Washes cover large areas in one colour; crayon stays bright on top because wax resists water.

## 4. Type and on-screen text

- The book's words are the subtitles: Patrick Hand, 50-56 px, in the outline colour, bottom centre, each glyph
  tilted and offset slightly, written left to right in about 0.35 s.
- They sit on a ragged patch of blank paper (the colouring stops around them), never on a dark box.
- Hold at least max(1.8 s, speech + 0.6 s); no subtitles during wordless music.
- Titles are hand-lettered on the page (Gaegu Bold), written letter by letter; they leave by being coloured over,
  by a page turn, or by the camera moving away. Crayon never fades.

## 5. Motion

- Drawn things step at 12 fps (lines, colouring, characters, boil). The camera, the wash's leading edge and
  sparkles run at 24 fps.
- Lines draw along their length in 0.4-0.9 s; colouring fills row by row; text letter by letter.
- Acting is substitution: a new drawing per pose, on the beat. Two key drawings alternate for a repeated action
  (a flapping wing, a wave). No in-betweens.
- Calm the boil to half its amplitude when the story goes quiet.
- What never moves: the page itself, and colouring once finished in the background.

## 6. Camera

- Locked full page: the paper before drawing; a tableau.
- Push toward a character: "this one", a feeling arriving.
- Tilt along a character's gaze: we see what they see.
- Tight follow while the world draws itself ahead of the subject.
- Held wide while a wash sweeps across: night or weather falling.
- Pull out past the page edge to reveal the book on a table: the ending.
- Transitions are drawing on, colouring over, a wash or a page turn; never a dissolve.

## 7. Music

- Format is narrated; the score is small, wooden and gentle.
- Ukulele strum as the bed, clarinet melody, bassoon counter-line and staccato bassoon bass, glockenspiel for
  stars and magic, woodblock for footsteps.
- 84-96 bpm, major key, simple I-IV-V-vi harmony, a lullaby lilt in 6/8 for the night section.
- Silence for one beat just before the wash reveal; the glockenspiel plays the reveal alone.
- No strings and no grand piano: the instruments must be ones a child could hold.

## 8. Sound

- Crayon scribble on paper under each line and colouring pass (quiet, -30 dB under voice).
- A soft paper rustle for page turns, a gentle wind under night scenes.
- A wet brush sweep for the wash.

## 9. Signature moves

- Wax resist: a message hidden in white crayon from the first frame appears when the wash passes.
- Drawn live: the path, the bridge or the stairs draw themselves just ahead of the hero.
- Colouring is an action: a town lights up window by window as each is coloured yellow.
- Boil as emotion: calming the boil quiets the whole film.
- Child logic: faces on the moon, numbers in the sky, a too-tall cat.
- It is a book: pull back to the object and turn the page.

## 10. Pitfalls

- Clean vector strokes with a crayon texture laid on top; the edge must break, not just be textured.
- Smooth tweening of characters; it instantly looks like puppet animation.
- Perfect perspective and proportion.
- Fading text or images; crayon cannot fade.
- Too many colours, or blended gradients.

## 11. Building it

- 2D canvas. Each drawing is a list of strokes (polylines) with pressure; a renderer draws them progressively
  with a grain mask and per-stroke jitter seeded by floor(frame / 2).
- Colouring is generated hatching clipped to a slightly enlarged shape, revealed row by row.
- Wax resist: draw white strokes into a mask; the wash shader leaves the mask uncoloured.
- The wash is a large soft polygon advancing with a noisy edge and darker rim (two blurred passes).
- Assets: none needed; optionally a CC0 paper texture from ambientCG.

## 12. Range

- Bedtime stories and picture books read aloud.
- Kids' lessons: counting, seasons, why the moon changes shape.
- Thank-you films from a class or a family.
- Charity appeals told from a child's point of view.
- A company's story told as if a child drew it, for warmth and humility.

# Blueprint

> A footbridge draws itself on a deep-blue sheet in white line, layer by layer, while the title block quietly records every rejection until the stamp says yes.

## 1. Essence

A technical drawing on a cyanotype-blue sheet: white line, exact geometry, and the patience of someone drafting by hand.
The feeling is competence. Every line has a reason, and the film shows the reasons in the order an engineer would draw them.
It is not a neon sci-fi hologram (no glow halos, no cyan-on-black HUD) and not a pencil sketchbook (no loose graphite, no shading).
One sheet is the whole world. The camera travels over it; it never leaves the paper.

## 2. Materials and rendering

- Sheet: a full-frame plane in the base blue with a slow paper texture (low-frequency value noise, 3-4 % amplitude) and a faint fibre grain at 1 px.
- Vignette the sheet edges 8-10 % darker; a 1-2 px deckle along the trimmed edge only when the whole sheet is in view.
- Line weights at 1080p: outlines 2.5 px, detail 1.5 px, centre lines 1 px dash-dot (18-4-2-4), hidden lines 1.2 px dashed (8-5), dimension and leader lines 1 px.
- Hatching for cut sections: 45 degree lines at 7 px spacing, 1 px, clipped to the section shape.
- Lines are drawn as SVG paths or canvas strokes with `lineCap: round`, revealed by truncating arc length (`strokeDashoffset`).
- The drawing head carries a small nib glow: a 6 px soft white dot, 60 % opacity, that exists only while a stroke is moving.
- Ink sits slightly raised: a 0.5 px lighter top edge and a very soft 1 px shadow, never a drop shadow.
- Water effect (rare): a drop blooms as a radial blur plus a lighter ring; lines inside soften by 1.5 px Gaussian.
- 3D mode A: a part may be built in three.js with `EdgesGeometry` rendered in white on the blue, oblique projection animated from 0 to 0.5 depth factor.

## 3. Colour

- `#123E73` sheet blue (background)
- `#0C2C55` deep blue (vignette, title-block fill, shadow)
- `#F2F5F7` white line (all primary ink)
- `#A9C3DE` pale blue (construction lines, grid, hidden lines)
- `#E8C547` amber (one accent: the current dimension, the revision cloud)
- `#D9534F` red pencil (corrections and the REJECTED status only)
- `#7FB77E` green stamp (APPROVED only, appears once)
- Rule: white does all the work. Amber marks what we are looking at now; red and green are verdicts and appear only in the title block or a revision cloud.

## 4. Type and on-screen text

- Hand lettering for labels, notes and subtitles: Architects Daughter, uppercase, 28-36 px, tracked +40.
- Title-block fields and numbers: B612 or B612 Mono, 18-24 px, uppercase.
- The engineer's signature: Allura, once, in the title block.
- All text is lettered on left to right with the nib, at about 14 characters per second, never faded in.
- Subtitles are drawing notes: a translucent pale box with double white rules, a "NOTE / n" cell, text lettered on in about 0.35 s, a small leader tick toward the subject.
- Place notes in empty sky beside the figure, never at the bottom (that is the ground line and title block). Wrap at about 880 px.
- Hold each note at least max(1.8 s, speech + 0.6 s). Each note is also copied into the GENERAL NOTES column, so the last wide shot shows the full narration.

## 5. Motion

- 24 fps on ones for camera and draw-on.
- Drafting order is fixed: centre lines, outlines, detail, hatching, dimensions, balloons, labels. Each layer starts on a beat; items inside a layer stagger by an eighth note.
- Camera moves last 10-14 frames with a soft landing ease (fast start, long settle); motion blur on camera moves only.
- Dimensions are live: when a part moves, its arrows stretch and the number counts in real time with one decimal.
- Exploded views: parts leave one per sixteenth along their axis, eased; they return one per beat-group with a click.
- Tiny camera bumps (2-3 px, 4 frames) only for physical contact: a paper slap, a stamp.
- Never moves: the title block, the sheet border, the north arrow.

## 6. Camera

- Whole sheet on the table: establishing the document; also the final verdict.
- Medium on a figure, subject about 80 % of frame height, empty sky on one side for the notes.
- Track along a path of force (the deck, a cable, a pipe) to explain cause and effect.
- A 2x close-up cut on a downbeat for the mechanism's heart: a bearing, a bolt group, a hinge.
- Locked-off hold for deliberation: a hand revising, a decision.
- Oblique depth 0 to 0.5: the flat plan turns and gains thickness.
- A section line sweeping across to reveal hidden structure.
- Lateral pan FIG. 1, FIG. 2, FIG. 3 for versions and stages; a slow silent push-in for the one moment of wonder.
- Transitions: cuts on downbeats, or a fig number struck through and rewritten. No dissolves.

## 7. Music

- Narrated format: the voice leads, the score is a quiet working machine underneath, -20 dB below the voice.
- Baroque motor at 96 bpm in D minor, turning to D major on the approval: bassoon lead, music-box counter line, harpsichord pad, spiccato cellos pulse, pizzicato contrabass.
- Imitative counterpoint: each new layer of the drawing adds a voice entering a fifth higher, so the texture thickens as the drawing does.
- Glockenspiel sparkles only on a completed dimension.
- Silence: two beats before the final stamp; the music returns with the major chord as the green lands.

## 8. Sound

- Pen on paper: short dry scratches tied to stroke length, -26 dB, pitch randomised plus or minus 3 semitones.
- Paper handling (FOLEY/PAPER) for sheet slides and the stamp backing, -22 dB.
- Small mechanical ticks (FOLEY/MECHANICAL) when exploded parts seat; UI clicks for fig numbers rewriting.
- A low wind bed (AMBIENCE) at -34 dB, only on the closing real-world shot.
- One stamp thump for the verdict, the loudest sound in the film at -10 dB.

## 9. Signature moves

- Drafting order as story: the object draws itself the way an engineer would, one layer per beat.
- Live annotations: dimensions measure moving parts and their numbers change as you watch.
- Fig numbers as transitions: "FIG. 1" struck through and rewritten "FIG. 2 EXPLODED VIEW".
- Projection as camera: the oblique factor animates and parts fly out along the depth axis.
- The title block as story: revision rows are history and the status field is the verdict.
- Once at most, a symbol made real: a centre line becomes a road, a hatch becomes rain.

## 10. Pitfalls

- Glow, bloom or lens flares turn it into a sci-fi interface.
- Lines that fade in instead of drawing on; text that types on with a cursor.
- Random line order; outlines before centre lines reads as careless.
- Uneven line weights from scaling strokes with the camera: keep stroke width in screen space.
- Fake engineering: dimensions that do not add up, arrows pointing at nothing, gibberish notes.
- Too many accent colours; red or green outside a verdict.

## 11. Building it

- 2D canvas or SVG for the sheet and line work; each drawing is a list of paths tagged with a layer and a start beat.
- A draw-on helper truncates each path by arc length and places the nib at the head.
- Optional three.js layer (mode A) for one part rendered as white edges, composited over the sheet with the same projection.
- Scene structure: one sheet object, a camera rig with position, zoom and oblique factor keyed on beats, a notes system that letters subtitles into the sky and into the GENERAL NOTES column.
- Paper texture generated in a shader (fbm noise); no external assets needed.

## 12. Range

- Hardware launch: a product drawn, exploded and dimensioned before the real photo.
- Renovation story: the floor plan becoming a room through oblique depth.
- Engineering lesson: how a truss carries load, tracked along the force path.
- Invention biography: revision rows as the inventor's decades.
- Infrastructure appeal: a flood wall, with the water effect used once.

Demo film, "Revision Four" (narrated, 32 s): the sheet for a footbridge over a flooded stream. FIG. 1 draws; a red cloud
and REJECTED (span too long). Struck through, FIG. 2 adds a pier; REJECTED (pier in the flood channel). FIG. 3, a heavy arch: REJECTED (cost). FIG. 4
becomes a cable-stayed span, oblique depth turns it into an object, the title block's fourth row fills, the green APPROVED lands
after two silent beats, and the centre line peels off the paper to become the path the villagers walk.

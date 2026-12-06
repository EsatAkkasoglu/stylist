# Copperplate Engraving

> A plate cut in swelling black lines prints onto cream paper, every shadow built from hatching, every part named by a letter in the margin.

## 1. Essence

The look of an intaglio print from an old natural-history atlas or technical encyclopaedia: lines cut into metal, inked,
wiped and pressed into thick paper. Form comes only from line direction and spacing: parallel hatching follows the
curve of a surface, cross-hatching darkens it, stipple models soft flesh. The single feeling: patient, authoritative
wonder, as if the subject were being recorded for the first time.

It is not woodcut (bold, chunky, white-line relief with big black areas) and not a pen-and-ink sketch (loose, uneven,
hand-wobbled lines). Engraved lines are disciplined: they taper at both ends, swell in the middle and never scribble.

## 2. Materials and rendering

- Paper: cream laid paper with a faint chain-line pattern (vertical lines every 24 px, 2% darker) and fibre noise.
- Plate mark: a rectangle pressed into the paper 40-60 px inside the frame edge, a slight bevel shading (1 px light on
  top-left, 1 px dark on bottom-right) and a faint plate tone inside it (2% warmer).
- Burin line: a stroke whose width follows a sine-like profile, 0.3 px at the ends to 2.2 px at the middle at 1080p.
  Lines are long and smooth (cubic curves), never jittered.
- Shading recipe: zone 1 parallel lines following the form contour, 6 px spacing; zone 2 a second set crossing at 30-45
  degrees; zone 3 a third set or dot-and-lozenge fill; highlights left as bare paper.
- Stipple: dots 0.8-1.6 px for soft surfaces, density mapped to tone.
- Ink: slight plate-wipe tone and a 1 px ink spread (blur 0.4 px plus threshold) so lines look pressed, not vector-crisp.
- Section cuts: a cut face shown with dense uniform 45-degree hatching, as on old technical plates.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Paper | #EFE6D2 | the sheet |
| Plate tone | #E6DBC2 | inside the plate mark |
| Ink | #1C1A17 | all lines |
| Sepia ink | #4A3624 | alternate printing, older plates |
| Hand colour wash | #8FA3A0 | optional watercolour tint, verdigris |
| Hand colour warm | #C28A5A | optional tint, ochre |
| Foxing | #C9A97A | small age spots, sparse |

Rules: line work is always monochrome; hand-colouring is a flat translucent wash laid after the print, slightly out of
register with the lines (2-4 px), and never more than two wash colours in a plate.

## 4. Type and on-screen text

- Plate title above the image: IM Fell English small caps, 40 px, centred, letter-spaced 0.1 em ("PLATE XII.").
- Caption below the plate mark: IM Fell English italic, 30 px, centred.
- Key letters on the image (A, B, C...) in IM Fell English roman 26 px, placed beside thin leader lines.
- A key table in the margin lists letters and names in two columns; it builds one row per narration line.
- Subtitles: IM Fell English 32 px in ink colour on the paper margin below the caption, never over the image.

## 5. Motion

- The plate is cut on screen: lines appear one at a time along their length, contour first, then hatching zones from
  light to dark, at 400-700 px/s, each line easing in at its thin end and out at its thin end.
- A hatching zone fills as a sweep of parallel lines, 2-3 frames apart, like a burin working across.
- The print moment: an ink roll darkens the whole plate in a 10-frame pass, then the paper "lifts" (a 12-frame slide
  up with snapSettle) revealing the clean print beneath.
- Registration jumps: between plates the sheet slides 10-14 frames and the next plate lands with a 2-frame settle.
- Labels and leaders rise into place 8 frames after their part is finished.
- Never moves: the plate mark and the paper grain; the printed image itself never deforms or animates organically.

## 6. Camera

- A flat, frontal, locked view of the whole sheet as the establishing shot.
- Slow slide across the plate (no rotation) to follow the order of cutting, 20-30% zoom.
- Magnifier move: a circular loupe region at 3x drifts over hatching to show the line craft.
- Pull back from a key letter to the full plate when a part is named.
- Cut on a registration jump from one plate to the next, never a dissolve.

## 7. Music

Narrated; the score is a baroque motor at 96-104 bpm in G minor, low under the voice. Harpsichord carries steady
sixteenth-note figures, a solo cello sings the theme, a single violin answers in imitation, pizzicato contrabass walks
the bass line, and a glass harmonic tone marks each finished plate. Dry and plucked while lines are being cut; the
cello sustains only when the print is revealed. Silence: the harpsichord stops on the ink roll, and the cello enters on
the lift.

## 8. Sound

- Burin: a fine metallic scrape per line, very quiet (-34 dB), pitch varying with line length.
- Ink roller: a soft tacky roll across the plate.
- Press and paper: a low creak, then a paper peel on the lift, -24 dB.
- Plate change: a light paper slide and a small tick as the sheet registers.

## 9. Signature moves

- A surface turning round as hatching lines curve around its form.
- The ink-and-lift reveal, where the cut plate becomes a print.
- A section cut that opens an object to show its inside in dense hatching.
- Lettered parts and a margin key that build with the narration.
- A loupe pass showing the swell and taper of single engraved lines.

## 10. Pitfalls

- Uniform-width vector strokes; without the swell it reads as clip art.
- Grey fills or soft gradients instead of line tone.
- Scribbly or jittered lines that make it look like a sketch.
- Too much ageing (heavy foxing, torn edges) that turns it into a fake antique.
- Hand-colour washes that sit exactly inside the lines like a colouring book.

## 11. Building it

- 2D canvas: generate hatching procedurally by sampling a tone map and a direction field (curvature or a hand-authored
  flow field) and tracing streamlines; draw each as a polygon with the swelling width profile.
- Store each line with a start time so the cutting order can be animated; batch into Path2D objects per zone.
- Paper and plate mark are procedural; foxing is a few low-alpha noise blobs.
- For complex subjects, model a simple shape in three.js only to bake a normal and depth map, then hatch from it in 2D.
- Public-domain plate scans may be used as reference for line rhythm only, never traced.

## 12. Range

- Sample film: "Plate XII: The Lantern Squid" (32 s, narrated). On a bare cream sheet the burin cuts the outline of an
  invented deep-sea squid, then its mantle turns round under curving hatch lines and its eye fills with stipple. The ink
  roll and the lift reveal the print. A section cut opens the light organ in dense hatching; letters A, B, C appear with
  leaders as the narrator names lens, reflector and ink sac, and the margin key builds row by row.
- Museum labels: one object per plate, lettered and keyed.
- Science explainers: anatomy, botany, geology cross-sections.
- Brand heritage: the founding workshop or first product engraved as a plate.
- Instruments and machines: cutaway plates of how a mechanism works.

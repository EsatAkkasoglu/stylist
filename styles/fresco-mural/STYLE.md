# Civic Fresco Mural

> A town's water story is painted along one long plaster wall, where monumental workers and engineers carry the river into homes.

## 1. Essence

A public wall painting in true fresco: matte earth pigments soaked into lime plaster, massive sculptural figures
with simplified rounded forms, many scenes flowing one into the next inside painted architectural framing, all
along one long wall. The camera tracks along it like a visitor walking past. The feeling is dignity and shared
effort: ordinary people and their work, painted larger than life.

It is not an oil painting (no glossy impasto, no deep varnished darks; fresco is chalky and luminous) and not a
comic history (no panels, speech balloons or gutters; the scenes flow continuously across one surface).

## 2. Materials and rendering

- Plaster: warm off-white lime with a fine sandy texture (noise height map), soft light falloff, no gloss at all
  (roughness 1).
- Day-sections: faint seams where each day's fresh plaster met the last (irregular lines following figure contours),
  visible at 6-10 % darker; one seam per scene.
- Paint: flat, chalky fills with soft modelling in three to four value steps per form (no smooth airbrush), edges
  slightly soft where pigment soaked in, dark umber contour lines 3-5 px that vary in weight.
- Figures: heroic proportions (broad shoulders, large hands, heads slightly small), simplified folds as rounded
  ridges, overlapping in deep groups; faces calm and determined.
- Architecture painted on the wall: pilasters, arches and a cornice framing groups, sometimes overlapped by figures.
- Age: fine crack networks (a Voronoi-like pattern, 1 px dark lines), a few small losses showing bare plaster.

## 3. Colour

| Role | Hex |
|---|---|
| Lime plaster | `#EDE3CF` |
| Yellow ochre | `#C9963E` |
| Red earth (terracotta) | `#A9472F` |
| Raw umber (contours, shadow) | `#5C4330` |
| Earth green | `#6F7D55` |
| Lime-safe blue (sky, water) | `#5E7FA3` |
| Warm black | `#2B2420` |

Rules: earth colours dominate; blue is reserved for sky and water, so the water story reads at a glance; no
saturated modern colours; white is the plaster itself.

## 4. Type and on-screen text

- Narration carries the words; on-wall text is rare and painted: a date or a place name on a painted banner or the
  cornice, in Marcellus (OFL) caps, umber, 48-64 px, as if lettered by the painters.
- Subtitles: Source Sans 3 (OFL) 34 px, warm black on a plaster-coloured band at the bottom (85 % opacity), one line.
- End card: the town name painted on the cornice above the last scene.
- All towns, people and dates in demos are invented.

## 5. Motion

- The wall never animates as a whole; life is added sparingly: water flowing in a painted channel (a looping
  displacement of the blue), a figure's arm completing a dig in two or three painted poses, cross-faded slowly.
- Paint reveals use the day-section shapes: a scene appears by its seam outline, then its fills soak in over 1 s.
- All motion slow: 0.8-1.5 s transitions, ease in-out; holds of 3-5 s on each scene.
- Cracks and losses never change.

## 6. Camera

- Long lateral track along the wall at walking speed: history moving forward.
- Slow push into a face or a pair of hands: the human cost and pride.
- Low angle looking up the wall: monumentality.
- Raking light across the plaster (light moves, camera still): the texture and age.
- Final pull back to the full wall: the whole story at once.

## 7. Music

Narrated, with a dignified small ensemble. Folk-acoustic in 3/4 at 84 BPM, A minor: a nylon-string guitar plays the
main theme, marimba answers in warm rolled chords, cellos hold the low harmony, a steel-string acoustic guitar
strums quietly on the beat, double bass on the downbeats. The theme repeats as the camera moves forward, gaining
one instrument per scene, and turns to A major as the water reaches the fountain. Silence for the final shot of
water into a child's hands, then a single guitar chord.

## 8. Sound

- Under each scene, a faint matching sound: buckets and footsteps, picks on stone, running water.
- A trowel scrape when a new section of plaster appears.
- The water itself grows from a trickle to a clear pour across the film.
- Effects stay 12 dB below the voice.

## 9. Signature moves

- The long walk: one continuous track along the wall, scenes flowing into each other.
- Day-section reveal: a scene appears inside its plaster seam, then the colour soaks in.
- Monumental hands: a push into large painted hands holding a tool, a plan or water.
- Raking light: light crossing the plaster to show cracks, seams and age.
- Blue arrives: the only blue is the water, travelling scene to scene to the end.

## 10. Pitfalls

- Glossy, oily or airbrushed rendering.
- Comic panels or separate frames instead of one flowing wall.
- Copying the compositions, figures or symbols of famous muralists, or naming them.
- Political symbols, flags or slogans unless the user's story asks for them.
- Caricatured faces or stereotyped dress; figures are dignified and specific.

## 11. Building it

- 2D canvas: a long panorama (for example 12,000 x 1,080 px) painted from layered shapes with stepped shading, a
  plaster height map for lighting and a crack mask; a camera window tracks along it.
- Day-section masks as polygons per scene for the reveal.
- A light direction uniform for raking light computed from the height map normals.
- CC0: ambientCG plaster and concrete textures; Freesound CC0 water and tool sounds.

## 12. Range

- Civic or infrastructure documentary: a bridge, a railway, a power line told as one wall.
- Cooperative history: founders, first harvest, today's members.
- Museum film: the story of a craft or an industry along a painted wall.
- Nonprofit impact story: before and after for a community project, in one track.

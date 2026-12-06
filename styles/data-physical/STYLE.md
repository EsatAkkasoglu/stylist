# Data Physicalization

> Numbers become real objects on a tabletop, stacked piece by piece under a slow camera so a viewer can count, compare and feel the size of a figure.

## 1. Essence

Every quantity is built from countable physical units, wooden blocks, felt discs, steel plates, glass tiles, set
on a calm studio table and filmed like a product. One piece always equals a stated amount, so the size of a number
is something the eye can feel. The mood is patient, honest and tactile: the data is an installation you could
walk around.

It is not a flat infographic (no axes floating in space, no 2D bars) and not a toy world (no characters, no
play-set scenery; the objects are materials, not models of things).

## 2. Materials and rendering

- three.js with physically based materials: oak base board (roughness 0.55), painted wood blocks (0.45), wool felt
  discs (0.9, sheen 0.4), brushed steel plates (metalness 1, roughness 0.3), one brass puck for the final figure.
- Units are uniform: a block is 4 x 4 x 2 cm with 1.5 mm bevels; small random yaw (up to 1.2 degrees) and offset
  (up to 0.6 mm) per piece so a stack reads as hand-placed, never as one extruded bar.
- Lighting: one large soft key from 40 degrees above left (area light, 5,500 K), a white bounce from the right, a
  faint warm rim; soft contact shadows (shadow map 4096 plus ambient occlusion pass).
- Lens: 50-85 mm equivalent, shallow depth of field on macro shots (focus pulled by the narration), deeper on wides.
- Background: an infinite paper sweep, slightly warm, falling to a soft vignette.

## 3. Colour

| Role | Hex |
|---|---|
| Paper sweep | `#EFE9DF` |
| Oak base | `#B98B5E` |
| Series A (hero) | `#E9B730` |
| Series B (comparison felt) | `#8E9196` |
| Ink (labels) | `#22252A` |
| Verdict accent | `#D9502F` |
| Shadow tint | `#6B5A4A` |

Rules: one material and one colour per series, for the whole film. The verdict accent appears only on the verdict
plate and its rule, never on the data.

## 4. Type and on-screen text

- Numbers in a light grotesk (Inter 200-300): the hero reading 130-170 px, a stack reading 46-56 px.
- Labels and verdicts in Inter 500, 24-46 px; units, years and source lines in a monospace (Source Code Pro) 20-24 px;
  a serif (Source Serif 4) only for the title card.
- A reading is a dot on the object, a 1.4 px leader, a small swatch of the series' material, the category, then
  value and unit, on a translucent paper plate (84 % opacity).
- The source line sits in a corner, 20-22 px, ink at 60 %, from the first reading to the end card.
- Subtitles: bottom centre, Inter 500 36 px, ink on a paper plate, one line at a time.

## 5. Motion

- 24 fps on ones; the camera never fully stops (2-5 % creep on holds).
- Cascade: a stack assembles bottom to top in 0.5-1.0 s, each piece dropping a few centimetres with ease-out.
- Feed: a period's increase arrives piece by piece from out of frame (quintic ease-out, a yaw that unwinds, 8-16
  pieces per second); a counter rolls with the pieces landed.
- One heavy final object falls with gravity, one small damped bounce, its shadow tightening as it lands.
- A verdict appears only after the readings it judges have been still for at least 2.5 s.

## 6. Camera

- Macro dolly along a stack's edge with a rack focus: the unit is real and countable.
- Low lateral track along a time series: years passing, growth.
- Locked three-quarter frame on two stacks: comparison.
- Crane rising with the top of a growing stack: accumulation.
- Pull-back to near top view: the whole installation as one object.
- Slow orbit around the base: it is sculpture, and true from every side.

## 7. Music

Mallets and air under a narrator. Minimal-pulse at 104-112 BPM: a marimba ostinato in eighths, vibraphone carrying
a slow lead, glass tones for small sparkles when a reading lands, a soft pulse bass on the root. Intensity rises by
subdivision (quarters to eighths to sixteenths) as the stacks grow, never by volume alone. Harmony stays on two or
three chords in a major key with an added second. The music thins to marimba alone under each verdict, and stops
for half a bar before the final heavy object lands.

## 8. Sound

- Every placed piece has a small wooden knock (or felt thud, or metal tick by material), pitched randomly within
  a semitone, ducked so a fast feed sounds like rain rather than a machine gun.
- The final object: one metallic landing and a short bell tone.
- Room tone of a quiet studio at -50 dB. Sounds sit 10 dB under the voice.

## 9. Signature moves

- The unit close-up: push into one piece until it fills the frame and bracket it ("1 block = 100 loans").
- The paired climb: two series on one base built year by year; the crossover held still before the verdict.
- The feed: one period's increase arriving piece by piece onto last period's level.
- Chart to installation: pull back until the stacks read as a skyline, a clock or a map-shaped base.
- The last object: a single heavy piece carrying the final number engraved on its face.

## 10. Pitfalls

- Bars as single stretched boxes: the countable unit is the whole point.
- Unstated unit values, or a scale that changes between shots.
- Busy props, logos or decor on the table.
- Fast cuts; the style is one continuous take wherever possible.
- Readings that cover the objects they describe, or vanish before they can be read.

## 11. Building it

- three.js scene: base board, sweep, instanced meshes per series (InstancedMesh, one per material).
- Data drives placement: count = value / unit; place pieces in rows and layers by a stable seeded jitter.
- Labels in a 2D overlay projected from 3D anchor points every frame, pinned to free space if they would overlap.
- Narration first, then animation timed to its words; a single timeline drives camera, feeds and readings.
- CC0: Poly Haven wood and felt textures, a studio HDRI; Freesound CC0 wood knocks.

## 12. Range

- Annual report: revenue lines as stacks of different woods, the year's total as a brass puck.
- Energy or climate briefing: generation sources as materials on one base, decade by decade.
- Investor update: users as felt discs, the feed of one quarter's growth.
- School lesson on scale: a lifetime of water use in glass tiles next to one day's in a single tile.

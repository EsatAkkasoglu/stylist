# Enamel Savanna

> A giraffe, a tortoise and a weaver bird learn to share the last waterhole, painted in glossy enamel with flat bright grounds, patterned skins and animals packed edge to edge.

## 1. Essence

Bright, glossy enamel painting of animals and plants in the East African tradition that grew from the 1960s:
stylised animals with bold outlines and patterned skins, flat saturated backgrounds, no perspective, every corner
filled, and the shine of house paint on board. The animals are characters with simple, clear gestures, cut out and
moved like puppets. The feeling is playful and warm, a picture-book fable told aloud.

It is not:
- **Crayon storybook**: no waxy strokes and no paper showing. Enamel is solid, smooth and glossy, with hard edges.
- **Rubber-hose cartoon**: animals are not bendy and have no white gloves. They are flat patterned shapes, moved by
  rotating cut-out parts.

Respect: this is a living art form with real painters. Never copy a known painting, never use a founder's or
cooperative's name, and avoid "safari" exoticism. Show animals and land, not caricatured people.

## 2. Materials and rendering

- **Ground**: flat saturated fields with no gradient: a sky band, a ground band and sometimes a second colour band.
  The horizon is a simple line or a row of plant shapes. There is no perspective or foreshortening.
- **Animals**: flat shapes with a 3-4 px dark outline (`#1A1410`), stylised (long necks longer, eyes large and
  almond-shaped with a white ring). Each skin carries a pattern fill: giraffe patches, tortoise hexagons, bird feather
  scallops, done as canvas pattern fills clipped to the body.
- **Gloss**: each body gets 1-3 specular strips (white at 35-55 % alpha, soft-edged, curved along the form) that
  shift slightly as the animal moves, as if light slid across wet enamel.
- **Packing**: shapes sit edge to edge; gaps are filled with leaves, flowers, dots and small birds. Aim for less than
  10 % empty ground.
- **Dots and dashes**: rows of small dots (3-5 px) along outlines and on plants, painted in a contrasting colour.
- **Cut-out rig**: each animal is 4-8 parts (head, neck, body, legs, tail) pivoting on joints; no mesh bending.
- **Rain**: glossy white teardrop strokes with a gloss strip each.

## 3. Colour

| Hex | Role |
|---|---|
| `#1E9BD7` | sky blue ground |
| `#F7C531` | sun yellow, giraffe base, dry grass |
| `#E8572A` | orange-red, flowers, giraffe patches |
| `#2E9E5B` | leaf green |
| `#7A3E9D` | purple, night and accents |
| `#F2EFE6` | gloss white, eye rings and dots |
| `#1A1410` | outline black |
| `#C9822B` | earth ochre, ground and tortoise shell |

Rules: colours are pure and saturated, placed side by side for contrast (orange beside blue, purple beside yellow).
No shading inside shapes; form comes from pattern and gloss. Dry season leans yellow and ochre; after the rain, green
and blue take over.

## 4. Type and on-screen text

- **Faces** (OFL): Baloo 2 ExtraBold for the title and the lesson card, 110-150 px; Nunito 700 for subtitles.
- **Lesson card**: a flat coloured panel bordered with a row of painted dots, the text in outline black, entering with
  a cut-out slide and a small bounce.
- **Subtitles**: Nunito 700 at 40 px, outline black on a cream pill with dot borders, bottom centre. Hold for at least
  max(1.8 s, speech + 0.6 s).
- Character names appear once, as painted labels beside each animal on first entrance.

## 5. Motion

- 24 fps, but cut-out parts move on twos (12 fps) like hand-moved paper.
- **Gestures**: one clear pose per line of narration. Rotations ease in and out (8-12 frames) with a 5 % overshoot.
- **Walks**: 4-drawing cycles of leg rotation; the body bobs 4 px.
- **The bird** hops (6-frame arcs) and flutters (2-frame wing swap).
- **The tortoise** is slow on purpose: a step every 16 frames, the head extending and retracting.
- **Gloss strips** slide 6-10 px across a body as it turns.
- **Idle**: plants sway (2 deg at 0.3 Hz), tails flick every 3-5 s.
- **Never moves**: the ground fields and the horizon.

## 6. Camera

- **Flat front view** always: the camera never rotates and there is no perspective.
- **Slow lateral truck** across a wide packed panorama: the land and its animals.
- **Push-in** on one animal for its idea: the moment it speaks or acts.
- **Pull-out** to show all three together: the lesson.
- **Pan up** from the ground to the sky for rain.
- Transitions are hard cuts on the bar, or a painted leaf frame sliding across.

## 7. Music

Narrated. The score is kalimba, balafon, conga and shakers with a wordless children's chorus, in C major
pentatonic, 12/8 at 104 bpm. Call and response: the kalimba calls, the balafon or chorus answers. The mood is
playful. Each animal has a small motif: the giraffe a tall rising kalimba figure, the tortoise a low slow marimba
phrase, the bird quick high mbira notes.

Arc: light kalimba and shakers in the dry season; motifs on each animal's idea; the full chorus enters when the water
comes; a quiet kalimba cadence under the lesson card. Silence: one bar before the branch is pulled away.

## 8. Sound

- Birds and insects in the dry heat at -28 dB.
- Paper cut-out sounds (a soft slide) when parts move fast, -26 dB.
- Water trickles and glossy rain drops after the turn.
- Small chimes on each idea.
- Never use whooshes or cartoon slide whistles.

## 9. Signature moves

- **Packed panorama**: animals and plants fill the frame edge to edge as the camera trucks.
- **Gloss that slides**: light runs across wet enamel as bodies turn.
- **Pattern as character**: each animal is read by its skin pattern even in silhouette.
- **The season repaint**: the ground fields flip from dry yellow to rain green at a cut on the downbeat.
- **Glossy rain**: white teardrop strokes, each with its own gloss.

## 10. Pitfalls

- Shading, gradients or 3D rendering inside shapes.
- Empty backgrounds; the style needs packed frames.
- Copying any known painting or naming the movement's founder.
- Exotic "safari" framing, tourist jeeps or caricatured people.
- References to famous animated lion films (a lion on a rock, a sunrise chant).
- Soft muted colours.

## 11. Building it

2D canvas: vector shapes with pattern fills (`createPattern` from small offscreen tiles), gloss strips as soft white
paths with `lighter` blend, cut-out rigs as parented transforms stepped at 12 fps, and a scene list of packed
elements laid out from a simple template per scene. Patterns, plants and dots are procedural. Work with African
illustrators where possible and credit them.

## 12. Range

- **Kids' lesson series**: recurring animals, one value per episode.
- **Environmental education**: water, trees and soil told as fables.
- **Picture-book film**: a story read aloud over moving panels.
- **Wildlife charity appeal**: animals packed into a frame that slowly empties.
- **School assembly**: a short fable before a discussion.

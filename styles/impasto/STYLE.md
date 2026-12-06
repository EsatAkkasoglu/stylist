# Impasto Oil Painting

> A world laid down in thick palette-knife oil, every ridge catching the light, where colour is repainted stroke by stroke as the story changes it.

## 1. Essence

Heavy oil paint applied with a knife: short, flat, directional slabs with raised edges, broken colour and visible
ground between strokes. The paint is the subject as much as the scene. Change happens by repainting: a grey world
is re-laid in colour, a stroke at a time, as light or sound reaches it. The feeling is warm, physical and a little
melancholy, like a song heard through a window.

It is not:
- **Soft digital painting**: no smudge-brush blending, no airbrushed skies, no glossy gradients.
- **Pointillism or mosaic**: strokes are large, directional and uneven, laid with a knife, not dots on a grid.

## 2. Materials and rendering

- **Stroke**: a quad 18-60 px long and 8-24 px wide, oriented along a flow field per object (follow the form: across
  a wall, around a tree, down a roof). Each stroke has a ragged leading edge and a smooth trailing edge.
- **Height**: every stroke writes into a height buffer (ridge up to 1.0 at the edges, 0.4 in the middle). A normal
  map derived from that buffer is lit by one directional light, so ridges catch highlights and cast short shadows.
- **Colour per stroke**: the base hue jittered by +-6 % lightness and +-4 deg hue. Each stroke keeps two versions,
  grey and colour, plus a reveal time, so the world can be re-coloured stroke by stroke.
- **Ground**: a warm umber canvas weave showing through gaps (about 8 % of the area).
- **Moving figures**: procedural strokes rebuilt each frame from fixed seeds, so their paint does not boil. Walk
  cycles, IK arms and props are built from the same stroke system.
- **Light**: a single key light whose angle can drop to grazing for the raking-light move.
- **Small text and data** stay crisp DOM text over the painting. Knife strokes cannot carry small letters.

## 3. Colour

| Hex | Role |
|---|---|
| `#3A2C24` | umber ground |
| `#6B7A8F` | slate blue, shadows and dusk sky |
| `#D9A441` | ochre, lamplight and wheat |
| `#C2452D` | cadmium red, the warm accent |
| `#E9DCC0` | lead white, highlights and ridges |
| `#4E6B3A` | sap green, foliage |
| `#8A8580` | paint grey, the unrepainted world |

Rules: shadows are cool (slate) and lights warm (ochre, white). The grey world is a real grey with a slight warm
bias, not a desaturated filter. Only one object may stay coloured while the rest is grey (the one coloured thing).

## 4. Type and on-screen text

- **Titles** are laid in with the knife: a stroke-by-stroke sweep of about one second in Cormorant Garamond
  Bold (OFL) shapes, 140-180 px. The world can take them off again (washed by rain, scraped, painted over), and
  they move with the world.
- **Small text** (credits, captions, data): crisp Cormorant at 28-34 px in lead white with a 40 % umber backing
  blur.
- **Subtitles** if there is a voice: plain serif, at most two lines, in a calm area of the frame. Hold for at least
  max(1.8 s, speech + 0.6 s).

## 5. Motion

- Static paint stays static. Only what the story moves moves (weather, figures, props, light). Smooth 24 fps with
  no stepping.
- **Colour re-lay**: a reveal front travels from a source at 300-600 px/s; each stroke flips from grey to colour
  over 6 frames with a tiny 1.03 scale pop, as if pressed on again.
- Actions sit on the music grid: a change of direction, a pop or a swell lands on a beat.
- Anticipation, action and follow-through on every gesture (lift before the strike, dip before the snap, swing
  after the stop).
- **Paint ribbons** (sound made visible) travel on a spline at 200 px/s, laying a dab every 30 px.
- **Never moves**: the canvas weave and any finished stroke not touched by the story.

## 6. Camera

- **Slow truck and push on a wide**: a world observed with patience.
- **Push-in through a silence**: inner pressure, a decision.
- **Tilt up from the ground or a puddle reflection**: discovery from below.
- **Pull back from a close-up**: the world answering.
- **Rotating crane-out overhead**: pattern emerging from many paths.
- **Same wide, repeated**: before and after.
- **Locked frame, light moves**: time and weather as the actor.
- **Macro slide along the paint surface**: the matter itself; ridges 40 px tall on screen.
- Transitions are paint-over sweeps and scrapes, or hard cuts on beats. No dissolves: two layers of knife ridges
  turn to mud.

## 7. Music

Music-led. The score is acoustic with hand-made grain at 76-92 bpm: solo violin lead, accordion as the
breathing pad, harp arpeggios as the pulse, pizzicato contrabass and a few glockenspiel notes for sparkle. There
are no drums. Harmony is minor with a lift to the relative major when the colour arrives; the violin plays a simple
modal tune (Dorian) that the accordion answers.

Arc: accordion alone, a single held chord, over the grey world; the violin enters with the first coloured thing;
the harp pulse begins as colour spreads; full texture at the raking-light peak; a final unaccompanied violin phrase.
Silence: two beats of nothing before the last stroke is laid.

## 8. Sound

- A quiet place ambience (wind, distant voices, a dog) at -28 dB.
- A soft knife scrape on paint-over transitions and title lay-ins, -18 dB.
- No other effects. The music and the paint carry everything.

## 9. Signature moves

- **Colour re-laid by the knife**: a reveal wave repaints a grey world stroke by stroke.
- **The one coloured thing**: one object in colour in a grey world.
- **Motion paints the picture**: moving things drip colour as knife dabs, and their paths leave a pattern.
- **Raking light**: the light drops to a grazing angle at the peak so every ridge catches it.
- **Paint-over transition**: the next shot is laid over the last in a sweep, with a scrape.
- **Sound made visible**: a note or voice becomes a paint ribbon carrying colour to what it touches.

## 10. Pitfalls

- Strokes that boil every frame.
- Uniform stroke sizes in a grid; it reads as a filter.
- A flat-lit height map, so the impasto disappears. The light must graze.
- Dissolves, and fully saturated colour everywhere.
- Small text painted with strokes.
- Cartoon outlines on figures.

## 11. Building it

WebGL (three.js or raw): instanced stroke quads into a colour target and a height target, a lighting pass
computing normals from height, and a composite with the canvas weave. Each scene is a list of strokes generated
once from flow fields and seeded noise (`{pos, angle, len, width, grey, colour, revealT}`). Figures are stroke
rigs rebuilt per frame. All procedural; a CC0 canvas texture from ambientCG is optional.

## 12. Range

- **Music video**: a song spreads colour through a town.
- **Emotional ad**: a grey morning repainted as a family wakes up.
- **Art and culture**: a museum object rediscovered under raking light.
- **Recovery story**: a patient's ward slowly repainted in colour.
- **Season film**: the same wide repainted from winter to summer.

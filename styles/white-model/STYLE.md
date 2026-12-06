# Projection-Mapped Model

> A pure white architectural model of a city sits in a dark room, and projected light paints data onto its roofs and
> facades layer by layer.

## 1. Essence

An exhibition piece: a matte white scale model of a district, lit only by a projector from above. Each data layer
arrives as a gesture of light on the real object: buildings switching on by decade, a level climbing every facade,
the sun's shadows sweeping the streets. The feeling is calm authority: the object is real, the data is evidence,
and the camera explores it like a visitor.

It is not a glossy architectural visualisation (no realistic materials, no trees and people renders) and not a flat
GIS map (no top-down only, no basemap tiles). The white object in darkness is the whole look.

## 2. Materials and rendering

- three.js. Buildings are extruded footprints, matte white (roughness 0.9, colour `#EEEDE8`), with crisp edges
  and a slight bevel; the base board is the same white with engraved street lines.
- Lighting: room nearly black; a projector modelled as a spot light with a texture (`SpotLight.map`) carrying the
  data layer, plus soft ambient occlusion so the white volumes read in low light.
- Data on surfaces: projected colour multiplies the white; facades can carry vertical gradients (height levels).
- House lights: a soft overhead area light at full white for "lights up" moments.
- Shallow depth of field in macro shots (bokeh on near buildings), anamorphic-free, slight lens vignette.
- Pins: thin hairlines rising from roofs to labels on dark plates.

## 3. Colour

| Role | Hex |
|---|---|
| Room black | `#050506` |
| Model white | `#EEEDE8` |
| Projected cyan (primary layer) | `#3FC1E0` |
| Projected amber (time, sun, warnings) | `#F5A524` |
| Projected magenta (the subject) | `#E0457B` |
| Projected green (parks, improvement) | `#7BD389` |
| Text light grey | `#E8E8E8` |

Rules: only one or two projected colours at once. Unlit model reads as dim grey-white. Sequential data uses
brightness of one projected colour, not a rainbow.

## 4. Type and on-screen text

- Inter Tight (OFL) 200 for the big figure, 120-140 px; Inter Tight 400 for labels, 24-32 px; Source Code Pro (OFL)
  for years, coordinates and sources, 18-22 px.
- A readout panel in the left third: layer number and name, one figure, one label, one source line, a legend bar.
- Pins: hairline from a roof up to a tag on a dark plate (title 26 px, one sub line 20 px).
- A quiet identity line top-left: place, model scale, data source.
- Subtitles: Inter Tight 400, 34 px, light grey, bottom centre, one line, no background (the room is dark).

## 5. Motion

- The camera moves continuously and slowly; it changes speed with the layers and never stops dead.
- Light is the actor: a wash spreading from the projector axis, buildings switching on one by one with a brief
  flash, a level of light climbing all facades, the sun clock running.
- House lights cut fast (0.25 s, like a relay) and return slowly (1 s); the projector strikes with a short flicker.
- Counters roll while light moves and land exactly when it lands; measured lines grow from A to B with ticks.
- Never moves: the model itself. Nothing is animated physically except optional removable proposal blocks.

## 6. Camera

- Macro glide at rooftop height with shallow focus: the model is a real object.
- Crane up and back: the pattern only visible from above.
- Slow orbit with a rise: layers accumulating over the whole district.
- Side-on track along a measured line: a shadow length, a view corridor.
- Pull back as house lights return: the data stops, the object remains.

## 7. Music

Narrated; a sparse, weighty score. Glass-like bell lead in single notes, bowed vibraphone pad, marimba pulse in
slow eighths, trombone for weight under big figures, timpani soft rolls at layer changes, glockenspiel highlights
when a pin appears. 60 bpm, E-flat major with open fifths, very little movement. Arc: room tone and a single bell,
pad enters with the projector strike, marimba with the time layer, trombone and timpani at the key finding, then
everything stops for the house lights.

## 8. Sound

A quiet room ambience, a relay clunk for house lights, a projector fan and a soft strike tone, a low thump when a
layer lands, a slow riser under the sun clock. Effects sit low (-28 LUFS) and feel physical, as in a gallery.

## 9. Signature moves

- Lights out, lamp on: house lights cut, darkness, the projector strikes the first layer.
- Layers by time: buildings light up in the decade they were built, faster and faster.
- The rising level: light climbs every facade together, low buildings finishing first.
- The sun clock: shadows sweep at a real date and one shadow is traced and measured.
- The hole: only the answering set lights up, and the absence draws the shape.

## 10. Pitfalls

- Coloured or textured buildings; the model must stay white.
- Hard laser lines sweeping across the table; light gestures are soft-edged.
- Too many layers at once.
- A camera that stops and starts.
- Invented data shown as real; mark illustrative numbers as such.

## 11. Building it

three.js: building footprints from GeoJSON (or invented polygons) extruded by height. Data layers rendered to a
canvas texture in the projector's view and applied via a spot light map or a custom projective-texture shader. Sun
shadows from a directional light positioned by a solar position formula. Readouts are HTML or canvas overlays.

Demo film, "Where the Shade Falls" (35 s, narrated): house lights cut on a white model of a fictional riverside
district; the projector lights a proposed forty-storey tower in magenta; the sun clock runs a December afternoon and
the tower's shadow covers a school playground for three hours; the shadow is traced and measured; the tower steps
back into a terraced form; the sun runs again and the playground stays amber; house lights return.

## 12. Range

- Urban planning consultations and exhibitions.
- City data: housing age, flood risk, heat, transport access.
- Campus and site master plans by phase.
- Museum installations about a city's history.
- Real estate or heritage stories told with restraint.

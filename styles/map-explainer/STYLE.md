# 3D Map Explainer

> A dark relief map lit by glowing data, where the camera dives from orbit, lanes ignite along their true course and
> the ground is cut open to show what lies beneath.

## 1. Essence

A news-desk geography lesson filmed like a flight: a sober, desaturated 3D terrain at dusk, a single layer of warm
light that carries the data, and a camera that never stops moving. The feeling is understanding a place's weight:
why this strait, this river, this border matters. It is not a satellite photo tour (the land is stylised relief, not
imagery) and not a flat infographic map (it has depth, atmosphere and real camera moves). Facts are drawn onto the
ground where they happen.

## 2. Materials and rendering

- Terrain: a heightmap mesh (exaggerated 3-6x vertically) with a matte, desaturated material; hillshade from one
  low sun at azimuth 315 deg; slopes darker, flats lighter.
- Water: flat plane with a depth-tinted colour (shallow lighter) and faint bathymetric contour lines every 50 m.
- Coastlines: a 1.5 px light line; borders a 1 px dashed line.
- Atmosphere: height fog (exponential, denser near the horizon), a blue rim at the globe's edge from orbit.
- Data layer: emissive lines 3-6 px with a glow pass, pillars as stacked slabs with emissive tops, pulses as bright
  dots flowing along lines.
- Cross-sections: the terrain cut along a line, the cut face shaded in strata bands with a depth scale.
- Depth of field and bloom change continuously with camera height; nothing pops.

## 3. Colour

| Role | Hex |
|---|---|
| Deep ocean | `#071A2C` |
| Shelf water | `#12395A` |
| Land relief | `#3B4A3F` |
| Coast and border lines | `#9FB8C8` |
| Label white | `#E8EEF2` |
| Data amber (primary flow) | `#FFB547` |
| Data cyan (second flow) | `#4FD1E8` |
| Alert red (one risk only) | `#FF5A4E` |

Rules: land and sea stay muted; only data glows. Two data colours at most. Red appears once, for the risk or the
choke point.

## 4. Type and on-screen text

- Barlow Condensed for everything: country names 600 at ~30 px with wide tracking (~0.3 em), sea names 500 at
  ~21 px in pale blue, port names 15 px, data numbers 600 at 70-96 px with a small unit and a smaller source line.
- Labels sit on the map where the thing is and fade with camera height: a far set (countries, seas) hands over to a
  near set (islands, ports).
- Measurements are drawn, then labelled: a line grows from its middle, end ticks snap on, the label appears beside.
- Subtitles: Barlow 500, 36 px, bottom centre on a 55 % deep-ocean bed.

## 5. Motion

- 30 fps. The camera never stops dead: distance interpolates in log space, keys are monotone cubic, holds keep a slow
  drift (0.5 deg/s orbit).
- Data arrives by being drawn: lines grow from their source; a lane ignites with a bright head running along its
  real course (about 2 s per crossing); pulses flow in the direction of travel.
- Pillars grow slab by slab on the beat (one slab per eighth note).
- Traffic moves at a readable time-lapse speed, always inside its lanes.

## 6. Camera

- Push in from space: finding the place.
- Dive and level out (pitch from ~80 deg to ~45 deg): arriving.
- Near-locked oblique: reading a measurement.
- Orbit and crane down to the cut: looking under the surface.
- Low tracking shot along a line: travelling it.
- Crane up around a quantity: weight and scale.
- Square-on side view: an honest comparison of pillars.
- Pull back to the globe: consequence.
- Transitions are dissolves through the atmosphere with matched cameras, or the cut that opens the ground.

## 7. Music

Cinematic pulse, 92 bpm, D minor. Spiccato cellos drive eighths; pizzicato contrabass on roots; a bowed vibraphone pad
shimmers; a horn states a four-note theme at the dive and again at the pull-back; hand chimes sparkle when lanes
ignite; a low frame-drum hit on section downbeats. Arc: sparse pad in orbit, pulse enters at the dive, thins to pad
alone under the cross-section, full return for the final pull-back, ends on an open fifth.

## 8. Sound

Soft chimes when lines ignite, ticks for label and measurement snaps, a swell into the cut. Faint wind under orbit
shots. Effects stay at -26 LUFS under the voice.

## 9. Signature moves

- The dive from orbit: one push from the globe into the place through the atmosphere.
- A line ignites along its true course, leaving its boundaries and traffic behind.
- Cut the map open: sweep away one side of the terrain to show the profile beneath.
- Quantities on the ground: pillars where the quantity belongs, alternatives beside them on one scale.
- Flows converge: points light and their routes pour into one line.
- Back to the world: pull out to the globe, the data still glowing.

## 10. Pitfalls

- Saturated green land and bright blue sea; keep it muted at dusk.
- Labels floating in the sky or covering the data.
- Hard stops of the camera.
- Inventing data for a real place; use real sources or an invented place.
- Charts pasted flat over the map instead of standing on it.

## 11. Building it

three.js: a PlaneGeometry displaced by a heightmap (procedural noise for invented places, or open elevation data),
a custom shader for hillshade and contour lines, a water plane, exponential fog, and an additive data layer (lines
as tube or fat-line geometry with glow via a bloom pass). The cross-section is a clipping plane plus a generated
side wall mesh. Camera path is a list of keys interpolated in log distance.

Demo shot list, The Keldran Gate (34 s, narrated, invented geography):
0-6 s: globe at night; push in through the atmosphere to the narrow strait between the invented coasts of Varn and
Ostmere.
6-12 s: dive and level out; labels hand over: "KELDRAN STRAIT", then the port of Halse; a measurement line: 21 km.
12-18 s: two lanes ignite, inbound amber, outbound cyan; ships pulse along them.
18-25 s: orbit and crane down; the seabed is cut open: a shallow sill at 38 m, marked red, deep basins either side.
25-30 s: three pillars grow side by side: ships per day through the strait vs the two long routes around.
30-34 s: pull back to the globe; the lanes still glow, connecting to distant coasts.

## 12. Range

- River lesson: a river's course ignited source to sea, a dam's reservoir cut open.
- Energy: pipelines converging on a terminal.
- Trade news: a canal closure and the routes around it.
- Climate: a glacier's retreat shown as receding outlines on relief.
- Travel: a mountain pass flown low along the road.

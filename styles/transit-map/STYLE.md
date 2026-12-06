# Transit Map

> Coloured lines grow across a schematic city at 45-degree angles, station by station, year by year, until a whole network hums together.

## 1. Essence

The schematic route diagram: geography straightened into horizontal, vertical and 45-degree runs, stations evenly
spaced, every line a single flat colour of one width, interchanges drawn as white rings. It values clarity over truth,
and animating it shows a system growing. The single feeling: orderly growth, a city becoming connected.

It is not a geographic street map (true distances, roads, terrain) and not a neon or glowing network graph. Lines are
flat, matte and calm, on a pale ground.

## 2. Materials and rendering

- Ground: flat off-white, with an optional pale blue river and one or two pale green parks drawn in the same
  45-degree geometry.
- Lines: 14 px stroke at 1080p, round joins replaced by fixed-radius arcs (radius 28 px) at every bend; parallel lines
  run 4 px apart.
- Stations: ticks 10 px long on one side of the line, or white circles with a 4 px ink outline for interchanges;
  interchanges with several lines become a rounded capsule joining the rings.
- Termini: a short perpendicular bar.
- Labels: horizontal only, never rotated except along a 45-degree run if unavoidable.
- A small legend panel builds in the corner, one row per line.
- 3D mode A: at the end the diagram may tilt into perspective and lines lift into thin flat ribbons, with small cars
  moving along them as rounded capsules.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Ground | #F6F4EF | background |
| Ink | #1D232A | labels, outlines, interchange rims |
| River | #CFE3EE | water |
| Park | #DDEBD5 | green areas |
| Line 1 | #E2412E | red line |
| Line 2 | #1F6FB2 | blue line |
| Line 3 | #F2A81D | yellow line |
| Line 4 | #2E9E5B | green line |

Further lines: #8A4FA3 purple, #3BB3C3 teal. Rules: each line keeps its colour forever; no gradients, glows or
shadows on lines; yellow lines get dark ink labels.

## 4. Type and on-screen text

- Station names: Inter Medium 22 px, sentence case, ink colour, placed on the tick side.
- Line names in the legend: Inter SemiBold 24 px with a coloured bar swatch.
- Year counter: Inter Bold 96 px in ink at 15% opacity in a corner, counting up as the network grows.
- Title card: Inter Bold 56 px over a single horizontal line drawn under it.
- Subtitles, if any: Inter Medium 30 px bottom centre on the ground colour, no box.

## 5. Motion

- Lines extend from their first station at a steady 300-500 px/s, slowing over 6 frames into each station.
- Each station tick pops in as the line head passes (4 frames, scale 0 to 1.1 to 1.0).
- Interchange rings appear when a second line arrives, with a small ring pulse (+20% radius, 10 frames).
- The year counter steps once per new line or extension, a hard change.
- Chart builds: ridership bars may rise beside termini, 10-14 frames each.
- Never moves: existing lines and stations; the map only grows, never redraws itself.

## 6. Camera

- Continuous camera, mostly top-down: follows the head of the newest line, re-framing in 10-14 frame moves.
- Pull back step by step as the network grows, so the whole map fits by the end.
- A slow lateral pan along a long straight run to give it pace.
- Optional final tilt into perspective with moving cars on lifted lines.

## 7. Music

Music-led minimal pulse at 120 bpm; captions carry the story. Each new line adds one voice to a running ostinato in its
own register: marimba first, then spiccato violins, then xylophone, then a flute melody over the top, with pizzicato
contrabass from the second line and glockenspiel marking interchanges. E-flat major, shifting to C minor for a quiet
decade with no growth, then back. Silence: the ostinato stops for one beat before the final line closes a loop.

## 8. Sound

- A soft thump when a line reaches its terminus.
- Chimes on interchange creation, pitched to the scale.
- A light ratchet as the year counter steps.
- Tiny ticks as stations pass, very quiet (-34 dB).

## 9. Signature moves

- Lines snapping to 45-degree geometry with perfect constant-radius bends.
- Interchange rings blooming where two colours meet.
- The music thickening one voice per line, so the ear hears the network grow.
- A pale year counter ticking through decades in the corner.
- The final pull-back to a complete, legible diagram.

## 10. Pitfalls

- Arbitrary angles or uneven station spacing, which break the schematic logic.
- Glowing or gradient lines that turn it into a sci-fi graph.
- Rotated or overlapping labels.
- Copying a real city's network shape, colours and roundel-style symbols; invent the city and its marks.
- Too many lines too fast: give each line time to be read.

## 11. Building it

- SVG or 2D canvas; define each line as a list of grid nodes (on a 45-degree lattice), convert to a path with fixed
  arcs at bends, and animate stroke-dashoffset for growth.
- Stations stored with distance along the path, so ticks fire when the head passes.
- The lift: three.js with each line extruded as a thin flat ribbon along a CatmullRom curve; capsules move by
  getPointAt().
- No external assets needed.

## 12. Range

- Sample film: "Port Ellery, 1986-2026" (32 s, music-led). An invented harbour city: a red line runs along the
  waterfront in 1986 over a lone marimba ostinato. In 1994 a blue line crosses the river and an interchange ring
  blooms at "Custom House" as violins join. Yellow loops the hills, green reaches the airport, a quiet stretch of
  years passes in minor. One beat of silence, then purple closes the outer loop, the map tilts, and small cars glide
  along every line.
- Transport plans: a new line proposed and drawn into an existing network.
- Growth over time: a company's offices or a charity's partners as stations.
- Networks: supply chains or data flows simplified into lines and hubs.
- Wayfinding: a campus or festival site as a route diagram.

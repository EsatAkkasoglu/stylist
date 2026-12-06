# Satellite Briefing

> The camera falls from orbit onto one place, swipes between dated passes, and false colour makes change on the ground impossible to miss.

## 1. Essence

An analyst's briefing built from Earth-observation imagery: a globe, a ground track, a zoom down to one tile, and then
the evidence, two or three acquisitions of the same place compared by a swipe, with dates, coordinates and an area
number. The authority comes from the overhead view and the timestamps. The single feeling: sober urgency, "this is
what changed, and here is the proof".

It is not a game map or a travel map (pins, icons, cheerful colours) and not a spy-thriller screen (crosshairs, red
alerts, glitch). It is calm, dated, measured.

## 2. Materials and rendering

- Globe: a sphere with a muted procedural or public-domain Earth texture, thin atmosphere rim (Fresnel, 4% cyan), the
  terminator softly shaded, night side dark grey not black.
- Ground track: a thin dashed arc across the globe with a small square for the satellite, its swath a translucent band.
- Tiles: square image tiles with 1 px hairline borders; imagery generated procedurally (layered noise terrain, river
  and lake masks, field patchwork) and shaded with a top-left sun.
- False colour: an index view where vegetation is bright red or green and water black or deep blue; switched with a
  hard swipe, never blended.
- Swipe comparison: a vertical divider line 2 px white with a small handle; left side earlier date, right side later.
- Change outline: a 2 px contour around the changed area with an area value; earlier outline dashed, later solid.
- Overlays: lat/long graticule at 10% opacity, scale bar, north arrow, acquisition stamp in a corner of each tile.
- Light atmospheric haze (3%) and a faint sensor stripe pattern on raw tiles for credibility.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Space | #05070B | background around the globe |
| Panel | #10161E | overlay panels |
| Overlay | #E6ECF2 | lines, text, dividers |
| Telemetry cyan | #4FC3D9 | ground track, swath, UI accents |
| Water | #1B3B5A | true-colour water |
| Land | #8A8A6A | true-colour land base |
| Vegetation index | #D2483A | false-colour healthy vegetation |
| Change | #F2C14E | change outlines and the key number |

Rules: one accent (change yellow) for the finding; cyan is for instrument and orbit only; false colour must be labelled
on screen as false colour with its index name.

## 4. Type and on-screen text

- Data stamps: Space Mono Regular 20 px: "PASS 3 - 2026-08-14 10:42 UTC", "48.21 N 17.06 E".
- Headings: Inter SemiBold 40 px, sentence case, top-left, with a thin cyan rule.
- Key figures: Inter Bold 72 px in change yellow, with unit in Inter Regular 32 px ("-38 %", "212 km2").
- Subtitles: Inter Medium 32 px on a 75% panel band, bottom.
- All dates and places in the film are invented unless real data is credited.

## 5. Motion

- Orbit to ground: one continuous zoom, 3-4 s, ease-in-out, tiles sharpening as they load (blur 6 px to 0 over 8
  frames per tile level).
- Swipe: the divider travels at a steady speed across the tile in 16-24 frames, then pauses at the middle.
- Instrument sweeps: overlays and readings slide in along their axis in 10-16 frames with softLand easing.
- Change outlines draw on clockwise in 20 frames; the area number counts up with them.
- Time-lapse: up to five dated passes cut on a steady beat, the stamp changing each time.
- Never moves: the ground. Tiles never wobble; the north arrow stays north.

## 6. Camera

- Start wide on the globe, slow rotation, ground track drawing across.
- Continuous descent toward the target with a slight tilt (0 to 20 degrees) on the way, flattening to top-down.
- Locked nadir view for all comparisons.
- Slide between readings along a straight line, never a rotation.
- Final rise back to orbit, leaving the change outline visible as a small yellow mark on the globe.

## 7. Music

Narrated; the score is drone-sparse, built on synths, at 80 bpm. A wide string-like pad holds low chords, a bell pluck
pings like telemetry on each new pass, a soft eighth-note pluck pulse enters for the time-lapse, a low synth bass
anchors, and a synthetic tom and kick add weight to the key number. A minor with a held suspended fourth that does not
resolve until the final rise. Silence: the pulse cuts out when the swipe reaches the middle.

## 8. Sound

- Telemetry ticks during descent and tile loads, -32 dB.
- A ratchet click on each tool change (false colour on, outline on).
- A slow riser into the key number, ending on a low hit.
- No nature ambience; the view is from space.

## 9. Signature moves

- One unbroken fall from orbit to a single field.
- The swipe divider that shows before and after in the same frame.
- A false-colour switch that makes an invisible change suddenly glaring.
- Dated stamps ticking forward in a time-lapse of passes.
- A yellow outline that stays visible when the camera returns to orbit.

## 10. Pitfalls

- Fake precision: decimals that mean nothing, or coordinates of a real place for an invented story.
- Alarm styling (red flashing, sirens) that turns evidence into spectacle.
- Blending before and after with a dissolve, which hides the comparison.
- Overloading tiles with labels.
- Using a real operator's logos, mission names or interface look.

## 11. Building it

- three.js for the globe and descent (sphere with texture, a camera path); hand over to a 2D canvas for tiles at the
  bottom of the zoom by matching scale.
- Procedural tiles: fractal noise height, water threshold for lakes and rivers, field patchwork via Voronoi cells,
  colour by land class; generate each "pass" by altering masks (lake shrinking, a burn scar, a new road).
- Optional real imagery from open public-domain Earth-observation archives, credited on screen.
- Swipe via a clip rect; false colour via a per-pixel colour map from the land-class buffer.

## 12. Range

- Sample film: "The Lake That Moved" (32 s, narrated). The globe turns, a ground track draws across it, and the camera
  falls onto an invented lake in a dry valley. Pass 1 is dated 2016; the swipe brings in 2026 and the lake's south
  shore has retreated 4 km. A false-colour switch shows new fields drawing water along a canal. The outline draws on
  and the number counts to "-38 %". The camera rises to orbit with a small yellow mark left behind.
- Climate: glacier retreat, flood extent, wildfire scars.
- News explainers: what changed at a place in a week.
- Geography lessons: rivers, deltas, cities growing over decades.
- Agriculture: crop health in false colour across a season.

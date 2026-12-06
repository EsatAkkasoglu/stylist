# Data Loom

> Thirty years of rainfall woven row by row into a flatweave: one row of colour per year, and the missing records
> show as gaps.

## 1. Essence

Data mapped onto weaving. Warp threads run vertically as the fixed frame; each weft row is one time step, passed by
a shuttle that acts as the cursor; colour encodes the value; stepped diagonals show trends; slit gaps in the weave
mark missing data. At the end the camera pulls out and the dataset is a finished rug, its legend woven into the
border. The feeling is thoughtful and tactile: numbers given weight and warmth.

It is not stacked physical data sculpture (no plates, bars or blocks) and not a flat chart (no axes, no lines). The
loom's own logic is the encoding.

## 2. Materials and rendering

- 2D canvas weave renderer, optionally with a normal map for light.
- Warp: vertical threads 6-8 px apart, undyed, visible at the top of the loom and in slits.
- Weft: each row is 3-5 picks tall; each pick is drawn as a band of small elongated ovals (one per warp crossing)
  with alternating over/under offset, slight thickness and colour variation per pick (3 % value noise).
- Thread texture: fine diagonal twist lines inside each pick (1 px, 10 % darker), soft shading at the edges
  of each crossing.
- Slits: where data is missing, the row is left unwoven between two warp threads, showing a dark gap with warp
  visible.
- Stepped diagonals: value bands shift by one warp per row, giving the characteristic stepped edge.
- Loom: simple wooden beams top and bottom, a comb-like beater, a shuttle (pointed wooden boat shape, 80 px).
- Fabric normals (CC0) can add relief under a soft raking light from top-left.

## 3. Colour

| Role | Hex |
|---|---|
| Undyed warp | `#E8DFCC` |
| Deep wet (heaviest rain) | `#1B3A5C` |
| Wet blue | `#2E5C8A` |
| Neutral year | `#D9CBB0` |
| Dry ochre | `#C98B2E` |
| Very dry rust | `#9A4A24` |
| Slit shadow | `#3B2F25` |
| Border madder red | `#8E2F2A` |

Rules: one diverging scale (blue through neutral to ochre and rust) with five steps only, like a dyer's limited
pots. The border uses madder red and undyed warp; the room behind the loom is `#2A2420`. Missing data is never coloured; it is a gap.

## 4. Type and on-screen text

- Source Sans 3 (OFL) for subtitles, Source Code Pro (OFL) for years and values.
- The year of the current row appears beside the shuttle in Source Code Pro 24 px, fading behind as the next row starts.
- Subtitles: Source Sans 3 400, 36 px, warm off-white on the dark room below the loom, one line.
- The legend is woven: the five colours as small blocks in the border with their ranges stitched in a pixel
  font made of weft picks (each letter 5 x 7 picks).

## 5. Motion

- 24 fps on ones. The shuttle passes from one side to the other with an ease-in-out (0.6 s at teaching speed),
  the row appears behind it pick by pick, the beater swings down and packs it (6 frames).
- Teaching pace for the first rows (one row per bar at 92 bpm), then accelerating to one row per beat, so thirty
  years fit in about 25 seconds.
- Missing rows: the shuttle lifts over the gap without weaving; the beater still packs.
- Warp threads vibrate 1 px when the beater lands.
- Never: rows fading in, colours changing after they are woven.

## 6. Camera

- Close on the shuttle and the active row at teaching pace: one year, one row.
- Slow tilt up the woven fabric as rows accumulate: the trend appears as a stepped diagonal.
- Push into a slit gap: absence made visible.
- Pull out to the whole finished rug, lifted off the loom and laid flat, border and legend complete.

## 7. Music

Narrated; the score is thoughtful and steady. Nylon guitar fingerpicking as the lead, cellos sustaining the harmony,
a soft woodblock playing the shuttle rhythm, pizzicato contrabass on roots, marimba doubling the guitar in the last
phrase. D minor, 4/4 at 92 bpm, one weft row per bar at first then one per beat. Arc: woodblock and guitar alone,
cellos enter as the trend appears, the woodblock stops at each missing year (one beat of silence), full warmth at
the pull-out resolving to D major.

## 8. Sound

The shuttle's wooden slide, the beater's soft thump, a creak of the loom frame, faint room tone. The thump is on
the beat; at high speed it becomes a soft rhythm part. Effects 8 dB under the voice.

## 9. Signature moves

- The shuttle as cursor: each pass writes one time step.
- Stepped diagonal trends: the value edge climbs one warp per row.
- Slit gaps for missing data: holes you can see through to the warp.
- The woven legend: the key and ranges stitched into the border.
- The finished rug: the whole dataset as one object you could hang on a wall.

## 10. Pitfalls

- Copying motifs that carry a specific community's meanings; use pure geometry from the data.
- Interpolating missing data instead of leaving slits.
- Too many colours; a dyer has a few pots.
- Flat colour bands with no thread texture; it must feel woven.
- Decorative elements that encode nothing.

## 11. Building it

2D canvas: a grid of warp columns and weft rows driven by a CSV (year, value or empty); a classifier maps values to
the five colour steps; each row is rendered pick by pick as the shuttle passes, from a per-row reveal parameter.
The border and woven legend are generated as extra rows and columns. Optional CC0 fabric normal maps for relief.
Data from the user or a public-domain source; the demo valley and its values are fictional.

## 12. Range

- Climate stories: rainfall, temperature, river levels.
- Census and population data by year.
- Annual reports with a single long series.
- Museum data films linking textiles and statistics.
- Personal data: a year of sleep, steps or moods as a scarf.

# Data Storytelling

> A chart is drawn live by a moving pencil, mark by mark, and the story of the numbers unfolds as the camera follows
> the newest point.

## 1. Essence

An editorial chart that performs. The data is the plot: each mark is one fact, axes arrive when the narration names
the unit, annotations pin the turning points, and the camera travels with the data as it is plotted. The feeling is
earned understanding: you watched the pattern form, so you trust it.

It is not a corporate dashboard (no tiles, no glowing KPIs, no 3D pies) and not a decorative infographic (no
illustrations standing in for numbers). Every pixel encodes something or helps reading.

## 2. Materials and rendering

- Paper-white editorial page in a 2D canvas or SVG; one optional 3D layer (three.js) for a physical object that the
  data comes from, shown briefly then flattened into the chart.
- Marks: 6-10 px dots, 2.5 px lines, bars with 2 px gaps. Line joins round. No shadows except under the pencil.
- The pencil: a drawn graphite pencil sprite, 140 px, tip at the active data point; its shadow (8 % black, 6 px
  blur) meets the tip on contact.
- Axes: 1 px ink at 60 %, ticks 6 px, gridlines 1 px at 12 %, only horizontal.
- Annotations: hairline leader, small dot anchor, text block in the margin; pinned in world space.
- Gaps in data are drawn as gaps, never interpolated; a dashed hollow slot marks an unknown future value.

## 3. Colour

| Role | Hex |
|---|---|
| Paper | `#F6F3EC` |
| Ink (text, axes) | `#222222` |
| Highlight series (the story) | `#E4572E` |
| Second series | `#2E86AB` |
| Context data (everything else) | `#B8B2A7` |
| Annotation band | `#EDE6D8` |

Rules: one highlight colour per scene; everything not in the story is grey context. Colour never encodes order
(use position). Sequential values use light-to-dark of one hue. Check every pairing for colour-blind contrast.

## 4. Type and on-screen text

- Newsreader (OFL) for headlines and figure captions, Source Code Pro (OFL) for ranges, units and counters.
- The headline sits in world space above the plot, Newsreader 600, 56-72 px; fades when the camera is close.
- Subtitles are the figure caption: Newsreader 400, 34 px, left-aligned with the chart, max two lines, a hairline
  rule above, a small mono kicker showing the range drawn so far ("2014-2019").
- Numbers on marks: Source Code Pro 500, 24 px, appear on the tap, never before.

## 5. Motion

- 24 fps on ones. Marks are tapped on a musical grid: at 120 bpm one beat is 12 frames, a sixteenth is 3 frames.
  Dense data divides the beat instead of changing tempo.
- Pencil acting: a 2-frame lift before each tap, land, 1 px rebound; it hurries as data densifies, hesitates
  before a surprising value, trembles at a peak.
- Rescales step like a ratchet (each step eased over 4 frames) when the data is alarming; smooth when calm.
- Morphs between encodings sweep left to right, each mark easing over 10-14 frames with a 1-frame stagger.
- Never moves: the headline once set, the gridlines during a reading hold.

## 6. Camera

- Track the pencil with the newest mark at 60 % of frame width: past behind, future ahead.
- Full view first, then dive to one mark: the pattern before the single case.
- Pull back as axes grow out of the marks: the frame arrives with the unit.
- Punch-in over 2 frames with a decaying shake for an outlier; the frame tears to make room.
- Locked-off for a morph: the transformation is the movement.

## 7. Music

Narrated; the score is gentle electronic sonification. Each tap triggers a soft sine-bell note whose pitch follows
the value (scaled into A minor pentatonic over two octaves). A detuned saw-string pad holds the harmony, a sine
sub-bass on roots, a soft machine kick on beats 1 and 3 only once the trend is clear. 120 bpm. Arc: bells alone,
pad enters with the axes, kick enters with the trend, everything drops out for the outlier, then returns.

## 8. Sound

Pencil taps (tiny paper ticks) on every mark, a ratchet click per rescale step, a paper tear when the frame
breaks, a quiet room tone. Effects sit 8 dB under the voice; sonification bells sit between the two.

## 9. Signature moves

- One mark equals one fact: the first point is introduced alone and named.
- Axes grow with the story, appearing when the narration names the unit.
- Breaking the frame: a value too large tears the chart edge, and the torn edge stays as a scar.
- Encoding morph: bars become a waffle of people, a line becomes a slope chart.
- The empty next cell: a dashed slot for the value nobody knows yet.

## 10. Pitfalls

- Animating data you have not checked; the style promises honesty.
- Smoothing curves through missing values.
- Rainbow palettes and too many highlighted series.
- Captions over the moment a key mark lands; let it land in silence.
- Counting numbers that roll past the true value and bounce back.

## 11. Building it

2D canvas with a world-space chart and a camera transform. Data from a CSV; a timeline maps each row to a tap frame
on the beat grid. The pencil is a sprite with a small state machine (approach, lift, tap, rebound). The optional 3D
object is a three.js scene rendered to a texture that slides into the chart plane. Fonts self-hosted.

Demo film, "The Bridge Counter" (32 s, narrated): a counter on a fictional river bridge logs cyclists; the pencil
plots weekly counts across four years; a three-week gap appears where a flood closed the bridge; after a new
protected lane the line breaks the top of the frame; the last slot, next year, is a dashed empty cell.

## 12. Range

- Data journalism: elections, prices, migration, health trends.
- Climate and science: temperatures, species counts, emissions.
- Annual reports: one honest chart per key figure.
- Personal data stories: a runner's year, a household's energy.
- Classroom statistics: averages, outliers, sampling.

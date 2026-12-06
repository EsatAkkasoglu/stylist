# Visual Investigation

> An evidence-led reconstruction on black panels: frames frozen with a flash, details circled in red, and every
> source synced to one decisive instant.

## 1. Essence

A forensic newsroom reconstruction: photos, videos, documents and data laid on black panels, frozen, circled and
synced until the evidence speaks. The feeling is sober, rigorous suspense: we are finding out together, and every
claim is shown. It is not a true-crime thriller (no dramatic re-enactments, no ominous red filters, no fake glitch)
and not a corporate slideshow (no bullet points, no icons). The material is the star; graphics only point at it.

## 2. Materials and rendering

- Black panels on a near-black ground; sources sit in rectangular frames with 1 px grey borders and small mono tags.
- Sources: photos, video stills, scanned documents, maps, charts. In code, invented sources are drawn as stylised
  stand-ins: a CCTV frame (low-contrast grey, scan lines at 2 px, timecode burn-in), a phone video (vertical, slight
  rolling exposure), a typed log (monospaced lines on off-white).
- Annotations: red circles 2.5 px drawn clockwise, red dashed leaders 1.5 px (6/4 dash), yellow highlighter wipes on
  text lines at 35 % opacity.
- Loupe: a x2 magnified crop beside the circle, cropped from the same source pixels (never beyond 1 source px per
  screen px), with a thin red border.
- Clock: a large stopwatch readout or a chart playhead line in red.
- No blur, no glow, no grain added on top of sources.

## 3. Colour

| Role | Hex |
|---|---|
| Ground black | `#0B0C0E` |
| Panel | `#16181C` |
| Border and tag grey | `#8C9096` |
| Paper white (documents, headings) | `#EDEBE6` |
| Evidence red (circles, leaders, playhead) | `#E2231A` |
| Highlighter yellow | `#F2D04B` |

Rules: red only for annotations that point at evidence. Yellow only for highlighted words in documents. Source images
keep their own colours, never tinted.

## 4. Type and on-screen text

- Headings and findings: Source Sans 3 700 (30-124 px). Tags, timecodes and ticks: Source Code Pro 400/600. Quotes:
  Source Serif 4 Italic.
- Few words per frame: the readout or heading, the quoted line, one short source tag per piece of evidence.
- Source tag: a 6x12 colour chip plus "TYPE / SOURCE" in mono, at most ~16 characters, just above its frame.
- Lower third: a red bar, a place name (36 px bold) and one mono line.
- Subtitles: Source Sans 3 500, 36 px, bottom centre, white on a 70 % black strip; hold at least 1.8 s.

## 5. Motion

- 30 fps. Elements cut in (opacity in 0.1 s or less) with a 3-4-frame white flash, as if pulled from the evidence
  locker; nothing flies, bounces or scale-pops.
- Only drawn things are progressive: circles drawn clockwise in 0.5 s (ease-out cubic), leaders 0.4-0.8 s, plans
  stroke by stroke, highlights wiped, typewriter text for messages.
- Inside a frame: a slow push (at most 1.9x on a map, 1.06x on a photo); layouts change on cuts.
- The event clock eases between keyframes and runs at constant speed inside a timed run (each tick = one real second).

## 6. Camera

- Hard cut on the beat: one fact per shot.
- Slow push in on a detail: the thing that matters.
- Pan and scan across a document: reading.
- Split screen: two states at once.
- Match cut on shape: continuity of an idea.
- Pull back to the whole grid: the verdict.
- Transitions are camera-led: a slide or push-through on motion; no dissolves.

## 7. Music

Narrated investigation bed, 96 bpm, C minor. A low string-pad holds long chords, a muted saw pulse ticks sixteenths
like a clock, a round synth bass moves slowly, and a sine bell rings once for each freeze-frame. Kick and tight snare
only in the final pull-back. Arc: pad and clock pulse under the cold open, the pulse thins to nothing at the sync
point (2 s of silence), bell, then the full bed resolves to C major only if the finding is a relief.

## 8. Sound

Camera shutters on freeze flashes, ticks for the clock, paper slides for documents, a low room tone. Original sound
from sources plays when relevant, ducked under the voice. Effects at -26 LUFS.

## 9. Signature moves

- Freeze, circle, magnify: a white flash, a red circle drawn clockwise, a leader and label, a x2 loupe beside it.
- Hard sync point: one instant every source shares, with every source aligned to it.
- Three-column sync grid: sources side by side under one big stopwatch, each cutting in when it begins.
- Rewind cold open: start on the decisive frozen frame, then rewind footage with scan lines to the start.
- Data chart with a playhead: a chart across the lower frame with event bands and a red playhead carrying the clock.
- Map to plan: a map pushes in to the site and cuts to a measured plan with a view cone.

## 10. Pitfalls

- Dramatic re-enactments or ominous filters on evidence.
- Over-magnifying beyond the source resolution.
- Too much text; one finding per frame.
- Reconstructing a real event without real, credited sources; for demos invent the event completely.
- Graphics that fly, bounce or glow.

## 11. Building it

2D canvas or HTML with a deterministic timeline. Each source is a panel object with its own local clock offset
relative to the master event clock, so syncing is setting offsets. Annotation primitives (circle, leader, highlight,
loupe) draw as functions of progress. For demos, sources are generated stand-ins; with real material, load the user's
footage frames and documents.

Demo shot list, The 4:12 Bell (34 s, narrated, invented event):
0-4 s: cold open on a frozen harbour-cam frame at 04:12:07, a bell rope blurred mid-swing; rewind with scan lines.
4-10 s: lower third: "MERROW QUAY / 03:58-04:20". Three-column grid fills: HARBOUR CAM, a phone video from a moored
yacht, a typed WEATHER LOG.
10-16 s: the big stopwatch runs; a lightning flash appears in all three: hard sync point; red dashed line across the
pictures; 2 s of silence.
16-23 s: freeze, circle, magnify on the bell tower: a gull perched on the bell's rope arm; the loupe shows its wings
open.
23-29 s: data chart with a playhead: wind gusts peak at 04:12; a highlighted log line: "gusts 61 km/h".
29-34 s: pull back to the full grid; finding in Source Sans 3: "No one rang it. The wind and a startled gull did."

## 12. Range

- Fact-check: a viral photo's claimed date tested against shadows and weather.
- Incident report: a factory alarm reconstructed from logs and cameras.
- Sports: a disputed goal synced across four camera angles.
- History: archive telegrams placed on a timeline.
- Product reliability: when a sensor failed, from its own log.

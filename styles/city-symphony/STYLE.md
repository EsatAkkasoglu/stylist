# City Symphony

> A city's day is cut to a pulsing score, its traffic smeared into rivers of light and its crowds into fog, every cut landing on the beat.

## 1. Essence

A wordless portrait of a city from dawn to night, edited like a piece of minimal music: patterns repeat, layers add
one by one, and the picture's speed is the main instrument. Machines, crowds, doors and trams become rhythm.
The feeling is momentum and wonder at a system bigger than anyone in it.

It is not a travel montage (no postcard landmarks, no smiling faces to camera, no drone hero shots set to pop) and
it is not a hyperlapse reel (speed always serves the bar structure; there are calm, slow passages too).

## 2. Materials and rendering

- Source: real footage of streets, stations, harbours and rooftops (the user's own, or CC0 stock clips). This look
  cannot be drawn in code; it is an edit of photographed motion.
- Grade: slightly cool shadows, warm sodium highlights at night, contrast lifted, saturation 85 %. Fine 35 mm grain
  (sigma 0.02) laid on every frame after speed changes so it never smears.
- Speed: clips play from 0.3x to 75x. Every speed above 1x uses frame blending (each output frame averages the
  source frames it covers, capped at about 24): headlights become continuous lines, crowds become fog, clouds water.
- Grid: at peaks the frame splits into 2x2, 3x3 or 4x4 cells, each a different clip, cells re-cut on sixteenths.
- Counterpoint split: two clips side by side moving in opposite directions (escalator up, rain down).
- A thin dark vignette, 12 % at the corners; no letterbox bars unless the whole film uses them.

## 3. Colour

| Role | Hex |
|---|---|
| Night base | `#0E1726` |
| Shadow black | `#07090D` |
| Concrete grey | `#8C9096` |
| Dawn rose | `#D98E86` |
| Sodium orange (lights, the rule line) | `#F2A23A` |
| Text white | `#F4F1EA` |

Rules: the day moves through colour temperature, cool dawn, neutral noon, amber dusk, blue-black night. Text is
always the text white; the one accent graphic, a 2 px rule, is always sodium orange.

## 4. Type and on-screen text

- One face: Michroma (OFL), capitals, tracking 0.06-0.32 em.
- Left-aligned, left margin 168-196 px, never centred, never on a box; legibility comes from a soft elliptical
  darkening behind the block (alpha up to 0.6).
- Number cards: the number at 84 px with a sodium rule growing beneath it, one 24 px line saying what it counts.
  A census number locks digit by digit on sixteenths; a flow number counts up from 0 in 0.6 s with ease-out.
- Time stamps as chapter marks ("05:12", "12:00", "23:40") at 22 px, bottom left, for one bar each.
- No subtitles: the film has no voice.

## 5. Motion

- Speed ramps use smoothstep between key speeds and always mean something: a corridor accelerates out of real time
  (1x to 6x), a time-lapse ramps into frenzy (1x to 7x), a fast shot brakes into slow motion (2.2x to 0.3x in
  0.55 s) on the bar where the music stops.
- Post camera moves are sparse: slow push-ins 1.00 to 1.05-1.10 over a shot, one falling push on the opening still
  (1.0 to 1.3 in 0.35 s, ease-out). No shakes, no whip pans, no digital zoom past the upscale limit.
- Cuts land on beats. At 120 BPM and 30 fps: 1 beat = 15 frames, a triplet = 5, a sixteenth = 3.75. The edit never
  cuts faster than the current musical subdivision; all cut times come from one function of bar and beat.

## 6. Camera

- Locked-off wide on a junction, sped up: the city as a machine.
- Low static shot of feet crossing a pavement: people as pulse.
- High oblique on a road at night, 40x blended: traffic becomes light.
- Platform-level shot of a train arriving, braking into 0.3x: the pause in the music.
- Rooftop tilt from street to sky in one slow move: the end of the day.
- Pick shots with strong repeating motion; the camera itself rarely moves, the city does.

## 7. Music

Music-led, the score is written first and the edit obeys it. Minimal-pulse at 120 BPM: an organ or staccato flute
arpeggio in eighths starts alone, spiccato violins add a second pattern, contrabass enters on the bar, triplets set
3:2 against the eighths, timpani mark section changes, a horn line enters for the final peak. Harmony shifts slowly
(one chord per 2-4 bars, modal, a lift from minor to its relative major near the end). One place in the middle the
arpeggios stop and a single long chord rings for 3-4 s under the slowest picture. The film ends on a dry cut of the
whole ensemble with the reverb left ringing over black.

## 8. Sound

- No location sound by default; the score is the soundtrack.
- One impact hit at the opening downbeat and one at the final cut, low and short.
- Optional: one bar of real city sound (a tram bell, a shutter) placed exactly on a beat, then gone.
- The glockenspiel note per digit on a number lock counts as music, mixed with the band.

## 9. Signature moves

- Light river: blended night traffic turning roads into streams of light on the beat.
- Speed as instrument: ramps into frenzy and a brake into slow motion that sits where the music stops.
- The grid: a frame splitting into cells that re-cut every sixteenth at the peak.
- Number lock: one fact about the city resolving digit by digit with the score.
- Dry final cut on the bar line, reverb ringing into black.

## 10. Pitfalls

- Cutting off the beat, or faster than the music; the edit starts to look random.
- Speed-ups without frame blending: they stutter and look cheap.
- Landmark postcards, tourist cliches, or faces looking into the lens.
- Text everywhere; three or four number cards at most in a minute.
- Real company logos on trams, shops or billboards; blur or avoid them.

## 11. Building it

- Edit in code: an HTML canvas or ffmpeg-driven timeline where each clip has in/out, speed curve and a blend cap.
- Frame blending: decode at source rate, average N frames per output frame in a shader or with ffmpeg tmix.
- Grids and splits as canvas layouts keyed to the bar function.
- Assets: the user's own city footage, or CC0 stock video (CC0 licence checked per clip).

## 12. Range

- City or venue opener: a conference, a festival, a new transit line, told by its rhythm.
- Music video for an instrumental track: the edit is the dance.
- Logistics or factory film: conveyor belts and loading docks as a score.
- Anniversary film for a neighbourhood: archive stills set among today's footage, years locked digit by digit.

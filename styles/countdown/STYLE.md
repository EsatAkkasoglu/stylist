# Live Countdown Split-screen

> Four live panels share one clock, each feed tightens as the numbers fall, and at zero the grid breaks open into a single full frame.

## 1. Essence

The language of a live launch broadcast: a mosaic of feeds, each watching a different part of the same event, bound
together by one large mission clock. Tension comes from simultaneity; you see the gauge, the hands, the weather and the
object at the same moment and know they all have to agree. The single feeling: held breath.

It is not a sports scoreboard (team colours, tickers, ads) and not a hacker screen (green code, random data). Every
panel shows one readable thing that matters to the go/no-go, and the clock is the only number that never stops.

## 2. Materials and rendering

- The frame is a broadcast multiview: a 2x2 or 3+1 grid of panels separated by 6 px gutters of near-black, each panel
  with a 1 px inner border and a small label tab in its top-left corner.
- Feeds are drawn in code as clean, slightly desaturated vector scenes with a camera-feed treatment: 1.5 px scanline
  overlay at 4% opacity, light sensor noise (animated grain, 3%), mild vignette, and a burned-in timecode in one corner.
- Each panel has its own frame-rate feel: gauge panels update in discrete steps, scene panels move smoothly.
- The mission clock sits in its own bar across the bottom 12% or centre, flat, no texture, highest contrast in frame.
- Status lights: small filled circles, amber to green, with a 4 px soft glow only when lit.
- At ignition the gutters collapse to zero and the panel borders vanish, leaving one clean, grain-free image.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Gutter / ground | #0B0E12 | gutters, clock bar |
| Panel base | #1A2129 | empty panel fill, gauge backgrounds |
| Feed neutral | #8A97A3 | drawn scenery in feeds |
| Clock white | #F4F6F8 | the clock digits, labels |
| Hold amber | #F2A93B | holds, pending status, warnings |
| Go green | #3FCB7E | go status lights only |
| Ignition | #FF6A2B | the release or ignition moment, flame, spark |
| Sky | #6FA8D6 | the full-frame sky after zero |

Rules: green appears only as status; ignition orange appears for the first time at zero and nowhere before; the
full-frame finale may be saturated, the panels before it never are.

## 4. Type and on-screen text

- Clock: Space Mono Bold, tabular, 120-160 px at 1080p, format T-00:00:10, with tenths shown under ten seconds.
- Panel labels: Barlow Condensed SemiBold caps, 20 px, in a #0B0E12 tab: "PAD CAM 2", "WIND", "RELEASE".
- Status lines: Space Mono Regular 22 px, one line per panel maximum ("WIND 4 KT - GO").
- Voice callouts appear as short captions in the clock bar, left aligned, Barlow Medium 30 px, then clear after 1.5 s.
- No title cards before zero; the event name appears only in the final frame.

## 5. Motion

- The clock advances on exact second boundaries, a hard digit change, no tween; under ten seconds the tenths run.
- Each second the active panel gives a tiny 2-frame brightness pulse (+6%) in time with the tick.
- Panel content moves at real-time speed; nothing slow-motion until after zero.
- Panel swaps: a 6-10 frame slide or push-through in the direction of motion with accelExit easing.
- At T-3 every panel's grain and scanlines intensify 20% per second; at zero all motion freezes for 6 frames (a quarter
  second at 24 fps), then the grid opens outward in 10 frames.
- After zero the single frame can drift slowly up with the rising object.
- Never moves: the clock bar position, panel labels, gutter widths before zero.

## 6. Camera

- The base shot is the locked multiview: the viewer is in the control room, not in the scene.
- Push-through into one panel (it scales to fill in 8 frames) when that panel becomes the story, then back out.
- Inside panels, the drawn feeds use their own fixed broadcast cameras: a long lens on the object, a top-down on hands,
  a wide on the site.
- At zero, the camera rises into the single full-frame shot and tilts up to follow the object; the only free camera move.

## 7. Music

Music-led with sparse voice callouts. A cinematic pulse at 120 bpm, so the one-second clock tick falls on every second
beat: a low synth bass on a repeated root, a sawtooth pulse in eighths, violins holding a rising
suspended chord, a single piano note on every tenth second. D minor, harmony climbing by step every five seconds.
Everything drops out for exactly a quarter second before zero; at zero the full band lands on a D major chord and the
violins open to a soaring line. The silence is the most important bar of the score.

## 8. Sound

- Clock tick: a dry, short tick every second, -22 dB, doubling to every half second under five.
- Mechanical: a metallic latch or valve per status change, -26 dB.
- Callouts: two or three voice lines through a radio band-pass (300-3000 Hz).
- Ignition or release: a deep thump and a long low rumble, the loudest moment, -12 dB.
- Ambience in the feeds is barely audible wind and crowd murmur, -36 dB.

## 9. Signature moves

- Many feeds, one clock: the cut is replaced by simultaneity.
- Status lights turning amber to green one by one in a left-to-right sweep.
- The quarter-second hush where clock, music and grain all stop together.
- The grid breaking open into one full-frame image at zero.
- A push-through into the single panel that matters, then a retreat to the mosaic.

## 10. Pitfalls

- Fake data noise, scrolling code or random numbers: every readout must mean something.
- Clock digits that tween or wobble; the clock is authority and must snap.
- Colour in the panels before zero, which spends the finale.
- More than six panels; the eye cannot track them.
- Copying the look of a specific real agency's broadcast graphics or insignia.

## 11. Building it

- 2D canvas: one offscreen canvas per panel, composited into the grid each frame; the clock bar drawn last.
- A single master time drives everything; panels read from it so the tick, the pulse and the music align.
- Feed treatment as a post pass per panel: scanline pattern, grain from a noise texture shifted per frame, vignette.
- Grid opening: animate panel rects outward from their centres while cross-fading to the full-frame scene canvas.
- No external assets needed; scenes are simple vector drawings.

## 12. Range

- Sample film: "Dandelion-3" (32 s, music-led). A school weather balloon launch on an invented hilltop: four panels show
  the helium gauge filling, a wind sock, gloved hands on the release line and the white balloon swaying. Status lights
  go green one by one, a student's voice calls "go for release", the clock falls through ten, the band stops for a
  quarter second, and at zero the grid opens into one blue sky as the balloon rises with its tiny payload box.
- Product launches: the reveal held behind a countdown, with the product in the final full frame.
- Live event openers: a festival gate, a race start, a ribbon cut.
- New Year or anniversary idents with a city-wide multiview.
- Software releases: build, test, deploy panels turning green before the switch flips.

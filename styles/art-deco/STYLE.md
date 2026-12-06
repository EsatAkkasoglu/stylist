# Art Deco

> A gold-and-lacquer world of stepped arches, sunbursts and bulb signs where every scene opens like a pair of lift doors and the story is read off dials.

## 1. Essence

Machine-age glamour: ruled symmetry, radial light, gold used as line and engraving. The feeling is the held breath
before a grand night opens. Everything is architecture: titles are facades, transitions are doors, numbers are
dials. Every element unfolds from a centre line and locks into place with a mechanical click.

It is not:
- **Nouveau ornament**: no vines, whiplash curves or flowers. Deco is stepped, radial and drawn with a ruler.
- **Flat corporate gold-on-black**: a plain gold logo on black is not Deco. It needs keylines, steps, sheen and
  depth planes.

## 2. Materials and rendering

- **Ground**: lacquer black with faint vertical fluting (a repeating linear gradient, 6 px period, 3 % lift).
- **Gold** is never flat yellow. It is a five-stop linear gradient at 100 deg (`#6E4F17 -> #C9A14A -> #F3E0A0 ->
  #C9A14A -> #6E4F17`). On a hit a sheen band crosses it: white at 35 % alpha, 40 px wide, skewed 20 deg, `lighter`
  composite, 0.4 s per crossing.
- **Line**: a double keyline (2 px + 1 px with a 4 px gap). Corners are stepped (three 8 px steps) or quarter-fan.
  There are no rounded rectangles.
- **Motifs**: sunbursts (24-48 rays, alternately filled), ziggurat skylines, chevrons, fan arches, triple
  speed-lines, stylised fountains and floor medallions. Use at most two motifs per frame.
- **Figures**: elongated (about 9 heads tall) flat silhouettes in jade or black, each with one gold rim edge on the
  lit side. Faces are a single profile line with no features.
- **Bulbs**: circles of r 5-7 px. When on: an amber core with a radial glow (blur 18 px). When off: `#3A2E1C` with
  a 1 px gold ring.
- **Depth**: three parallax planes at most (skyline cut-out, architecture, foreground frame). There is no
  perspective except the extreme low tilt (section 6).
- **Finish**: 2 % monochrome grain, a soft vignette (corners -12 % luminance) and a slight bloom on bulbs only.
- Render on a 2D canvas at 1920x1080 and 24 fps; the 9:16 and 1:1 frames re-stack the architecture vertically
  rather than cropping it.

## 3. Colour

| Hex | Role |
|---|---|
| `#0E0D0B` | lacquer black, ground |
| `#F4EAD0` | ivory, text and highlights |
| `#C9A14A` | gold mid-tone (always used inside the gradient) |
| `#1F5E55` | jade, figures and secondary fields |
| `#2B3A55` | night blue, the sky behind skylines |
| `#E8B84A` | bulb amber |
| `#B23A2E` | lacquer red, used only as "the one colour" when the story needs one |

Rules: gold is line and engraving and covers no more than about 25 % of the frame. Large fields are black, jade or
night blue. Only one element in a film may hold a colour outside the palette (the one colour), and it keeps that
colour in every shot.

## 4. Type and on-screen text

- **Faces** (OFL): Limelight for titles, Poiret One for numbers, plaques and sign skeletons, Josefin Sans
  SemiBold for subtitles and labels, Italiana for large numerals on dials.
- **Titles** are 120-160 px, all caps, tracking +8 %, set on a stepped gold title bar over an arch or sunburst. They
  are drawn on in gold along the keyline, then a sheen sweep crosses them.
- **Subtitle card**: a lacquer bar at 88 % black with stepped ends and a double gold keyline, ivory Josefin Sans at
  40-42 px. It unfolds from the centre like a title. Hold for at least max(1.8 s, speech + 0.6 s).
- **Numbers** carry the plot in place of narration: floor indicators, clock faces, medallions, badges.
- There is no free-floating text. Every word sits on a plaque, sign, bar or dial.

## 5. Motion

- Characters step on twos (12 drawings a second). Camera, light, bulbs, gold draw-on and sheen run on ones at
  24 fps. A stepped camera reads as stutter.
- **The unfold**: a point becomes a hairline (6 frames), bars open symmetrically (8 frames), text rises 20 px
  (8 frames), then wings and a sparkle (6 frames). Exits run the same steps in reverse.
- A draw-on follows the phrase under it: a gold line grows at the speed of the clarinet run and lands on the hit.
- **Bulb ignition**: a flash at 1.6x brightness settling in 0.18 s, with a relay "chunk" on the frame. Once a sign
  is fully lit, a chase may run across it at 8 bulbs a second.
- **Easing**: `snapSettle` (a 2-frame, 3 px overshoot) only for mechanical locks such as doors, dials and switches.
  Camera moves use ease-in-out cubic over 12-24 frames.
- Every reveal holds for 12 frames before the next element starts.
- **Never moves**: the architectural frame and the sunburst centre. Rays may turn at most 2 deg/s.

## 6. Camera

- **Symmetric door split** on the centre seam: a threshold crossed. This is the default scene change.
- **Leaves sliding shut** over the live shot: a moment closed off; endings.
- **Extreme low-angle poster tilt** (a 35 deg keystone on the architecture): aspiration and towers.
- **Pull out to an architectural cutaway**: the building becomes a section and the hero a coloured dot.
- **Mirrored overhead, rotating** (4- or 8-fold kaleidoscope): people become pattern, then lock into a symbol.
- **Push-in on a dial or medallion**: the number is the plot.
- **Match-cut on shape** (circle to circle, ray to ray): two places, one rhyme.
- All moves run on the centre axis. There is no diagonal drift and no handheld.

## 7. Music

Music-led or lightly narrated. The score is 1920s-30s symphonic dance-band jazz at 150 bpm in a vintage hall:
clarinet lead, muted trumpet counter, concert piano pad, banjo four to the bar, pizzicato contrabass, brushes.
Harmony is major with sixths and ninths, chromatic passing chords and diminished turnarounds. An upward clarinet
glissando carries every gold draw-on.

Arc: the piano plays alone for 4 bars under the first unfold; the band enters on the first door split; stop-time
breaks (hits on 1 only) carry the dial shots; a full tutti chord with a cymbal lands on the lit sign. Silence comes
once: one empty beat before the last bulb lights.

## 8. Sound

- Bells and chimes on sheen sweeps, sitting 8 dB under the band.
- A relay click on each bulb, on the beat, -14 dB.
- A sprung metal latch on door leaves; a soft hit on mechanical locks.
- A light ballroom murmur may sit very low (-30 dB) behind party rooms.
- Never use whooshes. Doors sound like hardware, not air.

## 9. Signature moves

- **Counted light**: a bulb sign lights one letter per beat, so the audience counts along.
- **Threshold doors**: every scene change is a door splitting on its seam.
- **Machine kaleidoscope**: mirrored, rotating figures lock into a symbol.
- **Dials carry the plot**: a floor indicator or clock moves instead of a narrator.
- **Architectural cutaway**: the building opens into a section and progress becomes height.
- **The one colour**: a single object keeps its own colour in a gold world.

## 10. Pitfalls

- Flat yellow "gold", or gold fills over half the frame.
- Script or handwritten faces; rounded corners; drop shadows on text.
- Crossfades and generic slides.
- Party clip art (generic champagne glasses, confetti showers).
- Asymmetric layouts with no centre axis.
- Stepping the camera on twos; heavy grain that muddies the keylines.
- Too many motifs in one frame. The eye needs one sunburst, not five.

## 11. Building it

2D canvas, fully procedural. Helpers: `goldGrad(ctx,x0,y0,x1,y1)`, `sheen(t)`, `steppedFrame(w,h,steps)`,
`sunburst(cx,cy,rays,r0,r1)`, `doorSplit(t,leftImg,rightImg)`, `bulbSign(text,lit)`, `dial(value)`. Each scene is
a symmetric layer stack (sky, skyline, architecture, figures, frame); mirror the left half to build the right.
Cue every reveal from a beat list taken from the score. Fonts are OFL and self-hosted. No images are needed.

## 12. Range

- **Hotel or venue opening**: the floors as chapters, doors as transitions.
- **Gala or awards invitation**: counted light spells the date.
- **Product launch countdown**: the dial carries the days.
- **Company history**: the cutaway shows a building whose floors are eras.
- **Theatre season trailer**: a marquee chase and curtain-like leaves.

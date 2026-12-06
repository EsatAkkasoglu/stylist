# Thermal Camera

> A heat camera reveals what the eye misses: false-colour warmth, cool shadows, live spot readings and the heat that lingers after people leave.

## 1. Essence

The view of an infrared inspection camera: temperature mapped to false colour, a scale bar at the edge, a crosshair
reading a number, and a scan line that turns the ordinary world into heat and back.
The feeling is quiet discovery, like detective work with physics.
It is not a night-vision green surveillance look, and not a psychedelic colour-cycling effect. Colour means
temperature, always, and the numbers are honest.

## 2. Materials and rendering

- Scene: built as a temperature field, not as colour. Each object carries a temperature (and emissivity); a render pass outputs temperature per pixel.
- Mapping: temperature to colour through a palette lookup (a 256-px gradient texture) with adjustable level (centre) and span (width).
- Sensor look: resolution reads as about 320x240 upscaled with a soft bilinear filter and 1.5 px blur; fixed-pattern noise (a faint column pattern) plus fresh temporal noise each frame at 0.15 degrees.
- Heat physics: plumes rise and waver (curl noise advected upward), warm handprints fade over tens of seconds (exponential cooling), breath pulses.
- Visible-light side: a plain, slightly flat daylight render of the same scene for split and scan comparisons.
- Overlays: thin white lines (1.5 px), crosshairs, a scale bar on the right, a time stamp bottom left, all in the camera's own UI language.

## 3. Colour

- Heat palette (iron style), cold to hot: `#05030F` near-black violet, `#3B0F70` deep purple, `#8C2981` magenta, `#DE4968` rose red, `#FE9F6D` orange, `#FCFDBF` white-yellow.
- `#FFFFFF` overlay white (crosshairs, readings, scan edge)
- `#00E5FF` isotherm cyan (the one alarm colour, above a threshold only)
- Rule: no colour outside the palette on the thermal side except overlay white and the isotherm. The visible side is natural and slightly desaturated.

## 4. Type and on-screen text

- Readings, scale ends, time stamp and measurement names: Source Code Pro, 22-40 px.
- Labels: Inter, 20-32 px.
- Labels belong to the camera or the world: a spot meter value sits beside its crosshair; a label hangs on a leader line to its object; scale and time stamp at frame edges. No title bars or centred captions.
- Numbers keep one decimal and flicker in the last digit at the meter's 6 Hz refresh; the value shown for reading is the median.
- Subtitles (narration): Inter 32 px, white on 60 % black, bottom centre, never over the scale bar. Hold at least max(1.8 s, speech + 0.6 s); nothing smaller than 20 px.

## 5. Motion

- 30 fps; sensor noise new every frame; meter readouts at about 6 Hz.
- Overlays snap in with a short ease: crosshairs collapse onto their point in 6 frames; numbers roll up from the ambient value and land.
- A scan line travels at a steady mechanical pace (1-3 s across the frame) with a thin white edge and a faint warm glow on the thermal side.
- Camera moves 10-16 frames with a soft landing ease; motion blur on.
- Heat moves the way heat does: rising, wavering, slow to cool. Bodies breathe.
- Never moves: the scale bar and time stamp; a locked comparison frame.

## 6. Camera

- Scan line across a locked or slowly pushing frame: the invisible becomes visible.
- Fixed split with the camera trucking past: eye versus heat, side by side.
- Push onto one reading: inspection, suspicion.
- Crane or tilt over an edge: survey, extent.
- Low push onto a living thing: warmth, life.
- Locked twin frame at the same scale: judgement, before and after.
- Transitions: scan lines, splits, level/span changes, the detector's shutter freeze (a 3-frame hold with a click), cuts on beats. No cross-dissolves between visible and thermal.

## 7. Music

- Narrated: a low, close voice; music sits at -22 dB under it.
- Drone-sparse at 60 bpm in C-sharp minor: bowed vibraphone lead, a low cello drone, harp pulse in slow eighths that can become a heartbeat, glockenspiel touches on each new reading.
- Harmony: a held minor chord with one changing upper note; it resolves to major only on the living thing.
- Silence: the shutter freeze drops everything for 3 frames; the hot-spot leap gets one glockenspiel note.

## 8. Sound

- Beeps (DESIGNED/ALERT): a soft double beep when the hot-spot tracker jumps, -20 dB.
- Ticks (UI/CLICK): meter refresh ticks very faint, level/span clicks.
- Mechanical (FOLEY/MECHANICAL): the shutter calibration clack, -18 dB.
- Wind (AMBIENCE): a thin outside wind or room tone at -34 dB.
- The cooling espresso machine ticks as metal contracts, once.

## 9. Signature moves

- The scan line: a line crosses the frame and everything behind it turns to heat, or back.
- The split that travels: a fixed split while the camera moves, the world sliding from heat into plain sight.
- Level and span: narrowing the scale until faint structure appears.
- Isotherm alarm: everything above a threshold turns cyan.
- The hot-spot tracker jumps to whatever just warmed up and holds still between leaps.
- Ghosts: heat left where something was, fading in real time.

## 10. Pitfalls

- Colour that does not map to temperature; rainbow cycling.
- Wrong physics: glass that shows heat through it (it is opaque to thermal), shiny metal read as hot (it reflects).
- Static, noiseless images that look like a gradient filter.
- Readings that change wildly or have no units.
- Surveillance of identifiable people; prefer objects, animals and rooms.

## 11. Building it

- three.js scene (mode A): objects carry temperature as a uniform or vertex attribute; a custom shader renders temperature, a post pass maps it through the palette with level and span, adds blur and noise.
- Heat ghosts as a decaying render target: contact writes heat, each frame multiplies by exp(-dt/tau).
- Plumes as particles with curl noise, rendered into the temperature buffer additively.
- Visible-light pass of the same scene for splits; the scan line is a screen-space mask between the two.
- Overlays in 2D canvas on top.

## 12. Range

- Home energy inspection: leaks around a window, level and span on a wall.
- Wildlife at night: a fox crossing a field.
- Electrical maintenance: an overheating breaker caught by isotherm.
- Sports science: muscles warming during a workout.
- Product test: a charger's heat over ten minutes.

Demo film, "Still Warm" (narrated, 34 s): "Ten minutes after closing, the cafe still remembers." A scan line turns
the empty room to heat. Three chairs glow rose: three guests. A handprint on the counter fades as we watch. The
tracker leaps to the espresso machine, 64.2 C and falling. A locked twin frame: table four at closing and now. Then the
tracker jumps again, to the window: a curled cat on the radiator, breathing. "One guest never left."

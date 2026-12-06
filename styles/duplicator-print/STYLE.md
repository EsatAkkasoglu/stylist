# Duplicator Print

> Grainy flat shapes in two bright inks overprint into a third colour, with slightly loose registration that makes each frame feel pulled off a stencil duplicator.

## 1. Essence

A zine printed on a stencil duplicator: flat shapes, two or three bright soy inks, coarse grain, and plates that
never quite line up. Where two inks cross, a third colour appears for free.
The feeling is warm, handmade and a little playful, like a print you found pinned in a cafe.
It is not a slick vector flat illustration with clean edges, and not a screen-printed travel poster with thick opaque
inks. The inks here are translucent and grainy, and the paper always shows through.

## 2. Materials and rendering

- Paper: warm off-white uncoated stock with tooth (fbm noise, 6 % value) and occasional fibre specks.
- Plates: each colour is its own grayscale layer; the final pixel is paper colour multiplied by each ink at its plate density.
- Grain: each plate gets its own stochastic dither (blue-noise threshold) so flat fills read as fine speckle; edges break up by 1-2 px.
- Halftone: gradients only as coarse round dots (cell 8-12 px), never smooth.
- Registration: one fixed offset per plate per shot (plus or minus 1-3 px); a kick of 8-14 px on accents, decaying over about 0.25 s with slight ringing; a drift of up to 25 px through a held moment, snapping back on the downbeat.
- Grain re-rolls partly: about a third of the grain pattern changes per printed frame, so it boils like a flipbook of prints.
- Streaks and blots: faint roller streaks and one or two ink blots per sheet, changing only at cuts.

## 3. Colour

- `#F4EEE1` paper (background, also the brightest white)
- `#3255A4` duplicator blue (plate one: night, shadows, outlines)
- `#FF48B0` fluorescent pink (plate two: warmth, people, lights)
- `#FFE800` yellow (plate three: arrives once, for the turning point)
- `#321871` blue-over-pink overprint (purple, appears only by multiply; pink over yellow gives `#FF4100`)
- Rule: never more than three plates; mixes appear only by overprint, never as a fourth swatch. Paper is the only white.

## 4. Type and on-screen text

- Titles: Bricolage Grotesque 800, printed on one plate, misregistering with it; a title may be printed on two plates with a visible offset.
- Captions: Jost 500-700.
- Subtitles (when used): a paper-white knockout strip (zero ink, small radius) with text on one plate, 40-46 px; its edges catch misregistration fringes. Hold at least max(1.8 s, speech + 0.6 s).
- Prints do not fade: text arrives with a roller wipe or on a beat and leaves on a cut.
- Preload every font weight before rendering starts.

## 5. Motion

- Characters act on twos (12 fps); camera on ones (24 fps).
- Simple cycles on few drawings (4-6 for a pedal stroke); secondary motion (scarf, flag, steam) as a travelling sine wave.
- Camera moves 10-14 frames, snap-settle; motion blur on camera only, applied per plate.
- Registration acts as rhythm and feeling: kicks on accents, drift in held moments, snap on downbeats.
- Never moves: the paper grain's streaks within a shot.

## 6. Camera

- Wide lateral tracking with a small figure and empty sky: travel, routine.
- Static wide with the subject crossing: comedy of scale.
- Locked composition of horizon, disc and figure: stillness, the one pause.
- Ground-level low angle with big foreground shapes: energy, abundance.
- Straight top-down with long shadows: pattern, a map.
- Push into a halftone field until dots become shapes.
- Pull back to reveal the sheet of paper: it was one print.
- Match cut on a flat shape for time jumps.
- Transitions: overprint growths, roller sweeps, shape match cuts, hard cuts on beats. Never a cross-dissolve.

## 7. Music

- Music-led: the score carries the night-to-morning arc; no voice.
- Lo-fi chill at 82 bpm in D-flat major with swung sixteenths: vibraphone lead, nylon guitar counter, electric piano pad with soft tremolo, jazz bass, brushed kit.
- Harmony: lazy major-seventh and ninth chords; the night section sits on the IV chord, the sunrise lands on the tonic.
- Arrangement grows by one instrument per plate: blue section is electric piano and bass; pink adds vibraphone; yellow adds the brushes and guitar.
- Silence: one bar of just vinyl-like paper ambience before the yellow plate prints.

## 8. Sound

- Paper (FOLEY/PAPER): a soft roller pass for each transition, a sheet lifted at the end, -24 dB.
- Ambience (AMBIENCE): a quiet night town, then early birds after sunrise, -32 dB.
- Bicycle ticks very low; nothing loud. The print machine's drum hum appears once, under the final pull-back.

## 9. Signature moves

- Plates as narrative: the world gains a plate at each turning point.
- Two inks, a third where they meet: overlap as meaning.
- Overprint transition: a shape of one ink grows over the frame, then shrinks into the next scene's key shape.
- Registration as feeling: kicks, drifts and snaps carry nerves, dizziness or focus.
- Knockout reveal: a shape made of missing ink whose plate arrives later.
- It is a sheet of paper: the print can be stacked, folded or pinned at the end.

## 10. Pitfalls

- Jittering registration every frame; it reads as a glitch effect, not a print.
- Smooth gradients or soft shadows.
- A fourth colour drawn as a swatch instead of an overprint.
- Pure white type on top of ink (paper is the only white; use knockouts).
- Grain so heavy that shapes lose their silhouette at phone size.

## 11. Building it

- WebGL fragment shader or 2D canvas compositing: draw each plate as a grayscale canvas, then combine with multiply over paper in a final pass.
- Per-plate uniforms: offset, grain seed, density.
- Drawings as flat vector shapes per plate; characters as small frame sets on twos.
- Halftone and blue-noise dither in the shader; paper texture procedural.
- No external assets.

## 12. Range

- Indie brand launch: the product arrives as a new ink.
- Zine trailer or poster series.
- City history: one ink per era.
- Data story: two data sets whose overlap is the finding.
- Lifestyle short: a morning routine in two inks.

Demo film, "Night Shift, Two Inks" (music-led, 32 s): blue plate only, a sleeping town. A pink plate prints the baker's
bicycle lamp and her scarf; she rides a wide lateral track past dark windows, purple where pink crosses blue. Ovens open
in a low angle; registration drifts while she waits. One bar of silence; then the yellow plate rolls over everything:
sun, crusts, windows turning orange where yellow meets pink. Pull back: the sheet lifts off a stack of prints.

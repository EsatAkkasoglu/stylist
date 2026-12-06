# Neon Tubes

> Bent glass tubes buzz to life one by one on a dark brick wall, glowing letters and a looping mascot reflected in a rain-wet street.

## 1. Essence

Hand-bent gas-discharge signs at night: a single continuous glass line, bent around corners, painted black where it must
hide, glowing with a hot white core and a coloured halo. The sign is the whole world: shapes appear because a tube
lights, and animation comes from tubes switching in sequence. The single feeling: warm late-night city romance.

It is not synthwave (perspective grids, chrome sunsets, laser horizons) and not a flat LED sign (pixel matrices, crisp
digital edges). Every shape must be bendable from one tube of constant diameter.

## 2. Materials and rendering

- Tube: a path stroked three times: a soft wide halo (20-36 px, 25% opacity, blur 24 px), a coloured body (7-9 px), and
  a near-white core (2-3 px), all with round caps and round joins.
- Bends: minimum bend radius of 3x the tube width; no sharp corners, since glass cannot do them.
- Blockout: hidden tube segments drawn in dark #1A1416 at body width with a faint specular line, so the unlit glass
  is visible.
- Electrodes: small dark cylinders at each tube end, with a tiny white tip; wires and standoff clips (small grey
  brackets) hold the tube 20 px off the wall, casting a soft coloured light pool.
- Wall: dark brick (procedural running bond, 60x20 px bricks, mortar slightly lighter), receiving the glow as a large
  additive radial light in the tube colour.
- Wet street: the lower third reflects the signs vertically with ripple distortion (sine displacement 2-4 px) and a
  blur of 6 px, at 40% intensity.
- Rain: thin diagonal streaks, 1 px, 10% opacity, catching sign colours as they cross the halos.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Night wall | #120E14 | background brick base |
| Mortar | #2A2228 | brick lines |
| Neon pink | #FF3E9A | main tube colour |
| Neon cyan | #3EE6FF | second tube colour |
| Warm white | #FFE9C7 | tube cores, warm signs |
| Amber | #FFB23E | old-glass amber tubes |
| Fresh green | #6CFF7A | one accent sign at most |
| Blockout | #1A1416 | painted-out glass |

Rules: no more than three tube colours in one sign; cores are always near-white; colour light falls on the wall and
street, never on the sky.

## 4. Type and on-screen text

- All words are made of tubes: single-stroke script or monoline caps built from centreline fonts (Monoton or Pacifico
  outlines converted to a centreline path, or hand-drawn single-stroke letters). Letters connect where a tube would.
- Letter height 120-260 px; stroke always the tube width; no filled shapes.
- Small print (opening hours, credits) on a lit painted-wood panel in Barlow Condensed 22 px, warm white.
- No subtitles over signs; if needed, a thin caption bottom-left in Inter 28 px at 80% opacity.

## 5. Motion

- Ignition: a tube flickers for 6-10 frames (random on/off with 60% duty), then locks on, halo blooming over 12 frames
  with softLand easing; a faint electrical stutter of 1-2 frames may recur.
- Draw reveal: some tubes light along their length like current filling the glass, 12-20 frames.
- Animated signs use two or three alternating tube states (a waving paw, a blinking eye) switching at exact beats,
  never tweened.
- One failing tube: a segment that dims and stutters, then holds steady after a tap.
- Builds are slow and continuous; no cuts within a sign's life.
- Never moves: the tubes themselves; signs do not wobble, bounce or scale.

## 6. Camera

- Slow lateral track along the wall, sign to sign, 12-20 frame moves between holds, mostly continuous.
- A low angle from street level that includes the wet reflection.
- Close detail of electrodes and clips to show it is real glass, shallow focus.
- Gentle pull-back at the end to reveal the full storefront glowing in the rain.

## 7. Music

Music-led: synthesized city pop at 112-118 bpm. A warm sawtooth lead with gentle portamento, an electric piano carrying
seventh chords, a melodic electric bass with octave jumps, tight kick and snare and a synth tom fill into each new
sign. Key of F major with major-seventh and ninth chords (IVmaj7 - iii7 - vi7 - II7). Each sign strikes on a new bar
and the lead plays the next phrase as it lights. Silence: the band drops for one bar when the failing tube stutters.

## 8. Sound

- Ignition click: a sharp electrical click per tube, then a low 50-60 Hz hum layered quietly (-34 dB) while lit.
- Rain ambience under the whole film at -30 dB, a passing car hiss once.
- A soft thump when a big sign locks on.
- The failing tube buzzes and crackles until tapped.

## 9. Signature moves

- One continuous tube that bends into a word, with painted-out joins still visible.
- A mascot animated purely by alternating tubes on the beat.
- Light spilling onto brick and shattering into ripples in the wet street.
- Flicker-to-lock ignitions timed to the music.
- A stuttering tube that gets a tap and steadies.

## 10. Pitfalls

- Glow without a white core, which reads as blurry cartoon outlines.
- Sharp corners and filled shapes no glass bender could make.
- Too many colours, or every element glowing at full strength.
- Perspective grids and chrome that drift into synthwave.
- Using real shop names, brands or non-English lettering; invent names and keep text English.

## 11. Building it

- 2D canvas with globalCompositeOperation "lighter" for halos; draw each tube as a Path2D, with three stroke passes.
- Store tube paths as arrays of points with a light state per frame; reveal-by-length uses a dash offset.
- Wall light: a radial gradient per lit tube on a separate light layer multiplied over the brick.
- Reflection: draw the sign layer to an offscreen canvas, flip, displace with a ripple map and blur.
- No external assets needed.

## 12. Range

- Sample film: "Moonbowl Stays Open" (28 s, music-led). On a rainy brick wall, an invented noodle bar's signs light one
  per bar: "MOONBOWL" in pink script, a cyan steaming bowl, an amber "OPEN LATE". A neon cat mascot waves its paw on the
  beat. The tube for the cat's tail stutters and buzzes, the band drops out, a hand-shaped tube taps it, and it locks on
  as the music returns. The camera pulls back to the whole glowing storefront doubled in the wet street.
- Shop openings: a new sign lights for the first time.
- Nightlife music videos: lyrics written in tubes, one line per bar.
- City and festival night idents.
- Mascot greetings: a character animated in two-state neon loops.

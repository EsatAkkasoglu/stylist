# Stick-figure Explainer

> Springy line people pop out of a ground line, reach, clasp hands and form chains, rings and bar charts that make an abstract idea physical.

## 1. Essence

Ideas told with the simplest possible people: a circle head and single-weight lines, standing on one ground line.
They move like real bodies on springs, with weight, lag and overshoot. The vocabulary is a few physical acts (reach,
clasp, let go, react) that build chains, rings and charts. The feeling is clear and kind: a clever friend sketching
an idea with you, then stepping back to show it is everyone.

It is not:
- **Whiteboard doodling with a hand**: no drawing hand, no marker squeak and no cluttered board. Figures are clean
  vector lines that move like people.
- **Corporate flat illustration**: no faces, no outfits, no skin tones and no props beyond what the idea needs.

## 2. Materials and rendering

- **Ground**: warm paper `#F6F3EC`, plain, with a single ground line (2 px, 30 % ink) where the figures stand.
- **Figure**: a circle head (diameter 0.18 of height) and single strokes for spine, arms and legs; round caps and
  joins; stroke 0.035 of figure height (about 6 px at 170 px tall). No hands or feet: lines end round.
- **Skeleton**: hip, spine, neck, head, upper arm, forearm, thigh, shin. Two-bone IK for arms and legs, foot planted
  on the ground line.
- **Accent**: one figure or one chain may carry the accent colour, and the accent can run along a chain like
  current.
- **Clasp**: where two hands meet, the lines join into one smooth curve (a Bezier through both forearm ends).
- **Depth**: none. Everything is in one plane. Many figures shrink with the camera's pull-back; line weight scales
  down to a 1.2 px minimum, then figures become short ticks.
- **Charts**: made of figures. A bar is a chain of people; a fraction is a last figure drawn shorter.

## 3. Colour

| Hex | Role |
|---|---|
| `#F6F3EC` | paper ground |
| `#22252B` | ink, figures and text |
| `#E4572E` | accent, the one who matters or the signal |
| `#2A7AB0` | second accent, the other group |
| `#B8B2A7` | grey, let go, inactive, past |
| `#F2C14E` | highlight ring behind a singled-out figure |

Rules: figures are ink by default. Accent only marks the subject of the current sentence. Grey means dropped or no
longer part of it. No more than two accents on screen.

## 4. Type and on-screen text

- **Jost** (OFL) for everything: titles weight 600 at 84-92 px with tight tracking (-2); big numbers 600 at 44-150
  px; small-caps labels 500 at 20-22 px with +3 tracking.
- **Layout**: left-aligned, flush to a 124 px margin, no header bars and no centred stacks. The one exception is
  type inside a closed shape (a ring, a globe), which centres in it.
- **Hierarchy**: one big statement or number, one line saying what it means and one small source line.
- **Arrival**: type slides up 12-22 px while fading in over about 0.4 s, staggered by line. It leaves by fading.
- **Subtitles**: Jost 500 at 34 px in ink, bottom left at the margin. Hold for at least max(1.8 s, speech + 0.6 s).

## 5. Motion

- 60 fps. Figures never jump: every pose change goes through damped springs (hip fast, upper arm medium, forearm
  slower, head loosest), so forearms arrive late and overshoot slightly. Integrate at a fixed step from a pre-roll
  so renders repeat exactly.
- **Anticipation first**: dip before a jump, pull the hand back before reaching. Keep crouches shallow (at most 0.02
  of height) or the legs bow into brackets.
- **Pop-in**: a figure grows out of the ground with a spring (about 20 % overshoot), its line weight growing with it.
- **Clasp**: on contact the clasp point rebounds once and both bodies are tugged toward each other, then settle.
- **Idle**: weight shifts every 2-4 s per figure (randomised), a small breath in the spine.
- **Never moves**: the ground line, except when the camera moves.

## 6. Camera

- **Locked frame**: rules being set up; reading time.
- **Pull back**: one case becomes many.
- **Push in with a focus shift** (others fade to grey): singling one out.
- **Fractal pull-back**: growth by a constant factor (rings x2.5).
- **Through a shape**: a jump into a head, a node or a ring.
- **Match transform**: a line bending into an arc, a row into a ring.
- **Slow drift or push**: holding attention on data.
- Cut on a beat or move through something. No page turns, no wipes and no zoom blur.

## 7. Music

Narrated. The score is small, light and pitched, following the hands, at 104-112 bpm: kalimba lead, marimba
patterns as the pad, a harp pulse, pizzicato contrabass and glockenspiel for sparkle. No drums. Harmony is a
cheerful major loop (I-V-vi-IV in a bright key) with each clasp landing on a note of the melody. The texture grows
as chains grow.

Arc: a lone kalimba line for the first two people; marimba and harp enter as the chain builds; the full band at
the pull-back to many; it drops to glockenspiel alone on a "let go". Silence: one beat before the last two hands
meet.

## 8. Sound

- A soft muted hit on each clasp, pitched to the melody, -20 dB.
- A barely audible room tone at -36 dB so silence is not digital.
- Nothing else. The springs carry the comedy.
- Effects sit 10 dB under the voice.

## 9. Signature moves

- **Join the hands**: two people reach, clasp and become one curve.
- **The chain**: people pop up between two ends and clasp faster and faster until the line closes and the accent runs
  through.
- **The ripple**: one figure changes, a pulse runs along the ground and each person reacts as it arrives.
- **Let go**: a hand drops, the arm swings back, and what was carried falls and turns grey.
- **Rings**: people stand on a circle, feet in, heads out, and nest in rings under a fractal pull-back.
- **The bar chart of people**: chains whose lengths are the data.

## 10. Pitfalls

- Poses that snap instead of springing.
- Hands, feet, faces, hair or clothing.
- Deep crouches that bow the legs.
- Centred text stacks and header bars.
- Too many accents, so nothing is singled out.
- Charts drawn as abstract bars next to the people instead of made from them.

## 11. Building it

2D canvas at 60 fps. A figure is a small spring-driven rig: target poses per keyframe, a damped spring per joint
angle (stiffness and damping per joint), two-bone IK for limbs, stepped at a fixed 240 Hz from a pre-roll. Scenes
are scripts of `{t, figure, action: pop|reach|clasp|release|react|walk, target}`. A camera transform handles
pull-backs; line width is clamped in screen space. Fully procedural.

## 12. Range

- **Social science**: degrees of connection between strangers.
- **Economics**: a bucket line against one runner, throughput made visible.
- **Epidemiology**: a ripple of infection and the ring that stops it.
- **Data comparison**: queue lengths as chains of people.
- **Team story**: a relay of handovers inside a company.

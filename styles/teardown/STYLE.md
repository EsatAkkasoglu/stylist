# Exploded Teardown

> A product floats apart into its layers in calm, precise motion against a dark studio, each part labelled with an
> index, a name and one hard number.

## 1. Essence

The engineer's pride made cinematic: a closed object rises apart into a vertical stack of layers, the camera glides
between them, and each part earns one clean label. The feeling is calm precision and respect for how things are made.
It is not a flashy product ad (no lens flares, no smashing, no spinning at speed) and not a flat parts diagram (it is
a real 3D object, lit, with depth). Everything that moves does so with mechanical honesty.

## 2. Materials and rendering

- three.js physically based materials: anodised aluminium (metalness 1, roughness 0.35), matte polymer (roughness
  0.7), glass (transmission 0.9, IOR 1.5), circuit board (green-black, roughness 0.5, gold pads metalness 1).
- Studio light: one large soft key from upper left, a rim light from behind right, a faint fill; an HDRI studio
  environment at low intensity for reflections.
- Background: a dark gradient from `#1A1E24` at centre to `#0E1013` at the edges; a soft contact shadow under the
  closed object only.
- Edges: a thin light outline (1 px, 30 %) on separated layers so they read against the dark.
- Labels: leader lines 1.5 px from a dot on the part to a label plate, always landing on the part itself.
- Dimension lines: drawn in perspective on the closed object, with arrowheads and a small dark plate for the value.
- Depth of field during macro shots (focus on the part, f-stop simulated).

## 3. Colour

| Role | Hex |
|---|---|
| Studio dark (edges) | `#0E1013` |
| Studio centre | `#1A1E24` |
| Line and label light | `#C9D1DA` |
| Accent orange (index numbers) | `#FF7A1A` |
| Metal mid | `#9AA3AD` |
| Board green-black | `#1F3B34` |
| Emitter cyan (LEDs on) | `#57E3FF` |

Rules: product colours come from its materials; the accent is only for index numbers and one highlight. Emitter cyan
appears only when lights turn on inside.

## 4. Type and on-screen text

- Names: Inter 500, 28-32 px. Specs and numbers: JetBrains Mono 15-22 px so digits align.
- Label structure is fixed: a two-digit index in orange, the name, one spec line. Units always written (mm, g, mAh).
- A label carries at most one fact the voice does not say.
- Dimension text sits on a small dark plate, follows the line's angle and is never upside down.
- Subtitles: centred strip at the bottom, soft shadow, no box; hold at least 1.8 s.

## 5. Motion

- 24 fps on ones; smooth and deterministic.
- Separation: smooth start, fast middle, long settle (ease-in-out cubic); layers leave top first, 0.15-0.2 s apart,
  to evenly spaced heights.
- Repeated parts (screws, cells, keys) fan out in a wave ordered by distance from one corner.
- Closing: bottom first, about 1 s per layer; the last layer lands with a true mechanical response (a click, a
  stroke and return); nothing bounces like rubber unless it is rubber.
- While apart, layers float 1-2 mm with offset phases; during macro shots they hold perfectly still.

## 6. Camera

- Orbit while layers separate: the whole and its order.
- Grazing macro dolly across a surface: touch, material.
- Dive between layers: being inside.
- Slow push on one still part: the part that matters.
- Rise through the stack: one subsystem to the next.
- High three-quarter drift: scale and precision.
- Fast pull back: synthesis, closing.
- Transitions are camera moves through the object itself; no cuts to black, no split screens.

## 7. Music

Minimal pulse, 108 bpm, E minor with added ninths. Marimba ostinato in eighths as the bed, vibraphone plays a short
melodic cell at each label, glockenspiel doubles the pulse lightly, a round synth bass holds roots, a glassy sparkle
rings when lights turn on. A short synthetic kick enters only for the closing. Arc: sparse at the macro opening,
fuller as the stack opens, drop to vibes alone in the gap, resolve to E major on the final dimension line.

## 8. Sound

Precise clicks for label pops, a metal tick as each layer releases, a soft thud as the closed product settles, a
latch click for the one mechanical motion. Dry and close at -24 LUFS.

## 9. Signature moves

- The wave lift: repeated parts rise in a wave across the object.
- Inside the gap: the camera enters the space between two lifted layers to see a hidden face.
- The leader that lands on the part: a macro label whose line ends on the component.
- Dimensions drawn on the thing: after closing, the real outline gets measured in perspective.
- One real motion: a part performs its true mechanical motion once.
- Lights on inside: emitters switch on while the product is apart.

## 10. Pitfalls

- Parts flying out chaotically or spinning; separation is ordered and vertical.
- Labels floating with no line to the part, or more than three on screen.
- Bright or busy backgrounds.
- Showing a real branded product or logo; invent the product and its name.
- Rubbery bounces on hard parts.

## 11. Building it

three.js scene with each layer as a group at its assembled position; a separation parameter s(t) in [0, 1] maps to
each layer's offset along the stack axis with staggered easing. Model the product procedurally (rounded boxes,
extrusions, instanced cells) or import a CC0 model. Labels are HTML or canvas overlays projected from 3D anchor
points each frame. Optional CC0 studio HDRI (Poly Haven).

Demo shot list, Inside Gustlet One (32 s, narrated, invented product: a pocket weather station):
0-4 s: grazing macro dolly over the closed anodised shell; the contact shadow beneath.
4-11 s: orbit as layers lift: top glass, 01 SOLAR ARRAY (eight cells rise in a wave from one corner, "8 x 0.4 W"),
02 CHASSIS, 03 BOARD, 04 BATTERY "1200 mAh", 05 BASE.
11-17 s: dive into the gap between board and chassis: 06 SENSOR (humidity and pressure), leader landing on the tiny
port; it glows cyan as lights come on inside.
17-23 s: rise through the stack to the top; the solar cells catch the key light.
23-28 s: closing bottom first; the top glass seats with a click.
28-32 s: high three-quarter drift; dimension line draws along the edge: "14 mm".

## 12. Range

- Hardware launch: a new headset opened layer by layer.
- Product page loop: a wave lift on repeat.
- Spec explainer: what is inside a battery pack.
- Repair guide: which layer to remove first.
- Engineering lesson: how a mechanical watch stacks its parts.

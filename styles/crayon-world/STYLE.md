# Crayon World 3D

> A whole 3D world drawn in wax crayon on rough paper, seen through someone's eyes as they move through it, with words printed in the patches the crayon left blank.

## 1. Essence

A child's crayon drawing that you can walk through. The geometry is real 3D, but every surface is filled with
waxy, directional strokes that stop short of the edges and leave the paper showing. The camera is a person (or an
animal, or a kite) who is never shown until the last cut. The feeling is tender and remembered: a place seen once,
long ago, by someone small.

It is not:
- **Watercolour or painterly 3D**: no wet blends and no soft gradients. Crayon is waxy, broken and directional,
  with paper tooth showing through.
- **A flat crayon storybook**: the camera truly travels through depth. Strokes stay on surfaces in 3D and do not
  swim in screen space.

## 2. Materials and rendering

- **Paper**: a warm off-white with a visible tooth (a tiling noise normal at 512 px). The tooth catches the wax:
  stroke alpha is multiplied by `smoothstep(0.35, 0.6, toothHeight)`, so pigment skips in the valleys.
- **Strokes**: each surface is filled with parallel hatching in object space (UV-aligned stroke texture, angle per
  object), with 3-8 px wide strokes, slightly varying pressure and ends that overshoot or fall short of the edges by
  4-10 px. Two directions at most per surface.
- **Outline**: a darker crayon of the object's hue, 3-5 px with a wobbling width, drawn from screen-space depth and
  normal edges and jittered per drawing.
- **Fill coverage**: 60-85 %. Leave paper visible inside shapes, and leave whole regions blank (the sky can be a
  single strip of blue at the top).
- **Light**: no rendered shading. Shadow is a second hatch layer in a darker crayon, crosshatched at 40 deg to the
  first, only where the light ramp is below 0.4.
- **Boil**: strokes reseed only when the object or the camera moves. Still things keep their strokes.
- **Depth**: no fog. Distant objects simply get fewer, larger strokes (stroke scale grows with distance).

## 3. Colour

| Hex | Role |
|---|---|
| `#F7F1E3` | paper |
| `#2F3A8F` | ultramarine crayon, sky strip and outlines of cool things |
| `#E4572E` | red-orange crayon, roofs and the warm accent |
| `#F2C14E` | yellow crayon, wheat and sun |
| `#4C9F38` | grass green |
| `#7A4B2A` | brown, wood and earth outlines |
| `#3B3B3B` | graphite, printed words and dark outlines |

Rules: use only colours a 12-crayon box would hold, with no tints made by mixing. Light colours go down first and
dark colours over them. Each object's outline is its own hue darkened, never black.

## 4. Type and on-screen text

- Words are printed on the page in a handwriting face (Patrick Hand, OFL) in graphite, written in one character at a
  time (40 ms per character) and sitting on blank paper. There is never a speech bubble, a box or a plate.
- **Blank paper is made for words**: thin the colour out (the coverage drops to 0 over 12 frames) in a region just
  before the words arrive, then print there. Blank paper held empty reads as a mistake.
- English only, one line at a time: 64-96 px for the main line and 50-64 px for a second, smaller line under it.
- A wordless film is native. A narrated one prints its lines the same way, at the bottom, on a patch the scene leaves
  free.

## 5. Motion

- Drawings step at 12 per second; the film renders at 24 fps with each drawing held for two frames.
- There is no boil on still things (see section 2).
- Camera paths are smooth splines with continuous velocity that start and end at rest. Gaze is smoothed as a
  direction with a 0.3-0.6 s lag, never as a look-at point.
- Living things move like a child drew them: two key drawings for a repeated action (wing up, wing down; left foot,
  right foot), simple poses, long holds.
- **Wind** keeps held frames alive: grass and wheat sway on a slow sine (0.4 Hz), flags flap on 2-drawing cycles,
  clouds drift at 6 px/s.
- **Never moves**: the sky strip and the paper texture. The paper is fixed to the screen, so the world slides over it.

## 6. Camera

- **First person, gaze leads**: we are someone, and what they look at is what matters.
- **Gaze follows a moving figure with a lag**: watching, not tracking; longing, shyness.
- **A low skim over a surface** (wheat, water, roofs) at 0.5-1 m height: speed and freedom.
- **Rising over a place**: leaving, or seeing it whole.
- **Riding something that sways** (a flower, a boat, a branch): being small and alive in the wind.
- **Hard cut to another's eyes**: the other side of the same moment; it reveals who the camera was.
- **Narrow field of view, held** (FOV 18-25 deg): staring at one thing.
- Transitions are cuts or camera moves, never a dissolve and never a whip-pan with motion blur.

## 7. Music

Usually wordless (art format). The score is small and acoustic, folk-like at 84-96 bpm in 3/4 or 6/8: recorder
as the singing voice, nylon guitar picking the harmony, clarinet as a second voice, staccato bassoon for the low
line and a music box for sparkle. Never use strings or piano. Harmony is diatonic major with one borrowed minor iv
chord at the emotional turn.

Arc: the music box alone at the start; recorder enters when the camera starts to move; the full ensemble on the
skim or rise; everything drops to the music box for the final cut to the other's eyes. Silence: two bars of only
wind and birds when the words are printed.

## 8. Sound

- Birds and wind as a constant ambience at -26 dB.
- A soft crayon scratch under each written word, -22 dB, one stroke per character.
- Small mechanical sounds for toys and simple machines (a tin wind-up, a gate latch).
- Footsteps are soft and on the drawing steps (12 per second grid).
- Never use whooshes or impacts. This world is quiet.

## 9. Signature moves

- **The camera is someone, never shown**: the viewer learns who from how the world responds to them.
- **Cut to the other's eyes**: the last shot swaps point of view and shows, small, what the camera was.
- **Passing, not pointing**: clues fly past at the speed of the shot and are never stopped at.
- **Blank paper for words**: colour only part of the world and print the line where the crayon stops.
- **Wind**: sway, drift and flapping keep held frames alive without a cut.

## 10. Pitfalls

- Strokes in screen space, so the texture swims as the camera moves.
- Full coverage with no paper showing; it turns into a flat toy render.
- Smooth gradient shading or rendered shadows.
- Boiling still objects, which reads as noise, not hand-making.
- Black outlines everywhere.
- Fast cuts or a busy score. The style needs patience.

## 11. Building it

three.js: low-poly scene geometry (A + B: hero objects plus a walkable world), a custom crayon material
(object-space stroke texture, paper-tooth mask, hatch shadow layer), a screen-space edge pass for crayon outlines
and a stepped clock that reseeds stroke jitter at 12 Hz only for moving objects. The camera rig is a Catmull-Rom path
with a separate smoothed gaze vector. Stroke and paper textures are procedural (noise plus line fields). Optional
CC0 low-poly props come from Kenney's nature and farm kits, re-shaded.

## 12. Range

- **Tribute**: walk through a late relative's house, then cut to their eyes watching you arrive.
- **Journey**: a seed carried from a field to a city, the camera being the seed.
- **Children's story**: a dog coming home through its street at dusk.
- **Place portrait**: a village seen from a bicycle.
- **Charity film**: a well seen by the child who walks to it.

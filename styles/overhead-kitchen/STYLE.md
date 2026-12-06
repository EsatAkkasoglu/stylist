# Overhead Kitchen

> Seen straight down over a wooden board, hands chop, pour and stir at speed while small labels name each quantity and a meal comes together in half a minute.

## 1. Essence

The top-down recipe video: a locked overhead camera above a board or a hob, hands entering from the bottom of
frame, ingredients dropping in, speed ramps through the boring parts and a clean label for every quantity. The
feeling is cosy competence: you could cook this tonight. Each step is one shot, numbered, on the bar.

It is not a sketched food explainer (no drawn ingredients, no doodle arrows) and not a cartoon kitchen (real
proportions, real textures, real steam). The camera never leaves its overhead position except for the final
reveal.

## 2. Materials and rendering

- Surface: a warm wooden board on a lighter stone or linen counter; the board fills 60-70 % of frame.
- Light: soft window light from the top of frame (as if a window is above the counter's far edge), a gentle
  shadow falling toward the viewer, slight warm grade.
- Food: real footage, or three.js food models with subsurface-like softness, slight specular moisture on cut faces.
- Steam: soft white wisps (noise-advected sprites) rising toward the camera, 20-40 % alpha.
- Hands: natural, neat, sleeves rolled; no jewellery or branded items in shot.
- Labels: small white rounded tags with a thin leader to the ingredient.
- No packaging in shot; ingredients are in plain bowls and jars.

## 3. Colour

| Role | Hex |
| --- | --- |
| Board wood | #B07A4A |
| Counter linen | #EDE6DA |
| Label white | #FFFFFF |
| Label ink | #2B2622 |
| Step number accent (tomato) | #D9472B |
| Herb green | #4E8A3E |
| Lentil gold | #D9A441 |
| Pot cast iron | #2E2C2B |

- Grade warm and clean: whites stay white, greens stay fresh. Never orange-tint the whole frame.
- The accent colour marks step numbers only.

## 4. Type and on-screen text

- Step numbers: DM Sans Bold, 120-160 px, accent colour, top left, entering on the downbeat of each step.
- Quantity labels: DM Sans Medium 30 px in ink on a white rounded tag (radius 12 px) with a 1 px leader to the
  ingredient; they pop in with a 0.15 s scale from 0.9 and leave when the ingredient is used.
- A handwritten note line for tips: Caveat 40 px in white with a soft shadow, used once or twice.
- Narration subtitles: DM Sans Medium 32 px, white, bottom centre, on a translucent dark pill, held at least
  max(1.8 s, speech + 0.6 s).
- Allergens labelled on real recipes (a small tag: "contains: celery").

## 5. Motion

- Cuts land on the bar; each step is one shot of 3-8 s.
- Speed ramps: repetitive actions (chopping, stirring) run at 2-4x and ease back to 1x for the moment that
  matters (the pour, the squeeze), ramping over 0.3 s.
- Ingredients drop in from above with a small bounce, or slide in from the edge on a plate.
- Labels and numbers enter on the beat, leave on the next action.
- What never moves: the camera height and the board's position during a step.

## 6. Camera

- Locked overhead: the whole recipe's point of view.
- Slow 5 % push into the pot during a simmer: time passing, aroma.
- Overhead slide (lateral move) from board to hob: the next station.
- Final shot: the bowl slides to centre, then a gentle tilt or 45-degree view for the reveal and the first spoonful.
- No handheld, no Dutch angles.

## 7. Music

- Format is narrated; a cosy bed under a friendly voice.
- Acoustic guitar fingerpicking, upright bass, brushed drum kit, a glockenspiel or vibraphone touch on each step number.
- G major, 4/4 at 116 bpm; one step per two bars; a brief stop before the final reveal.
- Keep the guitar mid-low under the voice; the melody comes forward only between lines.

## 8. Sound

- Real kitchen foley: knife on board, onion crackle in oil, lentils pouring into a pot, a lid clink, a bubbling
  simmer, a lemon squeeze, a spoon on ceramic.
- These are the stars: mix foley close and crisp, 6-8 dB under the voice, louder in the gaps.

## 9. Signature moves

- The labelled drop: an ingredient falls in and its quantity tag pops beside it on the beat.
- The speed ramp: the chopping races, then slows for the one careful cut.
- Steam rising: the pot breathes toward the camera as time passes.
- Step numbers on the bar: the recipe's structure is musical.
- The bowl to centre: the final plate slides in and a hand takes the spoon.

## 10. Pitfalls

- Branded packaging, logos or labelled products in shot.
- Messy, cluttered boards; one step's ingredients only.
- Label overload; one tag per ingredient, gone when used.
- Harsh overhead light with dark shadows; it should look like a window.
- Ramping through the moment the viewer needs to see.

## 11. Building it

- Photo-based: the user's overhead clips, cut on the bar, with 2D label overlays drawn in canvas and speed ramps
  by time-remapping.
- Or three.js: an orthographic-leaning top camera over a board with food models (Poly Haven food and kitchen
  models), simple animated drops and a steam sprite system.
- Labels are tracked to ingredient positions (screen coordinates from the model or hand-placed keyframes for footage).
- Assets: the user's footage; Poly Haven food and kitchen models; wood textures from ambientCG.

## 12. Range

- Recipes in four to six steps.
- Food brand stories without packaging: the dish, not the box.
- Cooking lessons: one technique, slowed down at its key moment.
- Menu explainers for a cafe: each dish built from its ingredients.
- Nutrition education: portions labelled in grams.

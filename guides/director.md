# Director: how a 30-40 s film made in code becomes impressive

Read with guide "creative" (the checks C1-C11) and the style's STYLE.md. STYLE.md says what the look is; this guide
says how to make a viewer stop scrolling, watch to the end and want to show it to someone. A film that follows every
rule and still looks like a tidy diagram has failed.

## 1. Decide the film's three spectacle moments first

Before any code, name the 2-3 moments a viewer would describe to a friend ("the city lights up street by street",
"the ink bird flies off the page"). They come from STYLE.md §9 (signature moves): this is the style showing off.
Put the budget there: the best light, the closest camera, the score's hit and the silence before it, the most
drawing detail. Everything else serves them. One of them lands in the first 3 s (the hook), one at the payoff.

## 2. Look development before animation (the art-direction gate)

1. Find 4-8 real reference images of the art form (museum collections, Wikimedia Commons, public-domain archives,
   film stills for study). They are for looking only: never copied, never shipped. Write in `lookdev.md` what each
   one teaches (edge quality, value structure, texture scale, how light is painted).
2. Render 3 style frames at preview size, 1280x720 (the frame rule in guide "operator"), from the engine: the hook, a spectacle moment, the payoff.
3. Put them next to the references and judge as an art director, 1-10 each:
   - **Value structure**: a clear light/dark design readable as a thumbnail; the eye goes to the subject first.
   - **Composition**: rule of thirds or a strong centre, leading lines, foreground framing, no dead half-frame.
   - **Depth**: at least three planes (foreground, subject, background) separated by value, colour or blur.
   - **Light**: a motivated key light, a rim or bounce, light that touches the scene (glow, cast shadow, haze).
   - **Material and texture**: the medium's real surface (paper grain, brush, film grain, glass, metal) at the right scale.
   - **Detail where it counts**: the subject rich, the rest simpler; no flat placeholder shapes in a hero shot.
   - **Craft of the medium**: would a practitioner of this art form accept it?
   Animation starts only when every frame scores >= 8. Below that, change the engine, not the score.

## 3. Composition and camera

- Frame every shot as a still worth printing. Subjects are big; a small figure only when scale IS the point.
- The camera always has a reason: push in for emotion, pull out for reveal, track for journey, hold for tension.
  Moves are eased, with a slight overshoot and settle; a camera that floats aimlessly reads as a screensaver.
- Vary scale every cut (wide -> close -> insert -> wide). Two consecutive shots never share size and angle.
- Use the frame edges: things enter and exit, foreground elements pass the lens, light spills in.

## 4. Light and atmosphere

- Light is the cheapest way to look expensive: a motivated key, rim light on the subject, glow and bloom on
  emissive things, volumetric haze or dust in the beams, cast shadows that ground objects.
- A colour script: the palette moves with the story (cold -> warm, dusk -> night -> dawn) inside what STYLE.md allows.
- Add life: particles (dust, sparks, rain, petals), drifting haze, flickering sources, subtle grain/texture motion.

## 5. Characters: only where they can be good

- Code-drawn characters are the weakest part of our films. Use them only when the story needs them, and then well:
  - 2D character styles (80s cel anime, storybook, flat TV cartoon): kit `motion/cel_char.js`. A character is a
    spec (family `anime` | `cartoon` | `storybook`, heads, face, hair, outfit, palette); each view (front, 3/4, side,
    back) has its own drawn construction, like an animator's model sheet, and the parts hang on the `rig2d.js`
    skeleton. You get shoulders built from trapezius, acromion corner and deltoid, a neck that reads, an anime face
    (eye line 0.59 HH), hair in clumps, clothes with hems, cuffs and lapels, and `hand.js` hands. Expressions and
    lip shapes are part swaps. Hold drawings on twos. `checkAnatomy` measures the drawn outlines against the
    research checks A1-A16, and `drawSheet` draws the model sheet for the gate below.
    What makes it read as drawn, not cut-out (docs `lessons-crusoe-sherlock.md`): one hard form shadow per round part from a
    fixed light threshold (`formShade`), hair as layered locks on one 3D skull (no helmet from behind, the face clear in
    profile), elbow correctives by bend angle, relaxed hands open with a graded curl, and expression changes with
    brows, eyes and mouth on staggered clocks (`exprChange`).
  - 1930s rubber-hose cartoons and personified objects: kit `motion/hose_char.js` (bodies of revolution, hose limbs that bow
    in one arc and never kink, four-digit gloves checked for handedness and wrist, pie-cut eyes, beat clock, `drawSheet`) with
    `film_gate.js` for the film; guide "draw" §9.10.
  - Ink wash / sumi-e (and any brush-and-water look): figures are brush gestures, not rigs. Kit `motion/ink_brush.js`
    (pressured strokes that bleed and dry, dry-brush bristles, blooms, boneless mountains, mist, seal, `paperFraction`);
    guide "draw" §12 ink-wash.
  - 1-bit / dithered screen and print looks: light is the design. Kit `motion/dither.js` (value plan + `valueStats`,
    world-anchored Bayer / stipple / halftone, baked error diffusion, hard-light `bands`, wall and floor cast shadows);
    guide "draw" §12 one-bit-dither.
  - Home video / VHS / camcorder (and analog horror): the camera is a person. Kit `motion/tape_look.js` (operator, zoom
    rocker, AF hunt, auto-exposure, burned-in stamp, deck OSD, WebGL tape pass); guide "draw" §12 camcorder-tape.
  - 3D and pixel-from-3D styles (never the 2D ones): a real 3D body is the ground truth for volume and weights. Kit
    `blender/human_build.py` (fitted garment shells with ease profiles and bands, bob hair as locks) → `blender/pose_dump.py`
    → `render/char_paint.js` paints it with fixed tone thresholds, volume normals, lines and a drawn face.
  - Painterly, pixel and modern anime with camera orbits: a real 3D body. Kit `blender/human_build.py` turns a
    spec into a rigged, clothed GLB (CC0 MakeHuman), and kit `three/toon_character.js` renders it cel, flat,
    painterly or pixel on twos. Sources and licences: kit `three/CHARACTERS.md`.
  - Stylised low-poly looks: rigged CC0 packs (Quaternius, Kenney: check each pack's licence page) in the same shader.
  - The bare `rig2d.js` reference skin (capsules) is only for tiny figures in a wide shot or for silhouettes.
- Never ship capsule mannequins (tube limbs, slab torso, generic face) as final characters: they are blockouts.

- Study before drawing. Look at 4-8 references for hands, clothing, hair and the back view: real art, or images from
  an image model the user has. Write down the measurable rules you see (proportions, where folds start, silhouette
  shapes), then build the character procedurally from those rules. Never trace or ship references.

### The character design gate (before any animation)

Make a model sheet at full size and judge it like a studio would before a single shot is animated:
- turnaround front, 3/4, side, back on one floor line with head-height guide lines; 3 expressions in close-up;
  2 action poses from the story (one with the prop: hands on the handlebar, the cup, the tool).
- **Silhouette**: fill it black in your head. Can you tell who it is and what they do (bag, ponytail, jacket shape)?
- **Proportions**: measured heads match the spec (anime 7-7.5, cartoon 4-5, realistic 7.5-8); long legs and small
  hands/feet for anime, big head and hands for cartoon. The sheet prints the measured count: check it.
- **Clothing**: garments have thickness at hems and cuffs, sit over each other in the right order, the strap lies on
  the body, nothing floats or pokes through in the action poses.
- **Appeal**: clean face shapes (eyes, brows, mouth that act), hair in readable clumps, a palette of 5-7 colours with
  one accent, warm skin shadows. If it reads as a doll or a mannequin, fix the design before animating.
Score each of the four out of 10; all at 8 or higher, or redesign. Every measured check must pass, and the look
checks need your own eyes: open each panel at full size and look for wrong shoulders, a blob face or floating
parts. Show the sheet to the user before the shots.
- Otherwise let the protagonist be something code draws beautifully: light, a vehicle, a paper boat, an animal
  silhouette, an object, a hand in an insert. Faces held still with eyes and light acting are fine (limited animation).
- Never: floating hands, limbs rotating like paper puppets, sliding feet, bodies that pop between poses.

## 6. Motion quality

- Every move has anticipation, a main action with an arc, follow-through and settle. Nothing moves linearly.
- Stagger: elements arrive one after another (2-4 frames apart), not all at once.
- Hold the important images long enough to read (about 1 s after the action lands), then move on.

## 7. The sound and picture as one

- Cut and hit on the music (frame-exact). The spectacle moment gets silence first, then the hit.
- Every visible event that would make a sound has its sound, audible.

## 8. Before calling it done

Watch it at full size as a stranger: does the first second grab? is there a moment worth telling someone about?
is any shot boring, cheap or unreadable? Fix the worst shot first. Score the film 1-10 for "would the owner be proud
to show this": ship at 8 or above.

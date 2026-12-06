# Drawing in code: illustration craft for SVG/CSS/canvas

Code-drawn art looks amateur for the same few reasons every time: one flat fill per object, straight polygon edges
on organic forms, uniform 2 px outlines, helmet hair, mitten hands, an empty background and no light that touches
anything. Illustrators who draw in SVG avoid them with a process, not with talent. This guide is that process. It
never gives you a finished character or scene: you imagine a new one for each request, in the chosen style, and
build it so it is correct.

Read with the style's STYLE.md (it wins on the look), guide "director" (art-direction gate, characters) and guide
"hands". Animated 2D characters use kit `motion/cel_char.js` + `rig2d.js` + `hand.js` for skeleton, proportions and grip
(§9.11; 1930s rubber hose: `motion/hose_char.js`, §9.10; 1950s midcentury limited animation: `motion/mid_toon.js`, §12 midcentury-toon); ink wash and other brush-and-water looks: `motion/ink_brush.js`
(§12 ink-wash); this guide is the drawing craft on top of them, and for stills and everything else in the frame.

## 0. Recipe first: translate STYLE.md into drawing rules

Before drawing, write `recipe.md` in the project: 10 short lines derived from STYLE.md (§2 materials, §3 colour,
§5 motion, §10 pitfalls). Every later decision is checked against it.

1. **Medium in code**: what STYLE.md's materials become in SVG/canvas (washes = multiply fills + turbulence edges;
   cels = flat fills + one hard shadow shape; three.js sets = flat-shaded planes drawn as stacked SVG layers; for a still, paint the 3D world as 2D planes).
2. **Line**: none / ink (colour, weight range, where it is thick) / pencil underdrawing.
3. **Tones**: how many per material (flat = 1-2, cel = 2-3, painterly = 4-6) and the shadow-shape rule (hard or soft edge).
4. **Palette ramps**: per material, base / shadow / light / (deep), with the hue shift; the key light colour; the one accent.
5. **Texture**: paper, brush, grain, tape; its scale and blend.
6. **Edges**: crisp, dry-brush, bloomed, mixed (where hard, where soft).
7. **Characters**: head heights, how eyes, hair, hands are built in this style; what is simplified.
8. **Detail density**: where the detail goes and how much (the style's level, not yours).
9. **Motion**: on ones/twos, holds, which eases and how much overshoot STYLE.md §5 allows.
10. **Forbidden**: the style's pitfalls, copied as a checklist.

## 1. Thumbnail and value plan

- Draw the frame first as 3-4 grey values at thumbnail size (a 160x90 SVG with big rectangles and blobs). Decide
  where the lightest light and the darkest dark meet: that is where the eye goes, and the subject goes there.
- Three planes, each with its own value band: foreground (darkest or most saturated, often cropped by the frame),
  subject (the full contrast range), background (compressed values, shifted toward the sky/haze colour).
- Squint test: blur the render (`filter: blur(8px)` on a copy) and check the subject still reads in one glance.

## 2. Palette as ramps, not swatches

- Each material (skin, hair, cloth A, cloth B, wood, stone, sky) gets a **ramp** of 3-5 tones. Going darker, the
  hue moves toward the shadow colour (usually cooler: toward blue/violet) and saturation goes **up**, never toward
  grey or black. Going lighter, the hue moves toward the key light (warm amber, cool moonlight) and saturation drops.
- **One shared shadow hue** for the whole scene (e.g. a deep violet) mixed into every ramp's dark end: this is what
  makes 100 tones feel like one picture. A good illustration uses 60-120 tones but only 3-4 hue families.
- One accent colour, used in under 5 % of the frame, on the story object.

```js
// ramp: base hsl, n steps; darker = cooler + more saturated, lighter = warmer + less saturated
const ramp = (h, s, l, n = 4, shadowHue = 255, lightHue = 45) => Array.from({ length: n }, (_, i) => {
  const t = i / (n - 1) * 2 - 1;                          // -1 (deep) .. +1 (light)
  const toward = (to, k) => h + (((to - h + 540) % 360) - 180) * k;   // short way round the hue circle
  const hue = ((t < 0 ? toward(shadowHue, -t * .35) : toward(lightHue, t * .15)) + 360) % 360;
  return `hsl(${hue.toFixed(0)} ${(s - t * 12).toFixed(0)}% ${(l + t * 18).toFixed(0)}%)`;
});
```

## 3. Build order: big shapes, shadow shapes, light, detail, line

1. **Big shapes**: each object is one silhouette path in its base tone. Check the composition now.
2. **Shadow shapes**: separate flat paths on top, in the ramp's shadow tone, clipped to the silhouette. Their edge
   is a designed curve that describes the form (it wraps around a cylinder, follows a cheekbone), never a copy of
   the outline shifted. Number of shadow layers = the recipe's tone count minus one.
3. **Light**: highlight shapes on the planes that face the key; a 1-3 px **rim** on the edge opposite the key in
   the second light's colour; **bounce** (a lighter, warmer or ground-coloured band inside the shadow, near the ground).
4. **Detail only where the eye goes**: seams, planks, rivets, folds, fabric pattern, as hairline strokes in the
   material's own shadow colour (never black), at 0.5-1 px. Dense around the subject, sparse at the edges.
5. **Line work last** (if the style has ink): see §4.

```svg
<clipPath id="armClip"><path id="arm" d="M412 300 C430 340 438 390 430 440 L404 446 C398 400 392 352 388 310 Z"/></clipPath>
<use href="#arm" fill="var(--cloth-1)"/>
<g clip-path="url(#armClip)">
  <path d="M424 296 C440 350 444 400 432 450 L460 450 L460 296 Z" fill="var(--cloth-2)"/>  <!-- shadow side, curved edge -->
  <path d="M392 312 C394 360 398 400 404 446" stroke="var(--rim)" stroke-width="2" fill="none"/>  <!-- rim -->
</g>
```

## 4. Curves and line

- **Organic forms are curves**: cubic `C` and smooth `S` segments with continuous tangents; `L` only for man-made
  edges. Every limb, lock and fold is convex on one side and flatter or slightly concave on the other (S-shape).
  A form drawn as a symmetric oval or a polygon reads as a placeholder.
- **Tapered line = a filled shape, not a stroke.** Draw both sides of the line and close it: thick in the middle or
  at the shadow side, thin to a point at both ends. Weight rule: thicker on the shadow side, at overlaps and under
  objects; thinner on lit edges and far objects.

```svg
<!-- one tapered ink line: outer edge forward, inner edge back, ends meet in points -->
<path d="M100 200 C140 170 200 165 240 190 C205 174 145 178 100 200 Z" fill="var(--ink)"/>
```

- **Generate, don't hand-type, repeated organic parts** (hair locks, grass, folds, ink lines along a path): one
  helper that turns a centre curve + widths into a closed tapered shape is the biggest single quality jump.

```js
// tapered ribbon along a cubic (p0..p3), width w0 at the root, w1 at the tip (0 = point); returns a path d
const rib = (p0, p1, p2, p3, w0, w1 = 0, n = 16) => {
  const P = t => p0.map((_, k) => (1-t)**3*p0[k] + 3*(1-t)**2*t*p1[k] + 3*(1-t)*t*t*p2[k] + t**3*p3[k]);
  const L = [], R = [];
  for (let i = 0; i <= n; i++) { const t = i / n, a = P(Math.max(0, t - .01)), b = P(Math.min(1, t + .01));
    const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * t) / 2, c = P(t);
    L.push([c[0] - dy / m * w, c[1] + dx / m * w]); R.unshift([c[0] + dy / m * w, c[1] - dx / m * w]); }
  return 'M' + [...L, ...R].map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
};
```

- **Ink on many parts at once**: give the character group an outline filter that grows the silhouette and offsets
  it toward the shadow side, so the line is thicker there (`feMorphology dilate r=1.5` → `feOffset dx=1 dy=1.5` →
  `feFlood` ink → `feComposite in` → merge under `SourceGraphic`), then add hand-drawn tapered lines only for inner
  contours (jaw, folds, fingers).
- In CSS the same idea: an edge drawn with `border-top` on a `border-radius` box tapers naturally where the radius
  ends; thin crescent lines come from a `radial-gradient` with a narrow hard band (transparent, then ink for ~1-2 %, then transparent).
- **Overlap** is the cheapest depth cue: the near form's contour runs unbroken over the far one, and the far one
  gets a little darker where they meet (a contact shadow).

## 5. Light that touches things

- Every object on a surface has a **contact shadow** (a thin dark ellipse right under it) plus a **cast shadow** in
  the direction away from the key, in the scene's shadow hue at 25-50 % opacity (multiply), never grey.
- **Aim light in one coordinate space**: name the source point (a lens, a flame) and read it back in scene
  coordinates (`new DOMPoint(x, y).matrixTransform(el.getCTM())`, which returns zeros if the SVG is `display:none`, or draw the beam inside the same transformed group as the hand); the beam
  is a cone from there to a target, and the light pool is an ellipse at that target, on the surface it hits.
- Light sources **glow**: a blurred copy of the shape (`feGaussianBlur` 6-20 px) under it in `screen` or `lighter`,
  plus a light pool on the surfaces it hits (a radial gradient ellipse, opacity 0.2-0.5).
- Beams, haze and rain sit on separate layers with opacity 0.1-0.6: light in a good illustration is mostly
  semi-transparent shapes stacked over flat colour, not gradients on every object.
- Atmospheric perspective: each plane back gets lower contrast and moves toward the sky colour (a flat
  sky-coloured rect at 15-40 % over the far layer does it in one line).
- **Light follows the medium.** Screen/blur glows suit cel, neon and vector. In transparent media (watercolour, ink
  wash) light is *left*, not added: a paper-white core, a warm wash graded outward, and darker washes around it.

## 6. Backgrounds and environment

The background is half the frame; clip-art backgrounds sink good characters. Build it with the same care:
- **Cloud masses**: each mass is ONE closed silhouette path (lumpy on top, flatter underneath, never a row of
  circles), filled one step off the sky; then one lit-edge shape along the side facing the light and one or two
  inner shapes a step darker. Never outline a cloud; never let its body match the sky value (it vanishes).
- **Skies**: 2-4 overlapping glazes on a diagonal, not horizontal stripes; clouds asymmetric, one hard edge (the lit
  or the wet-on-dry side) and one lost edge; sizes vary 1:3:8; never symmetric lenses or rows of equal scallops.
- **Cities**: stepped silhouettes in 3 planes (far = one flat haze-tinted shape with a few lit windows; mid =
  buildings with roof furniture: tanks, antennas, stairs; near = one or two big forms cropped by the frame). Windows
  lit in clusters and floors, not a uniform grid; a few warm, a few cool, most dark.
- **Wet ground and water**: reflections are the source flipped vertically, stretched and broken into horizontal
  streaks (darker and less saturated than the source); ripples are short tapered dashes that get thinner and closer
  with distance; a light pool under every lamp. Puddles are the sky's colour.
- **Mist and haze**: lift instead of paint (a mask that removes pigment in a torn horizontal band) in transparent
  media; a flat pale band at 20-40 % with a displaced edge elsewhere. It separates planes, so put it between them.
- **Ground the subject**: the surface it stands on has material detail around the feet (boards, tiles, gravel,
  puddles), a contact shadow and the light from the scene.

## 7. SVG traps

- `<use>` cannot override a `stroke`, `fill` or `filter` set on the element it copies: put bare geometry in `<defs>`
  and set paint on each `<use>` (glow + core lines, shadows, reflections).
- `mix-blend-mode` inside a group that has a filter, mask, opacity or clip is isolated: it blends only with that
  group. Put multiply/screen layers as siblings at the level they must blend with.
- A group with a `mask` paints normally over what is below unless the group itself carries the blend mode.
- Translucent layers show everything under them: reserve the subject (cut it out of the background washes, or put
  an opaque paper-coloured base under it) so water streaks or rain do not print through a coat or a face.
- Parts that move together live in one group: underdrawing, shadow shapes and line of a figure sit inside its
  transformed group, or they misalign when it leans.
- One `feTurbulence` seed for every wash gives one texture laid over everything: vary `seed` per shape.
- Filters are slow on big areas; render-check speed early (a still over ~10 s per frame will not animate).

## 8. Texture of the medium

Texture is the medium, at its real scale, never noise sprayed over vector art. Examples:

```svg
<filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="7"/>
  <feColorMatrix values="0 0 0 0 .45 0 0 0 0 .38 0 0 0 0 .3 0 0 0 .22 0"/>
  <feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="multiply"/></filter>
```

- Watercolour: one wash filter does three things: a displaced edge, pigment pooled at the edge (the shape minus its
  blur, added back) and uneven density inside (low-frequency alpha mottle). Set alpha with `fill-opacity` 0.35-0.5,
  not `opacity` (the filter needs alpha headroom to pool), blend washes with multiply as siblings, give each wash
  its own `seed`, and leave whites as paper. For soft blooms (backgrounds, wet-in-wet) drop the pooled-edge step
  and blur the displaced shape 6-10 px instead; granulation is a fine noise (baseFrequency ~.5) masked to the darks
  at low alpha, never stripes. Glaze light → mid → dark accents; hard edges on the subject, blooms behind.

```svg
<filter id="wash" x="-10%" y="-10%" width="120%" height="120%">
  <feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="11" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="12" result="d"/>          <!-- irregular edge -->
  <feGaussianBlur in="d" stdDeviation="4" result="b"/>
  <feComposite in="d" in2="b" operator="arithmetic" k2="2.2" k3="-1.2" result="e"/>  <!-- pooled edge -->
  <feTurbulence type="fractalNoise" baseFrequency=".008" numOctaves="2" seed="12" result="m"/>
  <feColorMatrix in="m" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1.2 .2"/>
  <feComposite in="e" operator="arithmetic" k1="1"/></filter>                      <!-- density mottle -->
```
- Gouache / poster: flat opaque fills with a dry-brush edge and 2-3 short directional dabs (±6 % lightness) inside.
- Cel / vector: crisp edges and no texture on the drawing; texture lives in the background paint or the post pass.

## 9. Characters

1. **Gesture line** first: one curve through head, spine and weight leg. The pose reads in that curve or not at all.
2. **Construction**: skull (sphere + jaw wedge), ribcage (egg), pelvis (box), joined by the spine; limbs as tapered
   cylinders with joints. Measure in **head heights** (anime 7-7.5, storybook 3-5, realistic 7.5-8) and write the
   numbers in recipe.md. Shoulders are wider than the head (2-3 head widths for adults); necks have thickness.
3. **Silhouette check**: fill everything one colour; the action and the prop must read. Separate arms from the body
   with negative space where you can.
4. **Clothing** over the body, never instead of it: garments follow the limb's cylinder (hems and cuffs are
   ellipses, not straight lines), have thickness at edges, and fold at stress points (elbow, knee inside, waist,
   armpit, around a gripping hand) with folds radiating from the point of tension. A sleeve overlaps the wrist.
5. **Hair** as 6-15 overlapping **locks** over a skull mass: each lock a tapered S-curve ribbon ending in a point;
   back locks darker, a separate front layer of bangs that crosses the face edge, a few loose strands breaking the
   silhouette, one highlight band that follows the skull's curvature (broken across locks, not one stripe).
   Hair never sits on the head like a helmet: the hairline and the volume above the skull are visible.
   A jacket is the torso's egg plus thickness: in 3/4 view the centre front (zip, buttons) is a curve 55-65 %
   across the torso toward the far side, the far side is a narrow sliver, and the hem dips at the front.
6. **Face**: features sit on the head's curvature: in 3/4 view the centre line sits ~60 % across toward the far
   side, the far eye is ~70 % as wide and closer to the nose, the nose breaks the far cheek's contour.
   Eyes = white shape + iris + pupil + 1-2 fixed highlights + an upper lid line heavier than the lower. The nose
   and mouth are often just a shadow shape and a tapered line. Soft shadow under the bangs and the chin.
7. **Hands** by guide "hands" (pose by anatomy, grip closed by contact, tone steps, separated fingers, the object
   occluding the fingers behind it). Count the fingers on the full-size render.
8. **Pose with weight**: no front-facing doll. 3/4 view, hips and shoulders tilted opposite ways (contrapposto),
   the weight leg under the head, the body leaning into wind or effort, the held object leading the action.
9. **Small figures** (under ~250 px tall): construction still decides the pose, but draw it in the style's
   fewest tones: a silhouette with 2-3 value shapes, the face as 1-3 marks, hands as one shape with the thumb
   separate; give weight by stoop, spacing of the feet and a cast shadow. Make the figure larger if the story is them.
10. **Rubber-hose (1928-1933) characters and personified objects** come from kit `motion/hose_char.js`, not `cel_char.js`
    (that one is anatomy; this one is the era's convention). Rules it builds in, studied from Fleischer, early Disney and
    Iwerks shorts (looked at, never traced):
    - **Bodies are solids of revolution** (ball, bean, pear, cork, bottle, can) written as a profile r(v): the silhouette is
      the same from every side, so a turnaround only slides the face and limb sockets round the surface by the view's yaw.
      Faces slide ~0.8 of the turn (a cartoonist's cheat) so a profile keeps one readable eye and the snout or mouth.
    - **Limbs are hoses of constant width with no elbow or knee.** A limb shorter than its reach bows in ONE circular arc that
      keeps its length (`hoseArc`); reaching further it stretches and thins (area kept); for the "arm across the room" gag the
      shot pays out more hose (`len`), never a kink. `checkHose` fails any corner (an elbow) or a length that drifts.
    - **Gloves**: three fat fingers and a thumb, a rolled cuff wider than the wrist with two stitch lines on the back; one white
      silhouette with separation lines, one hard grey shadow shape. Poses are hand.js angles (clamped); `checkGlove` reads the
      thumb side back (a mirrored figure's hand is mirrored too) and keeps the wrist in range. Hanging hands show their backs.
    - **Eyes**: tall white ovals with a black pupil whose highlight is a pie-wedge cut; a take pops them 1.3x for two drawings.
      A dark body needs light lines for the mouth and brows (`mouth.ink`, `eyes.brow`) or the acting disappears.
    - **Personified objects**: keep the object's material readable (cork pores, glass highlight, numerals on a clock, keys on
      stairs) and add only face + hose limbs + gloves + shoes; the object squashes and stretches as a body (sx = 1/sqrt(s), sy = s
      about the floor). Texture and features live ON the surface (they turn with it), never pasted flat.
    - **Motion**: one beat clock (`beatAt`, `breathe`, `bounce`) drives breathing and the bounce; acting holds on twos
      (`onDrawings`), the beat-locked bounce and fast actions on ones so every hit lands on a beat frame.
    - `drawSheet` prints the turnaround with head lines, 3 expressions, 2 action poses and every check; `film_gate.js` is the
      era's film (weave, flicker, grain, dust, scratches, rounded gate, title plates).
11. Animated 2D characters come from kit `motion/cel_char.js` + `hand.js` (guide "director" §5): its proportions
    and grip win, this section finishes the drawing. For a still or a one-off hero illustration, draw by hand with
    this section; don't spend a round learning a rig you won't animate.

## 10. Built for animation

- Scenes are named groups: `<g id="bg">`, `<g id="mid">`, `<g id="hero">` → `<g id="armR">` → `<g id="handR">`,
  each part a separate group with its pivot at the joint (`transform-origin` / `transform-box: fill-box` or a
  `translate(pivot) rotate(a) translate(-pivot)` wrapper). Back hair, body, face, front hair, front arm are
  separate layers so they can overlap and move.
- **Overlapping action**: parts never move together. When a head turns, features slide by amounts proportional to
  their depth on the skull (pupils most, eyes and brows next, nose and chin less, ears the opposite way) with
  2-4 frame delays between them; hair and clothing follow late and settle.
- Eases: Back/Elastic overshoot for cartoon and anime acting where STYLE.md §5 allows it; snap-and-hold styles use
  short holds instead. Blinks 3 drawings; squash and stretch keep the volume.
- Render frames by updating the SVG and drawing it to the canvas the kit renderer reads:

```js
const svg = document.getElementById('art');  // inline <svg> in an off-screen div (left:-99999px), NOT display:none (getCTM breaks); inline/system fonts only
window.renderFrame = f => new Promise(ok => { pose(f);  // pose(f) sets transforms/attributes for frame f
  const img = new Image(); img.onload = () => { ctx.drawImage(img, 0, 0, W, H); ok(); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg)); });
```

## 11. Self-critique loop (every hero frame)

1. Render the frame at full size (`render.mjs --png --frames N-N`) and look at it with your own eyes.
2. Compare with 4-8 real references of the art form (guide "director" §2), side by side. With no way to fetch
   images, write first what a master's version of this exact frame would have (plane by plane), then compare.
   Calibration: 3-4 = clip-art (flat fills, symmetric shapes, empty or gridded background); 5-6 = competent and
   readable but stiff, uniform detail, background still schematic; 7 = believable medium, posed figure, lit
   environment; 8 = a practitioner would accept it: every plane designed, light touching everything, the subject
   the richest thing in frame; 9-10 = a professional illustration.
3. Write the **3 worst problems** in plain words ("hand is a mitten", "background is one flat colour", "hair is a
   helmet", "no light touches the floor"). Fix those three, render again. Repeat until the frame scores >= 8.
4. Never accept in a hero shot: a flat placeholder shape, a uniform-width outline on an organic form, an object
   floating without a contact shadow, an empty quarter of the frame, a symmetric "front-facing doll" pose.

## 12. Example recipes

**cel-anime-80s**
1. Medium: flat cels over a painted background; light bands as `mix-blend-mode: screen` shapes clipped to the cel.
2. Line: tapered filled lines in `#2A1E24`, 1.5-3 px at 720p, thickest under the chin and on the shadow side.
3. Tones: base + one hard-edged shadow shape per material; a 1-2 px sky-coloured rim on the lit side at night.
4. Ramps: skin `#F6D9C4`/`#C98F8A`; shadows lean to the opposite of the key (violet under amber); 2 neons + amber.
5. Texture: none on cels; gouache multiply on backgrounds; tape pass over all, light enough that faces stay crisp at full size.
6. Edges: crisp cels, soft painted backgrounds, soft-edged light bands.
7. Characters: 7-7.5 heads, large eyes with two fixed flat highlights, hair in pointed ribbon locks, hands by "hands".
8. Detail: rich background windows and signs; characters simple; the held object gets a highlight.
9. Motion: twos, holds of 1-2 s, light and rain on ones. 10. Never: soft airbrushed skin, pure black line, glossy eyes.

**rubber-hose** (1930s cartoon)
1. Medium: flat fills over painted grey-wash backgrounds; a "stereoptical" set (a few deep planes that move at different speeds) behind flat characters; one film pass (`film_gate.js`).
2. Line: ink `#121110`, 4-6 px at 1080p, heavier on the shadow side (`inkFill` offsets it down-right); hoses constant width.
3. Tones: characters 1-2 (fill + at most one subtle hard shade); props 2-3; backgrounds 4-5 grey washes, lightest far.
4. Ramps: film black, paper white, three warm greys, silver tint; characters hold the highest contrast; backgrounds stay mid.
5. Texture: grain 6-8 %, flicker ±3 %, weave 1-2 px, dust/scratches; wash mottle on walls; material marks on objects (cork pores).
6. Edges: crisp ink on characters and props; soft value steps in the background washes.
7. Characters: 1.4-2.5 "heads" (the face part); `hose_char.js` bodies, hose limbs, 4-digit gloves, big shoes, pie eyes.
8. Detail: the hero object and its face get it; walls get period props (signs, clock, menu board), simplified.
9. Motion: beat-locked: breathing and bounce on ones, acting on twos, snap zooms 6-10 frames, takes 2 drawings, irises.
10. Never: smooth modern vectors with no film; elbows or knees; five-finger realistic hands; off-beat actions; racial caricature; a copied classic character.

**ink-wash** (sumi-e, shan shui; kit `motion/ink_brush.js`, 2D canvas, no 3D)
1. Medium: ink and water on warm paper; every mark is a `stroke` (pressure profile + wet body + bristles) or a `wash`; nothing is a flat fill.
2. Line: no outlines. A contour is one pressured stroke (blunt hidden-tip landing, belly, lift-off to a point), "found and lost": broken where light or mist eats it.
3. Tones: a value plan of five inks (`valuePlan`): far peaks boneless pale wash (value 4), middle ridges 3-2 with a broken contour and dry texture strokes down the flanks, near banks 1, and value 0 only for the subject and the one decisive stroke.
4. Ramps: ink greys only (warm black to pale wash); one vermilion accent (a lantern, a seal) used once or twice; an optional faded indigo tint in a storm.
5. Texture: paper fibre fixed to the painting (it travels with the camera); wet ink bleeds 4-12 px and dries with a pooled rim; granulation in washes; dry brush = bristle clumps that run out of ink along the arc, white streaks between.
6. Edges: wet soft edges on washes and blooms, crisp broken edges on dry strokes; every mountain base dissolves downward into a mist band, never a base line.
7. Characters: brush gestures, a few strokes each (a hat is one wet crescent, a cloak two pressed-and-lifted strokes, a pole one thin dry stroke); no faces or hands close, no costume stereotype, no CJK or pseudo-calligraphy.
8. Detail: richest where the eye goes (the figure, the decisive stroke); measure negative space with `paperFraction` on every hero frame (>= 0.40 paper or mist) and keep `darkFraction` small.
9. Motion: slow camera (16-24 frame eases), fast strokes (6-10 frames, `prog`) that keep creeping wet for ~1 s (`age`); figures on twos; static planes painted once (`cached`) and moved with parallax. The seal presses once (`seal`, `press`).
10. Never: grey vector blobs, a filled frame, uniform-width lines, outlined-and-filled shapes, jagged triangle mountains, identical round storm blobs, decorative script.

**camcorder-tape** (home video, VHS, analog-horror; kit `motion/tape_look.js`, 2D canvas + one WebGL pass, no 3D)
1. Medium: a drawn 4:3 set played back from tape. Keep the signal chain: set -> `lens` (AF blur, iris) -> `drawStamp`
   (burned in after the lens: never blurs or brightens) -> `createTapePass` -> pillarbox; subtitles after, clean.
2. Line: no ink outlines; the camcorder's edge enhancer draws the halo. No fine strokes (fur, hatching): at 330 lines they become noise.
3. Tones: blacks lifted to #2B2F3A, warm whites allowed to blow (soft clip), faces mid-high, never clipped.
4. Ramps: warm white balance; saturated reds bleed right; present-day footage cooler and cleaner.
5. Texture: `daylight` (warm key + fixed surface detail, so fills are not flat vectors); the pass adds VHS bandwidth, late chroma, streaky line noise, head-switch band, rare dropouts.
6. Edges: soft by bandwidth plus depth of field; the face the AF lands on is the sharpest thing.
7. Characters: whatever the film needs, drawn simply; hands close via `hand.js`. 8. Detail: the stamp, the face that matters, the one object of the story.
9. Motion: an operator, not a camera (`operator`: drift, breathing, tremor, reframes that overshoot, a laugh bounce, `still` when set down); zoom in `rocker` steps; `afHunt` after cuts/zooms; `exposure` jumps on cuts and swings; cuts only through `roll` or `tapeStop`.
10. Never: REC/battery in a played-back tape (viewfinder only: pick one frame of reference); block or RGB-split glitches; artefacts over the face; a clean modern stamp font; soft leaf-dapple blobs (read as stains).

**one-bit-dither** (1-bit screens and print, Obra-Dinn-like hard light; kit `motion/dither.js`, 2D canvas, no 3D needed)
1. Medium: draw the scene in greys into canvas G plus a dither-mode mask M (`modeColour`), then `sampleDots` → `quantise` → `paint`: exactly two colours, 2-3 px dots at the shipped size (never rescale a 1-bit frame; 2 px dots survive the site's 720p H.264).
2. Line: no outlines; edges are value against value or a 1-dot rim (`lightSide` with a 2-4 px shift). Lines and props on whole dots (`lineW`, `snap`).
3. Tones: a value plan (`PLAN5`: solid off, 1/4, 1/2, 3/4, solid on) applied before the threshold, so shadows and unlit rooms are SOLID black, light pools solid or 3/4, falloff the 1/2 and 1/4 bands. Check `valueStats`: solid (black + white) >= 0.5 on hero frames and >= 0.4 on nearly all (a lit room film measured median 0.6); only a deliberately patterned material (grain photo, haze) goes lower; a frame of 1/2 pattern everywhere is mush.
4. Ramps: none; two palette colours per frame (glass/paper/night tint), the tint replaces "on".
5. Texture = the dither mode, chosen by material: Bayer for walls, people, machines; R2 stipple (`MODE.noise`) for skies and night; halftone (`cell`, anchored to the page) for print; error diffusion BAKED once for a still plate (`diffuse`, drawn as bits); live only inside one moving material with its `mask`, so neighbours never feed it (unmasked it boils, see the test); hard threshold for text.
6. Edges/stability: anchor ordered patterns to the world (`quantise({ ax, ay })` = where the world origin lands, in dots) so pans move the pattern with the set; camera offsets in whole dots.
7. Characters and light: one hard motivated key per shot (a lamp, a window, the sky). Faces and bodies get a hard terminator (`bands`: a hot spot plus 1-2 bands, or `lightSide` with a half-width shift), never a soft gradient. Every figure casts a shadow: on the wall (`wallShadow`, the silhouette scaled about the light) and on the floor (`floorShadowM`, one transform, feet in contact). Hair is one mass a little outside the skull, banded by the same light, locks combed from one crown pole; glasses rings dark on a lit face. At the emotional beat the face fills a third of the frame or more. Hands close via `hand.js`.
8. Detail: sets dressed in the light pool (frames, books, curtains, radiator, rug; lit windows seen close get a room behind the glass: curtains, a plant, someone at home); the shadow side stays empty solid black.
9. Motion: no slow push-ins or creeping zooms (every frame of a continuous zoom re-dithers the whole picture: 6-8 % of dots flip per frame, measured); hold locked, cut, or snap-zoom settling in 8-12 frames; holds must be exact (no 0.98→1.0 drift); light sweeps are the animation; stars twinkle by single dots (`twinkleOff`); a mode or palette change crosses as a vertical wipe (`paint(..., wipe)`).
10. Never: mid-grey mush, per-frame error diffusion on moving things, screen-anchored patterns on a pan, greys or a third colour, soft gradient faces, a small face at the payoff.

**pixel-rpg** (16-bit console RPG and other low-res pixel looks; kit `motion/pixel.js` + `motion/dither.js`, 2D canvas, no 3D)
1. Medium: one low-res frame (320x180 for 16:9), drawn with any canvas call in palette colours only, then `index` it: every pixel is a palette entry, so light and shadow are palette steps (`lut`, `shadeRegion`, `shadeMask`), never alpha. `paint` upscales by a whole number (x4 to 720p); check `blocksUniform` (one pixel size; a snap zoom scales the whole frame, never one sprite).
2. Line: sel-out (`selout`): the outline is a darker step of the colour it touches, one step lighter on the lit side, never pure black; inner lines only where two materials meet. No automatic anti-aliasing; hand AA only inside big shapes (portraits, a boss), never against the background.
3. Tones: 3-4 steps per material, light from the top left (`blob`: dark rim away from the light, a crescent of light toward it).
4. Ramps: hue-shifted (`hueRamp`): shadows lean blue-violet, lights lean warm yellow; a flat darker-same-hue ramp reads muddy. Night is a second table (`nightShift` for what you do not pick by hand); lit windows and lamps keep their colour; warm light pools are a palette map onto a small warm ramp (dark stone -> warm brown, light stone -> gold), so a pool brightens instead of staining. <= 32 colours a scene (`colourCount`, UI included).
5. Texture: tiles with deterministic variation (`hash2`), autotile edges (`mask4`, jagged by `jag`); worn paths, moss in seams, flowers and pebbles hash-placed off the paths. Dither only in the 1-2 px band where a light or shadow ends (`shadeRegion` band) and on big static shapes (`blob(..., dither)`), never on a 16 px sprite or anything that moves.
6. Light: one key per shot. Every figure gets a contact shadow (two steps) plus its silhouette projected onto the ground (`projectShadow`: top-down sx .5 sy .3, side view sx .6-.7 sy -.2, merged into one mask so overlaps never double-darken); buildings, trees, props get baked shadow wedges down-right. Draw shadows on the ground layer BEFORE the sprites go on (keep sprites on their own layer), and bake a shadow into a background before drawing the thing on top (a shadow shape applied after darkens its caster too).
7. Characters: no presets: `figure(spec, pose)` builds a 2-2.5 head chibi from a spec (skin/hair/top/bottom ramps, hair style) in 4 directions; walk = 4 frames at 8 fps (`walkFrame`: contact, pass up 1 px with the swinging foot lifted, contact, pass), idle = `breath` (head and chest up 1 px, feet planted) or a 1 px bob. Hair is a cap that stops at the brow, so 2 px eyes and a skin gap read. Battle sprites 32 px; a big creature breathes by its body, not its feet.
8. Detail: a lived set: market stall, barrels, crates, bench, pots, laundry, signpost, chimney smoke, a cat, villagers doing something; detail where the eye goes, flat calm where the dialogue box sits. At the emotional beat use a native close-up (the face at 0.5-0.6 of the frame, drawn at 1x) and a 40x40 dialogue portrait; never a zoomed 16 px sprite.
9. Motion: whole internal pixels only; windows open from a line in 6 frames (`windowBox`, `openK`), text types at 30 cps (`typed`), damage numbers rise and bounce (`popY`), mosaic transitions (`mosaic`, `mosaicSize`), palette-cycling water and tears (`cycle`), integer whole-frame snap zooms.
10. Never: alpha shadows, glow, blur or bloom; sub-pixel moves; a third pixel size; pure black outlines; per-pixel noise on a flat area (`orphans`); a copied game's sprite, map, menu, font or tune.

**midcentury-toon** (1950s modernist limited animation, UPA-like flat design; kit `motion/mid_toon.js`, 2D canvas, no 3D)
1. Medium: flat paper-cut fills printed a few px off their ink (`shape`, ONE `reg` offset per shot) over warm paper grain (`paper`, multiply, nudged every second frame); one muted ground per shot and the ground flip IS the cut (`cardWipe`).
2. Line: near-black ink 3-5 px at 1080p, butt caps, used sparingly (heads, hands, props); limbs are dark shapes; 1.5-2 px for windows, rain dashes, diagrams.
3. Tones: 2 per material: the fill + one darker same-hue shape with a DESIGNED straight cut (back of the head, back of the coat, the palm's little-finger edge), far limbs wholly in the dark tone; every figure and prop stands on a flat cast slab (`castShadow`). Flat is the point: volume comes from overlap and these cuts, never a gradient.
4. Ramps: STYLE §3 only, plus one dark step of each ground; red marks the joke, blue water/the city; <= 4 colours a frame besides paper and ink.
5. Texture: dry-brush scumble on big fills (`scumble`), sponge dabs on walls, pavements, coats (`sponge`); texture inside shapes, never on their edges.
6. Edges: crisp cut edges; the off-register gap shows paper.
7. Characters: designed per film with `makeFigure` (no presets): strong graphic shapes (slab head + long wedge nose, flared trapezoid coat, thin straight legs), 4-5 heads, big eye with a pupil that acts (`look`), a brow line and a mouth line; real elbows/knees (`checkFigure`), flat angular hands, three fingers + thumb or four + thumb, thumb on the correct side (`handShape`, `checkHand` on every hand seen close). Personified objects (sun, cloud) get a face only.
8. Detail and faces: detail on the gag object and the face; the emotional beat is a native close-up with `drawHead` (the face >= 0.5 of the frame height). Sets are designs: thin rectangles and colour fields, every gap filled by motifs placed with `scatter` around keep-out boxes (the subject, labels, the subtitle band) and checked with `coverage` (> 0.6 is a filled set; 4 lonely motifs measure < 0.3).
9. Motion: characters on twos; acting = held key poses (`keyed`: 1 anticipation drawing, 3 in-betweens, 1 overshoot, exact hold; unchanged parts never move); 8-drawing scissor walk (`walkCycle`, the body planted on the lowest sole); fast moves get a smear drawing (`smearMatrix`, anchored at the leading edge) and 3-5 speed lines (`speedLines`) for 2-3 drawings; blinks every 2-4 s (`blink`); camera, grain and rain at 30 fps.
10. Never: smooth 30 fps character motion, gradients/soft shadows/glow, perfect registration, five saturated colours, a small figure alone on empty paper, a bent-backward elbow or knee, claw or rake hands, a narrator explaining the gag, a copied studio character.

**watercolor**
1. Medium: multiply washes (alpha 0.35-0.6) with displaced edges over a cold-press paper filter; pencil underdrawing.
2. Line: no ink; pencil `#6E5640` at 30 %, slightly wobbly, visible under the washes.
3. Tones: 3 wash layers (light, mid, dark accents) built by overlap, not by picking darker swatches.
4. Ramps: greens bluer in shadow, yellower in light; shadows from ultramarine + umber, never black or grey.
5. Texture: paper grain modulates every wash; granulation in the darks; pooled darker edges.
6. Edges: mixed: hard pooled edges on the subject's light side, soft blooms in the background.
7. Characters: small in the scene, simple; features as a few accents; the form described by wash shapes, not outline.
8. Detail: the subject sharp and layered; everything else loose; whites are paper.
9. Motion: washes paint in and bloom; the camera moves laterally. 10. Never: opaque fills, painted white highlights, > 20 % dark.

**flat-space-explainer**
1. Medium: flat vector shapes, one linear gradient (<= 12 % luminance) per large shape at most.
2. Line: none; detail from layered silhouettes.
3. Tones: base + one offset shadow shape (8 % darker, shifted down-right); no blurred shadows.
4. Ramps: one dominant hue per scale level; sun yellow only for the path; coral for warm objects.
5. Texture: none. 6. Edges: crisp, rounded corners on man-made shapes.
7. Characters: the style's own guide (Ocu) at ~9 % frame height; the eye carries the face.
8. Detail: low; one label or number per screen. 9. Motion: log-space dolly, rings pulse.
10. Never: photographic texture, glow-heavy nebulae, charts or bullet lists.

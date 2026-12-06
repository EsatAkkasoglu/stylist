# Double Exposure

> A dark silhouette moves across a wide landscape, and inside its outline a second place drifts at its own speed, as if two film frames had been printed on one sheet.

## 1. Essence

The in-camera double exposure: a dark, clean silhouette (an animal, a person in profile, a train)
whose fill is another photograph, screen-blended so the brightest parts of each image win. The outside world
is quiet and wide; the inside world is the subject's memory, destination or nature. The feeling is a calm,
aching sense of belonging. It is not a collage (no cut paper edges, no several images side by side) and not a
glitch or neon look (no RGB splits, no saturated colour, no hard digital masks).

## 2. Materials and rendering

- Two photographic layers per shot: the outside plate (sky, water, snowfield, mist) and the inside plate
  (forest, town street at dusk, marsh, mountains). Source them as CC0 photographs or generated images; the
  look needs photographic texture.
- The silhouette is a vector or rigged 2D shape (or a 3D model rendered as a flat matte) with a soft edge:
  feather 2-4 px, and a fringe where the inside plate bleeds slightly past the edge, like real film overlap.
- Composite: inside plate masked by the silhouette, combined with the outside plate using screen blend at
  85-100 percent; a levels lift on the inside plate so its shadows sit near the silhouette's dark tone.
- The two layers move at different speeds (parallax inside vs outline), never locked together.
- Film finish over everything: fine grain (2-3 percent, new each frame), a gentle vignette, a slight halation
  (red-orange glow) around bright edges, a warm-cool split tone.
- Lamps: tiny warm points of light that come on inside the fill, each with a soft bloom.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Fog white | #E9E7E1 | outside sky and snow |
| Silver grey | #A8ADB0 | mist, water, far ridges |
| Slate | #4B5560 | the silhouette's own tone, deep inner shadows |
| Ink | #15181C | darkest values, vignette |
| Pine green | #3E5A4A | inner forests, marsh |
| Lamp amber | #E9A94B | lights inside the fill, the warm thread |
| Dusk rose | #C98C7E | a rare sunrise or ending tint |

Rules: nearly monochrome with one warm accent (lamp amber). Saturation stays below about 35 percent. The inside
plate may be warmer than the outside; never the other way round.

## 4. Type and on-screen text

- Very little type. Subtitles in Newsreader Italic, about 32 px, one line, on a barely visible soft shadow,
  no box, no outline.
- Subtitles sit in the empty part of the outside world (sky, water, snow), never across the fill; move them per
  cue when the subject occupies a corner.
- Titles develop like a print: they appear blurred (8 px) and sharpen over 1.2 s, baked into the image so they
  take the grade, grain and vignette. Wide letter-spacing, Newsreader Regular, small caps feel.
- Hold every cue at least max(1.8 s, speech + 0.6 s).

## 5. Motion

- On ones, smooth, everything a pure function of time; no stepped animation.
- Animals breathe, shift weight, lift a head; wing beats flex at the tips between beats. Leaps have a wind-up,
  a fast exit and a slower landing with a settle; nothing rises in a straight line.
- The inside photograph drifts slowly and continuously (0.5-2 percent of frame width per second) and never cuts
  on its own.
- Lamps light in a direction that follows the body (head to tail), each with a small swell of 0.3 s.
- Edits and moves accelerate out (accelExit) on whips and slides; holds are long.

## 6. Camera

- Tracking with the animal, the fill moving slower than the outline: a journey, memory against the present.
- Push into the silhouette until its edge leaves frame: entering the place it carries, a new chapter.
- Pull back from inside to reveal the outline: "this place was inside an animal."
- Whip upward with motion blur: a sudden change of altitude, a leap, a cry.
- One continuous move across a waterline or cloud layer: one world, above and below.
- Locked frame where only the inner layer and light move: waiting for alignment, an ending.
Allowed transitions: screen-blend dissolve, push through the window, pull-out reveal, whip, silhouette over
silhouette. No wipes, page turns or white flashes.

## 7. Music

Usually art or music-led. A cinematic-pulse score that stays restrained: violins as a soft bed, a solo horn
for the main theme (a rising sixth then a falling step), harp for each lamp lighting, pizzicato cellos as the
heartbeat, timpani only once at the biggest crossing. D minor moving to F major at the alignment, 72-84 bpm.
Arc: harp and strings alone, horn enters on the first push through the window, full statement at the surface
crossing, then everything thins back to one sustained violin note under the final register. Silence for half
a bar before the last chord.

## 8. Sound

- A camera shutter click when a second exposure develops into a shape: dry, close, the only hard sound.
- Wind across open land under the outside world; the inside world's ambience (birds, a far street) fades in
  as the camera pushes through the window, and out again when it leaves.
- A soft click when a lamp lights, buried in the harp.
- Everything sits low; the music is the voice of the film.

## 9. Signature moves

- The window: a silhouette filled with the place it belongs to, sliding at a different speed than its outline.
- Develop the second exposure: the shape stands dark, a shutter clicks, the photograph prints into it from
  the bottom up.
- Through the window: the camera pushes into the shape until its fill becomes the next scene.
- Lamps inside: warm points come on one by one, following the body.
- Superimpose, don't morph: one whole silhouette fades in over another, fills screen-blended.
- Register: inside and outside slide into alignment and become one photograph; the outline thins to a warm line.

## 10. Pitfalls

- Multiply blend instead of screen: muddy, dark, cheap.
- Hard, aliased silhouette edges; or a fill that is locked to the outline (it reads as a texture, not a window).
- Busy, saturated inside plates with no clear horizon; two subjects competing.
- Subtitles across the fill; titles that sit on top of the grade instead of in it.
- Morphing one shape into another; white flashes; whooshes.

## 11. Building it

- 2D canvas or WebGL compositor: plates as textures, silhouette as an SDF or alpha mask, a fragment shader for
  screen blend, edge fringe, levels, grain, halation and split tone.
- Animal motion from a rigged 2D silhouette (bones driving a path) or a low-poly 3D model rendered to a mask.
- Lamps are points sampled inside the mask along the body axis, each with a start time.
- Images: CC0 landscape photos (Poly Haven HDRI backplates, public-domain photo libraries) or generated plates
  in a muted palette; this style needs images.

## 12. Range

- City film: a heron's outline carrying the harbour district at dusk.
- Documentary opening: a fisherman's profile holding the sea he worked for forty years.
- Music video intro: a horse crossing a salt flat, a storm inside it.
- Brand story: a train silhouette carrying its destination city.
- Series titles: each episode a different animal and place.

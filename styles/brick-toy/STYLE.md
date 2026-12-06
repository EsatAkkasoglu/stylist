# Brick Toy

> A world built from glossy interlocking plastic bricks clicks together piece by piece on a real tabletop, and every snap lands on the beat.

## 1. Essence

Stop-motion with a construction toy: studded bricks, plates and tiles in saturated injection-moulded plastic,
small jointed figures with C-shaped hands and printed faces, everything sitting on a real desk or kitchen table
that the camera keeps reminding us is huge. The feeling is pride in making: a plot is something you build.
It is not a smooth 3D product render (no bending, no soft bodies, nothing that could not be pressed together by
a child), and it is not clay stop-motion (no squash, no thumbprints, no morphing; plastic is rigid).

## 2. Materials and rendering

- Bricks: three.js boxes on an 8 mm stud grid (1 stud = 8 units, plate height 3.2, brick height 9.6), every top
  carrying cylinder studs (radius 2.4, height 1.7) with a tiny bevel. Edge bevel 0.2 on every box, or the light
  never catches an edge and it reads as CG.
- Plastic shader: MeshPhysicalMaterial, roughness 0.18-0.25, clearcoat 0.6, clearcoat roughness 0.1, a very
  faint sheen. Add a seeded per-brick tint jitter (plus or minus 2 percent value) and a few soft scratches in a
  roughness map so no two bricks are identical.
- Transparent pieces (windows, flames, water): transmission 0.9, thickness 4, IOR 1.46, tinted.
- Figures: cylinder head with a printed face texture swapped per expression, trapezoid torso, hinged legs,
  arms rotating at the shoulder only, wrists turning. Joints rotate; nothing bends.
- The world around: one real-feeling surface (oiled oak, laminate, a cutting board) as a texture from ambientCG,
  a room HDRI from Poly Haven blurred to bokeh. Depth of field is the scale cue: aperture tuned so a figure's
  face is sharp and a brick four studs behind it is already soft.
- Light: one warm key from a window direction (soft shadow, PCSS or baked contact shadows), a cool fill, a thin
  rim. Contact shadows under every brick; floating bricks are the first sign of a cheap build.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Brick red | #C91A09 | hero pieces, the one thing that matters |
| Brick yellow | #F2CD37 | figures' skin, highlights, joy |
| Brick blue | #0055BF | vehicles, water, sky elements |
| Brick green | #237841 | baseplates, plants |
| White | #F4F4F4 | structure, rockets, tiles |
| Dark bluish grey | #6C6E68 | machinery, roads, rock |
| Table oak | #B88A5A | the real world under everything |
| Warm room shadow | #2B2118 | background bokeh, vignette |

Rules: bricks stay pure, unweathered toy colours; the real world around them is muted and warm so the plastic
pops. One accent colour carries the story (usually red); a build that is all colours at once reads as clutter.

## 4. Type and on-screen text

- One rounded OFL face, Fredoka (SemiBold for titles, Medium for subtitles).
- Titles pop in letter by letter on 12 fps steps, as if each glyph were a piece placed; a short sub-line in a
  brick colour underneath.
- Subtitles live on a toy element: a dark rounded pill (#1E1E1E at 90 percent) low in frame with a tiny 2x1
  brick icon at its left, white text, at most two lines, about 40 px at 1080p. A second speaker (radio, device)
  gets its own icon colour. Hold at least max(1.8 s, speech + 0.6 s).
- Text in the world is printed on tiles (1x4, 2x4) or built into signs; no floating 2D captions in the set.

## 5. Motion

- Characters and bricks step at 12 fps (on twos); camera, focus pulls, fire and flying vehicles move on ones at
  24 fps. A stepped camera reads as judder, not charm.
- A brick flies in on a short arc (10-16 frames), and seats with an overshoot of a fraction of a stud that
  settles to zero in about 4 frames. Every seat is a click on the soundtrack.
- Poses are big and held for several drawings: arms in a V for pride, flung up for alarm, head down for loss,
  a hop for joy. Walk cycle: legs swing about plus or minus 0.55 rad with a small bob; arms counter-swing.
- Collapses are rigid-body physics, pre-simulated and baked: tip about the base edge, then free bodies with
  slightly low gravity (reads better at toy scale), restitution about 0.3, friction, settle flat.
- Never moves: the table, the room. Idle builds still breathe through light (a flicker in a window brick) and
  a slow camera drift.

## 6. Camera

- Extreme macro on one stud with the room blurred behind: the toy scale is the world; openings and details.
- Low angle at figure eye level: a tiny hero made brave.
- Tracking beside a moving vehicle with the goal ahead: momentum, a race, a launch.
- Top-down plan view: sorting parts, a map, a city plan.
- Rack focus from a real object (a mug, a pencil) to a brick: two scales in one frame.
- Orbit around a finished build: pride, the product shot.
- High wide over the whole tabletop: the scale reveal, it was a toy all along. Save it for the end.
- Small handheld shake only on an impact or a collapse.

## 7. Music

Music carries most films in this look. A small acoustic future-pop band: glockenspiel lead, ukulele chords,
pizzicato violins as counter-line, pizzicato contrabass, hand claps on 2 and 4. Major key (D or G major),
120 bpm, phrases of 4 bars. Each brick snap sits on an eighth (6 frames, every third 12 fps step), so
building scenes become part of the groove. Arc: a sparse intro (glockenspiel alone), the band joins as the build grows, a bar of
silence at the collapse, a fuller restatement for the rebuild, a hall-reverb bell on the final reveal.

## 8. Sound

- Brick clicks are the core foley: crisp, short, close-miked plastic clicks, pitch-varied 5 percent, one per
  seat, sitting about 6 dB under the music.
- A soft swell under a big build or a rise; a single bell for a success.
- A collapse is a rattle of many small clicks cascading, panned with the pieces.
- Room tone of a quiet house underneath at low level. No cartoon boings, no whooshes.

## 9. Signature moves

- Snap-together building: the plot is assembly, pieces arc in and click home on the beat.
- Break without harm: a tower falls apart and its parts become the next idea.
- Toy on a real desk: a keyboard becomes a city grid, a plant becomes a jungle.
- Rebuild into something else: the same pieces rearrange on screen into a new object.
- Brick elements: fire, water and smoke made of transparent pieces stepping at 12 fps.
- The scale reveal: pull back until the whole world sits on a kitchen table.

## 10. Pitfalls

- Studs missing on top faces, no bevels, or bricks intersecting: the illusion dies at once.
- Bending limbs, smooth organic motion or everything on ones: it turns into generic CG.
- Floating bricks without contact shadows; perfect identical plastic with no tint jitter.
- Too much depth of field (everything sharp) loses the toy scale.
- Brand marks on studs or recognisable licensed sets and figures; keep pieces generic.

## 11. Building it

- three.js scene: one table plane, room HDRI, physical materials. Build helpers brick(w, d, h, colour) and
  plate(...) snapped to the 8-unit grid; build sequences are arrays of {piece, at, beatTime}.
- Animation is a pure function of t: positions sampled at floor(t*12)/12 for figures and bricks, raw t for the
  camera. Pre-bake physics with cannon-es and store keyframes in JSON so every render matches.
- Post: depth of field (BokehPass), light bloom on transparent pieces only, a slight vignette, 1 percent grain.
- CC0 assets: ambientCG wood textures, Poly Haven interior HDRIs. Everything else is procedural.

## 12. Range

- Product build: a gadget's parts assembled in the order a factory makes them.
- Kids' lesson: the planets or a volcano made of bricks, with brick lava.
- Company story: a first workshop growing into a campus, street by street.
- Recipe: ingredients as bricks stacked into a sandwich.
- Year in review: each month a small build, then the scale reveal of the whole table.

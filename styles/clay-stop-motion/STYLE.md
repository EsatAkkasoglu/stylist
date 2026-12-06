# Clay Stop-Motion

> A clay snail runs a corner bakery: every thumbprint shows, and every move is shot on twos.

## 1. Essence

Handmade stop-motion with modelling clay: soft, slightly lumpy characters on a miniature set, moved a fraction between
frames so their surfaces "boil" with tiny fingerprint changes. The craft is the point; the viewer should feel the
hands just out of frame. The single feeling: cheeky warmth, the opposite of slick.

It is not rigid brick-toy animation (hard plastic, snapped poses, perfect studs) and not smooth 3D cartoon rendering
(clean subdivision surfaces, motion at 24 fps, subsurface glow). Imperfection, stepped timing and real-looking clay are
required.

## 2. Materials and rendering

- Clay: matte, slightly waxy, roughness 0.55-0.7, a weak specular sheen, no subsurface glow; colours mixed, never
  pure.
- Surface detail: a procedural thumbprint normal map (concentric ridges, 0.3 mm scale) placed in 3-6 random spots per
  character, plus fine tool marks and a few tiny lumps; strength 0.3-0.5.
- Boil: per-frame vertex noise of 0.2-0.4% of object size, re-seeded every held frame, so the surface shimmers
  between frames like re-handled clay.
- Shapes: built from soft primitives (capsules, spheres, flattened blobs) that visibly join with a slight seam.
- Eyes: glossy white beads with a dark bead pupil; replacement mouths as flat clay shapes swapped per phoneme.
- Set: miniature at about 1:12, painted card and plaster walls, real wood table edge, a ruler and modelling tool
  visible at the end.
- Light: one warm key (3200 K) from three-quarter front, a white card bounce on the other side, a slight cool rim;
  soft contact shadows.
- Lens: shallow depth of field like a macro lens (focus falloff starting 10 cm in set scale), slight vignette.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Snail body | #E9C27A | the lead's body, warm ochre clay |
| Shell | #C8643B | terracotta shell with a cream spiral |
| Cream | #F3E6CC | bread, spiral, highlights |
| Bakery wall | #7FA8A0 | sage painted card |
| Awning red | #D2463C | stripes, accents |
| Wood | #8A5A3B | counters, table edge |
| Shadow tint | #3B2E2A | deepest shadows (never black) |

Rules: colours look mixed by hand, slightly muted; each character uses 3-4 clay colours; no gradients painted onto
clay, only light.

## 4. Type and on-screen text

- Shop signs and labels are physical: painted card or clay letters, in Fredoka SemiBold traced as hand-cut shapes with
  wobbly edges.
- Title card: clay letters on a painted card, Fredoka Bold proportions, 140 px, slightly uneven baseline.
- Subtitles: Nunito SemiBold 34 px, cream on a 60% dark brown rounded band, bottom.
- Numbers in the story are props (a clay clock showing six, a chalkboard price).

## 5. Motion

- Shot on twos: animation at 12 fps (each pose held for 2 frames at 24 fps); fast actions may drop to ones for 4-6
  frames.
- Hits and accents land on held frames; hold key poses 6-12 frames.
- Squash and stretch through real deformation (the loaf slumps, the snail compresses), with slight mistakes left in.
- Easing is in the spacing, not in curves: poses bunched near rest, wide at speed.
- Camera moves are also stepped at 12 fps, as on a motion-control rig.
- Never moves smoothly at 24 fps: nothing in the frame, except optional flickering light.

## 6. Camera

- Low eye-level shots at the character's height, macro lens, the set filling the frame.
- Locked shots for performance; a slow stepped dolly for the arrival of customers.
- A close insert on hands of clay (or a thumb from above) to show handwork.
- The final pull-back reveals the miniature set on a worktable, with ruler and tool at the edge.

## 7. Music

Narrated; the score is cheeky and light at 104 bpm in 2/4, F major. Pizzicato contrabass on every beat, a clarinet motif
that bounces up a sixth, woodblock on offbeats, with oboe staccato as a counter-line, a soft accordion pad for warmth
and a xylophone for sparkle. Stingers and stops land on held frames. Arc: tidy morning, a frantic double-time bar in the
rush, then a satisfied cadence. Silence: a full stop of one bar when the loaf slumps.

## 8. Sound

- Squelchy clay foley on every deformation, small and close (-24 dB).
- Bakery props: wooden spoon clicks, a shop doorbell, a paper bag crinkle.
- Soft footstep pats for customers; a creaky hinge as the shell opens.
- Room tone of a quiet workshop under everything, -40 dB.

## 9. Signature moves

- The boil: the surface shimmering between held frames.
- A thumbprint pressed in on screen and left there.
- A slump and a pinch-back repair as a gag.
- A character's body transforming practically (a shell opening into a cart) with visible seams.
- The pull-back to the worktable that shows it is a miniature.

## 10. Pitfalls

- Smooth 24 fps motion or interpolated curves; it instantly reads as computer animation.
- Glossy plastic or glowing subsurface materials.
- Perfectly symmetrical, flawless shapes.
- Character designs close to famous stop-motion leads; do not make an inventor with a dog, a penguin or a sheep lead.
- Avoid the trademarked word for clay animation in titles and copy; say clay stop-motion or modelling clay.

## 11. Building it

- three.js: characters from SphereGeometry and CapsuleGeometry, subdivided, with vertex displacement for lumps and
  per-frame noise for the boil; MeshStandardMaterial with the thumbprint normal map generated on a canvas.
- Timeline stepped at 12 fps: sample animation at frame floor(t*12)/12, and change the boil seed only on pose changes.
- Post: depth-of-field pass, slight vignette and very light film grain (2%).
- Assets: ambientCG plaster and wood PBR textures (CC0); a Poly Haven studio HDRI (CC0) for gentle reflections.

## 12. Range

- Sample film: "Sol Opens at Six" (30 s, narrated). Narrator: "Every morning at six, Sol opens the bakery." A
  clay snail shapes a loaf; it slumps, the music stops, and she pinches it back, leaving a fingerprint. A rush of
  customers arrives, so her shell creaks open into a delivery cart and she trundles off with a stack of loaves. The
  camera pulls back to show the miniature set on a worktable, a ruler and a modelling tool on its edge.
- Kids' lessons: a clay character shows a habit or a fact.
- Mascots: a brand character with handmade warmth.
- Holiday greetings: a short clay vignette with a card.
- Warm explainers: a service or process shown as a tiny workshop.

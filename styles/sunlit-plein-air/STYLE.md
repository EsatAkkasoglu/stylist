# Sunlit Plein-Air

> A painter's small oil sketches catch one summer day in the bush, with heat haze shimmering through broken colour.

## 1. Essence

Late nineteenth-century outdoor impressionism of the Australian bush: small oil sketches painted fast on
wooden panels in hard southern light, with blue-violet shadows, sun-bleached gold grass, pale eucalyptus
trunks, and the wood grain showing through thin paint. The feeling is heat, space and a single day held still.
It is not thick urban impasto (no heavy knife ridges, no rain and neon) and not watercolour (no paper white,
no blooms or wet edges); it is a high-key oil sketch: small, quick, bright and broken. The land is the subject;
no Indigenous motifs, and no copying of real paintings.

## 2. Materials and rendering

- Support: a small wooden panel (aspect about 9:5) with visible horizontal grain (ambientCG wood texture), a
  warm ground tone showing through gaps between strokes, and unpainted edges at the border.
- Strokes: a stroke-based renderer on canvas. Under a procedurally painted scene (sky gradient, ground
  bands, tree shapes), place short oriented brush dabs (8-40 px long, 4-14 px wide) whose colour is sampled
  from the scene with a hue jitter of plus or minus 6 degrees and value jitter of plus or minus 5 percent.
  Directions follow the form: horizontal in sky and ground, vertical on trunks, curved on foliage.
- Paint texture: each dab has a bristle mask (parallel streaks), a slightly lighter leading edge and a dry-brush
  break at its tail where wood shows through; a faint specular on thick dabs only.
- Broken colour: neighbouring dabs of complementary temperatures (gold beside violet, blue beside orange)
  rather than blended mixes.
- Heat haze: a displacement shader on the lower half (vertical sine-noise offset of 1-3 px, rising) at noon only.
- Layers: 3-5 depth planes so the camera can step into the painting with parallax; each plane keeps its strokes.

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Panel wood | #B78A57 | ground tone showing through |
| Sky high-key blue | #8FC3E8 | noon sky |
| Shadow violet | #6E73B8 | all shadows, distant hills |
| Bleached gold grass | #E6C46A | paddocks, dry grass |
| Eucalyptus sage | #8FA67E | foliage |
| Bark cream | #EFE2C8 | pale trunks, shed walls in sun |
| Dawn rose | #F0A88E | morning sky, early light |
| Sunset orange | #E9783A | evening glow |

Rules: shadows are always blue-violet, never brown or black. Midday is high-key (most values above 60 percent);
the warm panel colour unifies everything. The palette shifts with time of day: rose, then blue and gold, then orange.

## 4. Type and on-screen text

- Almost none. The painter's hand writes the date and place in the corner of a panel in Caveat, as if in a
  thin brush, cream or umber, 40-60 px.
- If a title is needed, Cormorant Garamond Medium, small, letter-spaced, on the panel's unpainted border.
- No subtitles in the default art format.

## 5. Motion

- Paint builds on ones: strokes appear in passes (big shapes first, then smaller dabs, then highlights), each
  dab arriving over 2-3 frames with a tiny drag along its direction.
- Living elements move by repainting, not sliding: a cart advances while its strokes re-sample every 3 frames
  (8 fps boil) so it stays painted; grass and leaves shimmer through small hue jitters.
- Light changes are slow cross-fades between time-of-day scenes, with shadows stretching over 4-6 s.
- Camera glides are long and soft (18-30 frames for short reframes, 6-10 s for the step into the painting).
- Never moves: the panel itself and its grain.

## 6. Camera

- The panel on an easel in a frame of real bush light: the start, a painting being made.
- Slow step into the painting with parallax between planes: entering the day.
- Lateral drift along a dirt road at eye level: travel, the heat of noon.
- Low angle under the gum trees, sun flickering through: shade, rest.
- Pull back to a wall of nine panels: the whole day, one study per hour.

## 7. Music

Art format: the score carries the arc. A string quartet with piano in A major, 6/8 at 84 bpm: the first violin
leads, rising in sixths; the viola part answers; cello holds the bass with pizzicato in the dance-like passages;
the piano adds broken-chord arpeggios like light on leaves. Arc: a single violin at dawn, the quartet fills out
toward noon, a slower, sparser section in the heat (sustained chords, haze), warmer harmony (to F sharp minor and
back) at sunset, and a final open fifth as the nine panels appear. A bar of silence before the last chord.

## 8. Sound

- Bristle on wood: short soft scrapes for each pass of strokes, louder at the start of the film.
- Bush ambience: magpie-like calls at dawn, cicadas rising at noon, a light wind in leaves, a cart's wooden
  wheels and harness creak on the road, evening birds.
- All natural and gentle, below the music; no designed effects.

## 9. Signature moves

- The panel paints itself: big masses, then broken dabs, then the final highlights, on the beat of the quartet.
- Stepping into the panel: the camera enters a small oil sketch and the strokes gain depth.
- Blue shadows: shade is always violet-blue and lengthens through the day.
- Heat shimmer: at noon the lower part of the painting ripples.
- A day in panels: nine small sketches on a wall, one per hour.

## 10. Pitfalls

- Brown or black shadows, muddy blending: it loses the sunlight.
- Uniform, same-size strokes or a photo filter look; strokes not following the form.
- Thick impasto ridges; watercolour transparency or paper white.
- Copying known paintings, naming painters, or adding Indigenous motifs.
- Moving objects that slide as flat sprites instead of being repainted.

## 11. Building it

- 2D canvas: render each depth plane's base scene procedurally (gradients, noise shapes), then generate dab lists
  per plane (positions on a jittered grid, direction from a hand-authored flow field, colour sampled with jitter)
  and draw them with a bristle brush texture.
- Animation: dab reveal times sorted by size then by region; moving elements re-generate dabs every 3 frames.
- Heat haze: a WebGL post pass with time-varying vertical displacement, masked to noon scenes.
- CC0: ambientCG wood-panel texture; Poly Haven outdoor HDRIs as light and colour reference only.

## 12. Range

- Travel film: a coastal town through one day, painted panel by panel.
- Wine or outdoor brand: a vineyard at harvest, dawn to dusk.
- Art short: a painter's week in five panels.
- Calm loop: a field in heat haze, repainting itself forever.
- Museum teaser: how an outdoor sketch was made in an hour.

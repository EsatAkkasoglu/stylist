# Scratchboard Long Take

> One unbroken camera move travels through a world scraped in white lines out of black, where hatch density is the
> only light and a single red mark wakes up at the end.

## 1. Essence

A scratchboard engraving set in motion as a single continuous take. The image is black ground with white lines cut
into it; tone comes only from how close and how thick the cut lines are. The camera never cuts: it glides, sinks,
passes through structures and arrives somewhere new. The feeling is a journey held in one breath, crafted and
patient.

It is not woodcut or linocut (no chunky gouged shapes, no grain of the block) and not pen-and-ink on white (no dark
lines on paper). White is cut out of black, and the cut lines are fine and directional.

## 2. Materials and rendering

- three.js world of layered planes and simple geometry rendered with a screen-space engraving shader: luminance
  from a soft lighting pass is turned into white line hatching.
- Hatch lines follow object-space flow directions (along contours: rippling water lines, radial on a sun, lengthwise
  on trees), 0.8-2.5 px thick; thickness and spacing map to brightness (dark = no lines, mid = sparse thin lines,
  light = dense thick lines, highlights = solid white scraped areas).
- Cross-hatching only in mid tones of large surfaces; stipple (scraped dots) for snow, mist and fur.
- Edges: a 1 px white rim light on silhouettes against black.
- Print character: a 12 Hz flicker of tiny ink specks and slight line breakup, stepped inside the shader
  (`floor(t * 12) / 12`) regardless of output frame rate.
- No grey fills anywhere; every tone is black plus white lines.

## 3. Colour

| Role | Hex |
|---|---|
| Board black | `#0B0B0A` |
| Scraped white | `#EDE6D6` |
| Warm aged white (highlights near the end) | `#F3E3C2` |
| The one red | `#C8322B` |

Rules: the film is two-tone until the final act. The red appears in one subject only (an eye, a lantern, berries,
a flag) and spreads point by point, never as a wash. No other colour.

## 4. Type and on-screen text

- Noto Serif Display (OFL), bold. One typeface only.
- Type lives in the world: carved on a signboard, stamped on a crate, or cut as a block of white letters in the sky.
- At most three sizes per frame; at least 22 px at 1080p; left-aligned blocks.
- Words appear the way the medium makes them: cut left to right with small chips at the edge of the cut.
- No subtitles; the film is music-led. If a voice is added, subtitles are white serif on black, one line, low left.

## 5. Motion

- Output 30 fps; the camera and the world move every frame on long monotone curves that keep momentum through key
  positions and decelerate only into holds.
- Animals and figures are flat silhouette cut-outs with three or four poses per action (walk, trot, pause, look);
  poses switch, they never morph.
- Weather is marks: snow is scraped dots drifting down, mist is horizontal broken lines, splashes are short arcs.
- Holds of 1-2 s on prop words inside the take; the camera still drifts 1 % during holds.
- Never: shake (except one frame on an impact), bounce, speed ramps.

## 6. Camera

- High wide establishing frame that sinks and pushes in: the whole place, then the path.
- Low glide over snow or water: foreground marks rushing past, speed and closeness.
- Follow a moving subject that leads the camera to the next place.
- Pass through a structure (a bridge arch, a gate, a gap in trees): a change of time or light.
- Rise and pull back to the opening angle: the same place, changed.

## 7. Music

Music-led; the score is spacious and orchestral without synths or kits. French horn melody, bowed vibraphone pad,
harp pulse in slow arpeggios, pizzicato low strings, xylophone glints when snow catches light, timpani rolls under
the threshold passes. 66 bpm, D minor moving to F major at dawn. Arc: horn alone over wind, harp enters with the
movement, a held suspension through the bridge pass, full warmth as the red appears, last chord rings out while the
camera completes its rise.

## 8. Sound

Wind ambience throughout, quiet scraping when words are cut, a soft thump when snow falls from a branch, paper
rustle on the bridge pass. Sparse and natural, -24 LUFS under the music.

## 9. Signature moves

- The sky scraped open: dawn arrives as rows of white lines cut from the horizon up, the newest row still moving.
- One red waking: a single colour appears point by point across the scene.
- Through the drift: a cloud of scraped snow fills the frame for under half a second and the take emerges elsewhere.
- Words cut into the world: a date or name carved into a board while the camera holds.
- The return: the camera rises back to its first angle and the place has changed.

## 10. Pitfalls

- Grey tones or soft gradients; the engraving must be lines on black.
- Hatching locked to the screen instead of to surfaces (it swims).
- Any cut or dissolve; it must be one take.
- Lines that are uniform and mechanical everywhere; vary direction by surface.
- Overusing the red until it is no longer an event.

## 11. Building it

three.js scene laid out along a camera spline (Catmull-Rom with eased parameter). Render a lit luminance pass and
a flow-direction pass (encoded per material), then a full-screen engraving shader that draws lines by thresholding a
rotated stripe pattern against luminance. Silhouettes are planes with cut-out textures and pose swaps. Fully
procedural; no external images needed.

Demo film, "The Fox Crossing" (36 s, music-led): before dawn, high over a snowy valley, the camera sinks to a fox
leaving the forest edge; it glides low beside the fox across a frozen river; both pass under a stone footbridge
carved with "1907"; on the far side the sky is scraped open row by row; the fox stops on a ridge and its eye is the
red point, then rowan berries on the slope light red one by one; the camera rises back to the opening angle.

## 12. Range

- Wildlife journeys and migration stories.
- Landscape portraits for parks and trails.
- Historical journeys: a road, a river, a railway line.
- Music videos for slow instrumental pieces.
- Book trailers for literary fiction.

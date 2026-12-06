# 16-bit Pixel RPG

> A tiny hero walks out of a pixel village, across a top-down world map and into a turn-based battle, all in chunky sprites, bright palettes and blue menu windows.

## 1. Essence
The look of a 16-bit home-console role-playing game: low resolution blown up with hard pixels, limited palettes,
parallax backgrounds, a world map, dialogue boxes with a blinking arrow and a side-view battle with numbers
popping off enemies. The feeling is warm nostalgia and small heroism. It is not 8-bit (more colours, richer
shading, parallax layers), and it is not modern "HD pixel" art (no smooth lighting, no sub-pixel motion, no
blur or bloom).

## 2. Materials and rendering
- Internal resolution: 320 x 180 for 16:9 (180 x 320 for 9:16, 240 x 240 for 1:1), scaled up by an integer
  factor with nearest-neighbour. Every element lives on that grid.
- Tiles: 16 x 16 px. Characters: 16 x 24 px (overworld) or 32 x 32 px (battle). Bosses up to 96 x 96 px.
- Sprites: 1 px selective outline (not pure black: a darker step of the fill it touches, one step lighter on the
  lit side), 3 to 4 hue-shifted shades per material, a light source from top left. Dithering only on large static
  areas: gradients (sky, cave walls) and the 1-2 px band where a light pool or a shadow ends; never on small or
  moving sprites.
- Backgrounds: 3 to 4 parallax layers for side-scrolls (scroll ratios 0.1, 0.3, 0.6, 1.0).
- Effects: palette cycling for water, fire and magic (rotate 4 to 6 palette entries every 6 to 8 frames);
  mosaic transition (blocks grow 1, 2, 4, 8, 16 px); screen flash for hits.
- No automatic anti-aliasing (hand-placed only inside large shapes such as portraits), no rotation of sprites
  except 90 degree steps, no alpha blending except for one 50 percent layer (fog, a window background). Light and
  shadow are palette steps: every figure casts a shadow on the ground, night lamps and windows throw warm pools.

## 3. Colour
| Role | Hex | Use |
|---|---|---|
| Night outline | #1A1C2C | outlines, darkest shade |
| Window blue | #2B4C9B | menu window gradient top (bottom #14214D) |
| Grass | #38B764 | overworld grass |
| Earth | #A7703F | paths, wood |
| Sky | #73EFF7 | day sky |
| Hero red | #B13E53 | hero's cloak, accents |
| Text white | #F4F4F4 | menu text, highlights |
| Gold | #FFCD75 | coins, level-up, selection cursor |
Rules: a scene uses at most 32 colours. Each sprite at most 15 plus transparent. Night is a palette swap, not a filter.

## 4. Type and on-screen text
- Press Start 2P (OFL) for menus and numbers at 8 px internal; Pixelify Sans for dialogue at 8 to 10 px internal.
- Dialogue box: bottom quarter of the screen, blue gradient with a 2 px white-and-grey border and rounded 2 px
  corners. Text types on at 30 characters per second with a soft tick per character; a blinking down-arrow
  marker at the end.
- Damage numbers pop up from enemies: rise 8 px over 10 frames, bounce once, hold, vanish.
- Level-up banner: gold text with a 1 px dark outline, centred.

## 5. Motion
- Stepped motion only: positions move in whole internal pixels. Walk cycles of 4 frames at 8 fps.
- Overworld movement tile by tile (16 px in 8 frames).
- Snap zooms by integer scale (1x to 2x to 3x) with a 4 to 8 frame hold between.
- Battle attacks: anticipation of 3 frames, a lunge of 2, hit flash of 2 white frames, enemy shake of 4.
- Idle: sprites bob 1 px every 16 frames. Water and torches palette-cycle forever.
- What never moves: the menu windows once open (they open by expanding from a line in 6 frames).

## 6. Camera
- Side-scroll with parallax: the journey.
- Locked frame with UI on one third: dialogue, a shop, a decision.
- Battle side view: enemies left, party right, command windows below.
- Top-down overworld pan: the size of the world.
- Integer-pixel tilt up something tall: a tower, a giant tree.
- Hold while the palette changes: day to night, calm to danger.
- Back view at a threshold: the hero facing a cave mouth or castle gate.
- Zoom by mosaic into a thumbnail: transition to a new chapter.

## 7. Music
Music-led; a chiptune score with 16-bit warmth. 120 to 140 BPM, major for town, minor for battle.
- Lead: square wave melody with vibrato after 8 frames. Pad: 25 percent pulse chords, arpeggiated.
- Bass: triangle bass, octave jumps. Drums: noise-channel kick, snare and toms.
- A short stereo echo (about 180 ms, 30 percent feedback, like a 16-bit console's sound chip) on lead and pad.
- Structure: town theme, a 1 bar silence and a battle sting, battle loop, victory fanfare in 4 bars.

## 8. Sound
- All effects are chiptune too: menu tick, cursor move, a descending blip for damage, coin chime, a rising
  arpeggio for level-up.
- No realistic foley. Effects sit at the same loudness as the lead, short and dry.

## 9. Signature moves
1. The battle transition: screen swirl or mosaic, a sting, and the side-view battle opening.
2. Damage numbers bouncing off an enemy that flashes white.
3. A palette swap that turns a sunny village into night with lit windows, no fade.
4. A dialogue box typing a line while the hero bobs one pixel.
5. The victory fanfare with gold level-up text and a stat window counting up.

## 10. Pitfalls
- Mixed pixel sizes (sprites scaled by different factors) or rotated sprites.
- Smooth camera moves at sub-pixel positions (shimmering).
- Gradients, glow, bloom or blur.
- Copying recognisable characters, monsters or menus from existing games; design all sprites originally.
- Too many colours: the limit is the charm.

## 11. Building it
- Kit `motion/pixel.js` (guide "draw" §12 pixel-rpg, test `test/test_pixel.mjs`; it imports `motion/dither.js`,
  copy both into the film's web/): draw the 320 x 180 frame with palette colours on a 2D canvas, `index` it, light
  and shadow it in palette steps (`lut`, `shadeRegion` with a dithered rim, `projectShadow` + `contact` for every
  figure, baked shadow wedges for props), `paint` it up by an integer. Hue-shifted ramps (`hueRamp`), night as a
  second table (`nightShift`), sel-out (`selout`), shaded shapes (`blob`), the figure method (`figure`: 4 directions,
  4-frame walk, `breath`), autotile masks (`mask4`, `hash2`, `jag`), genre UI (`windowBox`, `typed`, `openK`,
  `popY`), `mosaic`, `cycle`, and checks (`colourCount`, `orphans`, `blocksUniform`).
- Keep sprites on their own layer over the ground so shadows go under them; UI after the frame is composed.
- The emotional beat gets a native close-up and a 40 x 40 dialogue portrait, never a zoomed sprite.
- No preset characters: each film draws its own hero, monsters and villagers with the method; nothing copied from
  an existing game (characters, maps, menus, fonts, music).
- No external assets needed; Press Start 2P and Pixelify Sans (OFL), self-hosted.

## 12. Range
- Game trailer: the indie game's own world and battle.
- Year recap: a team's year as a quest with boss fights for each launch.
- Onboarding: "your first day" as a village with helpful NPCs.
- Birthday or nostalgia film: a friend as the hero with real milestones as levels.
- Fitness or habit app: streaks as experience points.

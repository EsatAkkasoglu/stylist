# Manga Panels

> Black ink, screentone dots and slanted panel borders explode across white paper as the camera races from panel to panel to a pounding guitar riff.

## 1. Essence
A page of a black-and-white comic, made to move: panels of different sizes and angles, speed lines, impact
frames and hand-lettered sound effects that slam onto the page on the beat. The feeling is adrenaline with a
heart: a sprint, a held breath, a quiet panel, then the payoff. It is not a colour TV cartoon (no full-colour cel
shading, no smooth 24 fps character animation), and it is not a Western superhero comic (no printed colour-dot screens,
no heavy muscle rendering, no caption boxes in yellow).

## 2. Materials and rendering
- Paper: bright white #F7F5F0 with very faint fibre; the page edge visible in pull-backs.
- Ink lines: variable weight brush-pen strokes, 2 to 7 px, tapering at both ends; panel borders a constant 4 px.
- Gutters: 18 to 26 px of white; slanted gutters at 6 to 14 degrees for action.
- Screentone: halftone dot patterns at 45 degrees (dot pitch 6 to 8 px), applied as masked fills for shadows,
  skies and hair. Gradient tone for dusk. A scratched-out highlight on tone shows light.
- Speed lines: 60 to 200 thin tapering lines either parallel (motion) or radial focus lines (impact),
  slightly irregular in spacing and length.
- Impact frame: one or two frames of inverted black and white with heavy radial lines.
- Figures: clean line art, large expressive eyes, hair in solid black masses with white highlight streaks.
- 3D mode B: background sets (rooftops, streets, a train) can be 3D models rendered with an outline pass and
  toon shading thresholded to black, white and one tone.

## 3. Colour
| Role | Hex | Use |
|---|---|---|
| Paper | #F7F5F0 | page |
| Ink | #111111 | lines, solid blacks |
| Tone 30 | #B8B8B8 | screentone mid (render as dots, this is the average) |
| Tone 60 | #6B6B6B | deep shadow tone |
| Spot red | #E0262E | one spot colour for the climax only |
| Blush pink | #F2B5B5 | optional second spot for a tender panel |
Rules: the film is black and white. A single spot colour may appear in at most two panels for emphasis.

## 4. Type and on-screen text
- Sound effects: hand-lettered English onomatopoeia ("KRAK", "VWOOM", "THOOM", "tak tak") set in Dela Gothic One
  or Bangers, outlined with a wide white stroke and an ink stroke. Each letter slams in at 1.6 to 1.9x scale to
  1x with overshoot, staggered 0.03 to 0.09 s, with random rotation of up to 10 degrees.
- Speech balloons: white ovals with a 3 px ink edge and a short tail; text in Zen Maru Gothic or Patrick Hand
  30 to 40 px, centred. Short lines only.
- Inner thoughts: soft-edged cloud balloon. Narration: a thin rectangle box in the panel corner.
- No subtitles bar; dialogue lives in balloons.

## 5. Motion
- Limited animation: characters on 2s or 3s (12 or 8 fps), cameras and speed lines on 1s (24 fps).
- Snap zooms land in 6 to 10 frames with an overshoot and settle.
- Squash and stretch on impacts: 1 frame stretch, 1 frame squash, settle over 4.
- Shake on every hit: an exponentially decaying jitter (time constant 0.07 s, 6 to 40 px).
- Lines boil: redraw speed lines with new randomness every 2 frames.
- Rise reveal: a panel rises into place from 40 px below with a hard settle.
- Quiet panels hold completely still for 1 to 2 s; stillness is a beat.

## 6. Camera
- Pan along the reading direction across a page wider than the frame: the story advancing.
- Push into a point inside a panel (an eye, a keyhole), then cut on an impact frame: focus to action.
- Glide through the gutters from panel to panel, one beat each: rhythm.
- Pull back from one panel to the whole page: the full picture.
- Static frame while the panels change around it: a montage.
- Slow push on a single big panel: emotion.
- A panel splitting along a slanted gutter: a clash or a turn.

## 7. Music
Music-led; a fast anime-opening-style rock score drives the cuts. 156 to 168 BPM, major with a minor bridge.
- Lead: overdriven electric guitar riff, hooky, eight bars.
- Pad: power chords on a second electric guitar. Bass: melodic electric bass, busy fills.
- Drums: tight kit, crash on every page turn, a fill before the climax.
- A 1 bar stop (silence) before the final hit, then the full chorus with the spot-red panel.

## 8. Sound
- Slams: a hard hit on each sound-effect letter group, kept short.
- Paper: a page flip on page turns, a quick paper slide on panel entries.
- Clicks: soft camera shutter clicks for still panels in a montage.
- Metallic: a bicycle bell, a chain, a door handle, as story foley.
- Sit effects 4 dB under the music, except the final slam.

## 9. Signature moves
1. Push into an eye, impact frame in negative, cut to the action panel.
2. A sound effect that slams letter by letter and shakes the panel.
3. Radial focus lines that boil around a hero frozen mid-leap.
4. A figure breaking out of the panel border, drawn over the gutter.
5. A completely still, silent small panel right before the loudest moment.

## 10. Pitfalls
- Full-colour or grey gradients instead of dot screentone.
- Smooth tweened character motion; this look lives on held drawings.
- Uniform panel grids; vary sizes and angles.
- Stereotyped features or copied character designs from existing series; design original characters.
- Using Japanese lettering as decoration; keep all lettering English for this catalogue.

## 11. Building it
- 2D canvas for panels, tones and lettering; three.js (mode B) optional for backgrounds rendered with outline
  and toon thresholds.
- Page model: panels as polygons with clip masks; each panel has its own sub-scene and camera.
- Screentone: a shader or pattern fill of dots, scaled by tone value, rotated 45 degrees.
- Speed lines generated procedurally per frame. Fonts: Dela Gothic One, Bangers, Zen Maru Gothic (OFL, self-hosted).

## 12. Range
- Product launch: the product as the hero breaking out of the panel.
- Music video: a band's song as a sequence of pages.
- Sports highlight: one match told as a chapter.
- Game reveal: a character introduction page with a title slam.
- Event teaser: countdown panels to an opening day.

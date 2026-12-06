# 60s Spy Title Sequence

> Paper-cut silhouettes chase through a city built from credit lines on flat mustard and vermilion grounds, cut to brass stabs and a walking bass.

## 1. Essence

A 1960s cinema title sequence: flat cut-paper shapes, profile silhouettes, giant circles, diagonal splits, and
type that is the architecture. Everything is synchronised to a jazzy big-band cue. The feeling is cool, playful
suspense. Credits are the set; the chase is the story; the title is the last thing assembled.

It is not a modern kinetic-type promo (no 3D type, no glossy motion blur trails) and not a comic-book style
(no outlines, no speech balloons, no halftone dots). Shapes are cut, not drawn.

## 2. Materials and rendering

- Grounds: single flat colours filling the frame, with a very faint paper grain (2 % contrast) and slight
  printing misregister (a 1-2 px offset between two colour layers).
- Shapes: hard-edged cut paper with micro-irregular edges (a 0.5 px noise displacement), no outlines, no gradients.
- Silhouettes: profile figures in one colour, readable from outline alone: hats, coats, a briefcase, an arm thrown back.
- Type: huge condensed and geometric letters treated as objects: pillars, doors, carriages, windows.
- Circles: perfect discs used for wheels, coins, pupils, moons and lenses, recurring at the same screen size
  for match cuts.
- A soft drop shadow (4 px offset, 0 blur, 25 %) only when paper layers overlap.

## 3. Colour

| Role | Hex |
| --- | --- |
| Mustard ground | #E3A92B |
| Vermilion ground | #D9472B |
| Teal ground | #1F7A7A |
| Ink black (silhouettes) | #141210 |
| Paper cream | #F2E8D5 |
| Dusty pink | #E6A1A0 |

- Each location is one ground colour with ink and cream shapes on it; a fourth colour appears only as an accent.
- Grounds alternate on cuts so every stab changes the whole frame's colour.

## 4. Type and on-screen text

- Credits: League Spartan 700-900 and Bebas Neue, set huge (200-600 px) as set pieces; one credit line per location.
- Credits are fictional roles only, never real people's names.
- Subtitles: a narrow paper strip with scissor-cut ends, slightly tilted, bottom left, League Spartan 600 about
  44 px; light strip on dark grounds, dark strip on light; slides in from the left in about 0.18 s; held at least
  max(1.8 s, speech + 0.6 s).
- Each credit is fully readable at some moment for at least 1.2 s.

## 5. Motion

- Puppets on twos (12 fps): figures, hands, letters landing, vehicles. Camera, credit slides and grid growth on
  ones (24 fps).
- Run cycles of about 8 drawings, one step per beat, a strong forward lean.
- Credits slide in along grid lines and stop dead on the beat with a short ease-out; letters land with a paper slap.
- Stop-time: on a stab, the whole picture freezes for two beats in silence, then resumes.
- What never moves: the ground colour within a shot.

## 6. Camera

- Wide on a full credit line, then truck in: reading, then action.
- Lateral tracking in one screen direction: pursuit, momentum.
- Hard cut on a brass stab: a new location.
- Graphic match cut: same shape, same position (wheel, coin, pupil, moon).
- Silhouette against a giant circle: the hero moment.
- Diagonal split into a grid: many at once.
- Push into a letter until it fills the frame and becomes a door.
- Match cuts keep circle centres and sizes identical; no dissolves.

## 7. Music

- Format is music-led; the cue is written first and the cut follows it.
- Staccato trumpet stabs, twangy electric guitar riff, walking jazz bass (contrabass pizzicato), vibraphone chords,
  brushed drum kit with a ride cymbal.
- 140 bpm, minor key with a flattened fifth in the riff; 8-bar sections.
- Two full stops for stop-time gags; the final stab lands on the title.

## 8. Sound

- Paper slaps for landing letters, a spring boing for gadgets, soft clicks for credit slides, a gust of wind on
  rooftops.
- Effects are few and placed between the brass hits, never on top of them.

## 9. Signature moves

- Type is the set: each location is a credit line whose letters are its architecture.
- Credits are rhythm: every credit lands on a beat; stabs are cuts.
- Graphic match cuts: shape rhymes that shrink their interval as tension rises.
- The diagonal grid: a diagonal cut multiplies into a grid and later flies back to assemble the title.
- Silhouette puppets: profile cut-outs whose acting is outline and timing.
- Stop-time gag: freeze on a stab, silence, resume.

## 10. Pitfalls

- Gradients, glows or 3D type.
- Credits that are never fully readable.
- Smooth tweened puppets; twos give the cut-paper life.
- Imitating a famous spy franchise's gun-barrel, logo or theme.
- Too many colours in one shot.

## 11. Building it

- 2D canvas or SVG; every shape a polygon with edge noise; figures as jointed cut-outs (head, torso, limbs) posed
  per drawing and stepped on twos.
- A beat clock drives cuts, credit landings and stops; match cuts store shape centre and radius across shots.
- Paper grain and misregister as a final overlay pass.
- No external assets.

## 12. Range

- Event openers: the speakers' roles as a city of type.
- Trailers for a book, a podcast or a school play.
- Product launches told as a heist for the product name.
- Festival line-ups as a chase through the stages.
- Birthday or wedding films where the chase ends in a name.

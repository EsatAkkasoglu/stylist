# Silhouette Rhythm

> Black figures against a huge low sun move in perfect time with the beat, every footfall and wingbeat landing on
> the music while the sky keeps sinking toward night.

## 1. Essence

Pure silhouettes on a graded sunset or sunrise sky over reflecting water. There is no interior detail on figures:
the pose is everything. Motion is locked to a beat grid, so the film plays like choreography. The feeling is joy in
timing, the satisfaction of many things moving together, with one moment frozen at the peak.

It is not a shadow-puppet tale (no jointed decorative puppets, no story narration) and not a flat motion-graphics
music visualiser (no bars, no abstract shapes). Figures are real, readable bodies with weight.

## 2. Materials and rendering

- 2D canvas or three.js orthographic. Figures are solid black shapes from rigged 2D skeletons (bones driving
  polygon parts) or flat-shaded 3D meshes rendered black.
- Sky: vertical gradient with 4 stops, plus a giant sun disc (25-45 % of frame height) with a soft 40 px halo.
- Water: a mirrored copy of the scene, vertically squashed 85 %, darkened 40 %, broken by horizontal ripple bands
  that scroll sideways; footfalls add expanding ellipse ripples.
- Atmosphere: far ridges as flat shapes 2 steps lighter than black toward the sky colour; dust or spray as small
  black particles.
- Edges: 1 px warm rim on figures crossing the sun only.
- No textures, no outlines, no interior lines on figures.

## 3. Colour

| Role | Hex |
|---|---|
| Upper sky | `#2B1B3D` |
| Mid sky | `#C2414B` |
| Horizon glow | `#F28A3B` |
| Sun disc | `#FFC36A` |
| Water | `#1A1020` |
| Silhouette | `#0A0608` |
| Type cream | `#F5E6CC` |

Rules: the sky slowly darkens through the film (sun lowering about 10 % of frame height per 30 s). Silhouettes are
always the darkest value. No colour on figures, ever.

## 4. Type and on-screen text

- Anton (OFL) for titles, 120-150 px; Barlow Condensed (OFL) 30-40 px for small lines.
- Cream on the dark water, lower third, left-aligned, never inside the sun, no shadow or stroke.
- Type lands one word per beat, each word making a small ripple in the water below it.
- If a voice is added, subtitles: Barlow Condensed 36 px cream, bottom left on the water, one line.

## 5. Motion

- 30 fps on ones. Poses snap in about 4 frames with a small overshoot (ease-out-back) and hold until the next beat.
- At 120 bpm one beat is 15 frames; running uses double time (a step every 7-8 frames, alternating 7 and 8).
- Feet stay planted while walking or running (two-bone IK); never slide a standing figure.
- The freeze: subject time and particle time stop on a hit; only the sky gradient and the sun keep moving.
- One figure out of step on purpose per film, as the story's hook.

## 6. Camera

- Telephoto with the sun filling half the frame: a single gesture at its clearest.
- Low lateral track at water level: a group moving together, splashes in silhouette.
- Locked medium: the beat itself, counted.
- Whip pan with directional blur (6 frames): a sudden shift of attention.
- Orbit inside a freeze: the peak moment seen from around it.

## 7. Music

Music-led; tuned percussion drives everything. Kalimba lead melody, marimba ostinato in eighths, glockenspiel
accents on pose hits, pizzicato contrabass on roots, a dry close drum kit (kick, rim, closed hat). 120 bpm, E minor
pentatonic with a lift to G major in the last phrase. Arc: kick and kalimba count in, the group enters with the
marimba, a break with only hat and the out-of-step figure, the full kit on the unison, one bar of silence for the
freeze, then the final hit.

## 8. Sound

Splashes and footfalls synced to the beat, a metal clank for oar locks or tools, wind ambience low under all, a
single deep hit on the freeze. Effects are rhythmic parts of the mix, never random.

## 9. Signature moves

- The beat in unison: a whole row changes pose on the same beat, except one.
- The cascade: one action passing down a line, one figure per half beat.
- The beat written on the water: evenly spaced ripples lighting up one per beat.
- The freeze with the sky still moving: droplets hang in the air while the colour keeps sinking.
- The line across the sun: a row of figures crossing the disc, doubled in the water.

## 10. Pitfalls

- Gradients or details inside silhouettes; the shape must read alone.
- Sliding feet and floaty poses that miss the beat.
- Tweened in-betweens on everything; this style snaps and holds.
- Busy skies with clouds and stars; one gradient, one sun.
- Text in the sun or centred titles.

## 11. Building it

2D canvas with a skeletal pose system: each figure is a set of polygon limbs on bones; poses are keyed per beat and
interpolated over 4 frames with ease-out-back. A beat clock (bpm, frame) schedules everything. Water is a second
render of the scene into an offscreen canvas, flipped and distorted per row by a sine offset. Fully procedural.

Demo film, "Eight Oars" (30 s, music-led): a rowing crew of eight glides across a sunset lake; the oars catch the
water together on every beat, except the youngest rower, one beat late; a break where she watches the others; she
locks into time; the boat crosses the sun in full unison; on the last stroke everything freezes, spray hanging
in the air, while the sky keeps darkening; the word "TOGETHER" lands one letter-block per beat.

## 12. Range

- Music videos for rhythmic tracks.
- Sports and team films: rowing, relays, dance troupes.
- Nature openers: birds taking off, herds crossing.
- Festival and event openers at sunset.
- Brand films about teamwork told without faces.

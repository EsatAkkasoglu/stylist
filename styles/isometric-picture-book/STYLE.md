# Isometric People Scene

> A soft isometric diorama where small calm people follow one everyday rule in order, and the key word is painted on the floor beside them.

## 1. Essence

A picture-book diorama seen from a fixed isometric angle: matte pastel rooms, small round-headed people, and a rule
of daily life performed in order. The order is the story.
The feeling is gentle clarity, like a well-made public notice that you actually enjoy.
It is not a busy isometric city illustration with a hundred tiny jokes, and not a glossy toy render with plastic
highlights. One rule, one place, calm people.

## 2. Materials and rendering

- Projection: true isometric look (orthographic camera, 35.264 degree tilt, 45 degree yaw); camera moves are pans, pushes and rises within orthographic space.
- Surfaces: matte clay-paper material, no specular; soft ambient occlusion in corners; one warm key light from upper left giving short soft shadows.
- People: 1.7 m tall in scene units; capsule bodies, round heads, no facial features except two dot eyes; clothing colour from the palette by group.
- Walls: cut-away at 1.2 m on the camera side so interiors read; floors carry painted lanes and type.
- Diagram marks: flat accent shapes on the floor (arrows, outlines, lit strips) drawn in at 2 cm above ground.
- Roofs: thin slabs that can hinge off on their far edge, paper-white underside.
- No outlines; edges read from light and AO only.

## 3. Colour

- `#F4EFE6` floor cream (background ground)
- `#E3DCCF` wall stone
- `#2F3A4A` ink (floor type, dot eyes)
- `#F26B5B` coral accent (the one rule colour: arrows, lit spots)
- `#7FB5B5` teal group
- `#F2C14E` mustard group
- `#9C89B8` lilac group
- Rule: groups wear teal, mustard and lilac; coral is reserved for the rule (the arrow, the spot, the accent word). One accent word or number per phrase.

## 4. Type and on-screen text

- Floor type: Newsreader, bold for keywords, regular for small words; painted on the ground, read along the up-right isometric axis.
- Big words about 1.5 m tall in scene units, small about 0.8 m; one phrase per beat.
- One accent word or number per phrase in coral, never a single thin stroke (a lone dash or 1 in the accent reads as a line).
- Letters land about 0.14 s apart: fade and scale 1.22 to 1, pale ghost to ink.
- Type sits on clear ground: nothing stands on it, nothing tall in front of it, at least 5 % from frame edges, clear of the subtitle bar.
- Signs in the world face the camera side at the iso angle, never as flat cards toward the lens.
- No voice-over subtitles in the music-led demo; floor type carries the words.

## 5. Motion

- 30 fps on ones; crowds are judged frame by frame.
- People move only when the rule says so, in order. Walk about 1.5 m/s; nobody faster than 3 m/s, even in time-lapse; compress time by showing places filling instead.
- Everything eases (soft landing, 12-18 frames for camera moves); nothing pops.
- One beat equals one floor phrase plus one diagram mark (an outline traced, an arrow grown, a strip lit) plus one action.
- Idle people breathe (0.5 % scale at 0.25 Hz) and occasionally turn heads.
- A rewind plays the same motion backwards, faster, with a counter running down.

## 6. Camera

- Slow drift and push, 6-8 % zoom: calm attention on one rule.
- Follow the head of a line: the order of things.
- Travel along the ground at the walkers' pace.
- Rise to wide while a roof lifts off: reveal the whole space.
- Locked frame: judging and reading; the last frame.
- Step back to frame one whole incident: cause and effect in one view.
- Scale jump (room to building to site) for the result in context.
- Transitions: a continuous move, a lid opening, a run back along the same path, or a cut on the beat at the same angle. No page turns, wipes or black frames.

## 7. Music

- Music-led: the score is the voice; each landed floor word gets one glockenspiel sparkle.
- Minimal pulse at 104 bpm in G major: marimba lead in two-bar cells, marimba pad in offset eighths, glockenspiel pulse, pizzicato contrabass on roots.
- The pattern adds one marimba note per completed step, so the texture grows with the order.
- Silence: one bar of held pad as the lift doors open; the pulse resumes as the first person steps out.
- Ending: the cell resolves to the tonic on the locked final frame.

## 8. Sound

- Chimes (DESIGNED/CHIME): a soft lift bell for arrivals and each lit spot, -18 dB.
- Light metal (FOLEY/MECHANICAL): lift doors gliding, a gate latch, -22 dB.
- Footsteps very low (-32 dB), soft shoes, only for the people currently moving.
- No crowd murmur.

## 9. Signature moves

- Floor type: the key word lands on the ground beside the action.
- Order lighting: places light up one by one in the order they will be used, before anyone moves.
- Order arrows: a flat coral arrow grows ahead of the walkers and branches where each one turns.
- Lid off: a roof flips on its far hinge and glides away while the camera rises.
- Stand here: a coral outline marks the spot that matters.
- Bars on the ground: two quantities painted as floor strips, the difference marked by a dashed bracket.

## 10. Pitfalls

- Perspective creeping in; keep the camera orthographic.
- People rushing or zipping in a time-lapse.
- Type covered by people or props, or placed under the subtitle bar.
- Too many groups or colours; coral used for decoration.
- Pops and bounces; this style eases.
- Faces with expressions; dot eyes only keep it calm and universal.

## 11. Building it

- three.js with an OrthographicCamera; scene built in metres.
- People as instanced capsule meshes with a simple walk cycle (bob and sway) driven by distance, so feet do not slide.
- Floor type as planar text meshes (troika-three-text) or canvas textures laid on the ground plane, rotated to the up-right axis.
- A schedule maps beats to rule steps: light, arrow, walk, word.
- Soft shadows via a baked shadow plane or PCFSoft; AO via SSAO pass at low strength.

## 12. Range

- Hospital triage: who goes first and why.
- Polling station: three steps on the floor.
- Boarding a ferry lane by lane.
- Recycling: bins by type with order arrows.
- Two queue systems compared with bars on the ground.

Demo film, "Out First, Then In" (music-led, 28 s): a museum lift lobby. Six visitors wait in a blob. Two coral lanes
paint themselves either side of the doors; the floor writes WAIT BESIDE. The visitors part into the lanes. The bell,
one bar of silence, doors open: five people step out down the middle and the floor writes OUT FIRST. Spots inside
light 1 to 6; the floor writes THEN IN, and the six board in that order. The roof lifts, the camera rises, doors close.

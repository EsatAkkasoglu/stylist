# Sci-Fi Sitcom Toon

> Two mismatched characters jump through portals into absurd parallel worlds, drawn in thick wobbly outlines and flat colour, with the joke living in their faces.

## 1. Essence

An adult sitcom cartoon with a science-fiction engine: a gadget that opens portals, a deadpan genius and a
panicking companion, and worlds that change palette with every jump. The comedy is in timing: held poses, long
silences, a reaction close-up after every absurd image. Production is simple on purpose: flat colour, thick lines,
limited animation.

It is not a children's slapstick cartoon (no rubber-hose bouncing, no cute sidekick animals) and not glossy CG
animation. Avoid the colour and lettering cliches of any specific existing show: no acid-green slime, no drippy
logo lettering.

## 2. Materials and rendering

- Characters: flat fills with one shadow tone (a 20 % darker shape on the side away from the light), outlines
  4-5 px at 1080p in a dark plum, slightly uneven in width, boiling on twos.
- Eyes are big white circles with small pupils; pupils carry most of the acting. Mouths have 5-6 shapes for speech.
- Backgrounds: flatter and softer than characters: thinner outlines (2 px), lower contrast, painted gradients
  allowed in skies only.
- Each world has its own palette and one invented creature; props are chunky and slightly crooked.
- 3D world mode: simple toon-shaded three.js sets with an outline pass, characters as 2D cards placed in them.

## 3. Colour

| Role | Hex |
| --- | --- |
| Outline plum | #1A1420 |
| Lab teal (home world) | #2E8C8A |
| Skin base | #F2C9A0 |
| Portal magenta | #E83F8C |
| Night violet sky | #5B3E96 |
| Warning orange | #FF8C2B |
| Off-white (lab coat, highlights) | #FFF7EA |

- Every world gets a new dominant hue; the characters' colours never change, so they pop against each new palette.
- The portal is always magenta with an off-white core.

## 4. Type and on-screen text

- Subtitles: bottom centre, Baloo 2 ExtraBold about 50 px, white with an 11 px dark outline, with a small speaker
  pill in the character's colour on the left.
- Narration hold: at least max(1.8 s, speech + 0.6 s); rapid dialogue: max(audio + 0.35 s, 0.9 s + chars / 17).
- Clear subtitles before a silent beat so the silence plays on a clean screen.
- Title: chunky display lettering (Bungee or Lilita One) popped in on 12 fps steps on a musical hit.
- A small world tag (DM Mono 20 px, "WORLD 4,512") in a corner after each jump.

## 5. Motion

- Characters on twos (12 fps): poses, mouths, blinks, walk cycles and boil. Camera, portal swirl, flying props and
  wipes on ones (24 fps).
- Acting over moving: held poses with small changes (an eye twitch, pupils sliding, a gulp, a sweat drop).
- Idle breathing (1 % squash), a nod driven by speech loudness.
- Anticipation before every gesture; squash and stretch on landings (a decaying 22 % squash).
- Being sucked into a portal: scale toward its centre while stretching along the pull.

## 6. Camera

- Medium two-shot: the relationship, who reacts how.
- Hard cut to a close-up: an interruption, a realisation.
- Insert close-up of an object: the absurd detail.
- Reaction close-up after every absurd image: the laugh lives on the face.
- Rush zoom into the portal into a swirl wipe: leaving a world.
- Same framing repeated across worlds: only the world changes.
- Very slow push on a still two-shot: a cold silence after a reversal.
- Transitions are portal swirls or hard cuts; no dissolves.

## 7. Music

- Format is narrated in the sense of voiced dialogue; music frames scenes and stops for jokes.
- Theremin-like sine lead, analog synth bass, a 25 % pulse arpeggio, string-machine pad, a retro drum machine.
- 108-120 bpm, minor with chromatic turns; each world gets a two-bar sting in a new key.
- Music cuts dead for dead-air jokes; a single bass note returns after the punchline.

## 8. Sound

- A springy boing for the gadget, a deep boom when a portal opens, room tone in the lab, ticking from devices.
- Footsteps and props are cartoon foley, crisp and short; the creature in each world gets one silly vocal.

## 9. Signature moves

- Parallel worlds: each jump brings a new palette, a new sting and a new creature.
- Duo contrast: the deadpan answer next to the panicked face is the joke.
- Rule of three into machine-gun: two slow wrong worlds, then one-second worlds cut on the beat.
- The suspiciously normal world: the calm is the punchline.
- Dead-air reversal: a long silence after the twist, then one line that reveals a value.
- Callback button: the last line repeats the first so the story loops.

## 10. Pitfalls

- Smooth tweened motion; limited animation is the style.
- Constant movement; jokes need held poses.
- Copying the colours, character shapes or catchphrases of a known show.
- Too many words in subtitles; keep lines short and punchy.
- Gore or cruelty; the edge is in the attitude, not shock.

## 11. Building it

- 2D canvas with characters as layered vector parts (head, eyes, pupils, mouth set, torso, arms) swapped per pose;
  boil by re-jittering control points on twos.
- Or three.js world (B mode) with toon materials and an outline pass, characters as billboarded 2D rigs.
- Portal: a shader swirl (polar coordinates, rotating noise) used both as an object and a full-screen wipe.
- Voices: the user's recordings or a TTS voice; lip shapes driven from audio loudness and a small viseme table.
- No external assets needed.

## 12. Range

- Tech brand comedy: a gadget used for a petty chore.
- Social shorts: a running gag in four worlds.
- Explainers: the same question answered in five alternate realities.
- Team intros: each person's parallel-world version.
- Product versions: v1, v2 and v3 visited as worlds.

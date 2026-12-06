# Tabletop App Flythrough

> A camera glides low over a desk of printed app screens where tiny voxel characters pop out of stickers, hop between cards and carry the work along.

## 1. Essence

An app explained as a toy world on a desk. Each screen of the product is a printed card lying on a warm tabletop;
the users, files and jobs are chunky voxel figures that stand up out of flat stickers and hop from card to card in
one continuous camera take.
The feeling is tactile delight: software you could pick up.
It is not a flat screen recording with cursor arrows, and not a glossy 3D device mock-up with floating phones.
Pixels belong only to the characters; the printed cards are clean vector print.

## 2. Materials and rendering

- Desk: a large plane in light oak or pale linoleum, physically lit, with a soft 3-point setup (key 45 degrees high, warm fill, cool rim).
- Cards: thin boxes (2 mm) with rounded corners (radius 6 % of width), matte paper material, the screen UI printed as a texture; slight edge bevel catches the key light.
- Stations: each product step is one card or a stack; a tower of slabs represents storage.
- Characters: voxel figures 8-14 voxels tall, flat-shaded with a 1-voxel darker outline baked into colour, eyes as 1x2 black voxels that blink.
- Stickers: the same figure as a flat print on a card, with a white die-cut border.
- Route: a dotted printed line on the desk connecting stations, slightly raised (0.3 mm).
- Shadows: soft PCF shadows, contact shadow under every hopping figure that shrinks as it rises.
- Depth of field: aperture tuned so cards 2 stations away are soft; never so shallow that text on the current card blurs.
- Motion blur on camera whips only.

## 3. Colour

- `#F3EDE2` desk paper-oak (background)
- `#FFFFFF` card stock
- `#22252B` ink (UI print, outlines, type)
- `#FF6B4A` coral (primary accent: step badges, the active action)
- `#3D7BF2` signal blue (links, data cubes)
- `#2FBF71` success green (confirmations, the ding moment)
- `#FFC93C` sunflower (characters' warm colour, highlights)
- Rule: the desk and cards stay neutral; colour belongs to characters and actions. One accent per step.

## 4. Type and on-screen text

- Three roles: a mono for labels and numbers in spaced caps (DM Mono or JetBrains Mono), a heavy sans for pills, titles and subtitles (Manrope 800 or Space Grotesk 700), and the Noto Sans of the film's language as fallback. Never a system face, never a pixel font on the print.
- In the world, only keywords and numbers: step badges (a coral pill with a digit and one word, facing the camera), sizes, a name on a screen, a banner.
- Text to be read is held still for its reading time, above the subtitle area, and large enough at its angle: flat print reads from 55-70 degrees down; a low camera reads a standing tent card.
- Titles are objects: an opening tent card beside the first stop, a large paper card dropped onto open desk at the end.
- Subtitles (when voiced): bottom bar, Manrope 600 40 px, white on 85 % ink pill.

## 5. Motion

- 30 fps. One tempo for the film (118 bpm here); every action on the sixteenth grid, big moments on downbeats.
- Hops: an arc with squash and stretch: anticipation squash before take-off, 14 % stretch in the air, 30 % squash for 0.2 s on landing.
- Groups move follow-the-leader, each a sixteenth behind the one ahead, never closing up.
- Characters act: blink every 2-3 s, bounce on the beat while waiting, lean toward what they look at.
- Sticker pop: sticker to toy in 0.25-0.5 s (hinge up with overshoot, voxels extrude from the centre, a small jump, squash on landing). Reverse pop lays the toy back down.
- Camera moves 8-12 frames between holds with a snap-settle ease.

## 6. Camera

- Macro glide with a slow orbit, close, 20-45 degrees down: being there at small scale.
- Whip from card to card in 0.3-0.5 s, banking into the turn: the next step.
- Rise to 55-70 degrees down to read one card whole: any verdict or number.
- Ride along low behind a hopping figure: travel, a delivery, a download.
- Pull back over the desk: the whole system, the recap.
- Hold with a small shake for a press, a stamp, a ring.
- One take: no cuts, no dissolves.

## 7. Music

- Promo format: the score carries it; a short voice tag at most.
- Future-pop at 118 bpm in F major: vibraphone lead, marimba pad in syncopated chords, plucked contrabass, soft synth kick, claps on 2 and 4.
- Melody phrases are 2 bars, one per station; the marimba adds a note to its chord at each new station.
- Drop out to vibraphone alone for the pull-back, then the full groove returns on the curtain call.
- Ends on a held major chord under the title card.

## 8. Sound

- Ticks (UI/CLICK) for every hop landing, -24 dB, pitched to the scale degree of the current melody note.
- Soft thumps (IMPACT/HIT) for presses and cards dropping, -16 dB.
- A bright ding (DESIGNED/CHIME) for each completed action, -14 dB, once per step.
- No room tone; the desk is a clean studio.

## 9. Signature moves

- Sticker pop: a flat sticker stands up and extrudes into a toy on a sixteenth.
- Messenger: a small voxel object flies an arc between cards on a dotted trail, taps twice, and a banner drops on the target screen.
- Data run: a stream of bright cubes runs along the route between two stations.
- Blurry, then sharp: a picture on a card prints blurred and snaps sharp as the toy lands in it.
- UI rises: part of a printed interface grows into 3D from its printed shape.
- Curtain call: the pull-back frames every stop; each hops once left to right, and the title card drops.

## 10. Pitfalls

- Real logos or real product screens: invent the app and its UI.
- Tiny text no one can read at the camera angle; text under the subtitle bar.
- Characters gliding without hops or weight; sliding feet.
- Cuts or dissolves breaking the one-take promise.
- Over-busy desk props (plants, coffee) that compete with the stations.
- Pixel fonts on the print; that collapses the toy/print contrast.

## 11. Building it

- three.js scene (mode A objects): desk plane, card meshes with canvas-drawn UI textures, voxel characters built from instanced cubes.
- A route spline through station anchors drives the camera; keyframes on beats choose glide, whip, rise, ride or pull-back.
- Hop function: parabolic arc plus scale curve; sticker pop by animating per-voxel z from 0.
- Layout first: leave open desk where the end title will drop, clear of route, stations and subtitles.
- No external assets; optional CC0 wood texture from a public-domain texture library.

## 12. Range

- Onboarding: a new user's first three steps, each a card.
- Workflow explainer: a file moving through review, approval and archive.
- Delivery product: an order hopping from shop card to courier to door.
- Cloud storage: drawer tower, data cubes, windows lighting.
- Team pipeline recap for an internal demo day.

Demo film, "Dinner, Split Four Ways" (promo, 24 s): an invented app called Divvlet. A crumpled receipt card; four sticker
friends pop up beside it. The camera whips to a split screen card where the total divides into four coral pills; each
friend hops follow-the-leader to their own phone card, a messenger coin arcs over, and four green dings land on four
downbeats. Pull back: curtain call, then a paper card drops on open desk: "Divvlet. Even, every time."

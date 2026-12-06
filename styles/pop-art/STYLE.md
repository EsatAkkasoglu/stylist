# Pop Art

> Everyday objects printed as loud screen prints with coin-sized halftone dots, off-register colour plates and walls
> of stamped copies.

## 1. Essence

The ordinary made iconic by printing it big, flat and many times. A can, a toaster, a banana becomes a poster: bold
black key line, flat process colours that sit slightly off register, halftone dots you can count, and repetition as
the message. The feeling is cheeky and confident, mass production as celebration. It is not a comic-book action page
(no panels, no speech balloons, no heroes) and not a glossy product ad (no gradients, no reflections). Every image
must look like it came off a press.

## 2. Materials and rendering

- Paper ground with a slight warm tint and 2 % fibre noise.
- Each print is built from plates: yellow, red, blue, pink or mint, then a black key line on top.
- Plates are flat fills, offset 3-8 px from the key in a fixed direction per print (misregistration is the charm).
- Halftone: a dot screen at 45 deg, dot size proportional to tone; cell 10-24 px normally, up to 120 px in close-ups.
- Key line: 6-10 px black with slightly ragged edges (displace the stroke with low-frequency noise of 0.6 px).
- Ink overprint: where plates overlap, multiply blend.
- Wall of copies: a grid of prints with 12-20 px gutters, each with its own colourway.
- No shading other than halftone; no gradients; no blur except camera motion blur.

## 3. Colour

| Role | Hex |
|---|---|
| Paper | `#FBF4E2` |
| Key black | `#111111` |
| Process yellow | `#FFD500` |
| Plate red | `#E8262D` |
| Plate blue | `#1C5BD9` |
| Hot pink | `#FF8DB3` |
| Mint | `#6FD3B8` |

Rules: each print uses three plates plus black. Colourways rotate across copies (yellow-red-blue, pink-mint-blue,
red-yellow-mint). Black is the only line colour.

## 4. Type and on-screen text

- Headlines: Anton, 100-260 px, colour fill, black outline, an offset shadow in another plate; printed in: colour lands
  from an offset, then the key snaps on.
- Labels: a paper slip with a black frame and a plate-coloured offset block behind it, tilted +/-2 deg, at a fixed
  corner; Archivo Black 90-130 px over one short sub-line in Archivo 700.
- Subtitles: the same slip at bottom centre, Archivo Black 36 px, one line, never wrapped, hold at least 1.8 s.
- Labels enter with a fast print (0.5 s) and leave by sliding out; nothing fades.

## 5. Motion

- 24 fps. Prints arrive stamped (scale 1.1 -> 1 over 4 frames, plates sliding into register on the beat) or plate by
  plate (yellow, red, blue, black, each landing with a thunk, 1 beat apart).
- Copies accelerate as they multiply: the interval between stamps shrinks geometrically (0.5 s -> 0.06 s).
- Flips are card turns (scale X through zero over 8 frames); the new print shows from the midpoint.
- Camera moves are long and eased, often logarithmic in zoom.
- Never moving: the key line once printed; misregistration offsets are fixed per print.

## 6. Camera

- Pull from coin-sized dots to the whole print: the hook.
- Pull from one print to a wall of copies: quantity, mass production.
- Push into a round shape and match cut to another round shape.
- Through a hole in a printed letter or number into the next chapter.
- Lateral track along a long print: a sequence.
- Push to fill the frame with one tile, then flip it.
- Transitions come from the print (stamp, push through a shape, flip, plate-by-plate print, sliding label); no
  dissolves, no fades to black.

## 7. Music

Sixties lounge jazz combo, 116 bpm swing, F major. Staccato muted trumpet carries the tune; marimba answers with
bouncy counter-lines; vibraphone pad comps on 2 and 4; walking jazz bass; woodblock and conga keep a light
cha-cha feel. Each stamp lands on a woodblock hit; the wall build doubles the conga pattern. Arc: trumpet pickup into
the dot pull, groove under the explanation, a 2-bar stop-time break before the final wall, button ending.

## 8. Sound

Stamps for prints, a paper slap for flips, a soft press thunk for each plate, paper slide for labels. Effects are
punchy and dry at -20 LUFS, quantised to the beat.

## 9. Signature moves

- Dot pull: start inside one shade area at 15-20x zoom, dots like coins, and pull to the whole print.
- Stamped copies: one print stamped again and again in rings, faster and faster, until a wall.
- Plate-by-plate print: plates appear one by one and slide into register.
- Colour wave: one tile flips to a new colourway, then a wave flips the whole wall.
- Through a letterform: push through the counter of a 0 or an O into the next print.
- Mosaic echo: pull back until each tile is one pixel of a bigger image.

## 10. Pitfalls

- Perfect registration; it looks like vector clip art.
- Gradients or soft shadows.
- Too many colours in one print.
- Copying a famous print, a known product label or a brand logo; invent the label.
- Fades and dissolves.

## 11. Building it

2D canvas or WebGL fragment shader. Each print is a set of vector shapes per plate plus a key path; the halftone is
computed per plate in a shader (rotate UV 45 deg, cell grid, dot radius from tone). Plates render with multiply
blending, then the key on top. The wall is an instanced grid with per-tile colourway uniforms. No external assets.

Demo shot list, The Tin Can (30 s, narrated, invented label "Bellwick Beans"):
0-5 s: extreme close-up of huge red and yellow dots; pull back logarithmically: they are the label of a printed tin
can.
5-11 s: plate-by-plate print of the can: yellow, red, blue, black thunk in; label slip: "SEALED, HEATED, SHELVED".
11-18 s: stamped copies in rings, faster and faster, until a wall of cans fills the frame.
18-23 s: one tile flips to pink and mint; a colour wave flips the whole wall.
23-30 s: push into a price tag on one can, through the 0 of "0.90", out onto a dinner table print: the can opened,
steam drawn as halftone curls. Headline prints: "STILL GOOD".

## 12. Range

- Everyday-object explainer: how a zipper works, printed big.
- Product poster: a new flavour revealed plate by plate.
- Small data story: dot size as amount across a wall of prints.
- Event promo: a festival's acts as a wall of colourways.
- Music video: copies stamped on every beat.

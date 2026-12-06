# Comic History Cartoon

> Two paper-puppet islanders squabble over a sandbar on a printed map, and every claim is cut, slapped, torn or pasted like a page of a newspaper comic.

## 1. Essence

History as a slapstick comic page. Lands are paper patches on an old printed map; the parties are cut-out puppets
that hop, wind up and strike; borders change by scissors, paste and stamps.
The feeling is cheeky clarity: a complicated territorial story becomes a fight anyone can follow.
It is not a solemn documentary map (no glowing arrows, no satellite terrain) and not a smooth vector explainer (no
clean gradients, no floating icons). Everything is paper, ink and glue.
Parties are invented or abstract (a nation, a company, a district); never caricature a real people's faces or dress.

## 2. Materials and rendering

- Ground: an old printed map sheet with coastline engraving, a faint 4 px grid of meridians and a warm paper tooth.
- Patches: territory pieces as flat colour paper with a 2.5 px ink outline, a 1-2 px torn white fibre edge and a soft contact shadow (4 px offset, 25 % opacity).
- A lifted patch casts a bigger, blurrier shadow (12-20 px offset) that sharpens as it slaps down.
- Puppets: cut-out cards with joints at shoulder, hip and neck (paper fasteners visible as small grey dots), outlined in 3 px ink, flat fills with one halftone shade layer.
- Ink effects: motion arcs, impact bursts and speed lines as hand-drawn black strokes, tapered at both ends.
- Panels: a comic page with 12 px white gutters and 3 px black borders; the map lives inside a panel, and the page itself is visible when the camera pulls back.
- 3D mode B: the page is a real plane in three.js; patches are thin extruded cards (0.5 mm), so the tilt-down shows paper thickness and layers.

## 3. Colour

- `#EFE3C8` map paper (background)
- `#1E1B18` ink (outlines, type, effects)
- `#C8553D` brick red (side one, and the shout accent)
- `#3E6F8E` slate blue (side two)
- `#D9A441` mustard (contested land, pins)
- `#8FA67A` sage (neutral land, sea grass)
- `#B9B1A0` cut-land grey (removed territory, hatched)
- Rule: one colour per side for the whole film; contested land is mustard until it is settled. No gradients except paper tooth.

## 4. Type and on-screen text

- Place names: IM FELL English SC, tracked +120, pure ink, no outline or shadow.
- Small print (treaty slips, captions, title card): IM FELL English roman and italic.
- Every number uses Old Standard TT with lining figures; year tags are bold, with a thin printed rule beneath.
- Shouts in bubbles: Lilita One, one short English line, ink outline on white, tail to the speaker.
- Narration subtitles: a cream caption box with a 2 px ink border at the top of the panel, IM FELL English 34 px, like a comic narration box. Hold at least max(1.8 s, speech + 0.6 s).

## 5. Motion

- Puppets on twos (12 poses per second); camera, shadows and paper scraps on ones (24 fps).
- Key poses with spring overshoot: hop (legs swing, squat on landing), wind-up (lean back, tremble), strike (lunge, joints rebound), settle (arms crossed, overshoot).
- A head swap pops the head 1.07-1.10x for one or two frames.
- Big strikes: the top pose holds and trembles 6 frames, then one in-between with ink motion arcs, then the impact frame.
- Impact spreads: camera shake, scraps fly, an ink burst, the other puppet's hat jumps and lands back.
- Snap zooms 6-10 frames with a snap-settle ease; motion blur on camera only.

## 6. Camera

- Slow push inside a panel while a claim builds.
- Shake, small or large: the weight of paper landing; the largest is saved for the heaviest blow.
- Pull back to the whole page: "this is a comic page"; used for reveals and the ending.
- Lateral slide into the next panel for the same moment elsewhere.
- Whip across a gutter with speed lines for a jump in time or a punchline.
- Diagonal drop down the page to the next row of the story.
- Tilt down and push in until the map is a tabletop, showing the stack of pasted layers.
- Transitions are page moves only (slide, whip, drop, pull back). No dissolves or flips.

## 7. Music

- Narrated, with the score busy between lines and ducking -14 dB under the voice.
- Hot jazz at 150 bpm in B-flat: xylophone lead, trombone counter (slides on every claim), accordion pad, banjo pulse, staccato tuba oom-pah, timpani for the big hits.
- One instrument family per side: side one gets trombone smears, side two gets xylophone runs; the tuba belongs to nobody.
- Stops dead for one beat before a strike; the strike lands on the downbeat with timpani.
- Ending: a two-bar tag with a tuba button.

## 8. Sound

- Paper is the main texture: patch slaps, tears with fibre crackle, scissors snips (FOLEY/PAPER), -18 dB.
- Thumps (IMPACT/HIT) for landings and stamps, -12 dB, with a small cloth-y tail.
- Metal clinks (FOLEY/MECHANICAL) for pins and paper fasteners turning.
- Clicks (UI/CLICK) for year tags ticking over.
- No crowd noise, no war sounds; the violence is paper.

## 9. Signature moves

- Cut along the dotted line: a dashed line prints, scissors snip, the cut land greys and hatches, a new patch drops and slaps.
- Tear it back: a patch ripped off with ragged fibres, shreds left underneath, flung at the rival.
- It won't lie flat: a forced patch keeps one peeled corner that nobody can press down.
- Layer on layer: patches pasted over patches until the tilt-down reveals the stack.
- Stamp the papers: a small figure holds a document; a stamp changes one word in front of their face.
- Pin on the map: a labelled pin drops on the true location to close a thread.

## 10. Pitfalls

- Real ethnic caricature or national costume as a joke: forbidden; use colours, hats and flags of invented sides.
- Smooth vector tweens with no paper physics: patches must have weight, shadow and edge fibre.
- Puppets on ones: the twos are what make them puppets.
- Too many sides; more than three colours of territory confuses the map.
- Old-style figures that make 1975 read as I975.
- Battlefield imagery, blood or real atrocities played for laughs.

## 11. Building it

- three.js scene (mode B) with an orthographic-ish camera for panels and a perspective camera for tilt-downs.
- Map and patches as planes with alpha-masked textures generated on canvas (torn edges from noise along the outline).
- Puppets as hierarchies of planes with pivot points; pose library as keyframes, sampled on twos.
- Shadow as a blurred, offset copy of the patch silhouette whose blur and offset scale with lift height.
- Paper texture and grid generated procedurally; no external assets required.

## 12. Range

- Market share story: two rival companies cutting slices of a city map.
- Election district redraw: one district cut and pasted three times.
- River border lesson: the river moves and the border moves with it.
- Company merger and split, told with paste and tear.
- City name history: layer on layer, each name a patch.

Demo film, "Whose Sandbar?" (narrated, 30 s): between the invented islands of Velloa (brick red) and Brask (slate blue)
a mustard sandbar appears at low tide. Velloa's puppet pastes a red patch; Brask's tears it back and pastes blue on top;
Velloa adds a third layer that will not lie flat. A whip across the gutter: "Six tides later." The tilt-down shows a
stack of eleven patches. The tide washes in, the whole stack floats off, both puppets stand on empty sea, hats off.

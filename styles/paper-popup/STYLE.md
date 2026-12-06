# Paper Pop-up Book

> A cardstock book opens on a real desk and its scenes spring up layer by layer, worked by pull-tabs, strings and hinges.

## 1. Essence

A movable picture book filmed at macro scale: folded cardstock scenes rise back to front when the book opens, flat
characters ride on tabs and strings, and the room beyond the page stays huge and soft.
The feeling is handmade wonder at a small scale, with the satisfaction of a mechanism that works.
It is not a flat cut-out animation without depth or folds, and not a glossy 3D cartoon with paper textures stuck on.
Every piece behaves like card: stiff, hinged, with thickness and edges.

## 2. Materials and rendering

- Card: 0.3 mm planes with a visible white core on cut edges, matte paper shading (Lambert plus a faint fibre normal map), printed colour with a slight ink grain.
- Folds: hinged pieces rotate around shared edges; V-folds and parallel folds as the main mechanisms.
- Book: two hard boards with cloth-tape spine, an inner spread where pieces glue down.
- Characters: flat cards with outlines printed (2 px dark brown), redrawn per quantised pose: walk phase, arms, eyes, mouth, blink.
- Light: one warm key from a desk lamp at upper right, soft shadows that show the gap under each piece; cool bounce from the room.
- The room: an out-of-focus desk with real objects (a lamp, a mug, pencils), rendered with physically based materials and a shallow depth of field (bokeh discs on highlights).
- Strings: thin white cylinders, slightly sagging, with a spring.

## 3. Colour

- `#F5EEDC` cream card (page ground)
- `#3B2A20` dark brown (print outlines, subtitle stroke)
- `#2E5E8C` night-sea blue
- `#E8B04B` lamp gold (light, the beam, highlights)
- `#C4473A` lighthouse red
- `#86A873` meadow green
- `#6E5E52` room shadow (the real desk, out of focus)
- Rule: printed colours are flat and slightly desaturated like offset print; only the real desk lamp is a true light source with saturated warmth.

## 4. Type and on-screen text

- Subtitles (if any): Fredoka 40 px, cream with a thick dark-brown outline and soft shadow, bottom centre. Hold at least max(1.8 s, speech + 0.6 s).
- Banners and action words: Lilita One, sparingly.
- Taglines and the cover title: IM FELL English.
- Speech bubbles live in the paper world: white card with an ink outline, tail re-aimed each frame at the speaker, pop in with overshoot, type on with soft blips.
- Titles are paper objects: a cardboard sign drops on strings and swings; the book's cover carries the film title.

## 5. Motion

- On ones at 60 fps, everything a pure function of time.
- Paper moves stiffly; life comes from easing: back overshoot for pop-ups (12-18 frames), springs for anything on a string, small squash on characters.
- Pop-ups rise back to front, delay growing with distance from the reader; they fold down in the same order.
- Plants and light props sway a few hundredths of a radian around their base.
- Walk phase follows distance walked, so feet do not slide.
- Pull-tab moves are linear while pulled, then settle with a tiny bounce.

## 6. Camera

- Eye-level macro track with shallow focus: inside the story at the actors' size.
- Pull up to a 3/4 view of the spread: the mechanism and the map.
- Descending dolly from human height into the book's scale: an arrival.
- Push-in on a face: a wish, a fear.
- Reverse shot from inside the book toward the blurred room: the world is huge.
- Rack focus between paper and a real object: the two worlds touch.
- Locked frame on a pull-tab: the trick is the event.
- Rising crane leaving the book small: aftermath, ending.
- Transitions: page turns, the book closing and reopening, a hard cut on a paper sound. Never a video dissolve inside the book.

## 7. Music

- Music-led: the score tells the story; no narration.
- Folk-acoustic at 92 bpm in G major, 6/8: clarinet lead, pizzicato violins counter, ukulele pad, music-box sparkle, pizzicato contrabass, brushes on a soft snare.
- The storm passage turns to E minor, clarinet low and breathy, violins tremolo; the ukulele stops.
- The beam returns the major key with the music box playing the opening melody.
- Silence: half a bar as the lamp leans in; one music-box note as it lights.

## 8. Sound

- Paper (FOLEY/PAPER): page creaks, card slides, pop-up snaps, -20 dB; the loudest is the book opening.
- Thumps (IMPACT/HIT): the cover landing flat, a sign on a string hitting its stop.
- Typing blips (UI/CLICK) for bubble text, pitched up, -30 dB.
- The real room has a faint tone (-38 dB), heard only on reverse shots.

## 9. Signature moves

- The book opens: a creak, the board swings, the world pops up back to front.
- Page turn as scene change: old pieces fold down as new ones spring up.
- Pull-tab mechanisms: flipping slats, a sun on a stick, sliding strips, hinged doors.
- Paper as character: crumpled, smoothed, torn, taped.
- The edge of the page: crossing between the paper world and the real room.
- The real object plays a part: a lamp as a sun, a mug as a tower.

## 10. Pitfalls

- Paper that bends like cloth; card stays stiff and folds only at hinges.
- No thickness: missing white edges kill the illusion.
- Deep focus on everything; macro scale needs shallow depth.
- Pieces that intersect when folding; check fold order.
- Characters that slide without a walk cycle.
- A plastic sheen on printed surfaces.

## 11. Building it

- three.js: each pop-up piece is a plane with a hinge pivot; fold angle driven by book-open angle through a per-piece curve and delay.
- Character cards swap textures per quantised pose; bubble tails computed each frame.
- Desk and room objects as simple PBR meshes; CC0 materials from public-domain texture libraries (wood, paper); an HDRI from a CC0 HDRI library for soft reflections.
- Depth of field with a bokeh post-process pass.
- Paper print textures drawn on canvas at 2048 px.

## 12. Range

- Children's book trailer: the real book's spreads as pop-ups.
- Story film about seasons: page turns as months.
- Product at home: a real product as the tower or sun.
- Game trailer: levels as spreads.
- Recipe: each step a spread, ingredients on pull-tabs.

Demo film, "The Lamp on the Desk" (music-led, 30 s): the book opens on a night desk; a paper lighthouse rises back to
front on a cliff and a keeper waves to a paper boat at sea. A pull-tab storm: slats flip to waves, the lighthouse lamp
card tears and flutters away. The keeper looks out past the page edge; reverse shot to the blurry real desk lamp, which
leans in on its arm, lights, and its real beam sweeps the paper sea. The boat rides home on its slot. The book closes.

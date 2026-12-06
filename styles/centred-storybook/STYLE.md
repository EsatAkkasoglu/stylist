# Centred Pastel Storybook

> A love story is told in dead-centred pastel dioramas, where flat sideways pans and chapter cards turn ordinary moments into a deadpan storybook.

## 1. Essence

Small, perfectly symmetrical miniature sets in candy pastels, filmed straight on with a long lens. Characters stand
dead centre and face the camera with calm, deadpan expressions. The camera never tilts or wanders: it pans flat
sideways or whips 90 degrees to the next set, and each part of the story opens with a chapter card. The feeling is
wry tenderness, a fairy tale told by a very tidy narrator.

It is not an isometric picture book (no three-quarter top view; everything is front-on) and not a seasonal toy
diorama with tilt-shift blur (the depth of field is deep and the composition is strictly symmetrical).

## 2. Materials and rendering

- three.js dioramas built like stage sets: a back wall, two side walls, a floor, props pushed flat against the
  back; every set mirrored around the centre line.
- Flat-shaded materials (MeshLambert or toon with 3 steps), no textures except subtle painted patterns (stripes,
  wallpaper diamonds) generated on canvas.
- Lighting: even, frontal and soft (a large key behind the camera plus hemisphere fill), very light shadows directly
  under objects, no rim lights.
- Lens: telephoto look, field of view 18-22 degrees, camera at character chest height, perfectly level.
- Characters: simple rounded figures, two heads high bodies with small hands, eyes as dots; they hold poses and
  move only a little (a turn of the head, a raised hand).
- Sets are lined up side by side in one long strip, so a pan from one shop arrives at the next.

## 3. Colour

| Role | Hex |
|---|---|
| Pink facade | `#F2B8C6` |
| Mint | `#A8D8C4` |
| Butter yellow | `#F6E3A1` |
| Powder blue | `#A9C8E8` |
| Tomato accent (the couple's scarves, one umbrella) | `#D9573B` |
| Cream (cards, trims) | `#FBF3E4` |
| Ink (text, outlines on cards) | `#3A2E36` |

Rules: each set has one dominant pastel and one accent; colours are flat, never gradient; the accent colour of
the couple (tomato) follows them through every set.

## 4. Type and on-screen text

- One face: Jost (OFL), a geometric sans; chapter cards in Jost Medium caps, 72-90 px, tracking 0.12 em, centred.
- Chapter card: cream ground, a thin double-rule border, "PART ONE" small above the title ("THE BAKERY").
- Signs inside sets (shop names) in Jost, centred over doors; all names invented.
- Subtitles: Jost Regular 34 px, ink, centred at the bottom, no box; or none if narration is clear.
- Final save-the-date card: names, date and place set symmetrically, a small drawn heart at the centre line.

## 5. Motion

- Holds are long (2-4 s); characters hold still, then make one small deadpan action.
- Lateral pans glide at constant speed with a short ease at each end (0.4 s), from one set's centre to the next.
- Whip pans: 90-degree turns in 8-10 frames with motion blur, landing exactly centred.
- Props pop into place with a tiny overshoot (scale 1.04 to 1.0 in 0.2 s); doors and windows swing open in sync.
- Rain is straight vertical lines, evenly spaced, falling at a steady rate.

## 6. Camera

- Dead-centre front-on medium: the character presented, deadpan.
- Flat lateral pan between neighbouring sets: two lives side by side.
- 90-degree whip pan: a turn of the head becomes a change of place.
- Straight-on wide of the whole facade: a chapter's resolution.
- Slow straight push-in on the centre: a decision.
- Top-down insert of hands and an object, centred: a small important detail.

## 7. Music

Narrated, with a brisk, wry chamber band. Chamber-march in 2/4 at 112 BPM: a harpsichord carries the tune, pizzicato
violins keep a ticking pulse, violas hold soft harmony, pizzicato double bass marks the beats, a strumstick played in
fast tremolo stands in for a mandolin, glockenspiel on each chapter card. It starts in A minor, a little prim and
lonely, and turns to C major when the couple first share a frame. The band stops for one bar on each card, then
restarts on the downbeat with the pan.

## 8. Sound

- A shop-door bell, an umbrella opening, a card flipping into place, rain on cloth.
- Each sound is crisp and slightly too clean, like a sound effect in a puppet show.
- No crowd ambience; the world is quiet so the deadpan lands.

## 9. Signature moves

- The flat pan to the neighbour: one set slides into the next, revealing who has been next door all along.
- The chapter card: the story told in tidy parts with a card and a one-bar pause.
- The 90-degree whip: a head turn becomes a cut.
- The full facade: every window of a symmetrical front open at once, a friend in each.
- The deadpan beat: two characters facing camera, a pause, one tiny gesture.

## 10. Pitfalls

- Tilted or handheld camera, off-centre framing, or a three-quarter view.
- Realistic textures, lens flares or shallow focus.
- Too much character animation; stillness is the comedy.
- Busy colour: more than two pastels in one set.
- Copying any known film's sets, characters, colour scheme or title-card design, or using a filmmaker's name.

## 11. Building it

- three.js: build sets from boxes and extruded shapes; a set factory that mirrors one half to make the other.
- An orthographic-like long lens (perspective with narrow field of view) positioned on the set's centre line.
- Timeline: card, hold, action, pan; whip pans as fast yaw with a velocity-based blur pass.
- CC0: Kenney furniture and city kits, recoloured to the palette; Quaternius characters simplified and recoloured;
  Freesound CC0 bells and rain.

## 12. Range

- Wedding save-the-date: how the couple met, in three parts.
- Anniversary film: one set per decade.
- Hotel or cafe promo: rooms or dishes presented as symmetrical tableaux.
- Love-story timeline for a party screen: a loop of the chapter cards and facades.

# AstroCom Stylist: how a style is written (v2)

A style is the fixed look a user's Claude follows when it makes a short film in code. Each style lives in
`styles/<slug>/` as two files: `STYLE.md` (the rules, prose) and `style.json` (the data the router and the site read).
Everything is **English only**: no Chinese, Japanese or other non-English text, no translations, no `_cn`/`_tr` fields.

## Originality rule (legal, not optional)

Write every style **from scratch, in your own words**, from your general knowledge of the art form, craft or film
technique it names. Do **not** open, read, paraphrase or reuse any existing `styles/*/STYLE.md`, any old demo, or any
third-party style library. Use only the inputs your brief gives you (name, category, a short idea of the look, our own
Stylist layer data). Never name a living or dead artist, studio, director, franchise, film, game, brand, trademarked
material or typeface name in a slug, name, pitch, STYLE.md or style.json; describe the look instead ("a 1950s
modernist cartoon with flat shapes and limited animation", not a studio name). Invent any place, character, rune,
script or brand a story needs. Respect cultures: name the craft and its techniques, never caricature people.

## style.json

```json
{
  "slug": "midcentury-toon",
  "name": "Midcentury Toon",
  "category": "Cartoons",
  "pitch": "One sentence, present tense, what the viewer sees and why it charms.",
  "uses": ["Product explainers", "Brand stories", "Kids education"],
  "format": "narrated",
  "needs_images": false,
  "film": { "title": "The demo film's title", "logline": "One sentence: the 20-40 s sample film's story." },
  "stylist": { "...": "our own production layer, see below" }
}
```

- `category`: one of Cartoons, Painting & Illustration, Print & Printmaking, Traditional Crafts, Graphic & Type,
  Line Diagrams, Sketch & Board, 3D & Miniature, Screens & Interfaces, Instruments & Evidence, Data & Maps,
  Edit & Documentary, Film & Tape, Light & Lines, Games.
- `format`: `narrated` (a voice explains), `music-led` (a composed score carries it, little or no voice), `art`
  (an art piece: image and sound first), `promo` (short, punchy, for a product or event).
- `needs_images`: true only if the look truly cannot be drawn in code (it needs photos or generated images).
- `stylist`: keep the given block when your brief includes one (it is ours: SFX families, motion profile, 3D mode,
  music band, aspects; the edit grammar stays in STYLE.md §4-§6 and §9, no `edit` key). For a new style write it in the same shape:
  `sfx_families` (list of `{role, query}`; roles: UI/CLICK, IMPACT/HIT, DESIGNED/RISER, DESIGNED/CHIME, DESIGNED/ALERT,
  FOLEY/PAPER, FOLEY/DOOR, FOLEY/MECHANICAL, AMBIENCE, MISC; never whooshes), `motion`
  (`{cuts, rig: calm|lively|handheld, move_frames: [a,b], ease, reveal: wipe|rise|focus|track|draw, mblur}`; reveal is the kit `motion_pro.js` kinetic-type kind), `three_d` (`none`, `A` 3D objects in
  a 2D film, `B` a 3D world), `score` (`{genre, band: {lead, counter, pad, pulse, bass, sparkle}, space}` with voice
  names from the kit sampler: violins, violas, cellos, contrabass(_pizz), harp, flute, oboe, clarinet, bassoon,
  piccolo, horn, trumpet(_mute), trombone, tuba, piano, upright, harpsichord, organ, celesta, glockenspiel, xylophone,
  marimba, vibraphone, tubular_bells, timpani, recorder, ocarina, tenor_sax, harmonica, kalimba, mbira, balafon,
  dan_tranh, didgeridoo, strumstick, guitar_nylon, acoustic_guitar, ukulele, electric_guitar, electric_bass,
  frame_drum, darbuka, conga, cajon, drum_kit, ...; genre one of cinematic-pulse, future-pop, lofi-chill, synthwave,
  ambient-wonder, chiptune, jazz-combo, hot-jazz, minimal-pulse, folk-acoustic, chamber-march, baroque-motor,
  east-asian, drone-sparse, city-pop, rock-opening), `aspects` (["16:9","9:16","1:1"]).

## STYLE.md (about 90-160 lines)

```
# <Name>

> <the pitch>

## 1. Essence
What the look is, the one feeling it gives, and what it is not (the two nearest looks it must not drift into).

## 2. Materials and rendering
Surfaces, line, texture, light, depth: concrete enough to code (canvas/WebGL/three.js/shader terms welcome).

## 3. Colour
The palette as 4-8 hex codes with roles (background, ink, accent ...), and the colour rules.

## 4. Type and on-screen text
Typefaces (free OFL fonts only, by their open names), sizes, where text appears, how subtitles sit.

## 5. Motion
How things move: timing, easing, holds, frame rate feel, what never moves.

## 6. Camera
Shots and moves this look uses, and what each one says.

## 7. Music
The score's role (format), instruments, tempo, harmony, mood arc, where silence falls.

## 8. Sound
The foley and effect palette and how loud it sits.

## 9. Signature moves
4-6 things this style does better than any other, each one sentence.

## 10. Pitfalls
What makes it look cheap or wrong.

## 11. Building it
Technique (2D canvas / three.js / shader / photo-based), scene structure, any CC0 assets and where to get them.

## 12. Range
Other films it suits, with one line each (product, lesson, music video, event ...).
```

No "Stylist layer" section: the build tool appends it from `style.json`.

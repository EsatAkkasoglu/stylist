# Scratch Film

> Glowing lines cut by hand into black film emulsion, trembling on every frame, where light is hatching and a single scratched mark can pull back into a whole glowing world.

## 1. Essence

Direct animation on film: the image is scratched into black emulsion, so every line is light coming through a cut
and it trembles slightly from drawing to drawing. Colour is dye brushed onto the clear areas afterwards. Light is
drawn as hatching; shadow is what is left uncut. The feeling is intimate and nocturnal: small adventures told in
the dark by someone holding a needle.

It is not:
- **Neon or glow-line motion graphics**: no clean vector strokes, no bloom halos and no gradients. Lines are
  irregular cuts with ragged edges.
- **Chalkboard**: the ground is pure black film, not slate, and lines are thin incisions, not dusty strokes.

## 2. Materials and rendering

- **Ground**: black emulsion `#050505` with a very faint brown base showing in worn areas (2 % noise).
- **Cut line**: 1.5-3 px, the core near-white with a slightly warm edge, and a ragged width (noise along the
  stroke, +-35 %). Ends are pointed where the needle lifted. Small chips of 1-2 px sit beside lines at random.
- **Tremble**: each drawing reseeds a displacement of 0.8-1.5 px along each line's normal, plus a per-frame random
  rotation of +-0.3 deg for the whole frame.
- **Dye**: translucent colour brushed into cut areas. It floods slightly over the edges, has uneven density
  (60-90 % alpha) and leaves brush streaks along one direction.
- **Hatching is light**: a light source is a field of parallel cuts (spacing 4-7 px); an uncut shape inside it reads
  as a shadow, and filling the shape with hatching makes the shadow vanish.
- **Specks**: dust and scratches run vertically through the whole film (one long scratch every 3 s, a few specks
  each frame) and step with the drawings.
- **Glow**: no bloom filter. A switched-on light is a dense star of short cuts with a 2-frame flash of extra cuts.

## 3. Colour

| Hex | Role |
|---|---|
| `#050505` | emulsion black |
| `#F4EEDC` | cut light, the main line colour |
| `#F2B134` | amber dye, warm lights and the hot point |
| `#3FA7C9` | cyan dye, water and night air |
| `#D9534F` | red dye, danger and the single accent |
| `#7BC47F` | green dye, life |

Rules: at most two dyes per shot. Most of the frame stays black. Dye never covers more than about 15 % of the frame;
the cut line is the image, and dye only stains it.

## 4. Type and on-screen text

- Words belong to the drawing: a depth figure beside a scratched ruler, a title cut into the dark. No boxes, no
  outlines and no drop shadows.
- **Faces** (OFL): Jost 800 for titles, rendered as outlines filled with diagonal cuts; Space Mono Bold for numbers;
  Kalam for hand notes. Any face with the same roles works.
- **Subtitles** sit low left, one English line in cream on the black ground, revealed left to right in about 0.3 s.
  Cap height is at least 30 px for anything the viewer must read. Hold for at least max(1.8 s, speech + 0.6 s).

## 5. Motion

- Everything steps on twos: 15 drawings a second at 30 fps. Each drawing reseeds the tremble.
- Camera moves and characters step on the same drawings; keep the camera smooth in time (eased), not jerky in
  position.
- **Scratch-in**: cuts appear progressively behind a hot point (a small amber spark) that travels at 400-900 px/s;
  dye sweeps in behind a brush edge; lights switch on with a short burst.
- **Characters**: anticipation, a flick, follow-through. 2-4 drawings of anticipation and big poses held for 4-6
  drawings.
- **Never moves**: the line weight of a held drawing (only the tremble changes) and the vertical scratch direction.

## 6. Camera

- **A mark cut live, camera still**: something being made; a first line, a title, a signature.
- **One continuous log-scale pull from one mark to a whole place**: "all of this from that".
- **A descent or climb past a scratched ruler**: distance, depth, time.
- **Tracking alongside, specks streaming in parallax**: travel and effort.
- **From below into hatched light, the subject a black silhouette**: exposure, being seen.
- **Split screen, two views on one beat**: cause and effect.
- Transitions happen inside the medium: a cut line that becomes a divider, a push into a point of light, a pull to a
  wide shot. No wipes, no page turns, no white flashes.

## 7. Music

Music-led. The score is hand-made and sparse at 84-96 bpm: struck vibraphone as the pad, bowed vibraphone as the
singing lead, glockenspiel for sparkle, pizzicato contrabass and a woodblock or log drum ticking the drawings.
No piano and no violins. Harmony is suspended (sus2 and sus4 chords) over a pedal note, resolving to a plain major
chord only when the light comes on.

Arc: a single woodblock tick per drawing pair to open; the bowed vibraphone enters when the first character is cut;
the bass walks under the descent; at the pull to thousands of lights, glockenspiel notes fire one per light.
Silence: total silence for the 1 s before the light switches on.

## 8. Sound

- A dry tick on the drawing grid during scratch-ins, -24 dB.
- A faint projector purr at -34 dB.
- Small pitched notes for lights switching on (from the score's key).
- Nothing else. The film is quiet; the image is loud.

## 9. Signature moves

- **Scratch-in**: a line or a whole character cut live behind the hot point.
- **Hatching is light**: a light is a field of hatching, and filling a silhouette with cuts makes its shadow vanish.
- **One mark to a whole place**: a single drawn subject becomes one of thousands of glowing points in one pull.
- **Lights on, one by one**: a row of dots each switching on with a burst and a note.
- **A cut across the horizon**: the key line cut from one edge to the other, opening and closing the film.

## 10. Pitfalls

- Clean vector lines with no tremble, or tremble so large it shakes.
- Bloom, glow filters and soft gradients.
- Dye flooding the frame until it stops reading as black film.
- Smooth 30 fps motion on ones: it loses the hand.
- Wipes and white flashes.
- Text in boxes.

## 11. Building it

2D canvas at 30 fps with a drawing clock at 15 Hz. Every shape is a polyline list; rendering applies a seeded
per-drawing displacement and a ragged width profile, strokes drawn in `lighter` composite on black. Hatching fields
are generated per light (parallel line sets clipped by shadow polygons). A log-scale camera transform serves the
one-mark-to-many pull (levels of detail appear only within their size range). Fully procedural.

## 12. Range

- **Night story**: a firefly's route home through a sleeping town.
- **Systems explainer**: one sensor's signal multiplied into a whole network.
- **Music video**: lines cut to every note of a sparse song.
- **Ocean or cave film**: a descent past a depth ruler into the dark.
- **Title sequence**: a name cut live across the horizon.

# Constructivist Montage

> Diagonal red bands, slammed archive frames and stencilled numbers collide on every beat, so that a history of collective work feels like a machine starting up.

## 1. Essence

The revolutionary-era poster and montage cinema of the 1920s rebuilt as a film grammar: hard diagonals,
photomontage cut-outs, black and red on raw paper, and an editing rhythm where meaning comes from the clash
of two shots. The feeling is momentum and shared effort: many hands, one structure. It is not a newsreel
(no announcer, no ornate title cards, no soft grey nostalgia) and not a Swiss grid poster (nothing is calm or
centred; the axis is always tilted). Use it for work, industry and achievement, never as political pastiche:
no real emblems, slogans, leaders or flags.

## 2. Materials and rendering

- Ground: two values only, raw paper and ink. Every shot is either paper ground or ink ground, and adjacent
  shots alternate.
- Archive windows: black-and-white photographs or film clips (high contrast, crushed blacks, grain 4 percent)
  set into rectangular or circular windows with a 6 px ink border, rotated to the axis.
- The axis: one dominant diagonal at minus 18 degrees for type bands; red bands at 72 degrees cross it.
- Photomontage figures: cut-out workers or hands with a hard 2 px paper-white edge, no feathering, stacked into
  the shape of what they made.
- Geometry: flat red wedges, circles, bars and arrows; halftone dots (size 4-10 px) for tonal fields.
- Print finish: slight misregistration of the red plate (2 px offset), paper fibre texture multiplied at
  5 percent, ink edges with a faint roughness (displacement 0.5 px).

## 3. Colour

| Role | Hex | Use |
|---|---|---|
| Raw paper | #EDE4D0 | light ground |
| Ink | #141210 | dark ground, type, photographs |
| Signal red | #D7261E | bands, wedges, counters, marks |
| Deep red | #9E1B16 | red in shadow, overprint |
| Paper grey | #B9AE97 | halftone mid-tones on paper ground |

Rules: three working colours (paper, ink, red); photographs stay black and white. Red marks what matters:
the number, the band, the marked sentence. No gradients, no other hue.

## 4. Type and on-screen text

- Oswald Bold for headlines and numbers, uppercase, set along the minus 18 degree axis on a red or ink band;
  Oswald Regular for small tags. Numbers may be larger than the words that explain them (up to 320 px).
- Tags on every archive window: FILM - TITLE - PLACE YEAR, or PHOTO - AUTHOR YEAR, in Oswald 18 px; every fact
  carries a SOURCE - PUBLISHER YEAR tag. Invented archives for invented stories, labelled honestly.
- Never centred, never a header. Subtitles bottom-left in a strip 960-1056 px wide, Oswald Regular 36 px, ink
  on paper or paper on ink. Hold at least max(1.8 s, speech + 0.6 s); a comparison holds every item 2.5 s.

## 5. Motion

- One tempo for picture and score: 120 bpm (beat 0.5 s, bar 2 s). Every cut, slam, wipe and count lands on a
  beat, half-beat or sixteenth.
- Shot length 0.5-2 s, one idea per shot; a section may accelerate by halving (0.5, 0.25, 0.125 s, never under
  3 frames). Holds are for reading only.
- Slam: an element arrives along the axis in 0.08-0.2 s, ease-out, hard stop, frame shake 3-18 px decaying as
  exp(-14 t).
- Nothing is static for more than a second: inside a hold, film plays in its window, a counter runs or the
  camera pushes slowly.
- Exceptions: the comparison hold, one silence beat, the end card.

## 6. Camera

- Every cut is camera-led: a slide or push-through on the motion of the previous shot.
- Cut rule: adjacent shots conflict in direction (left slam / right slam), value (paper / ink) or geometry
  (diagonal band / upright window). Never two paper documents in a row.
- Red wipe: a 260 px red band at 72 degrees sweeps the frame in 0.25 s, revealing the next scene; lands on a
  downbeat.
- Iris: a red circle drawn on a map or photo becomes an aperture and opens onto footage.
- Flash cut: one frame of 50-80 percent paper over a window at a cut or freeze.
- Jump-in: inside a freeze, a cut to a 1.2x crop of the same frame, annotations scaling with it.

## 7. Music

Music-led or narrated over a chamber-march machine. Spiccato cellos and staccato bassoon play an interlocking
ostinato in sixteenths (the machine), staccato tuba on the downbeats, a snare on 2 and 4, xylophone doubling
the melody, horn for the heroic counter-melody. 120 bpm, C minor, modulating up a minor third for the final
section. Two silences: one where the orchestra stops and a single recorded sound remains (a rivet gun, a
whistle), and one true half-bar of nothing (ink frame, one red dot) before the heaviest hit.

## 8. Sound

- A hard hit on every slam, layered with a metal clank when the element is industrial.
- A marker squeak when a red bar is drawn over a sentence; paper slap when a document lands.
- Original-sounding period recordings (a factory whistle, hammering) only where a window shows their source.
- Hits are loud and short (they are percussion in the score); everything else sits under the music.

## 9. Signature moves

- The document is marked, not quoted: a red bar strikes the actual sentence, the number becomes a red block.
- The document becomes the chart: drawings on a page lift off, turn and stand on a ground line to scale.
- A plus B equals idea: two kinds of image alternate faster and faster until a card states the collision.
- Count the many: a counter driven by the cuts, a grid filling cell by cell, a tower floor by floor.
- People build the structure: cut-out figures stacked into the thing they made.
- Silence, then the heaviest hit: half a bar of nothing, then the result.

## 10. Pitfalls

- Using real emblems, flags, slogans or leaders: it turns into propaganda pastiche. Keep it about work.
- Soft fades, centred captions, upright layouts: the energy vanishes.
- Coloured photographs or a fourth colour.
- Cuts off the beat, or several paper shots in a row with the same direction.
- Untagged archive material, or a tag that lies about what the footage shows.

## 11. Building it

- 2D canvas or WebGL compositor with an event list (window.EV) of beat times; every element's in, slam and out
  is a function of the nearest event.
- Archive windows: video or image textures with a contrast curve and grain shader; masks for circles and cut-outs.
- Red plate drawn on its own layer with a fixed 2 px offset; paper texture from ambientCG.
- Archive material: public-domain or CC0 photographs and films, or generated black-and-white images labelled as
  illustrations; this style needs images.

## 12. Range

- Industry history: a shipyard from first keel to the hundredth ship.
- Milestone film: a university's century told as counts and collisions.
- Collective effort: volunteers building a community clinic.
- Product launch with weight: a train line opening, workers stacked into its viaduct.
- Data story: one figure per beat, marked in red on its source document.

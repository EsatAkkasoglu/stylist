# Pastoral Gouache Anime

> Summer wind runs over a gouache-painted hillside under towering cumulus as a girl races a cloud's shadow to her
> grandmother's kitchen.

## 1. Essence

Daylight countryside hand-painted in opaque gouache: towering summer clouds, green hills combed by wind, a lane, a
wooden house, steam rising from food. Simple cel-shaded characters move through painted backgrounds that feel lived
in. The feeling is nostalgic calm, the long afternoon of childhood. It is not neon night-city anime (no rain-soaked
streets, no glowing signs) and not a storybook watercolour (the paint is opaque and matte, with crisp painted edges,
not bleeding washes). Everything here is ordinary and loved: weather, food, wind.

## 2. Materials and rendering

- Backgrounds: painted layers with gouache texture. Each shape is a flat fill with a dry-brush edge (edge displaced
  by noise, 2-4 px) and an interior of visible brush strokes: overlay 2-3 tone variations (+/-6 % lightness) in short
  directional dabs following the form.
- Paper grain multiply at 6 % over everything (procedural, or a public-domain paper scan), static.
- Clouds: big cumulus built from stacked circles with soft painted tops (warm white lit side, lavender-grey shadow
  side, a sharp boundary between them), drifting slowly.
- Grass: thousands of procedural blades in 3 tones; wind is a travelling wave that bends blades and lightens them
  (their pale undersides show), so gusts read as bright bands moving across the hill.
- Characters: cel-shaded, 2 tones per colour (base and shadow, hard edge), a 2 px warm-dark line, simple round faces
  with small eyes. Original designs only: plain summer clothes, no creatures or spirits.
- Interiors: warm wood, plain wooden floorboards, a pot with painted steam (curling white shapes, 40 % opacity).
- Light: daylight from upper right; cloud shadows are big soft lavender shapes sliding over the land.

## 3. Colour

| Role | Hex |
|---|---|
| Sky cerulean | `#5FA8D8` |
| Cumulus lit white | `#FBF7EE` |
| Cloud and land shadow lavender | `#A8A9C9` |
| Grass green | `#6FA845` |
| Deep grass and trees | `#3F7A3A` |
| Lane ochre | `#D9B46A` |
| Roof and wood red-brown | `#9C4E32` |
| Interior lamp warm | `#F2C88A` |

Rules: outdoor scenes stay cool-sky and warm-ground; shadows are lavender, never grey or black. The interior is the
warmest scene in the film. Rain desaturates by 20 % and adds blue; the rainbow is painted softly, never neon.

## 4. Type and on-screen text

- Art format: no subtitles. A title at the start and an end line at most.
- Title: Nunito 600 (OFL), 64 px, warm dark `#3A2E28`, set small in the sky with
  generous space, fading in over 1 s.
- Never put text over a character.

## 5. Motion

- Characters animate on twos (12 drawings per second) with pose-to-pose timing and soft overlap in hair and clothes.
- Backgrounds and camera move on ones (24 fps) for smooth pans; grass and clouds animate on ones.
- Wind: gust waves cross the hill at ~3 m/s in world terms, every 4-6 s; the girl's hair and the grass respond.
- Clouds drift 4-8 px/s; their shadows slide across the land at the same speed.
- Steam rises in looping curls on twos; rain falls as thin streaks on ones, splashes on twos.
- Holds: still moments of 1-2 s where only wind and steam move.

## 6. Camera

- Wide establishing shot with a slow upward tilt to the cloud tops: scale of summer.
- Long lateral pan with 4-5 parallax layers (sky 0.05, far hills 0.2, near hill 0.5, lane 1.0, foreground grass 1.4):
  travel.
- Low angle in the grass looking up at the sky: wind and wonder.
- Tracking shot alongside the bicycle: the race.
- Static interior frame, slightly high: home, safety.
- Over-the-shoulder through the window: the world outside.
- Cuts are gentle and on the bar; no whip moves, no shake.

## 7. Music

Art piece, score carries the feeling. C Lydian, 3/4 at 96 bpm. The piano melody leans on the raised fourth (F sharp)
for the nostalgic lift; flute doubles the melody's second phrase; violins hold a soft pad; harp rolls arpeggios on
each bar; cellos play long roots; celesta adds a few notes when the rain starts and when the rainbow appears.
Arc: piano alone over the hills, flute and harp join the race, the strings swell as she reaches the house, a 2-bar
hush as rain begins, then a warm full statement inside, ending on a held C major add-sharp-eleven chord.

## 8. Sound

Wind through grass as a constant bed that swells with each gust, a bicycle bell once, rain on a wooden roof, a sliding
wooden door, a lid lifted off a pot, bowls set down. Natural levels; ambience at -28 LUFS under the score.

## 9. Signature moves

- Cumulus towers: clouds with crisp lit tops and lavender bellies filling two thirds of the sky.
- Wind combing the grass: bright gust bands travelling across a hill.
- Racing a cloud shadow: a soft lavender shape sliding over the land, chased.
- Steam and food: a warm interior beat where steam rises over a simple meal.
- Weather turn: sunshine to rain to rainbow within one continuous afternoon.

## 10. Pitfalls

- Copying any famous studio's characters, creatures, vehicles or settings; design original, ordinary people and places.
- Grey or black shadows; shadows are coloured.
- Flat digital fills with no brush texture.
- Too much dialogue or text; the look sings without words.
- Fast cutting or shaky camera; this is slow and calm.

## 11. Building it

2D canvas with layered offscreen canvases per parallax plane. Paint each background procedurally once (shapes with
noise-displaced edges, then stroke dabs), cache it, and only redraw animated layers (grass, clouds, rain, steam,
characters) per frame. Grass is an instanced blade field (WebGL for speed) with a wind wave function. Characters are
vector cut-outs with 2-tone fills and swapped mouth and limb drawings on twos. Optional public-domain paper scan.

Demo shot list, Racing the Cloud (32 s, art):
0-6 s: wide hills under towering cumulus; tilt up to the cloud tops; gust bands sweep the grass.
6-14 s: tracking shot: a girl on a bicycle races a lavender cloud shadow down the lane; low angle in the grass as she
passes; the bell rings once.
14-18 s: the shadow wins; the first raindrops darken the lane; she reaches a wooden house and slides the door.
18-26 s: interior, warm light: steam rises from a pot; her grandmother sets out two bowls; rain streaks the window.
26-32 s: over-the-shoulder through the window: the rain thins and a soft rainbow arcs over the hills; hold.

## 12. Range

- Family tribute: a grandparent's house remembered.
- Slow-living brand: tea, bread or bicycles in summer light.
- Calm loop: wind over a hill, endlessly.
- Music interlude: clouds and grass to a piano piece.
- Seasonal greeting: the first day of summer holidays.

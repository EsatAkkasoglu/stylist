# Pictogram Motion

> Bold sign-style figures perform one action per card on flat colour fields, card after card on the beat, until a whole family of signs fills the screen.

## 1. Essence

A film built from public-sign pictograms: a round-headed figure with no face, solid limbs, objects reduced to
two or three shapes. Each card shows one item doing one verb, with a big title and a small mono meta line, and
cards arrive on the beat like a rhythmic catalogue. The feeling is clarity and momentum; the count itself is the hook.

It is not a corporate icon animation (no gradients, no isometric depth, no cute faces) and not an infographic
(no charts or axes; the figures act instead of being plotted).

## 2. Materials and rendering

- Flat colour fields, no texture, no shadows, no gradients.
- Figures: built from primitives on a 24-unit grid. Head a circle (4 units), torso a rounded bar (3 units wide),
  limbs rounded bars (2 units) with a small gap at each joint so the parts read separately.
- Objects: two or three shapes at most, the same stroke-free solid fill as the figure.
- One ink colour for figures and type on each card; the card's hue is the chapter's colour.
- A thin HUD on every card: mono corner text and a progress bar of N ticks.

## 3. Colour

| Role | Hex |
| --- | --- |
| Ink (figures, type) | #111111 |
| Paper (light cards, wall) | #F5F2EA |
| Chapter 1 orange | #FF5A36 |
| Chapter 2 blue | #1F6FEB |
| Chapter 3 yellow | #FFC93C |
| Chapter 4 green | #2BB673 |
| HUD dim | #111111 at 35 % |

- Chapter equals colour: families become hues so the viewer always knows where they are.
- On dark hues (blue) the ink flips to paper. Never more than one hue per card.

## 4. Type and on-screen text

- Title: Inter Tight Black, 150-330 px at 1080p, tight tracking (-0.03 em), auto-fitted to the card width.
- Meta: DM Mono 22 px with wide tracking (0.08 em); tags as small mono chips with 1 px borders.
- Type enters by mask slide-up: title first, second line 0.08 s later, tag after; meta lines type on without a caret.
- With narration, captions are two lines on a solid band in the chapter's darkest tone, bottom left, never over
  the title; held at least max(1.8 s, speech + 0.6 s).
- A card that must be read holds at least 1.6 s.

## 5. Motion

- A grid of time: one tempo for the film; every card starts on a beat and every key pose (release, contact,
  landing) lands on an integer beat.
- Normal cards last one bar; related sub-items become half-length rapid runs. A second tempo comes from dividing
  the beat, never from changing tempo.
- Exponential ease-out for entrances, exponential in-out for whips and wipes; a back ease once at most.
- Figures move between 3-4 key poses per action with fast in-betweens (rubber-free, joints rotate only).
- What never moves: the HUD frame and the title once landed.

## 6. Camera

- Locked flat frame: the card as a poster.
- Lateral track with a one-screen whip per beat: a continuous family, a production line.
- Vertical scroll by grid rows: ranking, floors, depth.
- Push into one motif until it becomes the next card: zooming into a part.
- Pull back to a tiled wall of every item: the whole set at once.
- Split along a grid line: two items side by side.
- Never dissolves, 3D moves, handheld shake or depth of field.

## 7. Music

- Format is music-led; percussion is the spine.
- Marimba lead, woody plucks, a supersaw stab pad, synth bass, hand percussion (claps, shaker, woodblock) with
  a tight kick.
- 120 bpm, four-bar phrases, major key with a modal turn in the last chapter.
- The rapid runs get a double-time shaker; the final icon wall gets one bar of silence then the full band.

## 8. Sound

- A dry type tick under meta text, a short riser into each chapter change, a hit on count-up landings, a light
  metallic clank for object actions.
- Effects are rhythmic and quantised to the grid.

## 9. Signature moves

- One card, one item: the total count is announced as the hook ("all 8").
- Chapter equals colour: hue changes carry the structure.
- One verb per item: a body or prop action readable in one bar.
- Pace ladder run: a sub-family at double speed.
- Count-up slam: a big number rolls to its value exactly on the bar.
- Icon wall: every pictogram returns as a grid and turns one colour.

## 10. Pitfalls

- Faces, fingers or outlines on figures; signs have none.
- Mixing stroke icons with solid ones.
- Off-beat entrances; the rhythm is the whole effect.
- More than one action per card.
- Gradients, drop shadows or 3D tilt.

## 11. Building it

- 2D canvas or SVG; figures as a hierarchy of rounded rectangles and circles with joint rotations keyed per pose.
- A beat clock drives all timing; cards are data rows (title, meta, chapter, verb poses).
- The wall is the same figure components laid out on a grid and scaled down.
- No external assets.

## 12. Range

- Public services: every step to renew a permit.
- Event identity: every sport at a games, every stage of a festival.
- City stories: every stop on a tram line.
- Workshops and kitchens: every tool and its one use.
- Company culture: every team and the one thing it does.

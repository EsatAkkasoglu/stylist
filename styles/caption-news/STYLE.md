# Caption News

> Footage cuts on a fast beat while huge captions slam in chunk by chunk, one word on a yellow block, so a news story lands in under a minute with the sound off.

## 1. Essence

A social-feed news short: real footage, big burned-in captions, numbers on cards and the document line that
proves each number. The feeling is urgency with discipline: every fact is fast but sourced. The captions are the
spine; a viewer scrolling with sound off must still get the whole story.

It is not a broadcast bulletin (no anchor, no lower-third strap, no channel bug) and not a meme edit (no zoom
punches on faces for laughs, no reaction stickers, no random emoji). One tone: clear, quick, factual.

## 2. Materials and rendering

- Footage fills the frame; it is graded slightly cool and contrasty (lift blacks 2 %, saturation 90 %) so the
  yellow block always wins.
- Cards: flat ink panels with a 1 px lighter edge, no gradients, sliding in from the right with short speed streaks.
- Documents: a white page with a soft shadow, the key line highlighted by a yellow block drawn from its
  bounding box.
- Every frame has a live element: a rolling counter, a line drawing, a highlighter sweep, or a slow 3 % push.
- Vertical first (9:16) with a safe area; the same layers recompose to 16:9 and 1:1.

## 3. Colour

| Role | Hex |
| --- | --- |
| Caption text | #F7F5EF |
| Keyword block | #FFC21A |
| Ink (text on the block, card panels) | #0E0E0C |
| Card panel | #1A1B1E |
| Dimmed footage overlay | #000000 at 55 % |
| Source tag grey | #A7A9AD |
| Warning red, once per film at most | #E5432E |

- Yellow means "this is the word". One yellow keyword per caption; never yellow for decoration.
- Red appears only for a single loss or danger figure, if at all.

## 4. Type and on-screen text

- Caption line: Inter Tight Black, 88 px on 1080 x 1920 (verdict lines 110 px), ivory with a 20 px soft dark shadow.
- Captions are split into 2-3 chunks; each chunk slams 0.12 s after the previous one: scale 1.3 to 1 in 0.13 s with
  a back ease, opacity full in 0.04 s.
- The keyword gets a yellow block wiping left to right in 0.12 s; its text turns ink.
- A second, smaller line (Inter Tight Medium, 33 px) carries the spoken words when the big line paraphrases.
- Source tags: DM Mono 20 px, grey, all caps, in the same shot as their number.
- A caption stays at least max(1.8 s, speech + 0.6 s), and may run across two shots.

## 5. Motion

- Cuts on a 120 bpm half-beat grid: every cut on a multiple of 0.5 s.
- Footage shots 1.5-3 s; cards and documents 3-4.5 s; a comparison holds until every item has been on screen 2.5 s.
- A strong action within 0.5 s of every shot start; no frame flat for more than 1 s.
- Transitions: hard cut by default, a 1-2 frame white flash on the turn, a card sliding in with streaks (0.18 s),
  a split screen opening from its divider.
- One held breath of 2-3 s after the turn of the story.

## 6. Camera

- Slow push (3-5 % over a shot) on footage: keeps a still image alive.
- 0.3 s punch-in on the culprit, then a drawn circle: "this one".
- Push into a map region until a photo of that place grows out of its outline: from data to ground.
- Freeze frame on the question: the image stops, the music cuts.
- Split screen for two counters racing side by side.

## 7. Music

- Format is narrated; a pulse bed keeps the half-beat grid audible.
- Synth pluck hook, string pad, a saw pulse and a sub bass with a tight kit, 120 bpm, minor key.
- The bed drops to silence on the freeze-and-question and returns on the next fact.
- Keep it under the voice by 14-18 dB; let the hook breathe only in the opening hook and the outro.

## 8. Sound

- A short low hit on each big number landing, a soft bell on the verdict, a dry click on each chunk slam
  (very low, felt more than heard).
- No whooshes on cards; the streaks are visual only.
- Footage keeps 20-30 % of its natural sound under the voice for presence.

## 9. Signature moves

- Frame-four hook: a kicker line, then a giant number in a yellow block rolling to its value in 0.45 s.
- Chunk slam with one yellow keyword, readable at a glance.
- Proportion by darkness: a yellow line sweeps across the footage to a percentage, and what it passed goes grey.
- The document says it: the source sentence highlighted from its own page, the number popped beside it.
- Freeze and question: the image stops on the viewer's own question in total silence.
- Ledger split: two counters race side by side and the difference is stamped once both settle.

## 10. Pitfalls

- More than one yellow word per caption; the eye stops trusting the block.
- A number without its source tag in the same shot.
- Captions that wrap to three lines or change faster than reading speed.
- Shaky zooms and glitch effects; they read as rumour, not news.
- Stock footage that obviously does not show the place being reported.

## 11. Building it

- 2D canvas or DOM-to-video: a footage layer (video element or image sequence with a push), a card layer,
  a caption layer and a flash layer.
- Captions are driven by a timeline of chunks with times derived from the voice track.
- Document highlights use bounding boxes measured from the page image.
- Footage: the user's own clips, or CC0 clips and photos found through Openverse; check each licence.
- Needs real images or clips; drawn footage loses the newsroom truth of the look.

## 12. Range

- Report explainers: one finding from a long report in 40 seconds.
- Data shorts: one surprising percentage with its source.
- Local news: a council decision and what it changes.
- Science news: a study's claim, its sample size and its caveat.
- Nonprofit updates: what a donation actually bought.

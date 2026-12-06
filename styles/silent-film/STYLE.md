# 1920s Silent Film

> A flickering, hand-cranked black-and-white comedy plays out in deadpan poses and ornate title cards, an upright piano catching every pratfall.

## 1. Essence

A short comedy as it might have been projected a century ago: orthochromatic black and white, flicker, gate weave,
dust and scratches, actors who tell everything with their bodies, painted title cards with ornate borders, and a
lone upright piano that plays along with every event. The joke is in cause and effect, seen whole in a wide frame.
The feeling is affectionate delight.

It is not a sepia "vintage filter" on modern footage (motion must be hand-cranked and staged for the frame) and not
a horror-film found-tape look (the damage is gentle and the mood is light).

## 2. Materials and rendering

- Characters and sets as 2D cut-out or simple 3D figures rendered in greyscale, then given an ink pass: hard
  shadows, limited mid-greys, slightly crushed whites in highlights (orthochromatic: reds go dark, blues go pale).
- Print damage on every output frame: global flicker (brightness +/- 4 %, random per frame), gate weave (x and y
  offset up to 1.5 px, smooth noise at 0.8 Hz plus jitter), grain (sigma 0.04), a few dust specks (1-4 px), a
  vertical scratch that persists for 10-40 frames.
- Vignette: strong, oval, 35 % at corners, softly breathing with the flicker.
- Frame: 4:3 within 16:9, black pillars; optional rounded gate corners.
- Iris: a circular matte with a soft 4 px edge, opening or closing over 0.6-1.0 s.

## 3. Colour

| Role | Hex |
|---|---|
| Silver white | `#E8E4DA` |
| Light grey | `#B9B4A8` |
| Mid grey | `#8C877C` |
| Deep black | `#121110` |
| Day tint (optional, whole shot) | `#B89B72` |
| Night tint (optional, whole shot) | `#5D7391` |

Rules: the picture is monochrome; a tint, if used, colours a whole shot to mark day or night, never parts of it.
Title cards are white or cream lettering on black.

## 4. Type and on-screen text

- Intertitles are the subtitles: a black painted card with a deco border whose ornament follows the emotion (one
  heavy rule for a shout, a double rule with stepped corners and fans for narration, vines for tenderness).
- Faces: Playfair Display SC (OFL) for titles and shouts, Old Standard TT Italic (OFL) for narration and dialogue.
- A few words per card, three to five cards per short film, each held 2.5-3.75 s; a card never explains what the
  picture already shows. A shout's text shakes 2 px.
- Cards get the same flicker, grain and weave as the picture.

## 5. Motion

- Hand-cranked sampling: character and camera motion sampled at 16 fps (18 or more to undercrank a fast scene);
  flicker, weave and grain change every 24 fps output frame. That mix reads as projected film.
- Speed is emotion: undercrank chases and panic; return to 16 fps and a calmer print for tender moments.
- Deadpan performance: the face barely changes; the body acts (crouch before effort, held poses, a two-frame
  double take, hands on knees). Objects act too: a wobble before a fall, a slowing to rest.
- Poses are keyframed and eased; only deliberate gags snap.

## 6. Camera

- Locked-off extreme wide: cause and effect seen whole; the wait is the joke.
- Locked full shot: the premise in one frame.
- Tracking shot with foreground passing: pursuit, momentum.
- Iris in or out: a beginning or end of a thought.
- Half-open iris, held: a character glancing at the audience.
- Masked point of view (keyhole, binoculars): spying.
- Transitions: iris, fade to black, straight cuts; no dissolves within a scene, no modern whip pans.

## 7. Music

Music-led: one upright piano plays the whole film, like an accompanist in a small cinema. Hot-jazz flavoured at 120
BPM: a stride left hand (bass note on one and three, chord on two and four), a right hand that shadows every bit of
action (a run up a ladder is a rising scale, a fall is a glissando down, a near miss is a held tremolo). Sections
change with the mood: bright C major for the premise, a minor-key agitato for the chase, a slow waltz for a tender
glance, and a final cadence with a cheeky last chord on the punchline. The piano is slightly out of tune (honky-tonk
detune of a few cents) and recorded with a dull, roomy tone.

## 8. Sound

- No dialogue and almost no foley; the piano does the work.
- Projector ambience at -40 dB: a soft, steady clatter of the mechanism, a click at each reel change.
- One designed swell (a rising tremolo) may lead into the big gag; nothing else.

## 9. Signature moves

- The chain in one take: A triggers B, B leaves the frame, the audience waits, B returns and hits C.
- The near miss: a hand closes exactly where the object was a frame earlier.
- The intertitle twist: a card reframes the next shot in a few words.
- Undercranked chaos: speed and mishap rise together.
- Iris on the look: an iris stops halfway so a character can glance at the audience.

## 10. Pitfalls

- Smooth 24 fps motion: without the 16 fps sampling the period feel is lost.
- Heavy damage that hides the gag; flicker and grain should stay gentle.
- Talking faces or lip movement meant to be read; the body tells the story.
- Modern camera moves, depth of field, or colour grading.
- Imitating a famous silent comedian's costume, face or persona; invent the characters.

## 11. Building it

- 2D canvas cut-out puppets (or three.js with a toon greyscale material), animated with keyframes on a 16 fps
  clock, composited at 24 fps through a film shader (flicker, weave, grain, dust, scratch, vignette, iris).
- Title cards drawn on canvas: border ornaments as vector paths, text set in the period faces.
- Piano score written note by note on the same event timeline as the gags.
- CC0: Freesound CC0 projector loop; ambientCG paper texture for title card grounds.

## 12. Range

- Comedy short: a tiny domestic disaster told in one wide take.
- Retro brand film: a product saving the day in a slapstick chain reaction.
- Event opener: a period-style "coming attractions" card for a festival.
- Silent storytelling for language-free audiences: a lesson told only in action and three cards.

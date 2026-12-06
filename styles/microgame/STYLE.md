# Microgame Frenzy

> A game-show stage throws the viewer into a run of three-second games, each drawn in a different medium, faster every round.

## 1. Essence

A rapid-fire run of tiny games on a toy game-show stage. A one-word command slams in, a three-second game plays in
its own art medium (crayon, cut paper, pixel, clay), a check or a cross is stamped, and the stage speeds up.
The feeling is giddy pressure: you laugh because you can barely keep up.
It is not a straight game trailer with gameplay capture, and not a montage of random styles with no rules. The stage,
the timer, the lives and the command word are constant; only the medium of each game changes.

## 2. Materials and rendering

- Home stage: a frontal toy-theatre set with a big rounded screen frame in the centre, a scoreboard top-left, lives top-right, and a host figure at the side; flat colours with a 4 px ink outline and a hard 6 px offset shadow.
- Inside the screen, each game has its own medium, drawn in code:
  - crayon: waxy strokes with paper-tooth breaks (noise mask along the stroke), hatch fills;
  - cut paper: flat shapes with a 1 px lighter edge and soft drop shadow, slightly rotated;
  - pixel: 4x nearest-neighbour upscale of a 160x90 buffer, 8-colour palette;
  - clay: soft blobby shapes with a fake normal-map highlight and thumbprint noise.
- Timer: a fuse along the screen bottom with one knot per beat; a spark (bright core, 6 particles) passes each knot on the beat.
- Lives: chunky heart tokens that crack and fall when lost; the last one blinks at 4 Hz.
- No motion blur; stepped motion is part of the look.

## 3. Colour

- `#2B2D42` stage ink (outline, shadow, type stroke)
- `#FFF4E0` stage cream (home background)
- `#EF476F` show pink (command bursts, lives)
- `#FFD166` marquee yellow (timer spark, scoreboard)
- `#06D6A0` pass green (check stamps)
- `#118AB2` stage blue (curtain, floor)
- Rule: the home stage always uses this palette; each game medium brings its own small palette inside the screen, and nothing from a game leaks onto the stage except in the boss round.

## 4. Type and on-screen text

- The command word is the subtitle: Titan One, white with a 6 px ink outline, a pink drop and a starburst behind, skewed 4-6 degrees.
- It slams in over 3 frames (overshoot then settle), holds, then shrinks into a corner tag before the first action so it never covers the result.
- One-off banners (SPEED UP!, BOSS!) fly out of frame instead of tagging, so tags never pile up.
- Host lines: a rounded cream card with ink outline and hard shadow, Lilita One about 50 px, a small speaker icon, above the timer. Hold at least max(1.8 s, speech + 0.6 s).
- Text inside a game uses that medium's own lettering.
- The command word appears once in the subtitle file, never burned twice.

## 5. Motion

- The frame rate is a ladder: characters step at 8 fps in round one, on twos in round two, on ones at the climax. Camera, transitions and the timer spark always run on ones.
- Five things speed up together at SPEED UP: tempo, game length, stage dwell, command hold, character frame rate.
- Push into the screen to start a game in about 0.25 s; shrink back to the stage in about 0.33 s with a check or cross stamp.
- Camera moves 4-8 frames, snap-settle; no fades, no blank frames.
- Instant replay: the timer freezes, the game replays at half speed with a REPLAY tag.

## 6. Camera

- Start inside a game with the command already slamming: the rules explain themselves.
- Pull back out of the screen to reveal the stage: this was one game on a show.
- Locked frontal home frame: the constant; only the scoreboard changes.
- Slot reels: the stage splits into spinning strips of earlier games, stopping one per beat, for a speed-up.
- Extreme insert on the trigger prop, on the downbeat.
- Lights cut to one top spot, frame unchanged: the last life.
- Tile flip: last frames of earlier games flip into pieces of a new frame, for the boss.
- Snap back to wide on one beat for the release; split screen for rivals or before/after.

## 7. Music

- Promo format: a groove carries the film; the host speaks in short lines.
- City-pop groove starting at 112 bpm in E-flat major, stepping to 124 and 136 at each SPEED UP: staccato trumpet stabs as lead, square-wave counter line, electric piano chords, electric bass with octave pops, tight synth drums.
- Each game medium adds one colour instrument on top for its three seconds (kazoo-like square for pixel, marimba for clay, pizzicato for cut paper).
- The beat drops out to a single spark tick for the last-life moment, then the full band hits on the boss round's first downbeat.

## 8. Sound

- Hits (IMPACT/HIT) for command slams and stamps, -12 dB.
- Crayon scribbles (FOLEY/PAPER) inside crayon games.
- Beeps (DESIGNED/ALERT) for timer knots in the final two seconds and the life lost.
- Typewriter clicks (UI/CLICK) for the scoreboard counting.
- Every game ends on a short pass or fail sting from the band, not a library effect.

## 9. Signature moves

- Style switch per game: each task drawn in the medium that suits it.
- Command word: one verb is script, subtitle and downbeat at once.
- Lives as UI: 3, 2, 1 blinking tells the tension without words.
- SPEED UP: everything steps up together.
- Failure becomes the solution: the material of an earlier failure returns as the answer in the final game.
- Boss mixes the rules: the final game is built from pieces of earlier media.

## 10. Pitfalls

- Copying the look, sounds or characters of an existing game series; invent the host, stage and games.
- Command text covering the action.
- Games longer than about 4 s; the frenzy dies.
- Smooth tweened characters at the start: the ladder needs room to climb.
- Speeding up only the music while the visuals stay the same.
- Text that fades; everything slams, stamps or flies.

## 11. Building it

- 2D canvas: a stage scene and a set of game scenes, each rendered to an offscreen canvas and composited into the screen frame.
- Each game is a small module with draw(t, medium) and a pass/fail result; the stage controller sequences them on the beat grid.
- Medium renderers as shared helpers (crayon stroke, paper shape, pixel buffer, clay blob).
- Frame-rate ladder by quantising character time: tq = floor(t * fps) / fps.
- No external assets.

## 12. Range

- Game trailer: a real game's mechanics as microgames.
- Onboarding: five steps of an app, each a microgame.
- A nurse's shift or a chef's dinner rush, SPEED UP at peak time.
- Driving test retries as lives.
- Festival closing night as the boss round.

Demo film, "Three Lives Before Nine" (promo, 34 s): a courier's morning. WAKE! (crayon alarm clock, pass). BREW! (cut
paper kettle; she spills the coffee: fail, a life cracks). CATCH! (pixel bus, pass). SPEED UP! RUN! (clay stairs, pass,
then a fall: one life left, blinking). Slot reels, spotlight, BOSS! Tile flip: a corridor of identical doors built from earlier
games; the brown coffee stain from round two marks the right one. DELIVER! Pass. Snap back to wide: 8:59 on the clock.

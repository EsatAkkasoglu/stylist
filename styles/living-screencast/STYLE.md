# Mascot Screencast

> A real app screen is recorded in one smooth take while a small pixel mascot hops along the interface, riding the cursor and pointing at what matters.

## 1. Essence

A product tutorial in one continuous screen recording, made friendly by a tiny pixel character who lives inside
the interface. The mascot reacts to what happens: it rides a progress bar, jumps onto a button, looks at the result.
The feeling is "this is easy, and somebody is with you". The app stays honest and readable; the mascot only points.

It is not a cartoon with a fake UI (the interface is real and legible) and not a dry recorded demo (the camera
moves with intent and the mascot gives it a heartbeat).

## 2. Materials and rendering

- The app: crisp, pixel-true UI at the product's own design (or a clean invented one), on a soft desktop
  background with a gentle shadow under the window (24 px blur, 18 % alpha).
- The mascot: a pixel sprite on a 16 x 16 or 24 x 24 grid, rendered with nearest-neighbour scaling at an integer
  scale, 2-3 colours plus outline. Its position snaps to its own pixel grid.
- The cursor: the system arrow drawn as vector, smoothed paths, a small ring pulse on click.
- Overlays: a chapter pill (01-04), a keystroke display, frosted caption pills (background blur 16 px, white at
  70 %), an optional time-lapse tag. Nothing else sits over the screen.

## 3. Colour

| Role | Hex |
| --- | --- |
| Desktop background | #E9ECF5 |
| App surface | #FFFFFF |
| App ink | #1E2230 |
| Product accent | #5B5BF0 |
| Mascot body | #FF8A3D |
| Mascot outline | #2A1A12 |
| Success | #2DBE7E |
| Dark mode surface | #14161F |

- The product's colours rule the screen; the mascot is the one warm complement so it is always findable.
- Dark mode is a story event, not a default.

## 4. Type and on-screen text

- UI text follows the product, or Inter for an invented app, and DM Mono for code or shortcuts.
- Captions: a frosted pill at the bottom, Inter Medium 28-32 px, ink colour, never over the element being
  discussed and never under the mascot; held at least max(1.8 s, speech + 0.6 s).
- Keystrokes appear as rounded key caps (DM Mono 22 px) at the bottom left, fading after 0.8 s.
- A title, if any, is part of the UI: an empty-state heading, a window title, a notification.

## 5. Motion

- 30 fps; UI on ones; the mascot's position stepped to its pixel grid.
- Mascot acting: anticipation crouch (3 frames), stretch on take-off, tucked legs in the air, landing squash with a
  damped bounce and a two-pixel dust puff.
- Idle: a one-pixel breathing squash on the beat, irregular blinks every 2-5 s.
- Eyes carry the acting: they look at whatever matters next, a beat before the cursor gets there.
- Cursor paths are spring-eased curves; the cursor never teleports.
- What never moves: the window frame during a chapter; layout shifts only when the app itself changes.

## 6. Camera

- A recording-software camera: one continuous take inside the screen, zoom never below 1.
- Push in to the cursor or caret: this is where it happens.
- Slow drift at rest: the app is alive while we listen.
- Whip pan between panes with blur: cause here, effect there.
- Push in with a vignette freeze: the one promise to remember.
- Pull back to the full window: the whole workflow.
- Transitions: chapter pill wipes, a pixel wipe, a circular reveal for theme changes; never dissolves.

## 7. Music

- Format is narrated; a light pop bed under the voice.
- Two resolutions: a hi-fi band is the world (piano, electric bass, light kit, glockenspiel lead) and a square-wave
  chiptune voice is the mascot; they trade phrases and merge at the end.
- 104-112 bpm, major key, bright and unhurried.
- Drop to the square voice alone when the mascot does something on its own; full band for the success moment.

## 8. Sound

- Keyboard taps under typing, soft UI clicks on cursor clicks, a chime for a completed action, a camera
  shutter for a capture.
- The mascot has tiny pitched blips for jumps and landings, mixed low.
- All effects 10-14 dB under the voice.

## 9. Signature moves

- Match-cut origin: the mascot is born from something already in the UI and climbs out, leaving an outline.
- Moving floor: the mascot rides a caret, a sent message or a progress bar.
- Time-lapse with a tag: long work runs at 4x with a flashing tag while the mascot naps.
- Spotlight freeze: push in and vignette the one badge that holds the promise.
- The film changes state: a toggle's effect escapes the preview and takes over the whole film.
- Karaoke hops: the mascot hops from word to word of a slogan as it is spoken.

## 10. Pitfalls

- A fake, unreadable UI; the product must be legible at every zoom.
- The mascot covering the element being explained.
- Anti-aliased, smoothly scaled pixel sprites; keep them crisp.
- Constant zooming; rest the camera when the narration explains.
- Copying a real platform's system UI or icons for an invented app.

## 11. Building it

- DOM rendered to video, or a 2D canvas that draws a recorded screen texture (or a live HTML app) with a camera
  transform (scale and translate only).
- The mascot is a sprite sheet animated by a small state machine (idle, walk, jump, land, look, cheer) placed in
  screen coordinates mapped from UI elements.
- Cursor paths are generated from target element rectangles with spring easing.
- Assets: the user's app or a recording of it; pixel sprite drawn by hand on a grid in code.

## 12. Range

- Product tutorials: one task from start to finish.
- Feature launches: the new button, what it does, the result.
- Onboarding: the first three things to do.
- Changelogs: four improvements in four short chapters.
- Developer tools: a command typed, a result explained.

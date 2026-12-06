# CRT ASCII Terminal

> A curved glass tube glows green in a dark room, and every picture, face and word is built from typed characters that flicker, scroll and burn in.

## 1. Essence
The whole film lives on one phosphor screen: an 80-column character grid where text is the only paint.
Images are made of glyphs sorted by density, so a face is a cloud of `@#%*+=-:.` and a storm is a scrolling log.
The feeling is patient machine time: a lone operator at night, a cursor that waits, a message that finally answers.
It is not a modern hacker-movie overlay (no neon cyan HUD, no 3D code rain falling through space), and it is not
a pixel-art game (no sprites, no colour palette swaps; the cell grid is fixed and every mark is a character).

## 2. Materials and rendering
- Character grid: 80 x 25 cells at 16:9 (cell aspect 1:2); 40 x 25 for 9:16; 50 x 25 for 1:1. Never off-grid text.
- Render glyphs to an offscreen canvas at native cell size, then post-process in one fragment shader pass:
  - barrel distortion k = 0.08 to 0.12 with rounded-corner vignette (corner radius 6 percent of height);
  - horizontal scanlines: multiply rows by 0.82 every other device line, 0.92 on 9:16 phones;
  - phosphor bloom: two-pass Gaussian blur (radius 3 px and 9 px) added at 0.35 and 0.18;
  - persistence: blend the previous frame at 0.55 so moving text leaves a green comet tail for about 4 frames;
  - shadow mask: faint RGB triad at 3 px pitch, opacity 0.06; noise grain 0.03, re-rolled every frame;
  - slow roll bar: a 12 percent tall band of +6 percent brightness drifting down once every 7 s.
- Image-to-glyph: luminance to a 10-step ramp ` .:-=+*#%@`; edges optionally use `/ \ | _` by Sobel direction.
- Beyond the glass (optional final shot): a dark bezel of warm grey plastic, flat-shaded, lit only by the screen.

## 3. Colour
| Role | Hex | Use |
|---|---|---|
| Tube black | #0A0F0A | screen background, never pure black |
| Phosphor | #33FF66 | main text |
| Phosphor dim | #1F8F3E | older lines, low ramp steps |
| Burn-in | #0F2A16 | ghost of the last static screen |
| Hot white | #D9FFE3 | cursor, a highlighted word, bloom core |
| Amber alt | #FFB000 | one alternate tube per film only (a second terminal) |
| Bezel | #3A3A36 | the plastic casing in the pull-back |
Rules: one phosphor colour per screen. Brightness, not hue, carries emphasis. Amber appears only as a second machine.

## 4. Type and on-screen text
- Screen text: VT323 (OFL) at exactly one cell size; Source Code Pro for crisp 1:1 thumbnails.
- All on-screen story text is typed into the grid at 28 to 40 characters per second, with a block cursor `_`
  blinking at 530 ms on, 530 ms off.
- Subtitles for any voice sit inside the grid on rows 23 to 24, prefixed `> `, in phosphor dim, never a separate overlay.
- Prompts and timestamps use a fixed log format: `2026-11-30 03:12:07  LINE 7  OK`.
- Upper case for system lines, sentence case for human lines: that difference alone tells the viewer who speaks.

## 5. Motion
- Motion is stepped to the grid: text moves one row or one column at a time, never sub-cell.
- Scroll speed: 6 to 12 rows per second for a feed, 1 row per beat for a solemn list.
- Typing has human jitter (each character 20 to 45 ms) unless the machine types: then a steady 25 ms.
- Hard redraw: clear in 2 frames, a 4 frame black with burn-in ghost, then the new screen in one frame.
- Glyph images "develop" by ramp steps: every cell climbs from space to its final character over 10 to 14 frames.
- What never moves: the bezel, the cell grid, the scanlines. The world feels like 30 fps with persistence blur.

## 6. Camera
- Static 80-column frame: procedure, waiting, a queue or countdown.
- Push in (cells grow, grid crop tightens): one line of dialogue, a name, a decision.
- Pull out (cells shrink, 80 becomes 240 columns): a title becomes line 1 of a long list.
- Push into a single glyph until it fills the frame and reveals it is made of smaller glyphs: hidden depth.
- Scroll of the buffer: accumulation, years passing.
- Power off: the image collapses to a horizontal line, then a dot, over 9 frames; degauss wobble on power on.
- Final pull back off the glass into the dark room, so the screen becomes an object.
Camera moves take 8 to 12 frames with an accelerating exit; holds do the emotional work.

## 7. Music
Music-led or narrated; the score is analog synth and leaves room. Tempo 84 to 96 BPM, minor key (A minor or D minor).
- Lead: square wave melody, short and rare. Pad: soft string-machine chords with slow attack (1.2 s).
- Pulse: detuned saw arpeggio in sixteenths, filtered low, opening as the story turns. Bass: round synth bass.
- No piano, no orchestral strings. No drums, or at most a muted kick on the turn.
- Silence is an instrument: drop to room tone and the tube hum for the line that matters.

## 8. Sound
- Constant bed: a 15.7 kHz tube whine at very low level (-42 LUFS, high-passed) and a room tone.
- Keyboard: individual mechanical key clicks for human typing; none for machine output, which is silent.
- Thump: a low relay thump on power on and on hard redraws (-18 dB peak). A rising drone under the reveal.
- Sit sound effects under the music by 6 dB; the voice, if any, on top at -16 LUFS.

## 9. Signature moves
1. A photograph or face assembles from density characters, cell by cell, like it is being printed by light.
2. The push into one glyph that turns out to be made of a thousand log lines.
3. A long scroll where decades pass as timestamps, then the scroll stops on one line.
4. Burn-in: the ghost of the last screen stays visible under the next, like memory.
5. Power-off collapse to a single bright dot that lingers for a full second.

## 10. Pitfalls
- Text that slides smoothly between rows: it must snap to the grid.
- Rainbow or cyan colours, or many colours at once.
- Glow so strong the characters become unreadable mush; keep the core glyph sharp under the bloom.
- Fonts with proportional spacing or anti-aliased "modern" UI look.
- Fake technobabble walls of text; every visible line should be readable and mean something.

## 11. Building it
- 2D canvas for the glyph buffer (a 2D array of `{char, brightness, age}`) plus a WebGL quad for the CRT shader.
- Scene structure: a timeline of screen states (type, scroll, redraw, develop-image, zoom) applied to the buffer.
- Image to ASCII: draw the source (procedural shape or a user image) to a tiny canvas at grid size, read luminance,
  map to the ramp. Faces and objects can be drawn procedurally with signed-distance shapes.
- Zoom into a glyph: render that cell's character as a mask, then fill the mask with a second, finer buffer.
- No external assets needed; VT323 (OFL), self-hosted.

## 12. Range
- Developer tool launch: a command typed, a build log scrolling, the result as an ASCII logo.
- Sci-fi short: a message from a derelict station decoded line by line.
- Changelog or year-in-review: commits scroll as a timeline of a team's year.
- Data story: a census as a list that pulls out to thousands of rows.
- Music visual: a song's lyrics typed in time, the waveform drawn in characters.

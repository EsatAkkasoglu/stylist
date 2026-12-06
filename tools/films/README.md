# Sample films made in code (tools/films)

The AstroCom Stylist sample films are written as code (a 2D canvas, WebGL or three.js scene drawn frame by frame),
narrated in English with the owner's cloned voices, subtitled in English and Turkish, and encoded the same way as
the site's other films. One film is one folder:

```
films/<slug>/
  film.json        {"slug", "title", "lang": "en", "v": 1, "poster_sec": 3}   raise "v" every time the film is replaced
                   + "endcard": {"start": s} (the signature, below), "format": "narrated" | "music-led",
                   "holds": [[a, b]] deliberate quiet stretches, "accents": [t] deliberate hits (both read by gate.py),
                   "title_at": s  when the title is fully on screen before the end card (optional; else gate.py reads beats.md)
  brief.json       from the MCP's build_brief (style, topic, rules)
  beats.md         the beat sheet, written before any engine code
  script.json      {"lines": [{"id", "start", "speaker", "en", "tr"}]}  or "captions" for a music-only film
  web/index.html   the engine (page contract below)
  music/           music.wav + music_report.json (kit/audio/score.py)
  sfx/cues.json    SFX cue sheet for kit/audio/mix_pro.py ("file" cues from search_sfx)
  CREDITS          every third-party source and its licence (CC0 / public domain only)
  render/ tts/ build/   made by the tools (git-ignored)
```

## Recipe (voice first)

The picture is timed to ONE continuous narration take, never the voice squeezed into a picture made first.

| step | command | check |
|---|---|---|
| 1 brief | MCP `build_brief` (style + topic) → `brief.json` | the style's rules are in it |
| 2 beats | write `beats.md`, second by second: a character with a visible want in the first 3 s, the obstacle, a reversal, the payoff, then the end card; a visible change at least every 3 s | every second has a line; the story ends by 40 s |
| 3 story | write `script.json`: `en` lines (numbers as words, names easy to say, <= 95 words in all), `tr` subtitles, rough `start`s | read aloud it fits |
| 4 voice | narrated/promo films only: `python tools/films/el_ledger.py text films/<slug>` reserves the ONE ElevenLabs generation (owner's voice, eleven_v4, `generations_count: 1`) → generate → `el_ledger.py start` → poll → `el_ledger.py fetch` → `tts_el/take.mp3`. Never twice: a flawed take is fixed in the cut or the subtitles | ledger state `done` |
| 5 place | `$QWEN_PY tools/films/voice_take.py films/<slug> films/<slug>/tts_el/take.mp3 --at 0.4 [--gap id=s] [--dur s]` (one uniform `atempo` <= 1.12 on the take first only if it drags) | prints every line's start/end; `tts/timings.json` |
| 6 engine | `web/index.html` (contract below), every beat timed to `tts/timings.json` / `tts/words.json`; all assets inside `web/` | `window.frames` = duration × fps |
| 7 render | `python tools/films/render_on.py films/<slug>`: the laptop if it is free and reachable, else this PC; one render per machine | `render/master.mp4`; look at frames |
| 8 music | `python kit/audio/score.py plan.json films/<slug>/music` (sections on the voice's beats, breathing in its pauses) | the report's critique is empty |
| 9 sfx | `sfx/cues.json`: one cue per visual event, the designed end hit under the end card | >= 1 cue per 6 s, one in the last 3 s, <= 2 in any 10 s; never whooshes |
| 10 subs | `python tools/films/subs.py films/<slug>` | `out/<slug>.en.vtt`, `out/<slug>.tr.vtt` |
| 11 mux | `python tools/films/mux.py films/<slug>` | 720p web film at −16 LUFS |
| 12 gate | `python tools/films/gate.py films/<slug>` | verdict PASS; look at `build/endcard.jpg` |
| 13 manifest | merged once at the end from `out/*.json` into `site/src/data/previews.json` | the card plays |

`QWEN_PY` = `my-remotion-project/scripts/tts_test/.venv_qwen/Scripts/python.exe` (qwen_tts, CUDA torch, faster-whisper).
Subtitles come after the voice because their times are where the narration actually landed (`tts/timings.json`);
mux comes after the subtitles because the manifest item lists the subtitle files it finds.

Note: `tools/previews/manifest.py` rewrites `previews.json` from the legacy films only; running it drops these items
(`lang`, `v`, `subs: ["en", "tr"]`). Merge the `out/*.json` items again afterwards.
The master is tagged limited-range BT.709 (render.mjs converts the browser's full-range BT.601 frames).

## The gate (gate.py)

`python tools/films/gate.py films/<slug> [out dir]` measures what ships (`out/<slug>.mp4`, `render/master.mp4`,
`render/frames/`) and prints PASS / FAIL / WARN per check; any FAIL exits 1 and the film does not ship.
`python tools/films/gate.py --self-test` checks the slam, fall, accent and title logic on synthetic numbers.

| check | passes when |
|---|---|
| sfx cues | `sfx/cues.json` has at least one cue per 6 s and one in the last 3 s, and `build/mix_report.json` shows that end cue placed |
| sfx audible | for every cue time in `sfx/cues.json`: the loudest 20 ms RMS window of `build/sfx_bus.wav` in -0.05..+0.6 s around it, against the rest of the mix in that same 20 ms (`build/music_ducked.wav`, or `music/music.wav` at the report's `music_gain_db`, plus `tts/voice.wav`): WARN under -3 dB, FAIL under -8 dB; the `"final": true` cue (else the last) must be >= +2 dB; a cue missing from `mix_report.json` (dropped) is a FAIL; WARN and skipped if the stems are missing |
| loudness | web mp4 at -16 +-0.5 LUFS integrated, true peak <= -1 dBTP |
| silence | at most 0.3 s of silence at the very end; no 0.25 s window under -60 dB outside `holds` |
| rms steps | no 0.25 s window-to-window change over 8 dB in the final mix (windows where `tts/voice.wav` speaks are left out: a word onset is not a jump) nor in `build/music_ducked.wav` (a hard duck shows there), except at `accents` (a hold never excuses its edges: fade in and out of it) |
| slam after breath | no rise over 12 dB from one 0.25 s window to the next (windows slid every 50 ms) in the web mp4 when any window in the 1.5 s before sits under -32 dB: the breath-then-slam. `accents` never excuse it; a rise into a window where the voice speaks is left out (a narrated bed sits near -38 dB between lines, so every word onset would trip it) |
| duck depth | while the voice speaks, `build/music_ducked.wav` sits at most 14 dB under `music/music.wav` beyond the static staging (`music_gain_db`); no voice is a PASS; a voice without the stems is a WARN |
| score falls | WARN for every fall over 6 dB per 0.25 s (slid every 50 ms) in `music/music.wav`, under speech too, unless the landing window starts inside a hold; the last 0.5 s (the ring-out) is left out |
| title time | a title shown before the end card is up >= 1.5 s before `endcard.start`: from `film.json` `"title_at"`, else the last `beats.md` table row naming the title (its first number); a title only on the card passes; WARN if neither says |
| static picture | no stretch over 3 s of the story (before the end card) where the picture 1 s later barely differs (mean change < 2 on 64x36 grey) |
| end card | `endcard.start` set, the last frame differs from the story, poster and hover loop end before it; its frame is copied to `build/endcard.jpg` |
| frames | every `render/frames/*.jpg` is a whole JPEG (SOI/EOI), in sequence, as many as the master has |
| duration | story <= 40 s, end card 3-4 s |
| captions | the end-card signature is in no subtitle or script line (FAIL); the on-screen title is not repeated in the English captions (WARN) |

## Sample-film signature

Only for AstroCom's own sample films in this folder. Never put it in `styles/`, `guides/` or `build_brief`: users' films
carry no signature.

- The last 3-4 s of every sample film are an end card reading "by Esat Akkaşoğlu", drawn in that film's own style (its
  palette, texture, motion and fonts), replacing any old outro. `film.json` `"endcard": {"start": <s>}` says where it starts.
- Its font must contain ş and ğ (and Ş, Ğ if the card is upper case). Check the glyph, do not trust the font name: the
  pilots' Cinzel and Cormorant woff2 files are subsets without them. Fall back to a font of the same character that has them.
  `python -c "import sys;from fontTools.ttLib import TTFont;c=TTFont(sys.argv[1]).getBestCmap();print(all(ord(x) in c for x in 'şğŞĞ'))" <font>`
- The music rings under it (its last chord decays; no cut, no silence) and one designed end SFX lands on it: a hit, a
  ring or a bell in the film's world, its cue in `sfx/cues.json` and its time in `film.json` `"accents"`. It starts in
  the last 3 s (on a 4 s card, not on the card's first frame) and rings out before the end: at most 0.3 s of silence after it.
- It is not spoken and not subtitled.
- `poster_sec` and the hover loop (`poster_sec - 2` to `+ 4`) stay before it.

## Page contract (render.mjs)

- Read `w`, `h`, `fps` (and anything you pass with `--query k=v`) from `location.search`; draw into `<canvas id="c">` of that size.
- `window.frames` = the film's frame count; `window.renderFrame(f)` draws frame `f` from scratch (no state carried
  between frames, so `--frames` and `--resume` give the same pictures); it may return a promise (texture loads).
- `window.ready = true` when loaded, or `window.err = <error>`.
- The canvas is read right after `renderFrame` in the same call, so WebGL works without `preserveDrawingBuffer`.
  WebGL always runs on SwiftShader (CPU), so every machine renders the same pixels; heavy scenes are slower for it.
- Served paths: the web folder at `/`, `site/node_modules` at `/node_modules/` (import map
  `"three": "/node_modules/three/build/three.module.js", "three/addons/": "/node_modules/three/examples/jsm/"` for
  GLTFLoader, RGBELoader ...), and `%STYLIST_ASSETS%` at `/assets/` for large models,
  HDRIs and textures kept outside the repo (default `C:\Users\<you>\stylist-assets`).

## Voices and the GPU

`en_tts.py` clones the owner's references (`TTS_REFS`, default `my-remotion-project/scripts/tts_test/refs`): `esat`,
`michael` and every guest in `shorts/voices.json`. The owner holds the rights; the references stay out of git. Any line
Whisper does not hear as written is generated again with a new seed, three rounds at most; `tts/report.json` keeps
each result. The models load one at a time inside `%STYLIST_ASSETS%\gpu.lock` (a directory: `mkdir` is the lock, any
GPU tool may share it); a lock whose owner process is gone, or untouched for an hour, is broken automatically.

## Assets and licences

Only CC0, public-domain or our own material. Poly Haven (HDRIs, textures, models) is CC0. Most Sketchfab and GrabCAD
models are not: use one only when its page says CC0 / public domain, and record it. Write every source, its author and
licence in the film's `CREDITS`; it becomes the "Filmin kaynakları" text on the site. SFX from `sfx_library/` are CC0
(authors listed in its catalogue).

## Self-check

`python tools/films/gate.py films/<slug>` is the per-film gate (above); this is the pipeline's own check.


`python tools/films/test_films.py [--tts]`: unit checks (subtitle cutting, the English matcher, placement, the GPU
lock), then the 3 s example film (`example/`, a three.js cube, ours) end to end: render, a 2D-canvas smoke render,
music + one SFX, subs, mux. `--tts` also voices its line on the GPU.

## Gotchas

- Python on Windows writes CRLF and backslash paths: lists fed to bash must be LF with forward slashes.
- Git Bash rewrites arguments that start with `/`: prefix `MSYS_NO_PATHCONV=1`.
- "Paging file too small" (os error 1455) while loading a model means other jobs hold the memory: en_tts waits and retries.
- faster-whisper's own audio decoder fails on the `.venv_qwen` PyAV; en_tts decodes with ffmpeg.

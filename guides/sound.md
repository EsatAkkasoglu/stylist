# Sound: voice, SFX, ducking, loudness

You can't hear. Pick sounds by the numbers `search_sfx` returns, place them by frame, and check the result with your eyes (waveform + frames). Tools that already do part of this: kit `audio/sfx_synth.py` (procedural effects, `get_kit`), a TTS of your choice checked with speech recognition (e.g. Whisper), and ffmpeg's two-pass `loudnorm` for the master (−14 LUFS, true peak ≤ −1 dBTP). Use them; this guide adds what they don't.

## Order

1. **Voice first, in one take.** Write the whole narration as one flowing text (~2.5–3 words/s, short sentences that lead into each other), generate it as **one take** with any TTS, and check it with Whisper. Never generate line by line and never redo single lines: separate takes change pitch, pace and room from line to line and the narration sounds stitched. A misread word means a new take of the whole text. Place it with kit `audio/voice_take.py` (`python voice_take.py <film> take.wav [--at 0.4] [--gap l5=0.6]`): it matches the script lines to Whisper's word times and writes `tts/voice.wav`, `timings.json`, `words.json`; `--gap` opens a held beat in the silence between two sentences. Whisper is an optional dependency (`pip install faster-whisper`).
2. **The picture follows the voice.** Time the beats to the voice's word times (`words.json`); never stretch or squeeze the voice into a picture made first. At most one uniform tempo change for the whole take (ffmpeg `atempo`, 0.95–1.05), never per line. On-screen type or emphasis lands **0–2 frames before** its word.
2b. **A character who speaks gets lip sync from the same take.** Run Rhubarb Lip Sync (github.com/DanielSWolf/rhubarb-lip-sync, MIT; official release zip, ask before downloading it; only its timing data goes into the film) on the placed voice with the script text as the dialog file: `rhubarb -f json --extendedShapes GHX -d dialog.txt -o visemes.json tts/voice.wav`. It writes mouth cues X (rest), A (M/B/P closed), B, C, D (wide), E (rounded), F (OO/W pucker), G (F/V), H (L). Drive the mouth from those shapes, not from loudness: lead each shape by 1 frame, ease over 2 frames, merge shapes shorter than 2 frames into the nearer one by openness, keep A closures at least 2 frames. On a parameter puppet (Iki) map each shape to mouth open + mouth form (e.g. A 0/0, B 0.22/+0.1, C 0.5/0, D 0.85/0, E 0.45/−0.7, F 0.2/−1, G 0.12/+0.15, H 0.35/0) and add the voice envelope only as a small gain on top. Acted beats override it (a "whoa" is a round O whatever Rhubarb says). Narrators off screen need none of this.
3. `cue_sheet.json`: one entry per visual event → `{t_ms, frame, role, want, level_db}`.
4. For each cue call `search_sfx` (role + brightness + onset + max_ms). Pass the ids you already placed in `exclude_ids` when you want a different take.
5. Nothing fits, or you need an exact length (a riser that lasts exactly 18 frames): synthesize with kit `audio/sfx_synth.py` instead (`get_kit audio/sfx_synth.py`, save it next to `mix_pro.py`). Effects: thump, click, tick, pop, chime, bell, riser (tonal, no noise), impact, paper_rustle, page_turn, pen_scratch, typewriter_key, mechanical_clunk, glass_tink, water_drop, footstep, door_knock, heartbeat, camera_shutter, coin, sparkle, and beds wind_bed, rain_bed, crowd_bed. Each is `fn(v=1.0, ...)` → 48 kHz mono float; `d` (seconds) gives an exact length, `seed` a different take. Cue: `{"t": 4.0, "role": "DESIGNED/RISER", "synth": "riser", "args": {"d": 0.75}}` (a riser starts at `t` = reveal time − `d`, so this one ends on a reveal at 4.75 s).
6. Mix (below), then mux: pass 1 `ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null -`, pass 2 `ffmpeg -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1:LRA=11:measured_I=<I>:measured_TP=<TP>:measured_LRA=<LRA>:measured_thresh=<thresh>:linear=true -ar 48000 -c:a aac -b:a 192k film.mp4`. Normalise only here, once.

The kit does steps 1, 2, 6 and the checks for you (`get_kit`, save into the project's `tools/`): `audio/voice_take.py` (one take → placed voice + word times), `audio/beats.py` (words.json → frames with lead), `audio/mix_pro.py` (cue sheet → frame-locked, varied, levelled SFX bus + music ducked under voice → `mix.wav`; a `"synth"` cue uses `audio/sfx_synth.py`), `audio/verify_mix.py` (waveform with cue lines + before/after frames), `audio/listen.py` (librosa, since you can't hear: `music` = tempo, beat grid, key over time, sections, falls; `sfx` = onsets, brightness, decay, noise floor, pitch of candidate takes; `cues` = the key at each cue for `tune_to` and the nearest beat; `tail` = a hall ring-out where the score stops harder than 5 dB per 0.25 s, notes untouched), `gates/film_gate.py` (the finished film: cues audible, loudness, silences, steps, duck depth, static picture, frames). Everything below is what those scripts do, for when you need to do it by hand.

## Picking by character

| Scene says | role | brightness | onset | length |
|---|---|---|---|---|
| soft UI tap, card select | UI/CLICK | warm | sharp | < 150 ms |
| hard, metallic, mechanical | UI/CLICK or FOLEY/MECHANICAL | bright | sharp | short |
| build-up before a reveal | DESIGNED/RISER | any | swell | ends on the reveal frame |
| big reveal, logo slam | IMPACT/HIT | dark/sub | sharp | 300–1500 ms |
| success, reward, CTA | DESIGNED/CHIME | bright | sharp | < 1 s |
| page turn, paper | FOLEY/PAPER | warm | soft | — |

`brightness` comes from spectral centroid (dark/sub < 1.2 kHz < warm < 3 kHz < bright). `onset` from attack time (sharp < 20 ms < soft < 150 ms < swell).

## Placement (frame-locked)

- `delay_ms = frame / fps * 1000` → `adelay=delay_ms|delay_ms`.
- UI clicks: on the press frame, or **1 frame early**.
- **No whooshes, ever.** No whoosh, swoosh, swish, air dive ("thin air thickening as the camera comes down") or tape/ribbon pull, for camera moves, cards, wipes or anything else. They mask the narrator and read as cheap. A camera move with no physical event is silent. The library has no WHOOSH/SWISH role any more, and `mix_pro.py` skips such cues.
- **Few sounds.** At most 2 one-shots in any 10 s (mix_pro enforces it, loudest role kept). One sound per visual event that matters, not per animation.
- Big reveal: leave **3–8 frames of silence** right before the impact.
- 3–4 sound families per film (clicks, paper, one chime, one main impact). Never the same file twice in a row. Each trigger: rate ×0.96–1.04 and gain ±2 dB: `aresample=48000,asetrate=48000*1.03,aresample=48000,volume=1.5dB`. The first `aresample` matters: most library files are 44.1 kHz, and `asetrate=48000*…` on them shifts pitch ~12 %, not 3 %.
- Two ways to lay the cues: a numpy buffer (kit `audio/sfx_synth.py` → `add(buf, x, at, gain, pan)`: seconds, linear gain, pan −1..1, mono or stereo buffer; decode a library file to 48 kHz mono float first), or one ffmpeg `adelay` per cue summed with `amix=normalize=0` into `sfx_bus.wav`. Either way, ducking below runs on the stems.

## Levels, relative to the music bed

small click / riser **−2 dB** · chime **0 dB** · main action, big hit **+2 dB** (the loudest moment of the film). Effects sit at or under the music bed, never over the voice: the old +3…+8 dB was too loud and covered words.

**The SFX duck under the voice too** (milder than the music, about 5–6 dB): mix_pro sidechains the SFX bus from the voice (`ratio 1.5`, attack 10 ms, release 300 ms; 2.5 took 11–12 dB and buried hits that land on a word). A sound that lands on a word must not cover it, nor vanish under it.

## Ducking (music under voice) — measured, not guessed

`mix_pro.py` does this for you, on a gain envelope rather than a compressor: it starts before the word (look-ahead), holds over breaths (0.25 s) and never moves the music faster than 22 dB/s (~5.5 dB per 0.25 s). `--duck speech` (narrated films): 11 dB down, attack 150 ms, release 600 ms; `--duck gentle` (music-led films): 7 dB, attack 300 ms, release 900 ms. By hand, the compressor below is the fallback.

Measure the voice first: `ffmpeg -i vo.wav -af volumedetect -f null -` → `mean_volume` (dB, typically about −26).

**threshold = 10^((mean_volume − 15) / 20)**, ratio 6 → about 12 dB of ducking. (Tested with ffmpeg 7: a fixed `threshold=0.08` gives **0 dB** of ducking on a −26 dB voice.)

```sh
ffmpeg -i music.wav -i vo.wav -i sfx_bus.wav -filter_complex "
[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[mus];
[1:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,asplit=2[sc][vox];
[mus][sc]sidechaincompress=threshold=<TH>:ratio=6:attack=15:release=350[duck];
[2:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[fx];
[duck][vox][fx]amix=inputs=3:duration=longest:normalize=0[out]" -map "[out]" -c:a pcm_s24le mix.wav
```

- Music is the **first** input of `sidechaincompress`; the voice drives it through `[sc]` and is heard through `[vox]`.
- Both streams are made 48 kHz stereo float first; mono TTS against stereo music otherwise mixes wrong without an error.
- attack 5–20 ms (40 ms for slow presentations); 0 ms clips consonants. release 350 ms avoids pumping.
- Podcast-style delivery: aim −16 LUFS instead (`I=-16` in both mux passes).

## Check (you can't listen, so look)

- `ffmpeg -i mix.wav -filter_complex "showwavespic=s=1920x240:split_channels=0" verify/waveform.png`; draw each cue time as a red line (`drawbox` or Pillow) and look at it.
- For each cue, the frames before and after: `ffmpeg -ss <t-1/fps> -i film.mp4 -frames:v 1 verify/cue_<t>_before.png` and `… <t+1/fps> … _after.png`. The sound must sit on the visual change.
- Measure the finished film: `ffmpeg -i film.mp4 -af ebur128=peak=true -f null -` → I −14 ±1 LUFS, true peak ≤ −1 dB.

## Licence

Every library sound carries `license` and `attribution`. Prefer cc0/pdm (no credit needed). For anything else (including `lotsofsounds`), copy its `attribution` line into the film's credits file. `sfx_library/credits.txt` lists them all.

## Browser preview (Web Audio), if you build one

Start nodes 100–150 ms early at gain 0.001; ramps ≥ 50 ms on low frequencies; `exponentialRampToValueAtTime` to 0.001, never 0, then stop. Otherwise you get clicks and pops.

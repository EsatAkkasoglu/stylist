# Sample films for the style cards (Türkçe seslendirmeli örnek filmler)

The web UI shows each style's lemo-opuscar demo film (CC BY 4.0): a poster, a 6 s silent hover loop and the whole
film. Where the film speaks, its voice is replaced by a Turkish dub; picture, music and foley stay the film's own.

## Steps (per style `<slug>`; work folder `.previews-work/`, git-ignored)

| step | tool | what it does | check |
|---|---|---|---|
| 1 | `gh release download films --repo lemomo-ai/lemo-opuscar -p <slug>.mp4` + the style's `.srt`, `style.json`, `demo/CREDITS` | source film and its cue times | |
| 2 | `separate.py` | Demucs htdemucs on the GPU: `vocals.wav` + `bed.wav` (music + foley, lemo's own ducking kept) | `listen.py bleed bed.wav` must print `clean` |
| 3 | `script.json` (written by hand / by Claude) | one Turkish line per subtitle cue: `id, start, end, until, speaker, tr`; numbers in words; one-word lines avoided (TTS repeats them) | each line fits `until - start` |
| 4 | `tts.py` | Chatterbox Multilingual, `language_id="tr"`, voice presets per speaker | `listen.py tts <slug>` (Whisper vs the script, ≥ 0.8) |
| 5 | `dub.py` | lines at their cue times, at the loudness the English line had; no overlaps, ≤ 10 % speed-up | report must say `all on cue` |
| 6 | `encode.py` | 720p H.264 CRF 30 + AAC 96k at −16 LUFS, 6 s loop (640 px), WebP poster, Turkish VTT | sizes printed |
| 4b | `redo_loop.sh`, `tighten.py` | Whisper checks every line and regenerates mismatches with new seeds (3 rounds); lines far longer than their cue get 4 seeds and the shortest correct take | `tighten.py list` |
| 7 | `manifest.py … <base>` | collects the files in `site/public/previews/` (git-ignored: the upload folder) and writes `site/src/data/previews.json` with the public base | |
| 8 | `r2_publish.sh` | R2 bucket `stylist-previews` on the **Stylist** Cloudflare account (cf profile `stylist`, active only in this folder): r2.dev public address, CORS GET for the subtitle tracks, uploads with MIME types | `curl -I` a file |

A film with no subtitles is checked for a voice first (`separate.py` prints voice/bed; −20 dB or lower and
`listen.py bleed vocals.wav` clean = music only): it keeps its original sound. Sung vocals are never replaced.
Living Screencast is excluded (Clawd). Six films' original narration is not licensed (lemo LICENSE): they must be dubbed.

## Two machines

`laptop_tts.sh` / `laptop_cand.sh` run the TTS on the second laptop over SSH (`.previews-work/laptop.txt`, user@ip;
the IP changes with DHCP). It has its own venv in `~/stylist-tts` on the laptop (torch 2.11 + CUDA 12.8 for the
RTX 5070; chatterbox-tts 0.1.7 installed without its torch pin). Only the scripts, `tts.py` and the voice reference
travel; the wavs come back. It voiced 3–4× faster than the 3060 Ti here, so give it the larger share.

## Gotchas met

- Empty `tr` = a silent cue (an on-screen credit): no audio. Chatterbox given empty text says "You need to add some text".
- One-word lines repeat or babble; the word check misses trailing silence, hence `tighten.py`.
- Python on Windows writes CRLF and backslash paths: lists fed to bash must be LF with forward slashes.
- Git Bash rewrites `/previews/` arguments into Windows paths: prefix `MSYS_NO_PATHCONV=1`.
- Noisy looks (crayon, 1-bit dither) need the bitrate ceiling in `encode.py` or they run to 60+ MB.

## Result (2026-11-29)

98 films: 83 dubbed in Turkish, 4 with Turkish subtitles (intertitles, handwritten notes), 11 music only; 663 MB on
R2. 851 spoken lines; 19 start more than 0.5 s after their cue (the fast quiz and whiteboard runs).

## Environment

- Paths come from the environment: `PREVIEW_TTS_PY`, `PREVIEW_WHISPER_PY`, `PREVIEW_REFS` (folder with `esat.wav`, not in git); `tts.py` reads `TTS_REFS`.
- GPU tools use the CUDA torch of `my-remotion-project/scripts/tts_test/.venv_cbox` (conda, `python.exe` at its root)
  without installing into it: Demucs 4.0.1 lives in `.previews-work/pylib` (`PYTHONPATH`).
- Whisper checks use `.venv_qwen` (faster-whisper).
- `ffmpeg` with `rubberband` and `libwebp`.

## Measured (pilot, 2026-11-29)

blueprint 47 s: film 4.5 MB, loop 253 KB, poster 17 KB. SSIM 0.97 against the 1080p source at CRF 30 (CRF 24 was
twice the size for 0.005 more). Separation ~7 s per film, TTS ~3 s of compute per second of speech.

## Licence

Credit next to every film (FilmPlayer): Lemo-Opuscar by Lemomo (LemoLab), CC BY 4.0, link, and what changed. The
film's own CREDITS is shown under "Filmin kaynakları". Living Screencast ("Mascot Screencast") is excluded (Clawd and the Claude app
interface are not CC BY).

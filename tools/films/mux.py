"""Film master + music / SFX / voice -> one mix -> the web files the site plays.

  python tools/films/mux.py <film dir> [--video V] [--music M] [--cues C] [--vo VO] [--out tools/films/out]
    defaults, used when they exist: <film>/render/master.mp4, <film>/music/music.wav, <film>/sfx/cues.json, <film>/tts/voice.wav

1. kit/audio/mix_pro.py mixes: music ducked under the voice, SFX cues frame-locked -> <film>/build/mix.wav, mix_report.json
2. <film>/build/<slug>.mp4: the master picture (copied) + the mix at -16 LUFS, AAC 256k: the archive copy
3. web files in out, with the settings of tools/previews/encode.py: <slug>.mp4 1080p H.264 CRF 20 capped 8 Mb/s + AAC 160k (the owner found 720p CRF 30 too soft)
   at -16 LUFS / -1.5 dBTP, <slug>-loop.mp4 6 s at 640 px capped 1.2 Mb/s, <slug>.webp poster, and <slug>.json: this film's
   item for site/src/data/previews.json ({film, dur, dub, subs, lang, v, credits}).
film.json next to script.json: {"slug", "title", "lang": "en", "v": 1, "poster_sec": 3}; slug = the style's slug (the site
builds file names from it); a CREDITS file becomes "credits". "format": "music-led" (film.json, else brief.json) mixes with
mix_pro's duck="gentle" once it has one.
Run subs.py first: the item lists the languages whose <slug>.<lang>.vtt is in out. Raise "v" whenever a film is replaced.
"""
import argparse, inspect, json, os, subprocess, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT / "kit" / "audio"), str(ROOT / "tools" / "previews")]
from mix_pro import mix                      # noqa: E402
from encode import run, loudnorm_args        # noqa: E402  (same two-pass -16 LUFS as the legacy films)


def probe(p: Path, entry: str, stream: bool = True) -> str:
    sel = ["-select_streams", "v:0", "-show_entries", f"stream={entry}"] if stream else ["-show_entries", f"format={entry}"]
    return subprocess.run(["ffprobe", "-v", "error", *sel, "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout.strip().split(",")[0]


def main(film: Path, video=None, music=None, cues=None, vo=None, out=None) -> dict:
    pick = lambda given, rel: Path(given) if given else (film / rel if (film / rel).exists() else None)
    video, music, cues, vo = pick(video, "render/master.mp4"), pick(music, "music/music.wav"), pick(cues, "sfx/cues.json"), pick(vo, "tts/voice.wav")
    assert video and video.exists(), "no master picture: render.mjs writes <film>/render/master.mp4"
    meta = json.loads((film / "film.json").read_text(encoding="utf-8")) if (film / "film.json").exists() else {}
    slug, out = meta.get("slug", film.name), Path(out or Path(__file__).parent / "out")
    build = film / "build"; build.mkdir(exist_ok=True); out.mkdir(parents=True, exist_ok=True)
    num, den = (probe(video, "r_frame_rate") or "30/1").split("/")
    fps, dur = int(num) / int(den or 1), float(probe(video, "duration", stream=False))
    if not cues: cues = build / "cues.json"; cues.write_text("[]", encoding="utf-8")
    t0 = time.time()
    brief = json.loads((film / "brief.json").read_text(encoding="utf-8")) if (film / "brief.json").exists() else {}
    duck = {}
    if meta.get("format", brief.get("format")) == "music-led":     # the score leads: the voice dips it gently, no 15-28 dB pull
        if "duck" in inspect.signature(mix).parameters: duck = {"duck": "gentle"}
        # TODO: kit/audio/mix_pro.py has no gentle duck yet (audio agent adds --duck gentle); until then the full sidechain applies
        else: print("note: music-led film, but mix_pro has no duck='gentle' yet: the music is ducked at full depth", file=sys.stderr)
    rep = mix(str(cues), str(build), str(music) if music else None, str(vo) if vo else None, fps=fps, dur=dur, **duck)
    wav = build / "mix.wav"
    # headroom guard: loudnorm silently falls back to its dynamic mode (pumping, overshoot at the start) when the gain to
    # -16 LUFS would push the true peak past its target; limit the mix just enough that the gain stays linear
    m = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(wav), "-af", "loudnorm=I=-16:TP=-1.5:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    # (loudnorm's own TP reading and ffmpeg's alimiter both miss transients in the first ~3 s, so the peak is measured and
    # limited here on 4x-oversampled samples: a look-ahead gain envelope that never lets |x| pass the ceiling)
    try:
        import numpy as np, soundfile as sf
        from scipy.signal import resample_poly
        from scipy.ndimage import minimum_filter1d, uniform_filter1d
        m = json.loads(m[m.rindex("{"):m.rindex("}") + 1]); gain = -16 - float(m["input_i"])   # the linear gain to -16 LUFS (target_offset is a dynamic-mode figure: it put the ceiling over 0 dBFS)
        x, sr = sf.read(str(wav), always_2d=True)
        ceil = 10 ** ((-3.0 - gain) / 20)                                 # 1.5 dB under loudnorm TP: AAC overshoots ~1.5 dB
        peak = np.abs(resample_poly(x, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)[:len(x)]
        if peak.max() > ceil:
            w = int(sr * .004)
            g = minimum_filter1d(np.minimum(1.0, ceil / np.maximum(peak, 1e-9)), 2 * w + 1)
            g = np.minimum(g, uniform_filter1d(g, w))                      # smooth, never above the needed gain
            sf.write(str(wav), (x * g[:, None]).astype(np.float32), sr, subtype="PCM_24")
            print(f"headroom guard: {np.mean(g < .999) * 100:.2f} % of samples limited to {20 * np.log10(ceil):.1f} dBFS", file=sys.stderr)
    except (ValueError, KeyError, ImportError) as e:
        print("headroom guard skipped:", e, file=sys.stderr)
    try:
        norm = loudnorm_args(["-i", str(wav)])
    except ValueError:                       # silence measures -inf: nothing to normalise
        norm = "anull"
    if "inf" in norm: norm = "anull"
    run("-i", str(video), "-i", str(wav), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-af", norm, "-c:a", "aac", "-b:a", "256k",
        "-ar", "48000", "-shortest", "-movflags", "+faststart", str(build / f"{slug}.mp4"))
    # web encode: 1080p CRF 20 (was the 720p CRF 30 of tools/previews/encode.py; the owner found it too soft)
    fpsf = ",fps=30" if fps > 31 else ""
    run("-i", str(video), "-i", str(wav), "-map", "0:v:0", "-map", "1:a:0", "-vf", f"scale=1920:-2:flags=lanczos{fpsf}", "-c:v", "libx264",
        "-threads", os.environ.get("ENCODE_THREADS", "0"), "-preset", "veryslow", "-crf", "20", "-maxrate", "8000k", "-bufsize", "16000k",
        "-tune", "animation", "-profile:v", "high", "-pix_fmt", "yuv420p", "-g", "48", "-af", norm, "-c:a", "aac", "-b:a", "160k",
        "-ar", "48000", "-shortest", "-movflags", "+faststart", str(out / f"{slug}.mp4"))
    poster = max(0.0, min(float(meta.get("poster_sec", 3)), dur - 0.1))     # a 3 s film has no frame at 3.00
    run("-ss", f"{max(0.0, poster - 2):.2f}", "-t", "6", "-i", str(video), "-an", "-vf", "scale=640:-2:flags=lanczos,fps=24", "-c:v", "libx264",
        "-preset", "slow", "-crf", "29", "-maxrate", "1200k", "-bufsize", "2400k", "-tune", "animation", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        str(out / f"{slug}-loop.mp4"))
    run("-ss", f"{poster:.2f}", "-i", str(video), "-frames:v", "1", "-vf", "scale=640:-2:flags=lanczos", "-c:v", "libwebp", "-quality", "78", str(out / f"{slug}.webp"))
    credits = (film / "CREDITS").read_text(encoding="utf-8").strip() if (film / "CREDITS").exists() else ""
    item = {"film": meta.get("title", slug), "dur": round(dur, 1), "dub": False, "subs": [l for l in ("en", "tr") if (out / f"{slug}.{l}.vtt").exists()],
            "lang": meta.get("lang", "en"), "v": int(meta.get("v", 1)), "credits": credits}
    (out / f"{slug}.json").write_text(json.dumps(item, ensure_ascii=False, indent=1), encoding="utf-8")
    sizes = " ".join(f"{p.name}={p.stat().st_size / 1e3:.0f}KB" for p in sorted(out.glob(f"{slug}*")))
    print(f"{slug}: {dur:.2f} s at {fps:g} fps, mixed+encoded in {time.time() - t0:.1f} s; {sizes}; {rep.get('measured', '')}")
    return item


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("film"); [a.add_argument(f"--{k}") for k in ("video", "music", "cues", "vo", "out")]
    a = a.parse_args()
    main(Path(a.film), a.video, a.music, a.cues, a.vo, a.out)

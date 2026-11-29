"""Web files for one style's film, small and sharp.

  python encode.py <work>/src/<slug> <out_dir> [...]
    <out>/<slug>.mp4        the whole film, 720p H.264 (CRF 30: SSIM 0.97 vs 1080p source, ~0.6 Mb/s) + AAC 96k, Turkish dub if <slug>/dub.wav exists, else the original
                            sound; loudness -16 LUFS, true peak -1.5 dBTP; moov first so it starts while downloading
    <out>/<slug>-loop.mp4   6 s around the film's poster frame, 640x360, no sound: the hover preview
    <out>/<slug>.webp       the poster frame, 640x360
    <out>/<slug>.tr.vtt     Turkish subtitles at the times the dub actually speaks (if dubbed)
Prints each file's size.
"""
import json, os, subprocess, sys
from pathlib import Path


def run(*a: str) -> str:
    return subprocess.run(["ffmpeg", "-v", "error", "-y", *a], capture_output=True, text=True, check=True).stderr


def loudnorm_args(src: list[str]) -> str:
    """two-pass loudnorm: measure, then apply linear gain to -16 LUFS"""
    out = subprocess.run(["ffmpeg", "-hide_banner", *src, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    m = json.loads(out[out.rindex("{"):out.rindex("}") + 1])
    return (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
            f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")


def vtt_time(t: float) -> str:
    return f"{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{t % 60:06.3f}"


def main(args: list[str]) -> None:
    *dirs, out = args
    out = Path(out); out.mkdir(parents=True, exist_ok=True)
    for d in map(Path, dirs):
        slug = d.name
        mp4 = d / f"{slug}.mp4"
        meta = json.loads((d / "style.json").read_text(encoding="utf-8"))
        script = json.loads((d / "script.json").read_text(encoding="utf-8")) if (d / "script.json").exists() else {}
        info = json.loads((d / "info.json").read_text(encoding="utf-8")) if (d / "info.json").exists() else {}
        dub = d / "dub.wav"
        if script.get("mode") == "skip":
            print(slug, "skipped:", script.get("reason", "")); continue
        if info.get("must_replace_voice") and not dub.exists():
            print(slug, "skipped: its original narration is not licensed and there is no dub"); continue
        audio_in = ["-i", str(dub)] if dub.exists() else []
        amap = ["-map", "0:v:0", "-map", "1:a:0" if dub.exists() else "0:a:0"]
        norm = loudnorm_args(["-i", str(dub if dub.exists() else mp4)])
        num, den = (subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", str(mp4)],
                                   capture_output=True, text=True).stdout.strip().split(",")[0] or "30/1").split("/")
        fps = ",fps=30" if int(num) / int(den or 1) > 31 else ""   # 60 fps sources halve; 24/25/30 stay as made
        # CRF 30 with a ceiling: clean flat films never reach it; grain and dither (crayon, 1-bit) would run to 60+ MB without it
        cap = ["-maxrate", "3500k", "-bufsize", "7000k"]
        # tune animation: flat colour and hard edges, the lemo look; -g 48: a keyframe every 2 s keeps seeking quick
        run("-i", str(mp4), *audio_in, *amap, "-vf", f"scale=1280:-2:flags=lanczos{fps}", "-c:v", "libx264", "-threads", os.environ.get("ENCODE_THREADS", "0"), "-preset", "slow", "-crf", "30", *cap,
            "-tune", "animation", "-profile:v", "high", "-pix_fmt", "yuv420p", "-g", "48", "-af", norm, "-c:a", "aac", "-b:a", "96k",
            "-ar", "48000", "-shortest", "-movflags", "+faststart", str(out / f"{slug}.mp4"))
        t = max(0.0, float(meta.get("frame_sec", 3)) - 2)
        run("-ss", f"{t:.2f}", "-t", "6", "-i", str(mp4), "-an", "-vf", "scale=640:-2:flags=lanczos,fps=24", "-c:v", "libx264",
            "-preset", "slow", "-crf", "29", "-maxrate", "1200k", "-bufsize", "2400k", "-tune", "animation", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out / f"{slug}-loop.mp4"))
        run("-ss", f"{float(meta.get('frame_sec', 3)):.2f}", "-i", str(mp4), "-frames:v", "1", "-vf", "scale=640:-2:flags=lanczos",
            "-c:v", "libwebp", "-quality", "78", str(out / f"{slug}.webp"))
        report = d / "dub_report.json"
        if (dub.exists() and report.exists()) or (script.get("subtitles") and script.get("lines")):   # dub, or intertitles turned into Turkish subtitles
            s = json.loads((d / "script.json").read_text(encoding="utf-8"))
            late = {r["id"]: r["late_s"] for r in json.loads(report.read_text(encoding="utf-8"))} if dub.exists() else {}
            cues = ["WEBVTT", ""]
            for L in s["lines"]:
                if not L["tr"].strip(): continue
                a = L["start"] + late.get(L["id"], 0)
                cues += [f"{vtt_time(a)} --> {vtt_time(max(a + 1.2, L.get('end', L['until'])))}", L["tr"], ""]
            (out / f"{slug}.tr.vtt").write_text("\n".join(cues), encoding="utf-8")
        sizes = {p.name: p.stat().st_size for p in out.glob(f"{slug}*")}
        print(slug, " ".join(f"{k}={v / 1e3:.0f}KB" for k, v in sorted(sizes.items())), flush=True)


if __name__ == "__main__":
    main(sys.argv[1:])

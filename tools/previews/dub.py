"""Lay the Turkish lines over the film's own bed, at the original voice's times and loudness.

  python dub.py <work>/src/<slug> [...]    -> <slug>/dub.wav, <slug>/dub_report.json

The bed is the original mix minus the voice (separate.py), so lemo's own ducking is already in it. Each Turkish line
therefore starts at its cue and is set to the loudness the English line had there (measured on vocals.wav); the mix
balance stays the film's. Lines never overlap: a line that runs long pushes the next one, and a line is sped up at
most 10% (rubberband, pitch kept). A line that still starts > 0.5 s late is flagged for a shorter rewrite.
"""
import json, subprocess, sys
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 44100
MAX_TEMPO, GAP, LATE = 1.10, 0.06, 0.5


def decode(p: Path, af: str = "") -> np.ndarray:
    cmd = ["ffmpeg", "-v", "error", "-i", str(p)] + (["-af", af] if af else []) + ["-f", "f32le", "-ac", "1", "-ar", str(SR), "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()


def active_rms(x: np.ndarray) -> float:
    """RMS of the louder half of 20 ms frames: the speech, not the pauses"""
    n = int(SR * 0.02)
    f = np.sqrt((x[: len(x) // n * n].reshape(-1, n) ** 2).mean(1)) if len(x) >= n else np.array([np.sqrt((x ** 2).mean())])
    return float(np.sqrt((np.sort(f)[len(f) // 2:] ** 2).mean()) + 1e-9)


def main(dirs: list[str]) -> None:
    for d in map(Path, dirs):
        s = json.loads((d / "script.json").read_text(encoding="utf-8"))
        if s.get("mode", "dub") != "dub": continue
        bed, _ = sf.read(d / "bed.wav", dtype="float32")
        vocals = sf.read(d / "vocals.wav", dtype="float32")[0].mean(1)
        vo = np.zeros(len(bed), np.float32)
        free, report = 0.0, []
        for L in s["lines"]:
            if not L["tr"].strip(): continue      # silent cue
            t = max(L["start"], free + GAP)
            x = decode(d / "tts" / f"{L['id']}.wav", "highpass=f=70")
            room = L["until"] - t
            tempo = min(MAX_TEMPO, len(x) / SR / room) if room > 0 and len(x) / SR > room else 1.0
            if tempo > 1.0:
                x = decode(d / "tts" / f"{L['id']}.wav", f"highpass=f=70,rubberband=tempo={tempo:.3f}")
            x = x * (10 ** (-20 / 20) / active_rms(x))     # every line at one level first; the gain below is then a correction
            a, b = int(L["start"] * SR), int(L.get("end", L["until"]) * SR)
            gain = np.clip(active_rms(vocals[a:b]) / active_rms(x), 10 ** (-12 / 20), 10 ** (12 / 20))
            i = int(t * SR)
            seg = (x * gain)[: max(0, len(vo) - i)]
            vo[i:i + len(seg)] += seg
            free = t + len(seg) / SR
            report.append({"id": L["id"], "late_s": round(t - L["start"], 2), "tempo": round(tempo, 3), "gain_db": round(20 * np.log10(gain), 1),
                           "flag": t - L["start"] > LATE})
        mix = bed + vo[:, None]
        peak = float(np.abs(mix).max())
        if peak > 0.98: mix *= 0.98 / peak       # the encoder's limiter does the true-peak work; this only prevents clipping
        sf.write(d / "dub.wav", mix, SR, subtype="FLOAT")
        (d / "dub_report.json").write_text(json.dumps(report, indent=1), encoding="utf-8")
        flags = [r["id"] for r in report if r["flag"]]
        print(f"{d.name}: {len(report)} lines, max late {max(r['late_s'] for r in report):.2f}s, sped up {sum(r['tempo'] > 1 for r in report)}, "
              f"{'REWRITE ' + ','.join(flags) if flags else 'all on cue'}", flush=True)


if __name__ == "__main__":
    main(sys.argv[1:])

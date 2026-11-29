"""One info.json per film: everything the Turkish script writer needs, in one place.

  python info.py <work>     (after fetch.sh and separate.py) -> <work>/src/<slug>/info.json

{slug, film, logline, dur, voice_db (voice vs bed after separation; <= -18 means no speech), must_replace_voice (the
original narration is not licensed: dub it or skip the film), cast: {voice id: "male"|"female"} from the original
Kokoro voice ids (af_/bf_ = female, am_/bm_ = male), cues: [{id, start, end, until, text}] from the .srt}
"""
import json, re, subprocess, sys
from pathlib import Path

import numpy as np
import soundfile as sf


def srt(p: Path) -> list[dict]:
    blocks = re.split(r"\n\s*\n", p.read_text(encoding="utf-8-sig").replace("\r\n", "\n").strip())
    out = []
    for b in blocks:
        m = re.search(r"(\d+):(\d\d):(\d\d)[,.](\d+)\s*-->\s*(\d+):(\d\d):(\d\d)[,.](\d+)", b)
        if not m: continue
        g = list(map(int, m.groups()))
        text = " ".join(b[m.end():].strip().splitlines())
        out.append({"start": g[0] * 3600 + g[1] * 60 + g[2] + g[3] / 1000, "end": g[4] * 3600 + g[5] * 60 + g[6] + g[7] / 1000, "text": text})
    return out


def db(d: Path) -> float | None:
    if not (d / "bed.wav").exists(): return None
    rms = lambda a: float(np.sqrt((a ** 2).mean()) + 1e-12)
    return round(20 * np.log10(rms(sf.read(d / "vocals.wav", dtype="float32")[0]) / rms(sf.read(d / "bed.wav", dtype="float32")[0])), 1)


def main(work: str) -> None:
    w = Path(work)
    excluded = set(Path(w / "voice_excluded.txt").read_text().split())
    for d in sorted(p for p in (w / "src").iterdir() if p.is_dir()):
        s = d.name
        meta = json.loads((d / "style.json").read_text(encoding="utf-8")) if (d / "style.json").exists() else {}
        mp4 = d / f"{s}.mp4"
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp4)],
                                   capture_output=True, text=True).stdout.strip() or 0) if mp4.exists() else None
        cues = srt(next(d.glob("*.srt"))) if list(d.glob("*.srt")) else []
        for i, c in enumerate(cues):
            c["id"] = f"{i + 1:02d}"
            c["until"] = round(cues[i + 1]["start"] if i + 1 < len(cues) else (dur or c["end"] + 2), 3)
        cast = {}
        if (d / "lines.json").exists():
            try:
                lines = json.loads((d / "lines.json").read_text(encoding="utf-8"))
                lines = lines if isinstance(lines, list) else lines.get("lines", [])
                for L in lines:
                    v = L.get("voice") if isinstance(L, dict) else None
                    if isinstance(v, str) and len(v) > 2 and v[1] in "fm" and v[2] == "_":
                        cast[v] = "female" if v[1] == "f" else "male"
            except (json.JSONDecodeError, AttributeError):
                pass
        info = {"slug": s, "film": meta.get("film", ""), "logline": meta.get("line", ""), "dur": dur, "voice_db": db(d),
                "must_replace_voice": s in excluded, "cast": cast, "cues": [{k: c[k] for k in ("id", "start", "end", "until", "text")} for c in cues]}
        (d / "info.json").write_text(json.dumps(info, ensure_ascii=False, indent=1), encoding="utf-8")
    print("info written")


if __name__ == "__main__":
    main(sys.argv[1])

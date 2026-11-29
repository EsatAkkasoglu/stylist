"""Lines whose audio runs far past their cue (the voice model sometimes trails into silence or babble the word check
cannot see): list them, then pick the shortest correct take among several seeds.

  python tighten.py list <work>                 -> <work>/long.json {slug: [ids]} (audio > 1.25 x slot and > slot + 0.4 s)
  (tts.py --redo <work>/long.json --seed S --out tts_cand_S  for a few seeds)
  python tighten.py pick <work> S1 S2 ...       Whisper each candidate; the shortest one that matches its script
                                                (and fits better than the current take) replaces tts/<id>.wav
Run "list" with any python; "pick" needs faster-whisper (listen.py's environment).
"""
import json, shutil, sys
from pathlib import Path

import soundfile as sf


def long_lines(w: Path) -> dict:
    out = {}
    for f in sorted((w / "src").glob("*/script.json")):
        s = json.loads(f.read_text(encoding="utf-8"))
        if s.get("mode", "dub") != "dub": continue
        for L in s["lines"]:
            p = f.parent / "tts" / f"{L['id']}.wav"
            if not L["tr"].strip() or not p.exists(): continue
            slot, dur = L["until"] - L["start"], sf.info(p).duration
            if dur > slot * 1.25 and dur > slot + 0.4: out.setdefault(f.parent.name, []).append(L["id"])
    return out


def pick(w: Path, seeds: list[str]) -> None:
    from difflib import SequenceMatcher
    import listen   # loads Whisper; same folder
    todo = json.loads((w / "long.json").read_text(encoding="utf-8"))
    better = 0
    for slug, ids in todo.items():
        d = w / "src" / slug
        s = {L["id"]: L for L in json.loads((d / "script.json").read_text(encoding="utf-8"))["lines"]}
        for i in ids:
            best = None
            for seed in seeds:
                p = d / f"tts_cand_{seed}" / f"{i}.wav"
                if not p.exists(): continue
                segs, _ = listen.m.transcribe(listen.audio(p), language="tr")
                heard = " ".join(x.text.strip() for x in segs)
                a, b = listen.norm(s[i]["tr"]), listen.norm(heard)
                ok = SequenceMatcher(None, a, b).ratio() >= 0.75 and len(b) <= len(a) * 1.35 + 4
                dur = sf.info(p).duration
                if ok and (best is None or dur < best[0]): best = (dur, p)
            cur = sf.info(d / "tts" / f"{i}.wav").duration
            if best and best[0] < cur - 0.1:
                shutil.copy2(best[1], d / "tts" / f"{i}.wav"); better += 1
                print(f"{slug}/{i}: {cur:.1f}s -> {best[0]:.1f}s (slot {s[i]['until'] - s[i]['start']:.1f}s)", flush=True)
            else:
                print(f"{slug}/{i}: kept {cur:.1f}s (slot {s[i]['until'] - s[i]['start']:.1f}s)", flush=True)
    print(f"{better} line(s) shortened")


if __name__ == "__main__":
    w = Path(sys.argv[2])
    if sys.argv[1] == "list":
        L = long_lines(w); (w / "long.json").write_text(json.dumps(L, indent=1), encoding="utf-8")
        print(f"{sum(map(len, L.values()))} long line(s) in {len(L)} film(s)")
    else:
        sys.path.insert(0, str(Path(__file__).parent)); pick(w, sys.argv[3:])

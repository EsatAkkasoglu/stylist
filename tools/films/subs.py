"""Subtitles for a film: <out>/<slug>.en.vtt and <out>/<slug>.tr.vtt.

  python tools/films/subs.py <film dir> [out dir]      out dir default tools/films/out; slug from film.json, else the folder name

Times: tts/timings.json (where en_tts.py --place actually put each line), else the line's own start/end. A music-only
film lists its on-screen text as script.json "captions": [{"start", "end", "en", "tr"}] instead.
A cue holds at most 2 lines x 42 characters; longer text is split at punctuation (else between words) into several
cues that share the line's time by length. Cues never overlap the next one.
"""
import json, re, sys, textwrap
from pathlib import Path

W, MAXL, MIN_S = 42, 2, 1.2


def fits(s: str) -> bool:
    return len(textwrap.wrap(s, W)) <= MAXL


def chunks(text: str) -> list:
    """text -> pieces that each fit in one cue, cut at punctuation where possible"""
    text = " ".join(text.split())
    if fits(text): return [text]
    parts = [p for p in re.split(r"(?<=[.!?;:,—])\s+", text) if p]
    out, cur = [], ""
    for p in parts:
        if fits(f"{cur} {p}".strip()): cur = f"{cur} {p}".strip(); continue
        if cur: out.append(cur)
        cur = p
        while not fits(cur):                      # one clause longer than a cue: cut between words
            ws, head = cur.split(), ""
            while ws and fits(f"{head} {ws[0]}".strip()): head = f"{head} {ws.pop(0)}".strip()
            out.append(head); cur = " ".join(ws)
    return out + [cur] if cur else out


def cues(items: list) -> list:
    """items: (start, end, text) -> [(a, b, two-line text)], sorted, non-overlapping"""
    out = []
    for a, b, text in sorted(i for i in items if i[2].strip()):
        cs = chunks(text); n = sum(map(len, cs)); t = a
        for c in cs:
            d = (max(b, a + MIN_S) - a) * len(c) / n
            out.append([t, t + d, "\n".join(textwrap.wrap(c, W))]); t += d
    for c, nxt in zip(out, out[1:]): c[1] = min(c[1], nxt[0] - 0.04)
    return out


def vtt(cs: list) -> str:
    ts = lambda t: f"{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{t % 60:06.3f}"
    return "WEBVTT\n\n" + "".join(f"{ts(a)} --> {ts(b)}\n{txt}\n\n" for a, b, txt in cs)


def main(film: Path, out: Path) -> dict:
    s = json.loads((film / "script.json").read_text(encoding="utf-8"))
    meta = json.loads((film / "film.json").read_text(encoding="utf-8")) if (film / "film.json").exists() else {}
    slug = meta.get("slug", film.name)
    tp = film / "tts" / "timings.json"
    at = {x["id"]: (x["start"], x["end"]) for x in json.loads(tp.read_text(encoding="utf-8"))} if tp.exists() else {}
    if isinstance(s, dict) and s.get("captions"):
        rows = [(c["start"], c["end"], c) for c in s["captions"]]
    else:
        rows = [(*at.get(L["id"], (L["start"], L.get("end") or L.get("until") or L["start"] + MIN_S)), L) for L in (s["lines"] if isinstance(s, dict) else s)]
    out.mkdir(parents=True, exist_ok=True)
    made = {}
    for lang in ("en", "tr"):
        cs = cues([(a, b, r.get(lang, "")) for a, b, r in rows])
        if cs:
            (out / f"{slug}.{lang}.vtt").write_text(vtt(cs), encoding="utf-8", newline="\n"); made[lang] = len(cs)
    print(slug, " ".join(f"{k}: {v} cues" for k, v in made.items()) or "no subtitles")
    return made


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).parent / "out")

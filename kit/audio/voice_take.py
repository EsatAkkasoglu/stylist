"""Voice first: ONE narration take (the whole script read in one go, any TTS) -> tts/voice.wav + timings.json + words.json.

  python voice_take.py <film dir> <take.mp3|wav> [--at 0.4] [--gap l5=0.6,l9=1.2] [--dur 41] [--lang en]
  python voice_take.py --self-test

<film dir>/script.json: {"lines": [{"id": "l1", "start": 0.0, "text": "..."}, ...]} (or a bare list; "en" works for "text").
The picture is timed to this voice, never the voice squeezed into the picture (no atempo, no per-line takes).
- Word times come from faster-whisper (large-v3-turbo) on the take; script lines are matched to them by a diff of all
  words, so each line gets the start of its first word and the end of its last. A line with < 60 % of its words heard
  stops the run: the take misread the script, make a new take of the whole text.
- --at: where the first word lands in the film. --gap id=s: open a pause of s seconds BEFORE line id, cut in the
  silence between two sentences of the take (the breath stays whole); use it only where the picture needs a held beat.
- Output is levelled (RMS -21 dB, soft knee on the plosive peaks, peak <= -1 dBFS), 48 kHz mono, padded to --dur.
Then: time the picture's beats to timings.json / words.json, write the music around the voice's pauses, mix, gate.
Needs ffmpeg and numpy; faster-whisper only for a real take (pip install faster-whisper; runs on CPU, faster on CUDA).
The self-test needs neither."""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 48000
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def num_words(n: int) -> str:
    """1234 -> one thousand two hundred thirty four (Whisper writes digits where the script spells the number)"""
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("" if n % 10 == 0 else " " + ONES[n % 10])
    for v, w in ((10 ** 6, "million"), (1000, "thousand"), (100, "hundred")):
        if n >= v: return f"{num_words(n // v)} {w}" + ("" if n % v == 0 else " " + num_words(n % v))


def load_lines(film: Path) -> list:
    s = json.loads((film / "script.json").read_text(encoding="utf-8"))
    lines = [dict(L, text=L.get("text") or L.get("en", "")) for L in (s["lines"] if isinstance(s, dict) else s)]
    return [L for L in lines if L["text"].strip()]


def norm(w: str) -> str:
    w = "".join(c for c in w.lower() if c.isalnum() or c == "'")
    return num_words(int(w)).split()[-1] if w.isdigit() else w.rstrip("s")   # "7" -> "seven", "stones" ~ "stone"


def decode(path: Path, sr: int) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def whisper_words(x16: np.ndarray, lang=None) -> list:
    from faster_whisper import WhisperModel     # optional dependency: pip install faster-whisper
    seg, _ = WhisperModel("large-v3-turbo", device="auto").transcribe(x16, word_timestamps=True, language=lang)
    return [(w.word.strip(), float(w.start), float(w.end)) for s in seg for w in s.words]


def match(lines: list, ww: list) -> list:
    """per line (first word start, last word end) in the take: a diff alignment of all script words against all heard
    words (not a walk to each line's last word, which cuts short when that word also appears earlier in the line)"""
    from difflib import SequenceMatcher
    sw = [(k, norm(w)) for k, L in enumerate(lines) for w in L["text"].split() if norm(w)]
    hw = [norm(w) for w, _, _ in ww]
    pos = {}                                               # script word index -> heard word index
    for b in SequenceMatcher(None, [w for _, w in sw], hw, autojunk=False).get_matching_blocks():
        for d in range(b.size): pos[b.a + d] = b.b + d
    out, prev = [], -1
    for k, L in enumerate(lines):
        idx = [i for i, (kk, _) in enumerate(sw) if kk == k]
        hit = [pos[i] for i in idx if i in pos]
        assert len(hit) >= 0.6 * len(idx), f"{L['id']}: only {len(hit)}/{len(idx)} words heard in the take"
        a = max(prev + 1, min(hit)); b = max(a, max(hit))
        if k == len(lines) - 1: b = max(b, len(ww) - 1)   # trailing words belong to the last line
        out.append((ww[a][1], ww[b][2], [(w, s) for w, s, _ in ww[a:b + 1]])); prev = b
    return out


def main(a: list):
    film, take = Path(a[0]), Path(a[1])
    opt = lambda k, d: a[a.index(k) + 1] if k in a else d
    at, dur = float(opt("--at", 0.4)), float(opt("--dur", 0))
    gaps = {kv.split("=")[0]: float(kv.split("=")[1]) for kv in opt("--gap", "").split(",") if "=" in kv}
    lines = sorted(load_lines(film), key=lambda L: L.get("start", 0))   # stable: no "start" keeps the script order
    x = decode(take, SR); spans = match(lines, whisper_words(decode(take, 16000), opt("--lang", None)))
    first = spans[0][0]
    cuts = [0.0] + [(spans[k][1] + spans[k + 1][0]) / 2 for k in range(len(spans) - 1)] + [len(x) / SR]   # mid-silence
    cuts[0] = max(first - 0.05, 0.0)                     # drop the take's lead-in silence
    pieces, timings, wjson = [], [], {}
    shift = at - first                                    # take time -> film time; grows by each --gap
    for k, (L, (s, e, ws)) in enumerate(zip(lines, spans)):
        shift += gaps.get(L["id"], 0.0)
        a0, a1 = cuts[k], cuts[k + 1]
        seg = x[int(a0 * SR):int(a1 * SR)]
        base = a0 + shift
        pieces.append((base, seg))
        timings.append({"id": L["id"], "start": round(s + shift, 3), "end": round(e + shift, 3), "late_s": 0.0})
        wjson[L["id"]] = [[w, round(ws_ + shift, 3)] for w, ws_ in ws]
        t = base + len(seg) / SR   # end of the last piece
    out = np.zeros(int(max(dur, t + 0.5) * SR), np.float32)
    for b, seg in pieces:
        i0 = int(round(b * SR)); out[i0:i0 + len(seg)] += seg[:len(out) - i0]
    out *= 10 ** (-21 / 20) / (np.sqrt(np.mean(out[out != 0] ** 2)) + 1e-9)
    # one natural take has a ~20 dB crest (per-line TTS ~14): a soft knee from -9 dBFS (ceiling -4) rounds only the plosive peaks,
    # else the mux's loudnorm + AAC lands the true peak over -1 dBTP (film_gate.py "loudness")
    T, C = 10 ** (-9 / 20), 10 ** (-4 / 20); a = np.abs(out); k = a > T
    out[k] = np.sign(out[k]) * (T + (C - T) * np.tanh((a[k] - T) / (C - T)))
    out /= max(1.0, np.abs(out).max() / 0.89)
    d = film / "tts"; d.mkdir(exist_ok=True)
    with wave.open(str(d / "voice.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype("<i2").tobytes())
    (d / "timings.json").write_text(json.dumps(timings, indent=1), encoding="utf-8")
    (d / "words.json").write_text(json.dumps(wjson, indent=0), encoding="utf-8")
    (d / "take.json").write_text(json.dumps({"take": str(take), "at": at, "gaps": gaps}, indent=1), encoding="utf-8")
    for T in timings: print(f'{T["id"]:>4} {T["start"]:7.2f} -> {T["end"]:6.2f}')
    print(f"voice {len(out) / SR:.2f} s")


def self_test():
    """repeated last word inside a line, digits heard for number words"""
    t = lambda txt: [(w, i * .5, i * .5 + .4) for i, w in enumerate(txt.split())]
    r = match([{"id": "a", "text": "Every map has a map."}, {"id": "b", "text": "Then the map ends."}], t("Every map has a map. Then the map ends."))
    assert [len(x[2]) for x in r] == [5, 4], r
    r = match([{"id": "a", "text": "Cloud number seven."}, {"id": "b", "text": "Three fifteen, sharp."}], t("Cloud number 7. 315 sharp."))
    assert [len(x[2]) for x in r] == [3, 2], r
    print("voice_take self-test ok")


if __name__ == "__main__":
    self_test() if sys.argv[1:] == ["--self-test"] else main(sys.argv[1:])

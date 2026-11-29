"""Whisper as the ear: what words are audible in a file. Used for two checks.

  python listen.py bleed <bed.wav> ...           English left in the separated bed (should print nothing)
  python listen.py tts [--redo redo.json] <slug dir> ...   each Turkish line transcribed and compared with its script

Needs faster-whisper with CUDA.
"""
import json, re, subprocess, sys, unicodedata
from difflib import SequenceMatcher
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

m = WhisperModel("mobiuslabsgmbh/faster-whisper-large-v3-turbo", device="cuda", compute_type="float16")


def audio(p: Path) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


ONES = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"]
TENS = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"]


def tr_int(n: int) -> str:
    """Turkish number words: 1208 -> bin iki yüz sekiz"""
    if n == 0: return "sıfır"
    out = []
    for value, word in ((10 ** 9, "milyar"), (10 ** 6, "milyon"), (1000, "bin")):
        if n >= value:
            q, n = divmod(n, value)
            out.append(word if (q == 1 and value == 1000) else f"{tr_int(q)} {word}")
    if n >= 100:
        q, n = divmod(n, 100); out.append("yüz" if q == 1 else f"{ONES[q]} yüz")
    if n >= 10: out.append(TENS[n // 10]); n %= 10
    if n: out.append(ONES[n])
    return " ".join(out)


def spell_numbers(s: str) -> str:
    """what Whisper writes as digits, as the script says it: %6, 17,4, 7.40, 19.000, 73'e"""
    s = re.sub(r"%\s*(\d)", r"yüzde \1", s)
    s = re.sub(r"(\d+)\.(\d{3})(?!\d)", lambda m: m.group(1) + m.group(2), s)                     # 19.000 thousands
    s = re.sub(r"(\d+)[.:](\d{2})(?!\d)", lambda m: f"{tr_int(int(m.group(1)))} {tr_int(int(m.group(2)))}", s)   # 7.40 clock
    s = re.sub(r"(\d+),(\d+)", lambda m: f"{tr_int(int(m.group(1)))} virgül {tr_int(int(m.group(2)))}", s)
    return re.sub(r"\d+", lambda m: tr_int(int(m.group(0))), s)


def norm(s: str) -> str:
    s = spell_numbers(s)
    s = unicodedata.normalize("NFC", s).replace("İ", "i").replace("I", "ı").lower()
    return " ".join(re.sub(r"[^\w\s]", "", s).split())


def bleed(files: list[str]) -> None:
    for f in files:
        segs, _ = m.transcribe(audio(Path(f)), language="en", vad_filter=True, no_speech_threshold=0.5)
        words = [s.text.strip() for s in segs if s.no_speech_prob < 0.5 and s.avg_logprob > -0.8]
        print(f"{f}: {'clean' if not words else 'RESIDUE: ' + ' | '.join(words)}")


def tts(dirs: list[str], redo_path: str | None = None) -> None:
    """every line of every dubbed film; lines that do not match go to redo.json {slug: [ids]} for tts.py --redo"""
    redo: dict[str, list[str]] = {}
    for d in dirs:
        script = json.loads((Path(d) / "script.json").read_text(encoding="utf-8"))
        if script.get("mode", "dub") != "dub": continue
        for L in script["lines"]:
            if not L["tr"].strip(): continue      # silent cue, no audio
            segs, _ = m.transcribe(audio(Path(d) / "tts" / f"{L['id']}.wav"), language="tr")
            heard = " ".join(s.text.strip() for s in segs)
            a, b = norm(L["tr"]), norm(heard)
            r = SequenceMatcher(None, a, b).ratio()
            # names and one-syllable interjections transcribe loosely: judge short lines by length too
            ok = r >= 0.75 or (len(a) <= 6 and abs(len(b) - len(a)) <= 2 and r >= 0.5)
            if len(b) > len(a) * 1.35 + 4: ok = False      # heard much more than written: a repeated word or babble tacked on
            if not ok: redo.setdefault(Path(d).name, []).append(L["id"])
            print(f"{'ok ' if ok else 'BAD'} {r:.2f} {Path(d).name}/{L['id']}: {L['tr']}  ->  {heard}", flush=True)
    if redo_path: Path(redo_path).write_text(json.dumps(redo, indent=1), encoding="utf-8")
    print(f"{sum(map(len, redo.values()))} line(s) to regenerate")


if __name__ == "__main__":
    if sys.argv[1] == "bleed": bleed(sys.argv[2:])
    else:   # tts [--redo redo.json] dir ...
        a = sys.argv[2:]
        out = a[a.index("--redo") + 1] if "--redo" in a else None
        tts([x for i, x in enumerate(a) if x != "--redo" and (i == 0 or a[i - 1] != "--redo")], out)

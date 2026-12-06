"""English narration for a film: Qwen3-TTS voice cloning per line, checked by Whisper, then placed on the timeline.

  $QWEN_PY tools/films/en_tts.py <film dir> [--force id,id]   script.json lines -> <film>/tts/<id>.wav (resumable)
  $QWEN_PY tools/films/en_tts.py <film dir> --place [--dur s] lines at their start -> tts/voice.wav + tts/timings.json (no GPU)
    QWEN_PY = my-remotion-project/scripts/tts_test/.venv_qwen/Scripts/python.exe (qwen_tts, CUDA torch, faster-whisper)

script.json: {"lines": [{"id", "start", "speaker", "en", "tr", "tempo"?}]} (a bare list works too). speaker = a voice
name below (default michael); "en" empty = no audio. Write numbers as words. Voices are the owner's references in
TTS_REFS (default my-remotion-project/scripts/tts_test/refs): esat, michael and every guest in shorts/voices.json.
Each line is transcribed by faster-whisper large-v3-turbo; a line that does not match is generated again with a new seed
(3 rounds at most); tts/report.json keeps every result and the lines that still fail are printed at the end.
The models load one at a time inside %STYLIST_ASSETS%/gpu.lock (a directory: mkdir is the lock, shared with any other
GPU tool), so parallel film jobs never put two models on the 8 GB card.
"""
import json, os, re, shutil, subprocess, sys, time
from contextlib import contextmanager
from difflib import SequenceMatcher
from pathlib import Path
import numpy as np
import soundfile as sf

SR = 48000
REFS = Path(os.environ.get("TTS_REFS", Path.home() / "projeler/my-remotion-project/scripts/tts_test/refs"))
ASSETS = Path(os.environ.get("STYLIST_ASSETS", Path.home() / "stylist-assets"))
LOCK = ASSETS / "gpu.lock"
STALE_S = 3600          # a lock untouched this long is a crashed job's; holders touch it after every line
GAP = 0.2               # seconds kept between two lines when one would start on top of the previous
ROUNDS = 3


def voices() -> dict:
    """name -> (ref wav, ref text). michael's text was checked against its wav with Whisper (2026-11-29)."""
    rd = lambda p: Path(p).read_text(encoding="utf-8").strip()
    v = {"esat": (REFS / "esat.wav", rd(REFS / "esat_ref.txt")),
         "michael": (REFS / "michael.wav", "The simulations show that groups of dozens of people paddled or sailed together, "
                                            "carrying food and water, steering by the sun, stars or bird cues.")}
    for g in json.loads((REFS / "shorts" / "voices.json").read_text(encoding="utf-8"))["guests"]:
        v[g["name"]] = (REFS / g["ref_audio"].replace("refs/", "", 1), g["ref_text"])
    return v


def load_lines(film: Path) -> list:
    s = json.loads((film / "script.json").read_text(encoding="utf-8"))
    return [L for L in (s["lines"] if isinstance(s, dict) else s) if L.get("en", "").strip()]


# ---- the ear --------------------------------------------------------------------------------------------------------
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def words(n: int) -> str:
    """1234 -> one thousand two hundred thirty four (what Whisper writes as digits, said the way scripts spell it)"""
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("" if n % 10 == 0 else " " + ONES[n % 10])
    for v, w in ((10 ** 6, "million"), (1000, "thousand"), (100, "hundred")):
        if n >= v: return f"{words(n // v)} {w}" + ("" if n % v == 0 else " " + words(n % v))


def norm(s: str) -> str:
    s = re.sub(r"(\d),(\d{3})", r"\1\2", s.lower()).replace("%", " percent")
    s = re.sub(r"\d+", lambda m: words(int(m.group())) if len(m.group()) < 7 else m.group(), s)
    return " ".join(w for w in re.sub(r"[^a-z0-9' ]", " ", s.replace("-", " ")).replace("'", "").split() if w != "and")


def matches(text: str, heard: str) -> tuple:
    a, b = norm(text), norm(heard)
    r = SequenceMatcher(None, a, b).ratio()
    return (r >= 0.8 and len(b) <= len(a) * 1.35 + 4), round(r, 3)   # heard much more than written = babble or a repeat


def alive_pid(pid: int) -> bool:
    if os.name != "nt":
        try: os.kill(pid, 0); return True
        except OSError: return False
    import ctypes
    k = ctypes.windll.kernel32; h = k.OpenProcess(0x1000, False, pid)        # PROCESS_QUERY_LIMITED_INFORMATION
    if not h: return False
    code = ctypes.c_ulong(); k.GetExitCodeProcess(h, ctypes.byref(code)); k.CloseHandle(h)
    return code.value == 259                                                 # STILL_ACTIVE


def stale(lock: Path) -> bool:
    """untouched for STALE_S, or its owner (owner.txt "... pid N ...") is gone: a crash in native code skips `finally`"""
    m = re.search(r"pid (\d+)", (lock / "owner.txt").read_text(encoding="utf-8")) if (lock / "owner.txt").exists() else None
    return time.time() - lock.stat().st_mtime > STALE_S or bool(m and not alive_pid(int(m.group(1))))


@contextmanager
def gpu_lock(name="en_tts"):
    LOCK.parent.mkdir(parents=True, exist_ok=True)
    said = False
    while True:
        try:
            LOCK.mkdir(); break
        except FileExistsError:
            try:
                if stale(LOCK):
                    print("breaking a stale GPU lock", flush=True); shutil.rmtree(LOCK, ignore_errors=True); continue
            except FileNotFoundError:
                continue
            if not said: print(f"waiting for {LOCK} ...", flush=True); said = True
            time.sleep(5)
    (LOCK / "owner.txt").write_text(f"{name} pid {os.getpid()} since {time.ctime()}", encoding="utf-8")
    try:
        yield lambda: os.utime(LOCK)          # call it to say "still alive"
    finally:
        shutil.rmtree(LOCK, ignore_errors=True)


def pcm16k(p: Path) -> np.ndarray:
    # ponytail: decode with ffmpeg; faster-whisper's own decoder breaks on this venv's PyAV
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def retry(load, tries=6, wait=30):
    """load a model; Windows says "paging file too small" (os error 1455) while other jobs hold memory: wait, try again"""
    for k in range(tries):
        try:
            return load()
        except OSError as e:
            if "1455" not in str(e) or k == tries - 1: raise
            print(f"  not enough memory to load the model yet, retry in {wait} s", flush=True); time.sleep(wait)


def generate(film: Path, force: set) -> list:
    import torch
    from qwen_tts import Qwen3TTSModel
    from faster_whisper import WhisperModel
    V = voices()
    lines, tts = load_lines(film), film / "tts"
    tts.mkdir(exist_ok=True)
    rp = tts / "report.json"
    report = json.loads(rp.read_text(encoding="utf-8")) if rp.exists() else {}
    for L in lines:
        sp = L.get("speaker") or "michael"
        assert sp in V, f"{L['id']}: unknown speaker {sp!r}; voices: {sorted(V)}"
        assert V[sp][0].exists(), f"missing reference {V[sp][0]}"
    done = lambda L: (tts / f"{L['id']}.wav").exists() and report.get(L["id"], {}).get("ok") and report[L["id"]].get("en") == L["en"]
    todo = [L for L in lines if L["id"] in force or not done(L)]
    for rnd in range(ROUNDS):
        if not todo: break
        print(f"round {rnd + 1}: {len(todo)} lines", flush=True)
        with gpu_lock() as alive:
            model = retry(lambda: Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cuda:0", dtype=torch.float16, attn_implementation="sdpa"))
            prompts = {}
            for L in todo:
                sp = L.get("speaker") or "michael"
                if sp not in prompts: prompts[sp] = model.create_voice_clone_prompt(ref_audio=str(V[sp][0]), ref_text=V[sp][1])
                seed = 1000 * rnd + sum(map(ord, L["id"]))
                for k in range(3):   # runaway or cut-off takes show as an odd seconds-per-character ratio (gen.py)
                    torch.manual_seed(seed + 97 * k)
                    wavs, sr = model.generate_voice_clone(text=L["en"], language="English", voice_clone_prompt=prompts[sp], max_new_tokens=700)
                    if 0.04 <= len(wavs[0]) / sr / len(L["en"]) <= 0.11: break
                raw = tts / f"{L['id']}.raw.wav"; sf.write(raw, wavs[0], sr)
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", f"atempo={L.get('tempo', 1.0)},silenceremove=start_periods=1:start_threshold=-45dB,"
                                "areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-ar", str(SR), "-ac", "1", str(tts / f"{L['id']}.wav")], check=True)
                raw.unlink()
                report[L["id"]] = {"en": L["en"], "speaker": sp, "seed": seed, "round": rnd + 1}
                alive(); print(f"  {L['id']} [{sp}]", flush=True)
            del model, prompts; torch.cuda.empty_cache()
            ear = retry(lambda: WhisperModel("mobiuslabsgmbh/faster-whisper-large-v3-turbo", device="cuda", compute_type="float16"))
            for L in todo:
                heard = " ".join(s.text.strip() for s in ear.transcribe(pcm16k(tts / f"{L['id']}.wav"), language="en")[0])
                ok, r = matches(L["en"], heard)
                report[L["id"]].update(ok=ok, ratio=r, heard=heard, dur=round(sf.info(str(tts / f"{L['id']}.wav")).duration, 2))
                print(f"  {'ok ' if ok else 'BAD'} {r:.2f} {L['id']}: {L['en']}  ->  {heard}", flush=True)
            del ear; torch.cuda.empty_cache()
        rp.write_text(json.dumps(report, indent=1, ensure_ascii=False), encoding="utf-8")
        todo = [L for L in todo if not report[L["id"]]["ok"]]
    for L in todo: print(f"STILL FAILS after {ROUNDS} rounds: {L['id']}: {L['en']}  ->  {report[L['id']]['heard']}")
    return [L["id"] for L in todo]


def place(film: Path, dur: float = 0.0) -> list:
    """each line at its start, pushed later if the previous one is still talking; RMS levelled to -21 dB, peak -1 dBFS"""
    clips, pos, timings = [], 0.0, []
    for L in sorted(load_lines(film), key=lambda L: L["start"]):
        a, sr = sf.read(str(film / "tts" / f"{L['id']}.wav"), dtype="float32")
        assert sr == SR, f"{L['id']}: {sr} Hz"
        a = a.mean(1) if a.ndim > 1 else a
        a = a * 10 ** (-21 / 20) / (np.sqrt(np.mean(a ** 2)) + 1e-9)
        a /= max(1.0, np.abs(a).max() / 0.89)
        t = max(float(L["start"]), pos + GAP if clips else 0.0)
        clips.append((t, a)); pos = t + len(a) / SR
        timings.append({"id": L["id"], "start": round(t, 3), "end": round(pos, 3), "late_s": round(t - float(L["start"]), 3)})
    out = np.zeros(int(max(dur, pos + 0.5) * SR), np.float32)
    for t, a in clips: out[int(t * SR):int(t * SR) + len(a)] += a
    sf.write(str(film / "tts" / "voice.wav"), out, SR)
    (film / "tts" / "timings.json").write_text(json.dumps(timings, indent=1), encoding="utf-8")
    late = [x for x in timings if x["late_s"] > 0.5]
    print(f"{len(timings)} lines placed, voice {len(out) / SR:.2f} s; " + (f"{len(late)} start >0.5 s late: {[x['id'] for x in late]}" if late else "all on cue"))
    return timings


if __name__ == "__main__":
    a = sys.argv[1:]
    film = Path(a[0])
    if "--place" in a:
        place(film, float(a[a.index("--dur") + 1]) if "--dur" in a else 0.0)
    else:
        fails = generate(film, set(a[a.index("--force") + 1].split(",")) if "--force" in a else set())
        sys.exit(1 if fails else 0)

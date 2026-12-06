"""Self-check of the film pipeline.  python tools/films/test_films.py [--tts]

Fast part (no GPU): subtitle cutting, the English ear (normaliser + matcher), narration placement, the GPU lock.
End to end: the 3 s example film (tools/films/example, a three.js cube) copied to a temp folder, rendered by render.mjs,
plus a 2D-canvas smoke render, a sine music bed and one CC0 click from sfx_library, mixed and encoded by mux.py, subtitled
by subs.py. --tts also voices its one line with en_tts.py (Qwen3-TTS + Whisper on the GPU, needs QWEN_PY or the default venv).
Prints the time of every step.
"""
import json, os, re, shutil, subprocess, sys, tempfile, time
from pathlib import Path
import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
import en_tts, subs  # noqa: E402

QWEN_PY = os.environ.get("QWEN_PY", str(Path.home() / "projeler/my-remotion-project/scripts/tts_test/.venv_qwen/Scripts/python.exe"))
tmp = Path(tempfile.mkdtemp(prefix="films-"))

# ---- subtitles: 2 lines x 42 chars, cut at punctuation, no overlaps
long = "The first flight lasted twelve seconds, covered one hundred and twenty feet, and nobody outside the camp believed it for years."
cs = subs.cues([(0.0, 6.0, long), (5.0, 7.0, "Short one.")])
assert all(len(t.split("\n")) <= 2 and all(len(l) <= 42 for l in t.split("\n")) for _, _, t in cs), cs
assert len(cs) == 3 and cs[0][2].endswith("feet,"), cs        # cut after a comma, not mid-clause
assert all(a < b <= n for (a, b, _), (n, _, _) in zip(cs, cs[1:])), "cues overlap"
assert subs.vtt(cs).startswith("WEBVTT\n\n00:00:00.000 --> ")
cf = tmp / "captions"; cf.mkdir()                                       # music-only film: subtitles from its on-screen text
(cf / "script.json").write_text(json.dumps({"lines": [], "captions": [{"start": 1, "end": 3, "en": "Twelve seconds.", "tr": "On iki saniye."}]}))
assert subs.main(cf, cf / "o") == {"en": 1, "tr": 1} and "On iki saniye." in (cf / "o" / "captions.tr.vtt").read_text(encoding="utf-8")

# ---- the ear
assert en_tts.norm("In 1903, 120 feet - 12%!") == "in one thousand nine hundred three one hundred twenty feet twelve percent"
assert en_tts.matches("A golden cube crosses the screen.", " A golden cube crosses the screen.")[0]
assert not en_tts.matches("A golden cube.", "A golden cube. A golden cube. A golden cube.")[0], "repeats must fail"
assert not en_tts.matches("A golden cube crosses the screen.", "Hello there.")[0]

# ---- placement: the second line would start on top of the first, so it moves later by the gap
f = tmp / "place"; (f / "tts").mkdir(parents=True)
(f / "script.json").write_text(json.dumps({"lines": [{"id": "a", "start": 0.5, "en": "x"}, {"id": "b", "start": 1.0, "en": "y"}, {"id": "c", "start": 3, "en": ""}]}))
for k in "ab": sf.write(f / "tts" / f"{k}.wav", 0.1 * np.sin(np.arange(int(1.0 * en_tts.SR)) / 8).astype(np.float32), en_tts.SR)
tm = en_tts.place(f, dur=4.0)
assert [x["id"] for x in tm] == ["a", "b"] and tm[1]["start"] == 1.7 and tm[1]["late_s"] == 0.7, tm
assert abs(sf.info(str(f / "tts" / "voice.wav")).duration - 4.0) < 0.01

# ---- GPU lock: mkdir is the lock, released after use, a stale one is broken
en_tts.LOCK = tmp / "gpu.lock"
with en_tts.gpu_lock() as alive:
    assert en_tts.LOCK.is_dir(); alive()
assert not en_tts.LOCK.exists()
en_tts.LOCK.mkdir(); os.utime(en_tts.LOCK, (0, 0))
with en_tts.gpu_lock(): pass
assert not en_tts.LOCK.exists()
en_tts.LOCK.mkdir(); (en_tts.LOCK / "owner.txt").write_text("other pid 999999 since now")      # owner died without cleaning up
with en_tts.gpu_lock(): pass
assert not en_tts.LOCK.exists() and en_tts.alive_pid(os.getpid())
# ---- gate: tone, 0.25 s of digital silence, tone -> a silence and two steps at 1.0 / 1.25 s; a hold and accents excuse them
import gate  # noqa: E402
tone = 0.3 * np.sin(np.arange(gate.SR) * 2 * np.pi * 220 / gate.SR)
x = np.concatenate([tone, np.zeros(gate.SR // 4), tone]); x = np.stack([x, x], 1)
db = gate.win_db(x)
assert gate.quiet(db) == [(1.0, 1.25)] and gate.quiet(db, [[1.0, 1.25]]) == [], gate.quiet(db)
assert [t for t, _ in gate.steps(db)] == [1.0, 1.25] and gate.steps(db, [1.0, 1.25]) == [], gate.steps(db)
assert gate.steps(db, [1.0]) == [(1.25, gate.steps(db)[1][1])], "an accent excuses its own boundary only"
assert gate.steps(db, speech=np.arange(len(db)) == 4) == [], "a step touching speech is the voice, not the score"
assert abs(gate.tail_silence(np.concatenate([x, np.zeros((gate.SR, 2))]), len(x) / gate.SR + 1) - 1) < 0.02
print("unit checks ok")

# ---- end to end on the example film
T = {}
def step(name, *cmd):
    t = time.time(); r = subprocess.run(cmd, capture_output=True, text=True)
    T[name] = round(time.time() - t, 1)
    if r.returncode: sys.exit(f"{name} failed:\n{r.stdout}\n{r.stderr}")
    return r.stdout
def probe(p, *args):
    return subprocess.run(["ffprobe", "-v", "error", *args, "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout.strip().strip(",")   # ffprobe may end the row with a comma

film, out = tmp / "selfcheck-cube", tmp / "out"
shutil.copytree(HERE / "example", film)
step("render 3D 1920x1080 (90 frames)", "node", str(HERE / "render.mjs"), str(film), str(film / "render"))
step("render 2D smoke 1280x720 (10 frames)", "node", str(HERE / "render.mjs"), str(film), str(tmp / "r2d"), "--query", "mode=2d", "--w", "1280", "--h", "720", "--frames", "0-9")
assert probe(film / "render" / "master.mp4", "-select_streams", "v:0", "-show_entries", "stream=width,height,nb_frames,pix_fmt") == "1920,1080,yuv420p,90"
from PIL import Image  # noqa: E402
fr = [np.asarray(Image.open(film / "render" / "frames" / f"f{i:05d}.jpg"), float) for i in (0, 89)]
assert fr[0].std() > 5 and np.abs(fr[0] - fr[1]).mean() > 2, "WebGL frames are blank or do not move"
assert np.asarray(Image.open(tmp / "r2d" / "frames" / "f00009.jpg"), float).std() > 5, "2D frame is blank"
assert not (tmp / "r2d" / "master.mp4").exists(), "a partial render must not encode a master"

(film / "music").mkdir(); (film / "sfx").mkdir()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "sine=f=220:d=3,volume=0.25", "-f", "lavfi", "-i", "sine=f=330:d=3,volume=0.18",
                "-filter_complex", "amix=inputs=2:normalize=0", str(film / "music" / "music.wav")], check=True)
cat = json.loads((ROOT / "sfx_library" / "sfx_catalog.json").read_text("utf8"))
click = next(s for s in cat if s["role"] == "UI/CLICK" and s["duration_ms"] < 400)
(film / "sfx" / "cues.json").write_text(json.dumps([{"frame": 45, "role": "UI/CLICK", "file": str(ROOT / "sfx_library" / click["path"])}]))
if "--tts" in sys.argv:
    step("en_tts generate + Whisper check (GPU)", QWEN_PY, str(HERE / "en_tts.py"), str(film))
    step("en_tts place", sys.executable, str(HERE / "en_tts.py"), str(film), "--place", "--dur", "3")
    print("tts:", json.loads((film / "tts" / "report.json").read_text(encoding="utf-8")))
step("subs", sys.executable, str(HERE / "subs.py"), str(film), str(out))
print(step("mux (mix + archive + web encodes)", sys.executable, str(HERE / "mux.py"), str(film), "--out", str(out)).strip())

slug = "selfcheck-cube"
item = json.loads((out / f"{slug}.json").read_text(encoding="utf-8"))
assert item["lang"] == "en" and item["v"] == 1 and item["subs"] == ["en", "tr"] and item["dub"] is False, item
assert probe(out / f"{slug}.mp4", "-select_streams", "v:0", "-show_entries", "stream=width,height") == "1280,720"
assert probe(out / f"{slug}.mp4", "-select_streams", "a:0", "-show_entries", "stream=codec_name,sample_rate") == "aac,48000"
assert probe(out / f"{slug}-loop.mp4", "-select_streams", "v:0", "-show_entries", "stream=width") == "640"
assert probe(out / f"{slug}.webp", "-show_entries", "stream=width,height") == "640,360"
for m in (film / "render" / "master.mp4", out / f"{slug}.mp4"):
    assert probe(m, "-select_streams", "v:0", "-show_entries", "stream=color_range,color_space") == "tv,bt709", m
assert "A golden cube" in (out / f"{slug}.en.vtt").read_text(encoding="utf-8")
ln = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(out / f"{slug}.mp4"), "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
lufs = float(json.loads(ln[ln.rindex("{"):ln.rindex("}") + 1])["input_i"])
assert abs(lufs + 16) <= 1.5, f"web film at {lufs} LUFS, want -16"
print(f"web film: {lufs:.1f} LUFS, {probe(out / f'{slug}.mp4', '-show_entries', 'format=duration,bit_rate')}  (duration s, bit/s)")
for k, v in T.items(): print(f"  {v:6.1f} s  {k}")
print("films self-check ok:", tmp)

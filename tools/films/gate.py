"""The ship gate: every sample film passes this before it goes on the site.

  python tools/films/gate.py <film dir> [out dir]      out dir default tools/films/out (where mux.py wrote <slug>.mp4)

Prints PASS / FAIL / WARN per check and exits 1 on any FAIL. Read-only, except the end card's frame, copied to
<film>/build/endcard.jpg for a human look.

film.json keys it reads (besides slug, title, poster_sec):
  "endcard": {"start": s}      where the signature end card starts (the last 3-4 s)
  "holds":   [[a, b], ...]     deliberate quiet stretches: windows under -60 dB inside them pass
  "accents": [t, ...]          deliberate hits: a loudness step > 8 dB at t (within 0.25 s) passes
                               (except after a breath: see slams())
  "title_at": s                optional: when the title is fully on screen before the end card (else read from beats.md)

  python tools/films/gate.py --self-test     the pure checks on synthetic numbers
"""
import json, re, shutil, subprocess, sys
from fractions import Fraction
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parents[1] / "kit" / "audio"), str(HERE.parents[1] / "tools" / "previews")]
from mix_pro import decode, speech_mask, SR  # noqa: E402
from encode import loudnorm_args             # noqa: E402

WIN = 0.25            # s, the grid of the step and silence checks (from t = 0)
FLOOR = -60.0         # dB: quieter is "silence"; also the clamp, so a step into digital silence stays finite
STEP_DB = 8.0         # largest allowed window-to-window change of the final mix
TAIL_S = 0.3          # longest allowed silence at the very end
CUE_EVERY = 6.0       # at least one SFX cue per this many seconds
END_CUE_S = 3.0       # a cue must start in the final this-many seconds: the ending hit
STATIC_DIFF = 2.0     # ponytail: mean |diff| of 64x36 grey thumbnails 1 s apart (0-255); calibrated on the pilots, tune here
STATIC_S = 3.0        # longest allowed stretch of story with almost no change
STORY_MAX, CARD_MIN, CARD_MAX = 40.0, 3.0, 4.0
SIGNATURE = "akkaşoğlu"
DUCK_MAX = 14.0       # dB: the deepest the music may sit under its own un-ducked level while the voice talks
SFX_WARN, SFX_FAIL, SFX_FINAL = -3.0, -8.0, 2.0   # dB: 20 ms peak of the SFX bus vs the rest of the mix at a cue
SFX_SPAN = (-0.05, 0.6)  # s around a cue where its peak is looked for (bells and tinks peak late)
SLAM_DB, SLAM_LOW, SLAM_LOOK = 12.0, -32.0, 1.5    # a rise > 12 dB in 0.25 s after a window under -32 dB in the last 1.5 s
FALL_DB = 6.0         # largest fall of the raw score per 0.25 s outside holds (WARN)
HOP = 0.05            # s: the slam and fall checks slide their 0.25 s windows by this, so a step off the grid still shows
TITLE_MIN = 1.5       # s a title shown before the end card stays on screen


def win_db(x, win=WIN, floor=FLOOR):
    """stereo float -> dB per `win` window from t = 0, clamped at `floor`"""
    n = int(win * SR); e = np.square(x).mean(1)[: len(x) // n * n].reshape(-1, n).mean(1)
    return np.maximum(10 * np.log10(e + 1e-20), floor)


def steps(db, accents=(), win=WIN, speech=None):
    """[(t, change dB)] for every window-to-window change over STEP_DB not at an accent,
    nor touching a window where `speech` (bool per window) is True: a word onset is not a jump in the score; the ducked
    music is checked on its own"""
    d = np.diff(db); idx = np.nonzero(np.abs(d) > STEP_DB)[0]
    sp = lambda i: speech is not None and i < len(speech) and speech[i]
    return [(round((i + 1) * win, 2), round(float(d[i]), 1)) for i in idx
            if not any(abs((i + 1) * win - a) < win for a in accents) and not (sp(i) or sp(i + 1))]


def hop_db(x, win=WIN, hop=HOP):
    """stereo float -> dB of `win` windows starting every `hop` s, clamped at FLOOR"""
    n, h = int(win * SR), int(hop * SR); e = np.square(x).mean(1)
    c = np.concatenate([[0.0], np.cumsum(e, dtype=np.float64)]); st = np.arange(0, max(1, len(e) - n + 1), h)
    return np.maximum(10 * np.log10((c[np.minimum(st + n, len(e))] - c[st]) / n + 1e-20), FLOOR)


def slams(db, speech=None, hop=HOP, win=WIN):
    """[(t, rise dB, quietest dB before)]: a rise > SLAM_DB from one window to the next (`db` from hop_db) after a window
    under SLAM_LOW in the SLAM_LOOK s before it. Accents never excuse it; a rise into a window where `speech` (bool per
    hop) is True is a word onset after a pause, left out like in steps()"""
    k, back, out = int(round(win / hop)), int(round(SLAM_LOOK / hop)), []
    for j in range(k, len(db)):
        r, low = db[j] - db[j - k], db[max(0, j - k - back): j - k + 1].min()
        if r > SLAM_DB and low < SLAM_LOW and not (speech is not None and j < len(speech) and speech[j]):
            if out and j * hop - out[-1][0] < win: continue           # one slam, not one per hop
            out.append((round(j * hop, 2), round(float(r), 1), round(float(low), 1)))
    return out


def falls(db, holds=(), end=None, hop=HOP, win=WIN):
    """[(t, fall dB)]: the raw score falls > FALL_DB from one window to the next (`db` from hop_db), unless the landing
    window starts inside a hold, or after `end` (the last ring-out)"""
    k, out = int(round(win / hop)), []
    for j in range(k, len(db)):
        t = j * hop
        if db[j - k] - db[j] > FALL_DB and not any(a <= t < b for a, b in holds) and (end is None or t < end):
            if out and t - out[-1][0] < win: continue
            out.append((round(t, 2), round(float(db[j] - db[j - k]), 1)))
    return out


def beats_title(beats, title, card):
    """seconds the title is up before the card, read from the last beats.md table row naming it before the card;
    'card' if only rows at or after the card's start name it; None if no row does"""
    ts = [float(m.group(1)) for line in beats.splitlines()
          if (m := re.match(r"\|\s*\**\s*(\d+(?:\.\d+)?)", line)) and title.lower() in line.lower()]
    pre = [t for t in ts if t < card - 1e-3]
    return round(card - max(pre), 2) if pre else "card" if ts else None


def self_test():
    flat = np.full(60, -20.0); slam = flat.copy(); slam[20:26] = -40; slam[26:] = -20     # 1.3 s breath, then -40 -> -20
    assert slams(flat) == [] and len(slams(slam)) == 1 and slams(slam)[0][1] == 20.0
    sp = np.zeros(60, bool); sp[26:] = True; assert slams(slam, speech=sp) == []
    ramp = flat.copy(); ramp[20:] = np.linspace(-20, -40, 40)                                # 0.5 dB per hop: a fade
    assert falls(ramp) == [] and len(falls(slam)) == 1 and falls(slam, holds=[(1.0, 1.4)]) == []
    b = "| 30.0 | x |\n| **38.0** | \"PAST THE MAP'S EDGE\" lettered |\n| 40.0 | card |"
    assert beats_title(b, "Past the Map's Edge", 40.0) == 2.0 and beats_title(b, "card", 40.0) == "card" and beats_title(b, "zzz", 40) is None
    assert beats_title(b + "\n| 41.0 | PAST THE MAP'S EDGE on the card |", "Past the Map's Edge", 40.0) == 2.0
    print("self-test ok")


def speech_windows(vo, n, win=WIN):
    """bool per `win` window: the voice talks somewhere in it"""
    m = speech_mask(vo); k = int(win * SR); m = np.pad(m, (0, max(0, n * k - len(m))))[: n * k]
    return m.reshape(n, k).any(1)


def speech_hops(vo, count, win=WIN, hop=HOP):
    """bool per hop_db window: the voice talks somewhere in it"""
    m = speech_mask(vo); c = np.concatenate([[0], np.cumsum(m)]); st = np.minimum(np.arange(count) * int(hop * SR), len(m))
    return c[np.minimum(st + int(win * SR), len(m))] - c[st] > 0


def quiet(db, holds=(), win=WIN):
    """[(a, b)] stretches of windows at the floor that are not inside a hold"""
    bad = [i for i, v in enumerate(db) if v <= FLOOR and not any(a <= i * win and (i + 1) * win <= b for a, b in holds)]
    runs = []
    for i in bad:
        if runs and runs[-1][1] == i: runs[-1][1] = i + 1
        else: runs.append([i, i + 1])
    return [(round(a * win, 2), round(b * win, 2)) for a, b in runs]


def tail_silence(x, dur):
    db = win_db(x, 0.01); loud = np.nonzero(db > FLOOR)[0]
    return dur - ((loud[-1] + 1) * 0.01 if len(loud) else 0.0)


def ffprobe(p, *a):
    return subprocess.run(["ffprobe", "-v", "error", *a, "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout.strip().strip(",")


def thumbs(video):
    """grey 64x36 frames at 2 fps (t = 0, 0.5, 1 ...)"""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-vf", "fps=2,scale=64:36,format=gray", "-f", "rawvideo", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, 36, 64).astype(np.float32)


def gate(film: Path, out: Path) -> int:
    meta = json.loads((film / "film.json").read_text(encoding="utf-8"))
    slug, title = meta.get("slug", film.name), meta.get("title", "")
    holds, accents, card = meta.get("holds", []), meta.get("accents", []), meta.get("endcard")
    web, master, frames = out / f"{slug}.mp4", film / "render" / "master.mp4", film / "render" / "frames"
    res, cache = [], {}

    def check(name, fn):
        try:
            r = fn(); status, detail = (r if isinstance(r, tuple) else ("PASS" if r else "FAIL", ""))
        except Exception as e:                                   # a missing file is a FAIL line, never a traceback
            status, detail = "FAIL", f"{type(e).__name__}: {e}"
        res.append(status); print(f"{status:4}  {name}: {detail}")

    def dur():
        if "dur" not in cache: cache["dur"] = float(ffprobe(master, "-show_entries", "format=duration"))
        return cache["dur"]

    def audio():
        if "x" not in cache: cache["x"] = decode(web)
        return cache["x"]

    def th():
        if "th" not in cache: cache["th"] = thumbs(master)
        return cache["th"]

    def pf(ok, detail): return ("PASS" if ok else "FAIL", detail)

    def dec(p):
        if p not in cache: cache[p] = decode(p)
        return cache[p]

    vo, md, mu, mixrep = film / "tts" / "voice.wav", film / "build" / "music_ducked.wav", film / "music" / "music.wav", film / "build" / "mix_report.json"

    def cue_list():
        """[(t, cue)] from sfx/cues.json, by time"""
        cs = json.loads((film / "sfx" / "cues.json").read_text(encoding="utf-8"))
        if any("t" not in c for c in cs):
            fps = float(Fraction(ffprobe(master, "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate")))
        return sorted(((c["t"] if "t" in c else c["frame"] / fps, c) for c in cs), key=lambda tc: tc[0])

    def cues():
        ts = [t for t, _ in cue_list()]
        need, d = int(dur() // CUE_EVERY), dur()
        end = [t for t in ts if t >= d - END_CUE_S]
        msg = [f"{len(ts)} cues, need >= {need}", f"cue in the last {END_CUE_S:g} s: {end or 'none'}"]
        ok = len(ts) >= need and bool(end)
        rp = film / "build" / "mix_report.json"                  # mix_pro drops cues (density cap, whooshes): was the end hit placed?
        if rp.exists():
            placed = [c["start_s"] for c in json.loads(rp.read_text(encoding="utf-8")).get("cues", []) if c["start_s"] >= d - END_CUE_S - 0.1]
            msg.append(f"placed in the mix: {placed or 'none'}"); ok = ok and bool(placed)
        return pf(ok, "; ".join(msg))

    def loudness():
        n = loudnorm_args(["-i", str(web)])
        i, tp = (float(re.search(rf"measured_{k}=(-?[\d.]+|-inf)", n).group(1)) for k in ("I", "TP"))
        return pf(abs(i + 16) <= 0.5 and tp <= -1.0, f"{i:.1f} LUFS (want -16 +-0.5), true peak {tp:.1f} dBTP (want <= -1)")

    def silence():
        x = audio(); tail = tail_silence(x, dur()); q = quiet(win_db(x), holds)
        return pf(tail <= TAIL_S and not q, f"trailing silence {tail:.2f} s (max {TAIL_S}); under {FLOOR:g} dB outside holds: {q or 'none'}")

    def step_limit():
        fmt = lambda s: f"{len(s)} steps > {STEP_DB:g} dB per {WIN} s" + (f": {', '.join(f'{t}s {d:+}' for t, d in s[:12])}" + (" ..." if len(s) > 12 else "") if s else "")
        db = win_db(audio())
        sp = speech_windows(dec(vo), len(db)) if vo.exists() else None
        s = steps(db, accents, speech=sp); msg = "final mix" + (" outside speech" if sp is not None else "") + f": {fmt(s)}"
        if md.exists():                                      # the music under the voice: a hard duck shows here, not in the mix
            m = steps(win_db(dec(md)), accents); s += m; msg += f"; ducked music: {fmt(m)}"
        return pf(not s, msg)

    def duck_depth():
        if not vo.exists(): return pf(True, "no voice: nothing ducks")
        if not (md.exists() and mu.exists()): return ("WARN", f"skipped: needs music/{mu.name} and build/{md.name}")
        a, b = win_db(dec(mu), floor=-200), win_db(dec(md), floor=-200); n = min(len(a), len(b)); a, b = a[:n], b[:n]
        g, live = b - a, a > FLOOR + 20                     # a near-silent score says nothing about the duck
        stage = json.loads(mixrep.read_text(encoding="utf-8")).get("music_gain_db") if mixrep.exists() else None
        stage = float(g[live].max()) if stage is None else float(stage)      # music_ducked carries the static staging too
        sp = speech_windows(dec(vo), n) & live
        if not sp.any(): return ("WARN", "no speech window with music under it")
        depth = np.where(sp, stage - g, -np.inf); i = int(np.argmax(depth))
        return pf(depth[i] <= DUCK_MAX, f"deepest duck under speech {depth[i]:.1f} dB under the score's own level at {i * WIN:.2f} s "
                                        f"(max {DUCK_MAX:g}); static staging {stage:+.1f} dB on top")

    def sfx_audible():
        bp = film / "build" / "sfx_bus.wav"
        if not bp.exists(): return ("WARN", f"skipped: no build/{bp.name}")
        if vo.exists() and not md.exists(): return ("WARN", f"skipped: a voice but no build/{md.name}")
        rp = json.loads(mixrep.read_text(encoding="utf-8")) if mixrep.exists() else {}
        bus = dec(bp); rest = np.zeros_like(bus)            # the rest as mix_pro sums it (amix, normalize=0), without the SFX
        parts = ([dec(md)] if md.exists() else [dec(mu) * 10 ** (rp.get("music_gain_db", 0) / 20)] if mu.exists() else []) + ([dec(vo)] if vo.exists() else [])
        for x in parts: m = min(len(bus), len(x)); rest[:m] += x[:m]
        mp, heard = film / "build" / "mix.wav", ""
        if vo.exists() and mp.exists():   # as heard: mix minus the rest (amix normalize=0 sums exactly), so mix_pro's voice sidechain on the bus counts
            mx = dec(mp); m = min(len(bus), len(mx)); bus = np.zeros_like(bus); bus[:m] = mx[:m] - rest[:m]; heard = ", as heard (mix - rest)"
        cl = cue_list(); fin = {t for t, c in cl if c.get("final")} or {cl[-1][0]}
        placed = [(c["src"], c["start_s"]) for c in rp.get("cues", [])]
        worst, msg = 0, []
        for t in sorted({t for t, _ in cl}):
            here = [c for u, c in cl if u == t]; tag = f"{t:g}s {'/'.join(c.get('role', '?') for c in here)}" + (" [final]" if t in fin else "")
            if placed and not any(src == (c.get("file") or f"synth:{c.get('synth')}") and t - 3 <= s0 <= t + 0.1 for c in here for src, s0 in placed):
                worst = 2; msg.append(f"{tag} not placed (dropped by mix_pro)"); continue
            if t not in fin and all(c.get("role", "").upper().startswith("AMBIENCE") for c in here):
                msg.append(f"{tag} bed (not a hit)"); continue   # a room tone / wind bed is meant to sit under the picture
            a, b = (int(max(0.0, t + o) * SR) for o in SFX_SPAN)
            s, r = win_db(bus[a:b], 0.02, -120), win_db(rest[a:b], 0.02, -120); i = int(np.argmax(s)); d = float(s[i] - r[i])
            lv = 2 if (d < SFX_FINAL if t in fin else d < SFX_FAIL) else 1 if t not in fin and d < SFX_WARN else 0
            worst = max(worst, lv); msg.append(f"{tag} {d:+.1f}" + ("" if not lv else " FAIL" if lv == 2 else " low"))
        rule = f"20 ms peak of the SFX bus{heard} vs the rest (ambience beds excepted; WARN < {SFX_WARN:g}, FAIL < {SFX_FAIL:g}, final >= {SFX_FINAL:+g} dB)"
        return (["PASS", "WARN", "FAIL"][worst], f"{rule}: " + "; ".join(msg))

    def slam():
        db = hop_db(audio()); sp = speech_hops(dec(vo), len(db)) if vo.exists() else None
        s = slams(db, speech=sp)
        return pf(not s, f"rises > {SLAM_DB:g} dB per {WIN} s after a window under {SLAM_LOW:g} dB in the {SLAM_LOOK:g} s before "
                         f"(accents do not excuse it{'; word onsets left out' if sp is not None else ''}): "
                         + (", ".join(f"{t}s {r:+} (from {lo})" for t, r, lo in s[:8]) if s else "none"))

    def score_falls():
        if not mu.exists(): return ("WARN", f"skipped: no music/{mu.name}")
        x = dec(mu); f = falls(hop_db(x), holds, end=min(dur(), len(x) / SR) - 0.5)       # the last ring-out is not a step
        return ("WARN" if f else "PASS", f"raw score falls > {FALL_DB:g} dB per {WIN} s outside holds, speech or not: "
                                         + (", ".join(f"{t}s {d:+}" for t, d in f[:8]) + (" ..." if len(f) > 8 else "") if f else "none"))

    def title_time():
        if not card: return ("WARN", "no end card to measure the title against")
        if "title_at" in meta: up, src = round(card["start"] - float(meta["title_at"]), 2), "film.json title_at"
        else:
            bp = film / "beats.md"; up, src = (beats_title(bp.read_text(encoding="utf-8"), title, card["start"]) if bp.exists() and title else None), "beats.md"
        if up is None: return ("WARN", f'undeterminable: no film.json "title_at" and no beats.md row names "{title}"')
        if up == "card" or up <= 0: return pf(True, f"the title is on the end card only ({src})")
        return pf(up >= TITLE_MIN, f"title up {up:.2f} s before the end card (min {TITLE_MIN:g}; from {src})")

    def static():
        t = th(); end = card["start"] if card else dur()
        d = np.abs(t[2:] - t[:-2]).mean((1, 2))                    # d[i]: change from i/2 s to i/2 + 1 s
        low = [i for i in range(len(d)) if (i + 2) / 2 <= end and d[i] < STATIC_DIFF]
        runs = []
        for i in low:
            if runs and runs[-1][1] == i - 1: runs[-1][1] = i
            else: runs.append([i, i])
        bad = [(a / 2, (b + 2) / 2) for a, b in runs if (b + 2 - a) / 2 > STATIC_S]
        return pf(not bad, f"stretches > {STATIC_S:g} s with change < {STATIC_DIFF}: {bad or 'none'} (story only; lowest per-second change {d.min():.2f})")

    def endcard():
        if not card: return pf(False, 'no film.json "endcard": {"start": s}')
        s, d, t = card["start"], dur(), th()
        last, story = t[-1], t[max(0, int((s - 0.5) * 2))]
        diff = float(np.abs(last - story).mean())
        n = len(list(frames.glob("f*.jpg"))); fps = n / d
        pick = frames / f"f{min(n - 1, int((s + 1.5) * fps)):05d}.jpg"
        (film / "build").mkdir(exist_ok=True); shutil.copy(pick, film / "build" / "endcard.jpg")
        p = float(meta.get("poster_sec", 3)); loop_end = max(0.0, p - 2) + 6      # mux.py cuts the hover loop from poster-2, 6 s
        ok = diff > 4 * STATIC_DIFF and loop_end <= s
        return pf(ok, f"last frame differs from the story by {diff:.1f}; poster {p} s, hover loop ends {loop_end:.1f} s (must be <= {s}); look at {film / 'build' / 'endcard.jpg'}")

    def jpegs():
        fs = sorted(frames.glob("f*.jpg")); bad = []
        for f in fs:
            with open(f, "rb") as h:
                a = h.read(2); h.seek(-2, 2); b = h.read(2)
            if a != b"\xff\xd8" or b != b"\xff\xd9": bad.append(f.name)
        want = int(ffprobe(master, "-select_streams", "v:0", "-count_packets", "-show_entries", "stream=nb_read_packets"))
        gaps = [f.name for i, f in enumerate(fs) if f.name != f"f{i:05d}.jpg"][:3]
        return pf(not bad and not gaps and len(fs) == want, f"{len(fs)} frames (master has {want}); broken: {bad[:5] or 'none'}; out of sequence: {gaps or 'none'}")

    def duration():
        d = dur(); s = card["start"] if card else d
        return pf(s <= STORY_MAX and (not card or CARD_MIN <= d - s <= CARD_MAX),
                  f"story {s:.2f} s (max {STORY_MAX:g})" + (f", end card {d - s:.2f} s (want {CARD_MIN:g}-{CARD_MAX:g})" if card else ", no end card"))

    def captions():
        vtt = out / f"{slug}.en.vtt"
        subs = " ".join((vtt.read_text(encoding="utf-8") if vtt.exists() else "").lower().split())
        if SIGNATURE in subs + (film / "script.json").read_text(encoding="utf-8").lower():
            return pf(False, "the end-card signature is in the subtitles or script (it is drawn only)")
        if title and title.lower() in subs: return ("WARN", f'"{title}" is on screen and in the English captions: drop the caption')
        return pf(True, "no duplicate of the on-screen title")

    print(f"gate {slug}  ({film})")
    for name, fn in [("sfx cues", cues), ("sfx audible", sfx_audible), ("loudness", loudness), ("silence", silence), ("rms steps", step_limit),
                     ("slam after breath", slam), ("duck depth", duck_depth), ("score falls", score_falls), ("static picture", static),
                     ("end card", endcard), ("title time", title_time), ("frames", jpegs), ("duration", duration), ("captions", captions)]:
        check(name, fn)
    fails = res.count("FAIL")
    print(f"{'FAIL' if fails else 'PASS'}  {slug}: {fails} failed, {res.count('WARN')} warnings")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    if sys.argv[1:] == ["--self-test"]: self_test(); sys.exit(0)
    sys.exit(gate(Path(sys.argv[1]), Path(sys.argv[2]) if len(sys.argv) > 2 else HERE / "out"))

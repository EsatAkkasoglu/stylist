"""Listen with numbers, since you can't hear: librosa reads the score and the sound effects; one tool fixes a score's hard stops.

  python listen.py music music.wav [out_dir] [--holds 18.8-20.5,...]   tempo, beat grid, key over time, sections, level per 0.25 s,
                                                                       falls (> 6 dB per 0.25 s, the film gate's rule) + music.png
  python listen.py sfx a.wav b.mp3 ... [out_dir]                       per file: onsets, centroid, decay, noise floor, pitch + sfx.png
  python listen.py cues <film dir>                                     per cue in sfx/cues.json: the key at t (a tune_to), the nearest
                                                                       beat and how far off, the music level there
  python listen.py tail in.wav out.wav [--max-fall 5] [--holds a-b,...] [--end s]
        where the score falls faster than --max-fall dB per 0.25 s, a hall tail of the last 0.4 s before the fall fills the gap
        (a noise impulse response, ~3 s RT60, low-passed): the notes stay, the hard stop becomes a ring-out. Writes out.wav and
        prints the falls before / after.
Needs librosa (uv run --with librosa python listen.py ...), numpy, scipy, soundfile; matplotlib only for the PNGs.
Library audio is data: run this with python -I, never run anything that came with a download.
"""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf

WIN, HOP, FALL_DB = 0.25, 0.05, 6.0          # the film gate's fall rule (tools/films/gate.py)
PCS = "C C# D D# E F F# G G# A A# B".split()
MAJ = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])   # Krumhansl-Kessler key profiles
MIN = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])


def lr():
    import librosa; return librosa


def load(p, sr=22050):
    return lr().load(str(p), sr=sr, mono=True)[0], sr


def hop_db(x, sr, win=WIN, hop=HOP):
    """dB of `win` windows every `hop` s (the gate's sliding window), floored at -60"""
    n, h = int(win * sr), int(hop * sr); e = np.square(x).mean(1) if x.ndim == 2 else np.square(x)   # stereo: as the gate does
    c = np.concatenate([[0.0], np.cumsum(e, dtype=np.float64)]); st = np.arange(0, max(1, len(e) - n + 1), h)
    return np.maximum(10 * np.log10((c[np.minimum(st + n, len(e))] - c[st]) / n + 1e-20), -60.0)


def falls(db, holds=(), end=None, hop=HOP, win=WIN, limit=FALL_DB):
    k, out = int(round(win / hop)), []
    for j in range(k, len(db)):
        t = j * hop
        if db[j - k] - db[j] > limit and not any(a <= t < b for a, b in holds) and (end is None or t < end):
            if out and t - out[-1][0] < win: continue
            out.append((round(t, 2), round(float(db[j] - db[j - k]), 1)))
    return out


def key_of(chroma):
    """(name, pitch classes of its triad, correlation) for a 12-bin chroma vector"""
    best = max(((np.corrcoef(np.roll(p, k), chroma)[0, 1], k, q) for p, q in ((MAJ, "major"), (MIN, "minor")) for k in range(12)))
    r, k, q = best; third = 4 if q == "major" else 3
    return f"{PCS[k]} {q}", sorted({k, (k + third) % 12, (k + 7) % 12}), round(float(r), 2)


def analyse_music(path, holds=()):
    L = lr(); x, sr = load(path)
    tempo, beats = L.beat.beat_track(y=x, sr=sr, units="time")
    ch = L.feature.chroma_cqt(y=x, sr=sr, hop_length=512); ct = L.frames_to_time(np.arange(ch.shape[1]), sr=sr, hop_length=512)
    keys = []
    for t0 in np.arange(0, len(x) / sr, 2.0):                                  # key per 2 s window
        m = (ct >= t0) & (ct < t0 + 2.0)
        if m.any() and ch[:, m].sum() > 1e-3: keys.append((round(float(t0), 1), *key_of(ch[:, m].mean(1))))
    feat = np.vstack([L.util.normalize(ch, axis=0), L.feature.mfcc(y=x, sr=sr, hop_length=512, n_mfcc=13)])
    nseg = int(np.clip(len(x) / sr / 6, 2, 12))                                 # about one section per 6 s
    bounds = L.frames_to_time(L.segment.agglomerative(feat, nseg), sr=sr, hop_length=512)
    db = hop_db(x, sr); h, p = L.effects.hpss(x)
    return {"file": str(path), "dur": round(len(x) / sr, 2), "tempo": round(float(np.atleast_1d(tempo)[0]), 1),
            "beats": [round(float(b), 3) for b in beats], "key_overall": key_of(ch.mean(1))[0],
            "keys": [{"t": k[0], "key": k[1], "tune_to": k[2], "r": k[3]} for k in keys],
            "sections": [round(float(b), 2) for b in bounds],
            "percussive_share": round(float(np.sum(p ** 2) / (np.sum(x ** 2) + 1e-12)), 2),
            "falls": falls(db, holds), "_db": db, "_x": x, "_sr": sr}


def plot_music(a, out):
    import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
    fig, ax = plt.subplots(2, 1, figsize=(16, 5), gridspec_kw={"height_ratios": [3, 1]}, sharex=True)
    t = np.arange(len(a["_db"])) * HOP
    ax[0].plot(t, a["_db"], lw=.8); ax[0].set_ylim(-60, 0); ax[0].set_ylabel("dB / 0.25 s")
    for b in a["beats"]: ax[0].axvline(b, color=".85", lw=.4, zorder=0)
    for s in a["sections"]: ax[0].axvline(s, color="tab:green", lw=1.2)
    for f, d in a["falls"]: ax[0].axvline(f, color="tab:red", lw=1.5); ax[0].text(f, -5, f"{d}", color="tab:red", fontsize=7)
    for k in a["keys"]: ax[1].text(k["t"], .4, k["key"].replace(" major", "").replace(" minor", "m"), fontsize=7, rotation=90)
    ax[1].set_yticks([]); ax[1].set_xlabel("s")
    ax[0].set_title(f"{Path(a['file']).name}: {a['tempo']} bpm, {a['key_overall']}; green = sections, red = falls > {FALL_DB:g} dB", fontsize=9)
    plt.tight_layout(); plt.savefig(out, dpi=70); plt.close()


def analyse_sfx(path):
    L = lr(); x, sr = load(path, 44100)
    rms = L.feature.rms(y=x, frame_length=1024, hop_length=256)[0]; db = 20 * np.log10(rms + 1e-9); pk = db.max()
    on = L.onset.onset_detect(y=x, sr=sr, hop_length=256, backtrack=True, units="time")
    ipk = int(db.argmax()); after = np.where(db[ipk:] < pk - 30)[0]
    cen = L.feature.spectral_centroid(y=x, sr=sr, n_fft=1024, hop_length=256)[0]
    f0 = L.yin(x, fmin=80, fmax=4000, sr=sr, frame_length=2048)
    loud = db[: len(f0)] > pk - 20 if len(f0) <= len(db) else np.ones(len(f0), bool)
    midi = float(np.median(L.hz_to_midi(f0[loud[: len(f0)]]))) if loud.any() else None
    return {"file": str(path), "dur": round(len(x) / sr, 2), "onsets": [round(float(o), 3) for o in on[:12]],
            "peak_t": round(ipk * 256 / sr, 3), "decay_30db_s": round((after[0] if len(after) else len(db) - ipk) * 256 / sr, 2),
            "centroid_hz": int(np.median(cen[db[: len(cen)] > pk - 30])), "floor_db": round(float(np.percentile(db, 10) - pk), 1),
            "pitch": (f"{PCS[int(round(midi)) % 12]}{int(round(midi)) // 12 - 1}" if midi else None), "_db": db, "_sr": sr}


def cues(film):
    film = Path(film); a = analyse_music(film / "music" / "music.wav")
    beats, out = np.array(a["beats"]), []
    for c in json.loads((film / "sfx" / "cues.json").read_text("utf8")):
        t = c.get("t", c.get("frame", 0) / 30); k = max((k for k in a["keys"] if k["t"] <= t), key=lambda k: k["t"], default=a["keys"][0])
        nb = float(beats[np.abs(beats - t).argmin()]) if len(beats) else t
        out.append({"t": t, "role": c.get("role"), "key": k["key"], "tune_to": k["tune_to"], "beat": round(nb, 3),
                    "off_beat_ms": round((t - nb) * 1000), "music_db": round(float(a["_db"][min(len(a["_db"]) - 1, int(t / HOP))]), 1),
                    "has_tune_to": "tune_to" in c})
    return a, out


def tail(src, dst, max_fall=5.0, holds=(), end=None, rt60=3.0):
    """fill every fall faster than max_fall dB / 0.25 s with a hall tail of what played just before it"""
    from scipy.signal import fftconvolve, butter, sosfilt
    x, sr = sf.read(str(src), always_2d=True)
    end = len(x) / sr - 0.5 if end is None else end                            # the last ring-out is not a fall (gate rule)
    before = falls(hop_db(x, sr), holds, end, limit=max_fall)
    n = int(rt60 * sr); rng = np.random.default_rng(1)
    env = np.exp(-6.9 * np.arange(n) / n)                                       # -60 dB over rt60
    sos = butter(2, 5000, "low", fs=sr, output="sos")
    ir = np.stack([sosfilt(sos, rng.standard_normal(n)) * env for _ in range(2)], 1)
    ir /= np.sqrt(np.sum(ir ** 2, 0, keepdims=True))
    y = x.copy(); ch = min(2, x.shape[1])
    todo = before
    for _ in range(4):                                                          # re-measure after each pass: the gate's window slides
        for t, d in todo:
            a, b = int((t - .45) * sr), int(t * sr)                                 # what played up to the drop; the tail fills [t, t + 0.25]
            seg = x[max(0, a):b] * np.hanning(b - max(0, a))[:, None]
            tl = np.stack([fftconvolve(seg[:, i % x.shape[1]], ir[:, i]) for i in range(ch)], 1)
            tl = tl[len(seg):]                                                      # only the decay: nothing added before the drop
            tl *= np.minimum(1, np.arange(len(tl)) / (.03 * sr))[:, None]            # 30 ms fade-in, no click
            e = min(len(y), b + len(tl)); w = int(WIN * sr)
            lvl = lambda z, s: 10 * np.log10(np.mean(np.square(z[s:s + w])) + 1e-20)
            pre = np.sqrt(np.mean(x[b - w:b] ** 2) + 1e-12); g = pre / (np.sqrt(np.mean(tl[:w] ** 2)) + 1e-12) * .1
            for _ in range(16):                                                      # raise the tail until this fall is <= max_fall
                z = y[b - w:b + w].copy(); z[w:, :ch] += tl[:w] * g
                if lvl(z, 0) - lvl(z, w) <= max_fall: break
                g *= 1.3
            y[b:e, :ch] += tl[: e - b] * g
        todo = falls(hop_db(y, sr), holds, end, limit=max_fall)
        if not todo: break
    pk = np.abs(y).max()
    if pk > .98: y *= .98 / pk
    sf.write(str(dst), y.astype(np.float32), sr, subtype="PCM_24")
    after = falls(hop_db(y, sr), holds, end, limit=FALL_DB)
    return before, after


def _holds(argv):
    if "--holds" not in argv: return []
    return [tuple(float(v) for v in h.split("-")) for h in argv[argv.index("--holds") + 1].split(",") if h]


def _opt(argv, k, d):
    return float(argv[argv.index(k) + 1]) if k in argv else d


def _strip(d): return {k: v for k, v in d.items() if not k.startswith("_")}


if __name__ == "__main__":
    av = sys.argv[1:]
    if not av: print(__doc__); sys.exit(1)
    cmd, args, skip = av[0], [], False
    for a in av[1:]:                                   # positionals: everything but --flag value pairs
        if skip: skip = False
        elif a.startswith("--"): skip = True
        else: args.append(a)
    if cmd == "music":
        a = analyse_music(args[0], _holds(av)); out = Path(args[1]) if len(args) > 1 else Path(args[0]).parent
        out.mkdir(parents=True, exist_ok=True); plot_music(a, out / "music.png")
        r = _strip(a); r["beats"] = f"{len(a['beats'])} beats, first {a['beats'][:4]}"
        r["keys"] = " | ".join(f"{k['t']}s {k['key']}" for k in a["keys"])
        print(json.dumps(r, indent=1, ensure_ascii=False)); print("plot:", out / "music.png")
    elif cmd == "sfx":
        files = [a for a in args if Path(a).is_file()]; out = Path(args[-1]) if not Path(args[-1]).is_file() else None
        rs = [analyse_sfx(f) for f in files]
        for r in rs: print(json.dumps(_strip(r), ensure_ascii=False))
        if out:
            import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
            out.mkdir(parents=True, exist_ok=True); fig, ax = plt.subplots(len(rs), 1, figsize=(12, 1.8 * len(rs)), squeeze=False)
            for a_, r in zip(ax[:, 0], rs):
                a_.plot(np.arange(len(r["_db"])) * 256 / r["_sr"], r["_db"]); a_.set_ylim(-80, 0); a_.set_title(Path(r["file"]).name, fontsize=8)
            plt.tight_layout(); plt.savefig(out / "sfx.png", dpi=60); plt.close(); print("plot:", out / "sfx.png")
    elif cmd == "cues":
        a, rows = cues(args[0]); print(f"{a['tempo']} bpm, {a['key_overall']}, falls {a['falls']}")
        for r in rows: print(json.dumps(r, ensure_ascii=False))
    elif cmd == "tail":
        b, a = tail(args[0], args[1], _opt(av, "--max-fall", 5.0), _holds(av), _opt(av, "--end", None))
        print("falls before:", b); print("falls after (gate rule):", a or "none")
    else:
        print(__doc__); sys.exit(1)

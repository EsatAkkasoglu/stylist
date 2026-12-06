"""Procedural sound effects in numpy/scipy (our own code, no samples): thump, click, chime, riser, foley, ambience beds.

  from sfx_synth import EFFECTS, add, SR       # every effect: fn(v=1.0, ...) -> mono float32 array at 48 kHz
  buf = np.zeros((10 * SR, 2), np.float32)       # mono (N,) or stereo (N, 2)
  add(buf, EFFECTS["thump"](v=0.8), at=2.5, gain=1.0, pan=-0.3)
  python sfx_synth.py [out_dir]                  # self-check: renders every effect to out_dir/<name>.wav

Used by mix_pro.py for "synth" cues ({"synth": "chime", "args": {"f": 1320}}). Each effect takes v (peak 0..1, the output
peaks at 0.9*v) and, where it makes sense, d (length in seconds: exactly round(d*48000) samples), f (main pitch, Hz) and
seed (same seed, same sound). Never a whoosh, swoosh or air sweep (house rule): the riser is tonal, the beds move slowly.
Needs numpy, scipy.
"""
import os, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000


def _n(d):
    return max(1, int(round(d * SR)))


def _t(d):
    return np.arange(_n(d)) / SR


def _noise(d, seed):
    return np.random.default_rng(seed).standard_normal(_n(d))


def _f(x, kind, f, order=2):
    """Butterworth filter; kind 'low' | 'high' | 'band' (f = (lo, hi))."""
    f = np.clip(f, 20, SR / 2 - 100)
    return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x)


def _env(d, a=0.002, k=10.0):
    """Linear attack of `a` s, then exp decay at rate k (1/s)."""
    t = _t(d)
    return np.minimum(t / max(a, 1e-6), 1) * np.exp(-k * np.maximum(t - a, 0))


def _ping(d, f, k, phase=0.0):
    t = _t(d)
    return np.sin(2 * np.pi * f * t + phase) * _env(d, 0.0005, k)


def _sweep(d, f0, f1):
    """Sine gliding exponentially from f0 to f1 over d."""
    t = _t(d)
    return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t / d)) / SR)


def _at(x, s, d):
    """x placed at s seconds inside a d-second silence."""
    out = np.zeros(_n(d)); i = int(s * SR)
    if i < len(out):
        out[i:i + len(x)] += x[: len(out) - i]
    return out


def _out(x, v):
    """Remove DC, short fades (no clicks at the ends), peak at 0.9*v. Every effect ends here."""
    x = np.asarray(x, np.float64); x = x - x.mean()
    m = min(len(x) // 4, int(0.004 * SR))
    if m:
        x[-m:] *= np.linspace(1, 0, m)
        x[:8] *= np.linspace(0, 1, min(8, len(x)))
    pk = np.abs(x).max()
    return (x * (0.9 * v / pk if pk > 0 else 0)).astype(np.float32)


# ---- one-shots ----

def thump(v=1.0, d=0.5, f=55):
    """Soft low hit: a sine dropping from 2.2*f to f, with a little felt on top."""
    body = _sweep(d, f * 2.2, f) * _env(d, 0.003, 9)
    felt = _f(_noise(d, 1), "low", 400) * _env(d, 0.001, 60) * 0.5
    return _out(body + felt, v)


def click(v=1.0, d=0.04, f=3000, seed=0):
    """Short UI click: band-limited noise snap plus a tiny tone at f."""
    snap = _f(_noise(d, seed), "band", (f * 0.6, f * 1.8)) * _env(d, 0.0003, 260)
    return _out(snap + 0.4 * _ping(d, f, 300), v)


def tick(v=1.0, d=0.02, f=3800, seed=0):
    """Clock tick: brighter and shorter than click."""
    snap = _f(_noise(d, seed), "band", (f * 0.6, f * 2)) * _env(d, 0.0002, 500)
    return _out(snap + 0.6 * _ping(d, f, 450) + 0.3 * _ping(d, f * 1.53, 600), v)


def pop(v=1.0, d=0.09, f=600):
    """Bubble pop: a quick upward pitch flick."""
    return _out(_sweep(d, f * 0.6, f * 1.8) * _env(d, 0.001, 55), v)


def chime(v=1.0, d=1.6, f=880):
    """Bright reward chime: a struck bar (partials 1, 2.76, 5.4, 8.93)."""
    x = sum(a * _ping(d, f * r, k) for r, a, k in ((1, 1, 2.5), (2.76, 0.5, 5), (5.4, 0.25, 9), (8.93, 0.12, 15)))
    return _out(x, v)


def bell(v=1.0, d=3.0, f=440):
    """Church-style bell: hum, prime, minor tierce, quint, nominal, each ringing its own time."""
    parts = ((0.5, 0.6, 0.8), (1, 1, 1.2), (1.2, 0.5, 1.6), (1.5, 0.35, 2), (2, 0.6, 2.4), (2.5, 0.2, 3.5), (3, 0.15, 4.5))
    x = sum(a * _ping(d, f * r * (1 + 0.002 * i), k) for i, (r, a, k) in enumerate(parts))
    return _out(x + 0.05 * _f(_noise(d, 3), "band", (f, f * 6)) * _env(d, 0.0005, 80), v)


def riser(v=1.0, d=2.0, f0=110, f1=440):
    """Tonal build-up that ends exactly at d: detuned saws gliding up, tremolo speeding up, crescendo. No noise."""
    t = _t(d); u = t / d
    x = np.zeros_like(t)
    for det in (0.995, 1.0, 1.006):
        ph = np.cumsum(f0 * det * (f1 / f0) ** u) / SR
        x += sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, 9))   # band-limited saw, 8 harmonics
    trem = 1 - 0.35 * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(2 + 14 * u ** 2) / SR))
    return _out(x * trem * u ** 2.2, v)


def impact(v=1.0, d=1.5, f=42, seed=0):
    """Big hit: sub drop, a body at 120 Hz and a dark crack."""
    sub = _sweep(d, f * 2.5, f) * _env(d, 0.002, 3.5)
    body = _ping(d, 120, 12) * 0.5
    crack = _f(_noise(d, seed), "low", 3500) * _env(d, 0.0005, 30) * 0.6
    return _out(sub + body + crack, v)


def _crackle(d, rate, lo, hi, seed, env=None):
    """Sparse short grains of band noise: the crinkle of paper (rate grains/s, shaped by env over d)."""
    g = np.random.default_rng(seed); n = _n(d); x = np.zeros(n)
    e = np.ones(n) if env is None else env
    for s in g.uniform(0, d, int(rate * d)):
        i = int(s * SR); ln = int(g.uniform(0.002, 0.012) * SR)
        if i + ln < n:
            x[i:i + ln] += g.standard_normal(ln) * np.exp(-np.linspace(0, 6, ln)) * g.uniform(0.2, 1) * e[i]
    return _f(x, "band", (lo, hi))


def paper_rustle(v=1.0, d=0.7, seed=0):
    """Handled paper: crinkle grains over a soft band of noise, swelling and settling."""
    e = np.sin(np.pi * _t(d) / d) ** 0.7
    bed = _f(_noise(d, seed + 1), "band", (1500, 7000)) * e * 0.15
    return _out(_crackle(d, 220, 1200, 9000, seed, e) + bed, v)


def page_turn(v=1.0, d=0.55, seed=0):
    """Page turn: a lift of crinkles, then the page landing (soft low flap)."""
    u = _t(d) / d
    lift = _crackle(d, 160, 900, 7000, seed, np.clip(u * 3, 0, 1) * np.clip((0.85 - u) * 6, 0, 1))
    flap = _at(_f(_noise(0.08, seed + 2), "low", 900) * _env(0.08, 0.004, 45), d * 0.78, d)
    return _out(lift + 1.5 * flap, v)


def pen_scratch(v=1.0, d=0.9, strokes=4, seed=0):
    """Pen on paper: rough band noise in strokes, with a grainy flutter."""
    g = np.random.default_rng(seed); t = _t(d)
    x = _f(_noise(d, seed), "band", (2500, 7000))
    rough = 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * np.cumsum(g.uniform(180, 320) + 60 * np.sin(7 * t)) / SR))
    sk = np.clip(np.sin(np.pi * strokes * t / d), 0, None) ** 0.5   # pen down/up per stroke
    return _out(x * rough * sk, v)


def typewriter_key(v=1.0, seed=0, ding=False):
    """Typewriter key: type-bar snap, metal ring, platen thud. ding=True adds the carriage-return bell."""
    d = 1.0 if ding else 0.18
    snap = _f(_noise(d, seed), "band", (2000, 6000)) * _env(d, 0.0002, 350)
    ring = 0.35 * _ping(d, 1250, 60) + 0.2 * _ping(d, 2330, 80)
    thud = 0.5 * _ping(d, 150, 40) + 0.4 * _f(_noise(d, seed + 1), "low", 600) * _env(d, 0.001, 70)
    x = snap + ring + _at(thud[: _n(0.15)], 0.006, d)
    if ding:
        x = x + _at(0.5 * chime(1, 0.8, 2100), 0.15, d)
    return _out(x, v)


def mechanical_clunk(v=1.0, d=0.45, seed=0):
    """Latch or lever: two heavy transients 35 ms apart, low metal body, short rattle."""
    def hit(s):
        h = _f(_noise(d, seed + s), "low", 1800) * _env(d, 0.0005, 70) + 0.6 * _ping(d, 95, 18) + 0.3 * _ping(d, 190, 25)
        return h + 0.2 * _ping(d, 730, 40) * np.sin(2 * np.pi * 31 * _t(d))
    return _out(hit(0) + 0.7 * _at(hit(1), 0.035, d), v)


def glass_tink(v=1.0, d=0.9, f=2600):
    """Glass tapped: high inharmonic partials, clean and short."""
    x = sum(a * _ping(d, f * r, k) for r, a, k in ((1, 1, 7), (2.32, 0.6, 10), (4.25, 0.3, 16), (6.63, 0.15, 25)))
    return _out(x + 0.3 * _f(_noise(d, 5), "high", 6000) * _env(d, 0.0002, 600), v)


def water_drop(v=1.0, d=0.18, f=900):
    """Water drop: a sine flicking up exponentially (the 'bloop'), with a faint second ripple."""
    one = lambda: _sweep(0.08, f, f * 2.4) * _env(0.08, 0.0005, 70)
    return _out(_at(one(), 0, d) + 0.25 * _at(one(), 0.06, d), v)


def footstep(v=1.0, surface="hard", seed=0):
    """One step: heel then toe ~70 ms later. surface 'hard' (floor, click on top) or 'soft' (carpet, grass)."""
    d = 0.35; hard = surface == "hard"
    def part(s, a):
        x = _f(_noise(d, seed + s), "low", 2500 if hard else 700) * _env(d, 0.001, 45) + 0.5 * _ping(d, 90, 30)
        if hard:
            x += 0.4 * _f(_noise(d, seed + s + 9), "high", 3000) * _env(d, 0.0002, 300)
        return a * x
    return _out(part(0, 1) + _at(part(1, 0.55), 0.07, d), v)


def door_knock(v=1.0, n=3, gap=0.18, seed=0):
    """Knuckles on a wooden door: n knocks, each a short wood resonance."""
    d = gap * n + 0.25; x = np.zeros(_n(d)); g = np.random.default_rng(seed)
    for i in range(n):
        k = 0.3 * _ping(0.25, 185, 30) + 0.25 * _ping(0.25, 430, 45) + 0.12 * _ping(0.25, 760, 60)
        k = k + 0.4 * _f(_noise(0.25, seed + i), "low", 1500) * _env(0.25, 0.0005, 120)
        x += _at(k * g.uniform(0.8, 1.0), i * gap + g.uniform(-0.01, 0.01) * (i > 0), d)
    return _out(x, v)


def heartbeat(v=1.0, bpm=70, beats=4):
    """Lub-dub at bpm: two low thumps per beat."""
    p = 60 / bpm; d = p * beats; x = np.zeros(_n(d))
    for b in range(beats):
        x += _at(thump(1, 0.18, 48), b * p, d) + 0.7 * _at(thump(1, 0.15, 58), b * p + 0.16, d)
    return _out(x, v)


def camera_shutter(v=1.0, seed=0):
    """Mechanical camera shutter: open click, a short spring buzz, close click."""
    d = 0.2
    cl = lambda s: _f(_noise(0.03, seed + s), "band", (1500, 8000)) * _env(0.03, 0.0002, 250) + 0.3 * _ping(0.03, 3100, 200)
    buzz = 0.15 * _f(_noise(0.05, seed + 2), "band", (800, 3000)) * (0.5 + 0.5 * np.sin(2 * np.pi * 180 * _t(0.05)))
    return _out(_at(cl(0), 0, d) + _at(buzz, 0.012, d) + 0.8 * _at(cl(1), 0.07, d), v)


def coin(v=1.0, f=988):
    """Coin / reward: two quick bell-like notes, f then a fourth up (B5 -> E6 by default)."""
    d = 0.7
    note = lambda fr, ln: sum(a * _ping(ln, fr * r, k) for r, a, k in ((1, 1, 6), (2, 0.3, 9), (3, 0.15, 12)))
    return _out(0.8 * _at(note(f, 0.08), 0, d) + _at(note(f * 4 / 3, 0.6), 0.075, d), v)


def sparkle(v=1.0, d=1.2, n=16, f=2400, seed=0):
    """Magic sparkle: tiny high pings on a pentatonic over f, thinning out."""
    g = np.random.default_rng(seed); x = np.zeros(_n(d)); steps = (0, 2, 4, 7, 9, 12, 14, 16, 19)
    for s in np.sort(g.uniform(0, d * 0.8, n) ** 1.5 / (d * 0.8) ** 0.5):
        fr = f * 2 ** (g.choice(steps) / 12)
        x += _at(g.uniform(0.3, 1) * (1 - s / d) * (_ping(0.25, fr, 18) + 0.3 * _ping(0.25, fr * 2.01, 30)), s, d)
    return _out(x, v)


# ---- beds (loopable textures, slow movement) ----

def _lfo(d, rate, seed, lo=0.0, hi=1.0):
    """Smooth random control signal between lo and hi, changing about `rate` times a second."""
    g = np.random.default_rng(seed); k = max(2, int(d * rate) + 2); p = g.uniform(lo, hi, k)
    u = _t(d) * (k - 1) / d; i = np.minimum(u.astype(int), k - 2); s = u - i
    return p[i] + (p[i + 1] - p[i]) * s * s * (3 - 2 * s)   # smoothstep between random points: no corners


def wind_bed(v=1.0, d=8.0, seed=0):
    """Wind ambience: three low noise bands, each rising and falling slowly in gusts (no fast sweeps)."""
    x = sum(_f(_noise(d, seed + i), "band", band) * _lfo(d, 0.4, seed + 10 + i, 0.15, 1)
            for i, band in enumerate(((60, 250), (200, 700), (600, 1600))))
    return _out(x, v)


def rain_bed(v=1.0, d=8.0, density=500, seed=0):
    """Rain: a soft high hiss plus many tiny drop ticks (density per second)."""
    g = np.random.default_rng(seed); x = 0.12 * _f(_noise(d, seed), "band", (1500, 9000))
    drops = np.zeros(_n(d))
    for s, a in zip(g.uniform(0, d, int(density * d)), g.uniform(0.05, 1, int(density * d)) ** 2):
        i = int(s * SR); drops[i:i + 96] += a * g.standard_normal(min(96, len(drops) - i)) * np.exp(-np.linspace(0, 8, min(96, len(drops) - i)))
    return _out(x + _f(drops, "band", (1500, 8000)), v)


def crowd_bed(v=1.0, d=8.0, voices=12, seed=0):
    """Crowd murmur (walla): voices of pulsed buzz through vowel formants, in syllables, nothing intelligible."""
    g = np.random.default_rng(seed); n = _n(d); x = np.zeros(n)
    vowels = ((730, 1090), (530, 1840), (270, 2290), (570, 840), (300, 870), (660, 1700))
    for _ in range(voices):
        f0 = g.uniform(95, 230); t = 0.0; gain = g.uniform(0.4, 1)
        while t < d:
            ln = g.uniform(0.12, 0.32); m = _n(ln)
            if g.random() < 0.78:   # talking, else a pause
                fp = f0 * (1 + 0.08 * np.sin(np.linspace(0, np.pi * g.uniform(-1, 1), m)))
                buzz = np.diff(np.floor(np.cumsum(fp) / SR), prepend=0)   # one impulse per glottal period
                syl = sum(_f(buzz, "band", (fr * 0.85, fr * 1.15)) for fr in vowels[g.integers(len(vowels))])
                syl = syl * np.hanning(m) * gain; i = int(t * SR)
                x[i:i + m] += syl[: n - i]
            t += ln
    return _out(_f(x, "low", 3500), v)


EFFECTS = {f.__name__: f for f in (thump, click, tick, pop, chime, bell, riser, impact, paper_rustle, page_turn, pen_scratch,
                                    typewriter_key, mechanical_clunk, glass_tink, water_drop, footstep, door_knock, heartbeat,
                                    camera_shutter, coin, sparkle, wind_bed, rain_bed, crowd_bed)}


def add(buf, x, at, gain=1.0, pan=0.0):
    """Mix mono x into buf (mono (N,) or stereo (N, 2)) at `at` seconds, linear gain, equal-power pan -1..1 (in place)."""
    i = int(round(at * SR))
    if i < 0:
        x, i = x[-i:], 0
    m = max(0, min(len(x), len(buf) - i))
    if buf.ndim == 1:
        buf[i:i + m] += gain * x[:m]
    else:
        a = (pan + 1) * np.pi / 4
        buf[i:i + m] += gain * np.sqrt(2) * np.outer(x[:m], (np.cos(a), np.sin(a)))
    return buf


if __name__ == "__main__":   # self-check: every effect renders, is audible, never clips, lengths are exact
    from scipy.io import wavfile
    out = Path(sys.argv[1] if len(sys.argv) > 1 else Path(os.environ.get("STYLIST_ASSETS") or Path.home() / "stylist-assets") / "sfx_synth")
    out.mkdir(parents=True, exist_ok=True)
    assert len(EFFECTS) >= 23 and not any(w in n for n in EFFECTS for w in ("whoosh", "swoosh", "swish", "woosh", "air", "tape")), "no whooshes"
    for name, fn in EFFECTS.items():
        x = fn()
        pk, rms = float(np.abs(x).max()), float(np.sqrt(np.mean(x.astype(np.float64) ** 2)))
        assert x.dtype == np.float32 and x.ndim == 1 and np.isfinite(x).all(), name
        assert 0.85 <= pk <= 0.9001, f"{name}: peak {pk:.3f}"                      # audible and never clips (-0.9 dBFS)
        assert 20 * np.log10(rms) > -40, f"{name}: rms {20 * np.log10(rms):.1f} dBFS"
        assert abs(x[0]) < 1e-3 and abs(x[-1]) < 1e-3, f"{name}: starts or ends with a click"
        assert np.array_equal(x, fn()), f"{name}: not deterministic"
        wavfile.write(out / f"{name}.wav", SR, x)
        print(f"{name:17s} {len(x) / SR:5.2f} s  peak {20 * np.log10(pk):5.1f} dBFS  rms {20 * np.log10(rms):6.1f} dBFS")
    for name in ("thump", "riser", "wind_bed", "sparkle"):
        assert len(EFFECTS[name](d=0.75)) == 36000, f"{name}: d=0.75 must give exactly 36000 samples"
    assert len(riser(d=18 / 24)) == 36000 and np.abs(riser()[-4800:]).max() > 0.5, "riser lasts exactly d and peaks at its end"
    assert not np.array_equal(click(seed=1), click(seed=2)), "seed varies the sound"
    st = add(np.zeros((SR, 2), np.float32), thump(), 0.1, 0.5, pan=-1)
    assert np.abs(st[:, 1]).max() < 1e-6 < np.abs(st[:, 0]).max() and int(np.argmax(np.abs(st[:, 0]) > 0)) >= int(0.1 * SR) - 8, "pan/at"
    mono = add(np.zeros(SR // 10, np.float32), impact(), 0.05)   # runs past the end: truncated, no error
    assert np.abs(mono).max() > 0
    print(f"ok: {len(EFFECTS)} effects -> {out}")

"""The kit's own orchestra: a small SFZ player over CC0 sample libraries (VSCO 2 CE, VCSL), plucked-string models, a hall.
numpy, scipy and soundfile only. Samples live outside the repo in $STYLIST_ASSETS/samples (default ~/stylist-assets).

  python sampler.py --fetch      # git partial clone of only the mapped instruments (about 2.6 GB of samples), once
  python sampler.py [out_dir]    # self-check: every voice sounds, a 20 s orchestral cue and a 10 s piano cue

  import sampler as S
  x = S.note("violins", 62, 2.0, vel=0.6, attack=0.2)       # mono float32 @ 48 kHz, ~dur + release long
  y = S.hit("snare2", "taps", 0.5)                           # unpitched: a variant name from HITS
  z = S.note("pluck:koto", 67, 1.0)                          # physically modelled pluck (no samples needed)
  mix = S.render([{"inst": "horn", "pan": -0.2, "level": 0.8,
                   "notes": [(0.0, 65, 0.7, 1.5, None), (1.5, 67, 0.7, 1.0, "stac")]}], dur=4, space="hall")
render(): per part a note list (time s, midi, velocity 0..1, duration s, articulation | None) → stereo (N, 2) float32.
Articulation picks the sibling voice (horn + "stac" → horn_stac); for HITS instruments midi is ignored and the
articulation names the variant. Voice names (INST, ALIAS, HITS, PLUCKS) are what styles and score.py use.
Levels: every sample is measured once (cached in samples/levels.json) so vel 0.8 plays at RMS 0.1, hits at peak 0.4.
"""
import atexit, json, os, re, subprocess, sys
from fractions import Fraction
from functools import lru_cache
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, iirpeak, lfilter, resample_poly, sosfilt

SR = 48000
ROOT = Path(os.environ.get("STYLIST_ASSETS") or Path.home() / "stylist-assets") / "samples"
LIBS = {"vsco2ce": ("https://github.com/sgossner/VSCO-2-CE.git", "SFZ", "VS Chamber Orchestra: Community Edition (Versilian Studios)"),
        "vcsl": ("https://github.com/sgossner/VCSL.git", "sfz", "Versilian Community Sample Library (Versilian Studios)")}
V, A, CH = "vsco2ce/", "vcsl/Aerophones/", "vcsl/Chordophones/"
ID, PI, FI, MB = "vcsl/Idiophones/Struck Idiophones/", "vcsl/Idiophones/Plucked Idiophones/", "vcsl/Idiophones/Friction Idiophones/", "vcsl/Membranophones/Struck Membranophones/"
GM = V + "GM-StylePerc.sfz"

# voice -> (sfz, kind, release s[, options]). sus = held (looped past the sample's end), dec = rings and stops.
# options: detune = two copies this many cents apart; octave = the samples sound this much above their SFZ keys (mapped at
# written pitch, measured), so notes stay at sounding pitch.
INST = {
    "violins": (V + "ViolinEnsSusVib.sfz", "sus", .35), "violins_trem": (V + "ViolinEnsTrem.sfz", "sus", .3),
    "violins_pizz": (V + "ViolinEnsPizz.sfz", "dec", .15), "violins_spic": (V + "ViolinEnsSpic.sfz", "dec", .1),
    "violin": (V + "SViolinVib.sfz", "sus", .3), "violin_pizz": (V + "SViolinPizz.sfz", "dec", .15),
    "violas": (V + "ViolaEnsSusVib.sfz", "sus", .35), "violas_pizz": (V + "ViolaEnsPizz.sfz", "dec", .15),
    "violas_spic": (V + "ViolaEnsSpic.sfz", "dec", .1),
    "cellos": (V + "CelloEnsSusVib.sfz", "sus", .4), "cellos_pizz": (V + "CelloEnsPizz.sfz", "dec", .2),
    "cellos_spic": (V + "CelloEnsSpic.sfz", "dec", .12), "cellos_trem": (V + "CelloEnsTrem.sfz", "sus", .3),
    "contrabass": (V + "ContrabassSusVB.sfz", "sus", .4), "contrabass_pizz": (V + "ContrabassPizz.sfz", "dec", .2),
    "contrabass_spic": (V + "ContrabassSpic.sfz", "dec", .12),
    "harp": (V + "Harp.sfz", "dec", 1.2),
    "flute": (V + "FluteSusVib.sfz", "sus", .25), "flute_stac": (V + "FluteStac.sfz", "dec", .1),
    "piccolo": (V + "PiccoloSus.sfz", "sus", .2, {"octave": 12}), "oboe": (V + "OboeSusVib.sfz", "sus", .25), "oboe_stac": (V + "OboeStac.sfz", "dec", .1),
    "clarinet": (V + "ClarinetSus.sfz", "sus", .25), "clarinet_stac": (V + "ClarinetStac.sfz", "dec", .1),
    "bassoon": (V + "BassoonSus.sfz", "sus", .25), "bassoon_stac": (V + "BassoonStac.sfz", "dec", .1),
    "recorder": (A + "Edge-blown Aerophones/Baroque Alto Recorder - Sustain.sfz", "sus", .15),
    "ocarina": (A + "Edge-blown Aerophones/Ocarina, Typical - Sus.sfz", "sus", .15),
    "tenor_sax": (A + "Reed Aerophones/Tenor Saxophone - Vibrato.sfz", "sus", .2),
    "tenor_sax_stac": (A + "Reed Aerophones/Tenor Saxophone - Staccato.sfz", "dec", .08),
    "saxello": (A + "Reed Aerophones/Saxello - Vibrato.sfz", "sus", .2),
    "harmonica": (A + "Free Aerophones/Harmonica-Hohner-Super64 - Normal.sfz", "sus", .15),
    "accordion": (A + "Free Aerophones/Harmonica-Hohner-Special20-C - Normal.sfz", "sus", .13, {"detune": 12}),   # ponytail: no CC0 accordion; detuned reeds
    "didgeridoo": (A + "Lip Aerophones/Didgeridoo.sfz", "sus", .3),
    "trumpet": (V + "TrumpetSus.sfz", "sus", .25), "trumpet_stac": (V + "TrumpetStac.sfz", "dec", .1),
    "trumpet_mute": (V + "TrumpetStraightMuteSus.sfz", "sus", .2),
    "horn": (V + "FHornSus.sfz", "sus", .35), "horn_stac": (V + "FHornStac.sfz", "dec", .12),
    "trombone": (V + "TromboneSus.sfz", "sus", .3), "trombone_stac": (V + "TromboneStac.sfz", "dec", .12),
    "tuba": (V + "TubaSus.sfz", "sus", .3), "tuba_stac": (V + "TubaStac.sfz", "dec", .12),
    "timpani": (V + "Timpani.sfz", "dec", 1.5),
    "glockenspiel": (ID + "Glockenspiel.sfz", "dec", 1.5, {"octave": 12}),
    "xylophone": (ID + "Xylophone - Medium Mallets.sfz", "dec", .5, {"octave": 12}),
    "marimba": (ID + "Marimba.sfz", "dec", .8), "vibraphone": (ID + "Vibraphone - Soft Mallets.sfz", "dec", 1.5),
    "vibraphone_hard": (ID + "Vibraphone - Hard Mallets.sfz", "dec", 1.5), "vibraphone_bowed": (ID + "Vibraphone - Bowed.sfz", "sus", 1.0),
    "tubular_bells": (ID + "Tubular Bells 1.sfz", "dec", 3.0), "hand_chimes": (ID + "Hand Chimes.sfz", "dec", 2.0),
    "balafon": (ID + "Balafon - Soft Mallet.sfz", "dec", .6),
    "kalimba": (PI + "Kalimba, Kenya.sfz", "dec", 1.2), "mbira": (PI + "Kalimba, Tanzania.sfz", "dec", 1.2),
    "glass": (FI + "Wine Glasses - Slow.sfz", "sus", 1.0),
    "piano": (CH + "Zithers/Grand Piano, Kawai.sfz", "dec", .4), "upright": (V + "VSUpright1.sfz", "dec", .35),
    "honky_tonk": (V + "VSUpright1.sfz", "dec", .4, {"detune": 14}),                                               # two detuned strings per note
    "harpsichord": (CH + "Zithers/Harpsichord, Italian.sfz", "dec", .15),
    "organ": (V + "OrganLoud.sfz", "sus", .2), "organ_soft": (V + "OrganQuiet.sfz", "sus", .2), "organ_pedal": (V + "OrganQuietPedal.sfz", "sus", .3),
    "strumstick": (CH + "Composite Chordophones/Strumstick.sfz", "dec", .4),
    "dan_tranh": (CH + "Zithers/Dan Tranh - Normal.sfz", "dec", 1.0), "dan_tranh_trem": (CH + "Zithers/Dan Tranh - Tremolo.sfz", "sus", .5),
}
# names with no CC0 recording here: the nearest voice (listed in CREDITS.md). Plucked guitars and basses are modelled.
ALIAS = {"strings": "violins", "cello": "cellos", "viola": "violas", "double_bass": "contrabass", "french_horn": "horn",
         "glock": "glockenspiel", "celesta": "glockenspiel", "vibes": "vibraphone", "chimes": "tubular_bells", "grand_piano": "piano",
         "guzheng": "dan_tranh", "zither": "dan_tranh", "sax": "tenor_sax", "alto_sax": "saxello", "jazz_bass": "contrabass_pizz",
         "upright_bass_pizz": "contrabass_pizz", "erhu": "violin", "erhu_stac": "violins_spic", "hang": "vibraphone",
         "guitar_nylon": "pluck:nylon_guitar", "acoustic_guitar": "pluck:acoustic_guitar", "ukulele": "pluck:ukulele",
         "electric_guitar": "pluck:electric_guitar", "electric_bass": "pluck:electric_bass", "music_box": "pluck:music_box"}
# unpitched: inst -> {variant: (sfz, key) | (other inst, variant) | "synth:kick"}; the first variant is the default
HITS = {
    "bass_drum": {"hit": (MB + "Bass Drum 1.sfz", 60)},
    "gran_cassa": {"hit": (MB + "Bass Drum 2.sfz", 62), "roll": (MB + "Bass Drum 2.sfz", 63), "cresc": (MB + "Bass Drum 2.sfz", 60)},
    "snare": {"on": (GM, 38), "off": (GM, 40), "roll": (GM, 39)},
    "snare2": {"on": (MB + "Snare Drum, Modern 1.sfz", 61), "off": (MB + "Snare Drum, Modern 1.sfz", 60), "roll": (MB + "Snare Drum, Modern 1.sfz", 63),
               "stick": (MB + "Snare Drum, Modern 1.sfz", 64), "taps": (MB + "Snare Drum, Modern 1.sfz", 65)},
    "toms": {"high": (MB + "Tom 1.sfz", 64), "low": (MB + "Tom 2.sfz", 64), "high_mallet": (MB + "Tom 1.sfz", 62), "low_mallet": (MB + "Tom 2.sfz", 62)},
    "crash": {"crash": (ID + "Clash Cymbals 1.sfz", 60), "short": (ID + "Clash Cymbals 1.sfz", 61)},
    "sus_cymbal": {"hit": (ID + "Suspended Cymbal 1.sfz", 68), "stick": (ID + "Suspended Cymbal 1.sfz", 70),
                   "roll": (ID + "Suspended Cymbal 1.sfz", 71), "cresc": (ID + "Suspended Cymbal 1.sfz", 65)},
    "hihat": {"closed": (ID + "Hi-Hat Cymbal.sfz", 42), "open": (ID + "Hi-Hat Cymbal.sfz", 46), "loose": (ID + "Hi-Hat Cymbal.sfz", 43),
              "pedal": (ID + "Hi-Hat Cymbal.sfz", 44)},
    "claps": {"group": (ID + "Claps.sfz", 60), "solo": (ID + "Claps.sfz", 61)},
    "shaker": {"down": (ID + "Shaker, Small.sfz", 62), "up": (ID + "Shaker, Small.sfz", 63), "slap": (ID + "Shaker, Small.sfz", 61),
               "roll": (ID + "Shaker, Small.sfz", 60)},
    "woodblock": {"a": (ID + "Woodblock.sfz", 60), "b": (ID + "Woodblock.sfz", 61), "c": (ID + "Woodblock.sfz", 62)},
    "cajon": {"bass": (ID + "Cajon.sfz", 60), "slap": (ID + "Cajon.sfz", 61), "tone": (ID + "Cajon.sfz", 62)},
    "tambourine": {"hit": (ID + "Tambourine 1.sfz", 60), "roll": (ID + "Tambourine 1.sfz", 61), "shake": (ID + "Tambourine 1.sfz", 62)},
    "frame_drum": {"large": (MB + "Frame Drum.sfz", 61), "small": (MB + "Frame Drum.sfz", 64), "large_muted": (MB + "Frame Drum.sfz", 62),
                   "small_muted": (MB + "Frame Drum.sfz", 65), "hand": (MB + "Frame Drum.sfz", 60)},
    "conga": {"conga": (MB + "Conga.sfz", 61), "quinto": (MB + "Conga.sfz", 63), "tumba": (MB + "Conga.sfz", 65), "muted": (MB + "Conga.sfz", 60)},
    "darbuka": {"low": (MB + "Darbuka.sfz", 60), "high": (MB + "Darbuka.sfz", 64)},
    "claves": {"hit": (ID + "Claves.sfz", 60)},
    "log_drum": {"lo": (GM, 77), "hi": (GM, 76)}, "cowbell": {"hit": (GM, 56)},
    "triangle": {"open": (GM, 79), "muted": (GM, 78)}, "gong": {"hit": (GM, 46)},
    "timpani": {f"drum{i}": (V + "Timpani.sfz", k) for i, k in enumerate((40, 46, 49, 52, 56), 1)},
    # pop kit (no CC0 kit here): our own synthesized kick, close-miked snare, hats, cymbals
    "drum_kit": {"kick_drum_left": "synth:kick", "snare_1": ("snare2", "on"), "snare_2": ("snare", "on"), "hi_hat_open": ("hihat", "open"),
                 "hi_hat_closed": ("hihat", "closed"), "ride_left": ("sus_cymbal", "stick"), "crash_left": ("crash", "crash")},
}


# ---------- SFZ ----------
def _key(v):
    """'60' / 'c4' / 'F#3' -> midi (SFZ: c4 = 60)."""
    if re.fullmatch(r"-?\d+", v.strip()): return int(v)
    m = re.fullmatch(r"\s*([a-gA-G])([#b]?)(-?\d+)\s*", v)
    return 12 * (int(m.group(3)) + 1) + "c d ef g a b".index(m.group(1).lower()) + {"#": 1, "b": -1, "": 0}[m.group(2)]


@lru_cache(None)
def _ci(path):
    """The file at path, matched case-insensitively (SFZ text and repo spelling differ; Linux cares)."""
    p = Path(path)
    if p.exists() or p.parent == p: return p
    par = _ci(str(p.parent))
    if par.is_dir():
        for c in par.iterdir():
            if c.name.lower() == p.name.lower(): return c
    return par / p.name


@lru_cache(None)
def parse_sfz(rel):
    """Regions of one .sfz (under ROOT): dicts with opcodes inherited control < global < master < group < region, sample resolved."""
    path = ROOT / rel
    if not _ci(str(path)).exists(): raise FileNotFoundError(f"{path} missing: fetch the samples once with  python sampler.py --fetch")
    text =re.sub(r"//[^\n]*", "", _ci(str(path)).read_text("utf8", errors="replace"))
    levels, regions, cur = {"control": {}, "global": {}, "master": {}, "group": {}}, [], None
    order = ["control", "global", "master", "group"]
    for line in text.splitlines():
        for tok in re.finditer(r"<(\w+)>|(\w+)=(.*?)(?=\s+\w+=|\s*<|$)", line):
            if tok.group(1):
                h = tok.group(1)
                if h == "region": cur = {}; regions.append((cur, {k: dict(v) for k, v in levels.items()}))
                elif h in levels:
                    for lower in order[order.index(h):]: levels[lower] = {}      # a new header resets everything beneath it
                    cur = levels[h]
                else: cur = None
            elif cur is not None: cur[tok.group(2)] = tok.group(3).strip()
    out = []
    for reg, lv in regions:
        r = {**lv["control"], **lv["global"], **lv["master"], **lv["group"], **reg}
        if r.get("trigger") == "release" or "sw_last" in r or "sw_lokey" in r or "sample" not in r: continue
        if "key" in r: r.setdefault("lokey", r["key"]); r.setdefault("hikey", r["key"]); r.setdefault("pitch_keycenter", r["key"])
        lo, hi = _key(r.get("lokey", "0")), _key(r.get("hikey", "127"))
        out.append(dict(file=str(path.parent / (r.get("default_path", "") + r["sample"]).replace("\\", "/")),
                        lo=lo, hi=hi, center=_key(r.get("pitch_keycenter", str(lo))), lovel=int(r.get("lovel", 0)), hivel=int(r.get("hivel", 127)),
                        tune=float(r.get("tune", 0)) / 100 + int(r.get("transpose", 0)),
                        offset=int(r.get("offset", 0)), track=float(r.get("pitch_keytrack", 100)) / 100,
                        seq=(int(r.get("seq_length", 1)), int(r.get("seq_position", 1))), attack=float(r.get("ampeg_attack", 0))))
    return out


# ---------- instruments ----------
_rng = np.random.default_rng(1)


def seed(n):
    global _rng; _rng = np.random.default_rng(n)


class Inst:
    def __init__(self, name):
        self.name = name
        if name.startswith("pluck:"):
            if name[6:] not in PLUCKS: raise KeyError(f"unknown pluck model {name!r}; models: {', '.join(PLUCKS)}")
            self.kind, self.lo, self.hi, self.rel, self.regions = "dec", 36, 84, .15, []
        elif name not in INST:                          # unpitched only (timpani is both: pitched notes and drum hits)
            self.kind, self.lo, self.hi, self.vars = "hit", None, None, list(HITS[name])
        else:
            sfz, self.kind, self.rel, *opt = INST[name]
            opt = opt[0] if opt else {}; self.detune, o = opt.get("detune", 0), opt.get("octave", 0)
            self.regions = [dict(r, lo=r["lo"] + o, hi=r["hi"] + o, center=r["center"] + o) for r in parse_sfz(sfz)]
            if not self.regions: raise RuntimeError(f"{name}: no regions in {sfz}")
            self.lo, self.hi = min(r["lo"] for r in self.regions), max(r["hi"] for r in self.regions)
        self._rr = 0

    def pick(self, m, vel, regions=None):
        v = int(np.clip(round(vel * 127), 1, 127)); rs = regions or self.regions
        inv = [r for r in rs if r["lovel"] <= v <= r["hivel"]] or rs
        cand = [r for r in inv if r["lo"] <= m <= r["hi"]]
        if not cand:                                   # outside every range: the nearest sample, transposed further
            d = min(abs(r["center"] - m) for r in inv); cand = [r for r in inv if abs(r["center"] - m) == d]
        self._rr += 1
        seq = [r for r in cand if r["seq"][0] > 1 and (self._rr - 1) % r["seq"][0] + 1 == r["seq"][1]]
        cand = seq or [r for r in cand if r["seq"][0] == 1] or cand
        return cand[int(_rng.integers(len(cand)))]     # several left = lorand round robin


@lru_cache(None)
def load(name):
    """A voice by name (INST, ALIAS, HITS or 'pluck:<model>'): .kind sus | dec | hit, .lo/.hi sampled range."""
    name = ALIAS.get(name, name)
    if name not in INST and name not in HITS and not name.startswith("pluck:"):
        raise KeyError(f"unknown voice {name!r}; available: {', '.join(sorted({*INST, *ALIAS, *HITS}))}, pluck:<{'|'.join(PLUCKS)}>")
    return Inst(name)


@lru_cache(32)
def _read(file, offset):
    x, sr = sf.read(str(_ci(file)), dtype="float32", always_2d=True)
    x = x.mean(1)[offset:]
    k = min(64, len(x)); x[:k] *= np.linspace(0, 1, k, dtype=np.float32)
    return x, sr


@lru_cache(96)
def _shifted(file, offset, semis):
    """The sample transposed by semis and resampled to SR (polyphase FIR; ratio to ~0.03 cent)."""
    x, sr = _read(file, offset)
    q = Fraction(SR / (sr * 2 ** (semis / 12))).limit_denominator(1000)
    return x.copy() if q == 1 else resample_poly(x, q.numerator, q.denominator).astype(np.float32)


def _sustain(y, n):
    """Extend a held note past its sample: crossfaded loop over the steady middle (35-85 %)."""
    a, b = int(len(y) * .35), int(len(y) * .85); x = min(int(.12 * SR), (b - a) // 3)
    if x < 64: return np.pad(y, (0, max(0, n - len(y))))
    fi = np.sqrt(np.linspace(0, 1, x, dtype=np.float32)); fo = fi[::-1]
    out = [y[:b - x]]; tail = y[b - x:b]
    while sum(len(o) for o in out) < n:               # ponytail: no phase alignment; fine for sections, a solo voice may beat
        out.append(tail * fo + y[a:a + x] * fi); out.append(y[a + x:b - x]); tail = y[b - x:b]
    return np.concatenate(out)[:n]


_LEVELS = {}


def _level(r, mode):
    """Gain that brings this one sample to RMS 0.1 (loudest 0.4 s window held, 0.1 s decaying) or, for hits, peak 0.4.
    Per sample, not per instrument: the libraries' own volume opcodes swing 10 dB between neighbouring keys.
    Measured on first use, cached in samples/levels.json."""
    if not _LEVELS:
        try: _LEVELS.update(json.loads((ROOT / "levels.json").read_text()))
        except (OSError, ValueError): pass
        _LEVELS.setdefault("_", 1); atexit.register(_save_levels)
    key = f"{Path(r['file']).relative_to(ROOT).as_posix()}|{r['offset']}|{mode}"
    if key not in _LEVELS:
        y, sr = _read(r["file"], r["offset"]); y = y[:4 * sr].astype(np.float64)
        if mode == "hit": v = np.abs(y).max()
        else:
            w = int(sr * (.4 if mode == "sus" else .1))
            v = np.sqrt(uniform_filter1d(y ** 2, w).max()) if len(y) > w else np.sqrt(np.mean(y ** 2))
        _LEVELS[key] = float((.4 if mode == "hit" else .1) / (v + 1e-9))
    return _LEVELS[key]


def _save_levels():
    try: (ROOT / "levels.json").write_text(json.dumps(_LEVELS, indent=0, sort_keys=True))
    except OSError: pass


def note(name, m, dur, vel=.8, attack=0.0):
    """One note, mono float32 @ SR: held dur s, then the voice's release. m may be fractional (microtones)."""
    I = load(name)
    if I.kind == "hit": return hit(name, None, vel)
    if I.name.startswith("pluck:"): return pluck(I.name[6:], m, dur, vel)
    vel = float(np.clip(vel, .01, 1)); r = I.pick(m, vel)
    dn, rn = int(dur * SR), int(I.rel * SR)

    def one(cents):
        semis = round(((m - r["center"]) * r["track"] + r["tune"] + cents / 100), 3)
        y = _shifted(r["file"], r["offset"], semis)
        if I.kind == "sus" and len(y) < dn + rn: y = _sustain(y, dn + rn)
        return y[:dn + rn].copy()
    if I.detune:                                      # honky-tonk / musette: two copies, detune cents apart
        a, b = one(-I.detune / 2), one(I.detune / 2); y = (a[:len(b)] + b[:len(a)]) * .6
    else:
        y = one(0)
    if len(y) > dn:                                   # release: exponential fade to -60 dB
        y[dn:] *= np.exp(-6.9 * np.arange(len(y) - dn) / max(rn, 1)).astype(np.float32)
    k = min(len(y), max(int(attack * SR), int(r["attack"] * SR)))
    if k > 1: y[:k] *= (np.sin(np.linspace(0, np.pi / 2, k)) ** 2).astype(np.float32)
    k = min(len(y), 240); y[-k:] *= np.linspace(1, 0, k, dtype=np.float32)
    return y * np.float32(_level(r, I.kind) * (vel / .8) ** 1.2)           # dynamics: the layer's timbre, this curve's level


def kick(vel=.8):
    """Our own pop kick: a tight pitch-dropping sine body (beater thump, little sub) plus a short click; peak 0.4 at vel 0.8."""
    t = np.arange(int(.3 * SR)) / SR; f = 55 + 110 * np.exp(-t / .025)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .1)
    click = sosfilt(butter(2, 3000, "high", fs=SR, output="sos"), _rng.standard_normal(len(t))) * np.exp(-t / .004) * .5
    x = np.tanh(1.5 * (.6 * body + click))                                   # the click is the peak, the body sits under it
    return (x / np.abs(x).max() * .4 * (vel / .8) ** 1.3).astype(np.float32)


def hit(name, var=None, vel=.8):
    """One unpitched hit, mono float32 @ SR, its whole natural decay."""
    I = load(name); spec = HITS[I.name]
    var = var or next(iter(spec))
    if var not in spec: raise KeyError(f"{I.name} has no variant {var!r}; available: {list(spec)}")
    src = spec[var]
    if src == "synth:kick": return kick(vel)
    if not src[0].endswith(".sfz"): return hit(src[0], src[1], vel)
    regs = [r for r in parse_sfz(src[0]) if r["lo"] <= src[1] <= r["hi"]]
    vel = float(np.clip(vel, .01, 1)); r = I.pick(src[1], vel, regs)
    y = _shifted(r["file"], r["offset"], round(r["tune"], 3)).copy()
    k = min(len(y), 240); y[-k:] *= np.linspace(1, 0, k, dtype=np.float32)
    return y * np.float32(_level(r, "hit") * (vel / .8) ** 1.3)


# ---------- plucked strings (Karplus-Strong through scipy lfilter) ----------
# t60 s, brightness 0..1, pluck position 0..0.5, body resonances (Hz), body mix
PLUCKS = {
    "nylon_guitar": dict(t60=3.0, bright=.35, pos=.16, body=(100, 205, 400), mix=.45),
    "acoustic_guitar": dict(t60=3.8, bright=.6, pos=.13, body=(98, 200, 390, 1100), mix=.45),
    "electric_guitar": dict(t60=4.0, bright=.55, pos=.2, body=(), mix=0, drive=1.6),
    "electric_bass": dict(t60=2.5, bright=.3, pos=.22, body=(), mix=0),
    "upright_bass_pizz": dict(t60=1.5, bright=.22, pos=.27, body=(65, 110, 200), mix=.5),
    "ukulele": dict(t60=1.6, bright=.55, pos=.18, body=(260, 520, 1200), mix=.5),
    "banjo": dict(t60=1.0, bright=.9, pos=.1, body=(400, 900, 1800, 3200), mix=.6),
    "koto": dict(t60=3.2, bright=.5, pos=.22, body=(150, 320, 650), mix=.45),
    "guqin": dict(t60=6.0, bright=.3, pos=.13, body=(95, 210, 420, 820), mix=.5),
    "pipa": dict(t60=2.5, bright=.8, pos=.09, body=(190, 420, 900, 1900), mix=.45),
    "shamisen": dict(t60=1.2, bright=.95, pos=.06, body=(260, 620, 1300, 2800), mix=.5, drive=2.2),
    "harp": dict(t60=5.0, bright=.35, pos=.45, body=(180, 380), mix=.35),
    "music_box": dict(modal=True),
}


def pluck(model, m, dur=1.0, vel=.8):
    """A plucked string (or music-box tine), mono float32 @ SR, rings dur s then damps over 0.15 s."""
    p = PLUCKS[model]; f = 440 * 2 ** ((m - 69) / 12); n = int((max(dur, .25) + .15) * SR); t = np.arange(n) / SR
    if p.get("modal"):                                # cantilever tine: partials 1, 5.4, 13.5 with fast-dying overtones
        y = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / d) for k, a, d in ((1, 1, 1.4), (5.4, .35, .25), (13.5, .15, .08)))
    else:
        N = max(2, int(SR / f - .5)); fgen = SR / (N + .5)           # the loop's true pitch; resampled to f below
        g = 10 ** (-3 / (p["t60"] * fgen))
        ex = _rng.standard_normal(N)
        b = 1 - .97 * (p["bright"] * (.6 + .4 * vel)); ex = lfilter([1 - b], [1, -b], ex)    # softer pluck = darker
        ex = ex - np.roll(ex, max(1, int(p["pos"] * N)))                                     # pluck position comb
        a = np.zeros(N + 2); a[0], a[N], a[N + 1] = 1, -g / 2, -g / 2
        y = lfilter([1], a, np.pad(ex, (0, int(n * f / fgen) + 2)))
        y = np.interp(np.arange(n) * f / fgen, np.arange(len(y)), y)
        if p["mix"]:
            y = y * (1 - p["mix"]) + sum(lfilter(*iirpeak(bf, 4, fs=SR), y) for bf in p["body"]) * p["mix"] * 2
        if p.get("drive"): y = np.tanh(p["drive"] * y / (np.abs(y).max() + 1e-9))
    y = y / (np.sqrt(np.mean(y[:SR // 10] ** 2)) + 1e-9) * .1 * (vel / .8) ** 1.2      # same level rule as the samples: RMS 0.1 at vel 0.8
    k = int(.15 * SR); y[-k:] *= np.exp(-6.9 * np.arange(k) / k)
    return y.astype(np.float32)


def strum(model, ms, dur, vel=.8, spread=.018):
    """A strummed chord: one pluck per note, spread s apart, slightly softer upward."""
    xs = [pluck(model, m, dur, vel * (1 - .05 * i)) for i, m in enumerate(ms)]
    out = np.zeros(max(len(x) + int(i * spread * SR) for i, x in enumerate(xs)), np.float32)
    for i, x in enumerate(xs): out[int(i * spread * SR):][:len(x)] += x
    return out


# ---------- space and master ----------
SPACES = {"hall": (.75, .3), "room": (.3, .15), "dry": (0, 0)}


def room(x, size=.5, mix=.2, seed_=7):
    """Convolution reverb: decorrelated L/R noise tails that darken as they decay. size 0..1 -> RT60 0.3-3.5 s. (N, 2) out."""
    st = np.asarray(x, np.float64); st = st if st.ndim == 2 else np.stack([st, st], 1)
    if mix <= 0: return st.astype(np.float32)
    rt = .3 + 3.2 * size; n = int(rt * SR); t = np.arange(n) / SR; r = np.random.default_rng(seed_); out = np.empty_like(st)
    for c in range(2):
        w = r.standard_normal(n); dark = sosfilt(butter(1, 2500, "low", fs=SR, output="sos"), w) * 2.5
        k = (t / rt) ** .5
        ir = np.concatenate([np.zeros(int((.012 + .004 * c) * SR)), (w * (1 - k) + dark * k) * np.exp(-6.9 * t / rt)])
        ir /= np.sqrt(np.sum(ir ** 2))
        out[:, c] = fftconvolve(st[:, c], ir)[:len(st)]
    return (st * (1 - mix) + out * mix * 1.2).astype(np.float32)


def limit(x, ceil=.9, look=.005):
    """Look-ahead peak limiter for one channel: gain follows the peak envelope, smoothed, then a hard ceiling."""
    n = max(1, int(look * SR)); env = maximum_filter1d(np.abs(x), 2 * n + 1)
    g = uniform_filter1d(minimum_filter1d(np.minimum(1, ceil / np.maximum(env, 1e-9)), 2 * n + 1), n)
    return np.clip(x * g, -ceil, ceil)


def credits(names):
    """Thanks lines for the report (all CC0: no credit is required)."""
    libs = set()
    for nm in names:
        try: I = load(nm)
        except KeyError: continue
        srcs = [INST[I.name][0]] if I.name in INST else [s if isinstance(s, str) else s[0] for s in HITS.get(I.name, {}).values()]
        libs |= {LIBS[s.split("/")[0]][2] for s in srcs if s.endswith(".sfz")}
    return [f"Samples (CC0): {', '.join(sorted(libs))}"] if libs else []


def render(parts, dur=None, space="hall"):
    """Note lists per instrument -> stereo (N, 2) float32 @ SR in the given space, limited to 0.95."""
    ends = [t + d + 2 for p in parts for t, _, _, d, _ in p["notes"]]
    n = int((dur or max(ends + [1])) * SR); buf = np.zeros((n, 2))
    for p in parts:
        base = ALIAS.get(p["inst"], p["inst"]); pan = p.get("pan", 0.0); lv = p.get("level", 1.0)
        lr = np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.414 * lv
        for t, m, vel, d, art in p["notes"]:
            if base in HITS and (base not in INST or m is None): x = hit(base, art, vel)
            else: x = note(f"{base}_{art}" if art and f"{base}_{art}" in INST else base, m, d, vel)
            s = int(round(t * SR)); e = min(n, s + len(x))
            if e > s: buf[s:e] += x[:e - s, None] * lr
    buf = room(buf, *SPACES[space])
    return np.stack([limit(buf[:, c], .95) for c in (0, 1)], 1).astype(np.float32) if np.abs(buf).max() > .95 else buf


# ---------- download ----------
def fetch():
    """git partial clone (blobs on demand) of each library's SFZ branch, checked out sparsely: the mapped .sfz files and only
    the samples their regions use (hits: only the mapped keys). Re-running adds what is missing."""
    ROOT.mkdir(parents=True, exist_ok=True)
    git = lambda d, *a, **k: subprocess.run(["git", "-C", str(d), *a], check=True, **k)
    for lib, (url, branch, _) in LIBS.items():
        d = ROOT / lib
        if not (d / ".git").exists():
            subprocess.run(["git", "clone", "-q", "--filter=blob:none", "--no-checkout", "--depth", "1", "--branch", branch, url, str(d)], check=True)
            git(d, "sparse-checkout", "set", "--no-cone", "*.sfz", "/LICENSE", "/README.md", "/Readme.txt")
            git(d, "checkout", "-q", branch)
    tree = {}
    for lib in LIBS:
        names = subprocess.run(["git", "-C", str(ROOT / lib), "ls-tree", "-r", "--name-only", "HEAD"], check=True, capture_output=True, text=True).stdout
        tree[lib] = {n.lower(): n for n in names.splitlines()}
    want = {lib: set() for lib in LIBS}
    jobs = [(s, None) for s, *_ in INST.values()] + [(s[0], s[1]) for v in HITS.values() for s in v.values() if isinstance(s, tuple) and s[0].endswith(".sfz")]
    for sfz, key in jobs:
        for r in parse_sfz(sfz):
            if key is not None and not r["lo"] <= key <= r["hi"]: continue
            rel = Path(r["file"]).resolve().relative_to(ROOT.resolve()).as_posix()
            lib, path = rel.split("/", 1)
            if path.lower() not in tree[lib]: print("missing in repo:", rel); continue
            want[lib].add(tree[lib][path.lower()])
    total = 0
    for lib, files in want.items():
        pats = ["*.sfz", "/LICENSE", "/README.md", "/Readme.txt"] + ["/" + re.sub(r"([*?\[\]\\])", r"\\\1", f) for f in sorted(files)]
        git(ROOT / lib, "sparse-checkout", "set", "--no-cone", "--stdin", input="\n".join(pats) + "\n", text=True)
        git(ROOT / lib, "checkout", "-q", LIBS[lib][1])
        size = sum((ROOT / lib / f).stat().st_size for f in files if (ROOT / lib / f).exists()); total += size
        print(f"{lib}: {len(files)} samples, {size / 1e9:.2f} GB")
    print(f"total {total / 1e9:.2f} GB in {ROOT}")


# ---------- self-check ----------
if __name__ == "__main__":
    if sys.argv[1:2] == ["--fetch"]: fetch(); sys.exit()
    out = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT.parent / "selfcheck"); out.mkdir(parents=True, exist_ok=True)
    rms_db = lambda x: 20 * np.log10(np.sqrt(np.mean(np.square(x, dtype=np.float64))) + 1e-12)
    # every voice and every hit variant loads and sounds
    for nm in sorted({*INST, *ALIAS, *(f"pluck:{k}" for k in PLUCKS)}):
        I = load(nm)
        x = note(nm, int(np.clip(64, I.lo, I.hi)), .6, .8)
        assert len(x) and rms_db(x) > -45 and np.abs(x).max() < 4, f"{nm}: rms {rms_db(x):.1f} dB peak {np.abs(x).max():.2f}"
    for nm, vs in HITS.items():
        for v in vs:
            x = hit(nm, v, .8); assert np.abs(x).max() > .05, f"{nm}:{v} silent"
    held = note("violins", 67, 6.0, .7)             # a held note outlives its sample (loop) and keeps sounding
    assert len(held) >= 6 * SR and rms_db(held[int(5 * SR):int(5.8 * SR)]) > rms_db(held[:SR]) - 12, "sustain loop drops out"
    # 20 s orchestral cue: strings pad, horn melody, timpani, harp arpeggio (D minor, 4 chords x 5 s)
    chords = [(50, 57, 62, 65), (46, 53, 58, 62), (43, 50, 55, 58), (45, 52, 57, 61)]
    pad = [(i * 5.0, m, .55, 5.1, None) for i, ch in enumerate(chords) for m in ch[1:]]
    low = [(i * 5.0, ch[0], .55, 5.1, None) for i, ch in enumerate(chords)]
    horn = [(t, m, .7, d, None) for t, m, d in [(2.5, 62, 1), (3.5, 65, 1), (4.5, 69, 2.5), (7.5, 70, 1), (8.5, 69, 1), (9.5, 67, 2.5),
                                                  (12.5, 65, 1), (13.5, 67, 1), (14.5, 69, 1.5), (16, 73, 1), (17, 74, 2.5)]]
    timp = [(t, None, v, 1, "drum1" if i % 2 else "drum2") for i, (t, v) in enumerate([(0, .6), (5, .7), (10, .7), (15, .9), (17.5, .8), (18, 1.0)])]
    harp = [(i * 5.0 + j * .25, ch[j % 4] + 12 * (1 + j // 4), .5, 1.5, None) for i, ch in enumerate(chords) for j in range(12)]
    orch = render([{"inst": "violins", "notes": pad, "pan": .3, "level": .5}, {"inst": "violas", "notes": pad[1::3], "pan": .1, "level": .4},
                   {"inst": "cellos", "notes": low, "pan": -.3, "level": .6}, {"inst": "horn", "notes": horn, "pan": -.15, "level": .8},
                   {"inst": "timpani", "notes": timp, "pan": .0, "level": .5}, {"inst": "harp", "notes": harp, "pan": -.4, "level": .8}], dur=20, space="hall")
    # 10 s solo piano cue: left-hand broken chords, right-hand melody (C major)
    lh = [(i * 2.5 + j * .5, m, .6, .9, None) for i, ch in enumerate([(48, 55, 64), (45, 52, 60), (41, 48, 57), (43, 50, 59)]) for j, m in enumerate((ch * 2)[:5])]
    rh = [(t, m, .85, d, None) for t, m, d in [(0, 72, 1), (1, 76, 1), (2, 79, 1.5), (3.5, 77, 1), (4.5, 76, .5), (5, 72, 1.5), (6.5, 74, 1), (7.5, 71, 1), (8.5, 72, 1.5)]]
    piano = render([{"inst": "piano", "notes": lh + rh}], dur=10, space="room")
    for nm, x, d in (("orchestral", orch, 20), ("piano", piano, 10)):
        assert x.shape == (d * SR, 2), (nm, x.shape)
        pk = float(np.abs(x).max()); assert pk < .99, f"{nm}: clips ({pk:.3f})"
        quiet = [i for i in range(d) if rms_db(x[i * SR:(i + 1) * SR]) < -50]
        assert not quiet and rms_db(x) > -30, f"{nm}: silent seconds {quiet}, rms {rms_db(x):.1f} dB"
        sf.write(out / f"{nm}.wav", x, SR, subtype="PCM_24")
        print(f"ok {nm}: {d} s, peak {20 * np.log10(pk):.1f} dBFS, rms {rms_db(x):.1f} dB -> {out / (nm + '.wav')}")
    print(f"ok: {len(INST) + len(ALIAS) + len(PLUCKS)} voices and {sum(map(len, HITS.values()))} hits sound; sustain loop holds 6 s")

"""Kit end to end on synthetic media: mix_pro, verify_mix, beats, gates, blender check.  python test/test_kit.py
Needs ffmpeg, numpy, scipy (synth cue); score needs the samples from kit/audio/sampler.py --fetch (skipped without them)."""
import json, re, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
for d in ("audio", "gates", "blender"):
    sys.path.insert(0, str(ROOT / "kit" / d))
import numpy as np
import soundfile as sf
from mix_pro import mix, decode, SR
from verify_mix import verify
from beats import beats
import gates, blender_autoweight

tmp = Path(tempfile.mkdtemp())
ff = lambda *a: subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
ff("-f", "lavfi", "-i", "sine=f=220:d=14,volume=0.3", str(tmp / "music.wav"))
ff("-f", "lavfi", "-i", "sine=f=1000:d=14,volume='0.56*between(t,2,4)':eval=frame", str(tmp / "vo.wav"))
ff("-f", "lavfi", "-i", "testsrc2=s=320x180:r=24:d=14", "-pix_fmt", "yuv420p", str(tmp / "ok.mp4"))

cat = json.loads((ROOT / "sfx_library" / "sfx_catalog.json").read_text("utf8"))
for s in cat: s["path"] = str(ROOT / "sfx_library" / s["path"])
click = next(s for s in cat if s["role"] == "UI/CLICK" and s["duration_ms"] < 400)
assert not any(s["role"] == "WHOOSH/SWISH" for s in cat), "the library has no whooshes"
hit = next(s for s in cat if s["role"] == "IMPACT/HIT" and s["duration_ms"] < 1500)
cues = [{"t": 1.0, "role": "UI/CLICK", "file": click["path"]},
        {"t": 1.5, "role": "UI/CLICK", "file": click["path"]},                   # third sound in 10 s: dropped (density cap)
        {"t": 2.0, "role": "WHOOSH/SWISH", "synth": "whoosh", "args": {"d": 0.5}},  # never used: skipped
        {"frame": 72, "role": "IMPACT/HIT", "file": hit["path"], "align": "peak"}, # t = 3.0, peak-aligned
        {"t": 12.0, "role": "IMPACT/HIT", "synth": "thump", "args": {"v": 1.0}},  # procedural fallback: kit audio/sfx_synth.py
        {"t": 13.0, "role": "UI/CLICK", "file": click["path"]}]
(tmp / "cues.json").write_text(json.dumps(cues))
rep = mix(tmp / "cues.json", tmp / "out", tmp / "music.wav", tmp / "vo.wav", fps=24)
out = tmp / "out"
for f in ("mix.wav", "sfx_bus.wav", "music_ducked.wav", "mix_report.json"):
    assert (out / f).exists(), f
c = {r["cue"]: r for r in rep["cues"]}
assert len(c) == 4 and not any("whoosh" in r["src"] for r in rep["cues"]), rep["cues"]
assert abs(c[0]["start_s"] - (1.0 - 1 / 24)) < 1e-3, "click one frame early"
bus = decode(out / "sfx_bus.wav")
assert np.abs(bus).max() <= 1.0, f"SFX bus clips: peak {np.abs(bus).max():.2f}"
w = decode(hit["path"], c[1]["rate"])
peak = c[1]["start_s"] + np.abs(w).sum(1).argmax() / SR
assert abs(peak - 3.0) < 0.01, f"peak-aligned hit on its frame, got {peak:.3f}"
assert c[2]["src"] == "synth:thump"
md = decode(out / "music_ducked.wav")
db = lambda a, b: 20 * np.log10(np.sqrt(np.mean(md[int(a * SR):int(b * SR)] ** 2)) + 1e-9)
assert db(0.3, 0.9) - db(2.5, 3.5) > 8, f"ducking depth {db(0.3, 0.9) - db(2.5, 3.5):.1f} dB"
assert abs(db(4.8, 5.8) - db(0.3, 0.9)) < 1, "music comes back after the voice"
ms = rep["measured"]
assert ms["music_under_speech_db"] <= -18, f"music too loud under the voice: {ms}"
assert -12 <= ms["music_between_lines_db"] <= -8, f"music bed not ~10 dB under the voice: {ms}"
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out / "mix.wav")],
                           capture_output=True, text=True).stdout)
assert abs(dur - 14) < 0.05, dur
# the duck is an envelope, never a slam: <= 6 dB per 0.25 s (sliding), and it starts before the word (look-ahead)
def slide(x):                                                      # 0.25 s RMS windows on a 10 ms hop, dB
    c = np.cumsum(np.insert(x.mean(1).astype(np.float64) ** 2, 0, 0)); i = np.arange(0, len(x) - SR // 4, 480)
    return 10 * np.log10((c[i + SR // 4] - c[i]) / (SR // 4) + 1e-20)
def duck_moves(d):
    s = slide(d); return float(np.abs(s[25:] - s[:-25]).max())
assert rep["duck"] == "speech" and rep["duck_max_step_db_per_250ms"] <= 6 and duck_moves(md) <= 6, (rep["duck_max_step_db_per_250ms"], duck_moves(md))
g = mix(tmp / "cues.json", tmp / "gentle", tmp / "music.wav", tmp / "vo.wav", fps=24, duck="gentle")
gd = decode(tmp / "gentle" / "music_ducked.wav")
gdb = lambda a, b: 20 * np.log10(np.sqrt(np.mean(gd[int(a * SR):int(b * SR)] ** 2)) + 1e-9)
assert 6 <= gdb(0.3, 0.9) - gdb(2.5, 3.5) <= 8, f"gentle duck depth {gdb(0.3, 0.9) - gdb(2.5, 3.5):.1f} dB"
assert duck_moves(gd) <= 6 and gdb(0.3, 0.9) - gdb(1.85, 2.0) > 1, "gentle: no faster than 6 dB / 0.25 s, dipping before the word"
assert abs(gdb(5.8, 6.8) - gdb(0.3, 0.9)) < 1, "gentle: music comes back after the voice"
assert mix(tmp / "cues.json", tmp / "led", tmp / "music.wav", tmp / "vo.wav", fps=24, music_vs_vo=-3)["duck"] == "gentle", "music-led films duck gently by default"
print(f"ok: duck speech {db(0.3, 0.9) - db(2.5, 3.5):.1f} dB / gentle {gdb(0.3, 0.9) - gdb(2.5, 3.5):.1f} dB, "
      f"max move {duck_moves(md):.1f} / {duck_moves(gd):.1f} dB per 0.25 s")
# the film's last sound (end-card hit/ring, "final": true) survives the density cap and the mix ends clean, not cut
fin = [{"t": 0.5, "role": "IMPACT/HIT", "synth": "thump"}, {"t": 1.0, "role": "IMPACT/HIT", "synth": "thump"},
       {"t": 2.2, "role": "DESIGNED/CHIME", "synth": "bell", "final": True}]
(tmp / "fin.json").write_text(json.dumps(fin))
fr = mix(tmp / "fin.json", tmp / "fin", tmp / "music.wav", None, fps=24, dur=3.0)
assert any(c.get("final") for c in fr["cues"]), fr["cues"]
fm = decode(tmp / "fin" / "mix.wav")
fdb = lambda a, b: 20 * np.log10(np.sqrt(np.mean(fm[int(a * SR):int(b * SR)] ** 2)) + 1e-9)
assert fdb(2.2, 2.3) > fdb(1.7, 2.1) + 3 and np.abs(fm[-48:]).max() < 0.01, "final ring plays and fades out at the end"
# same file twice in a row is allowed only with a warning; mixes without music or voice work too
assert mix(tmp / "cues.json", tmp / "out2", None, tmp / "vo.wav", fps=24)["duck_threshold"] is None
assert mix(tmp / "cues.json", tmp / "out3", tmp / "music.wav", None, fps=24)["duck_threshold"] is None

v = verify(out / "mix.wav", out / "mix_report.json", tmp / "verify", tmp / "ok.mp4", 24)
assert Path(v["waveform"]).stat().st_size > 1000 and len(v["frames"]) == 8

b = beats({"l1": [["Hello", 0.1, 0.5], ["world", 0.6, 1.0]], "l2": [["again", 0.0, 0.4]]}, {"l1": 2.0, "l2": 5.0}, fps=24, lead=1)
assert [x["frame"] for x in b] == [49, 61, 119] and b[0]["word"] == "Hello"

# gates: a clean render passes, a frozen tail fails G2 unless declared as a hold, black frames fail G5
r = gates.run(tmp / "ok.mp4", "320x180", 24, 14, out=tmp / "g1")
assert r["G0"]["pass"] and r["G2"]["pass"] and r["G5"]["pass"] and r["G3"]["pass"] is None, r
assert not gates.run(tmp / "ok.mp4", "1920x1080", 24, 14, out=tmp / "g0")["G0"]["pass"]
ff("-f", "lavfi", "-i", "testsrc2=s=320x180:r=24:d=3", "-f", "lavfi", "-i", "color=c=gray:s=320x180:r=24:d=2",
   "-f", "lavfi", "-i", "color=c=black:s=320x180:r=24:d=1", "-filter_complex", "[0][1][2]concat=n=3:v=1[v]", "-map", "[v]",
   "-pix_fmt", "yuv420p", str(tmp / "bad.mp4"))
r = gates.run(tmp / "bad.mp4", out=tmp / "g2")
assert not r["G2"]["pass"] and not r["G5"]["pass"], r
assert any(n.startswith("near-still 3.") for n in r["G6"]["notes"]), r["G6"]   # the still grey stretch is found (black is dark: allowed)
assert gates.run(tmp / "bad.mp4", holds=[(3.0, 6.0)], out=tmp / "g3")["G2"]["pass"], "declared hold is allowed"
assert (tmp / "g2" / "contact_sheet.jpg").exists()
# G6 accents are local: a small blink beside steady motion (a pan, motion on twos) counts; the pan alone or a static open does not
half = "[0]noise=alls=90,scroll=h=0.004[n];[1][n]hstack"
for name, extra in [("pan", ""), ("blink", ",drawbox=x=150:y=100:w=14:h=6:c=black:t=fill:enable='between(t,1.2,1.3)+between(t,3.6,3.7)+between(t,6.1,6.2)'")]:
    ff("-f", "lavfi", "-i", "color=c=gray:s=320x360:r=24:d=8", "-f", "lavfi", "-i", "color=c=0x806040:s=320x360:r=24:d=8",
       "-filter_complex", half + extra, "-pix_fmt", "yuv420p", str(tmp / f"g6_{name}.mp4"))
ff("-f", "lavfi", "-i", "color=c=gray:s=640x360:r=24:d=8", "-vf", "geq=lum='128+90*sin((X+6*floor(N/2))/7)*sin(Y/9)':cb=128:cr=128",
   "-pix_fmt", "yuv420p", str(tmp / "g6_twos.mp4"))
ff("-f", "lavfi", "-i", "color=c=gray:s=640x360:r=24:d=8", "-pix_fmt", "yuv420p", str(tmp / "g6_static.mp4"))
cuts = "[0][1][2]concat=n=3:v=1[l];[3]noise=alls=90,scroll=h=0.004[n];[l][n]hstack"   # three 5 s shots: a cut must not blind the next accent
for name, extra in [("cuts", ""), ("cuts_box", ",drawbox=x=150:y=100:w=14:h=6:c=black:t=fill:enable='between(t,1.65,1.75)+between(t,6.65,6.75)+between(t,11.65,11.75)'")]:
    ff(*[x for c in ("0x806040", "0x305070", "0x607030") for x in ("-f", "lavfi", "-i", f"color=c={c}:s=320x360:r=24:d=5")],
       "-f", "lavfi", "-i", "color=c=gray:s=320x360:r=24:d=15", "-filter_complex", cuts + extra, "-pix_fmt", "yuv420p", str(tmp / f"g6_{name}.mp4"))
acc = lambda v: [x for x in gates.g6(tmp / v, 24, [])[1] if x.startswith("no accent")]
assert not acc("g6_blink.mp4") and not acc("g6_cuts_box.mp4"), (acc("g6_blink.mp4"), acc("g6_cuts_box.mp4"))
assert acc("g6_cuts.mp4"), "cuts alone, 5 s apart, leave 5 s without an accent"
assert acc("g6_pan.mp4") and acc("g6_twos.mp4") and acc("g6_static.mp4"), "steady motion or a static frame is no accent"

assert blender_autoweight.check() in (0, 2)
from mesh_export import find_blender
if find_blender():   # proxy character -> checker must pass (skipped where Blender is missing, e.g. CI)
    spec = tmp / "spec.json"; spec.write_text(json.dumps({"name": "t", "heads": 5}))
    kb = ROOT / "kit" / "blender"
    subprocess.run([sys.executable, str(kb / "character_blockout.py"), str(spec), str(tmp / "t.blend")], check=True, capture_output=True)
    r = subprocess.run([sys.executable, str(kb / "character_check.py"), str(tmp / "t.blend"), str(tmp / "chk")], capture_output=True, text=True)
    assert r.returncode == 0 and (tmp / "chk" / "sheet.png").exists(), r.stdout
    print("ok: character proxy passes character_check")
else:
    print("skip: Blender not found, character proxy not tested")
print("ok: mix_pro, verify_mix, beats, gates, blender check")

# score: every genre renders on the picture's plan, balanced low end, true silence where asked, energy arc audible.
# Our own sampler (kit/audio/sampler.py) plays CC0 samples from $STYLIST_ASSETS; skipped where they are not fetched (e.g. CI).
import sampler
if not (sampler.ROOT / "vsco2ce" / "ViolinEnsSusVib.sfz").exists():
    print("skip: score samples not fetched (python kit/audio/sampler.py --fetch)")
else:
    import score
    plan = {"dur": 12, "sections": [{"t": 0, "energy": 0.3}, {"t": 4.5, "energy": 0.9}], "hits": [9.5], "silences": [[9.1, 9.5]]}
    for g in score.GENRES:
        r = score.render({**plan, "genre": g}, tmp / "score" / g)
        m, sr = sf.read(tmp / "score" / g / "music.wav"); m = m.mean(1)
        spec = np.abs(np.fft.rfft(m)) ** 2; f = np.fft.rfftfreq(len(m), 1 / sr)
        low = 10 * np.log10(spec[(f >= 20) & (f < 120)].sum() / spec[(f >= 120) & (f < 16000)].sum())
        assert -7 <= low <= -1, f"{g}: low end {low:.1f} dB"
        rms = lambda a, b: 10 * np.log10(np.mean(m[int(a * sr):int(b * sr)] ** 2) + 1e-20)
        assert -41 <= rms(9.1, 9.5) <= -29, f"{g}: held breath before the hit at {rms(9.1, 9.5):.1f} dBFS (a soft tail, never zero)"
        tr = r["transitions"]
        assert tr["min_window_db"] > -60, f"{g}: a dropout inside the cue {tr}"
        # transition zones (seam ramp, breath, ending) on this short plan: a staccato band's downbeat inside a 2 s ramp may read
        # ~6.5 dB, so 7 here (was -185 / +170 dB at a silence); the strict 6 dB whole-cue check is the self-check below
        assert tr["worst_fall_db_per_250ms"] >= -7 and tr["worst_rise_db_per_250ms"] <= 7, f"{g}: abrupt transition {tr}"
        assert rms(4.7, 6.7) - rms(0.3, 2.2) > 4, f"{g}: no energy arc"
        assert r["final_chord_s"] == 9.5 and rms(9.5, 9.9) > rms(9.1, 9.5) + 15, f"{g}: the cue ends on a final chord + hit at 9.5"
        assert -60 < rms(11.4, 11.85) < rms(9.7, 10.2) - 6, f"{g}: the final chord rings out to the end (no cut, no dead air)"
        assert all(abs(s["t"] - round(s["t"] / r["beat_s"]) * r["beat_s"]) < 2e-3 for s in r["sections"]), "sections on the beat grid"
    # self-check, no abrupt transitions (mythic-saga's band): sections 0.3 -> 1.0 -> 0.3, a held breath before the payoff hit,
    # a ring ending. Raw 0.25 s RMS steps over the WHOLE cue: no fall > 6 dB, no rise > 6 dB except at the accents, no window < -60
    band = {"genre": "ambient-wonder", "bpm": 72, "key": "D", "mode": "mixolydian", "prog": [1, 7, 4, 1], "ensemble": {"lead": {"inst": "horn", "octave": 4, "motif": [0, 4, 3, 4, 7, 6], "rhythm": [0, 4, 6, 8, 12, 14], "min": 0.65, "vel": 0.6}, "counter": "flute", "bass": "contrabass", "pulse": {"kind": "arp", "inst": "harp", "pattern": "x.x.x.x.x.x.x.x.", "min": 0.2}, "sparkle": "glockenspiel", "drums": "orch", "impact": "cinematic", "space": "cathedral"}, "seams": {"riser": "musical", "fills": "rise", "impact": False}}   # mythic-saga's band (films/mythic-saga/music/plan.json)
    r = score.render({**band, "dur": 24, "seed": 2, "sections": [{"t": 0, "energy": 0.3}, {"t": 8, "energy": 1.0}, {"t": 16, "energy": 0.3}],
                      "hits": [16.0], "silences": [[15.5, 16.0]], "end": "ring"}, tmp / "score" / "selfcheck")
    tr = r["transitions"]
    assert tr["groove_fall_db_per_250ms"] >= -6 and tr["groove_rise_db_per_250ms"] <= 6 and tr["min_window_db"] > -60, tr
    assert not [c for c in r["critique"] if c["rule"].startswith("structure.")], r["critique"]
    print(f"ok: score self-check 0.3->1.0->0.3: worst fall {tr['groove_fall_db_per_250ms']} dB, rise {tr['groove_rise_db_per_250ms']} dB "
          f"per 0.25 s, quietest window {tr['min_window_db']} dB, final chord at {r['final_chord_s']} s")
    # style bands and topic mood: the style's instruments play, the mood moves tempo and mode, forbidden instruments are caught
    r = score.render({**plan, "dur": 10, "style": str(ROOT / "styles" / "ukiyoe" / "style.json"), "mood": "dark"}, tmp / "score" / "ukiyoe")
    assert r["key"].endswith(" in") and abs(r["bpm"] - (score.GENRES["east-asian"]["bpm"] - 10)) <= 4 and "piano" not in r["instruments"], r
    r = score.render({**plan, "dur": 10, "ensemble": {"genre": "future-pop", "lead": "piano", "avoid": ["piano"]}}, tmp / "score" / "avoid")
    assert any(c["rule"] == "style.forbidden_instrument" for c in r["critique"]), r["critique"]
    r = score.render({**plan, "dur": 10, "ensemble": {"genre": "future-pop", "avoid": ["supersaw"]}}, tmp / "score" / "avoid_synth")
    assert any(c["rule"] == "style.forbidden_instrument" for c in r["critique"]), "synth voices are checked too"
    try:
        score.render({**plan, "style": str(ROOT / "styles" / "liminal-footage" / "style.json")}, tmp / "score" / "none"); raise AssertionError("liminal-footage has no score")
    except SystemExit:
        pass
    for sp in [*score.SPACES, *score.SPACE_ALIASES]:                  # every space name a style may use resolves
        score.resolve({"ensemble": {"genre": "lofi-chill", "space": sp, "band": {"lead": "flute"}}})
    assert score.resolve({"ensemble": {"genre": "lofi-chill", "band": {"lead": "flute"}}})[1]["lead"]["inst"] == "flute", "band voices are read"
    print("ok: score (all genres, style bands, mood, critique)")
    for f in sorted((ROOT / "styles").glob("*/style.json")):          # every voice a style names has a sound
        sc = json.loads(f.read_text("utf8")).get("stylist", {}).get("score", {})
        sc = {**(sc.get("band") or {}), **sc}                         # v2 nests the voices under "band"
        for k in ("pad", "bass", "lead", "pulse", "counter", "sparkle"):
            v = sc.get(k); v = v.get("inst") if isinstance(v, dict) else v
            if isinstance(v, str) and v not in score.SYNTHS: sampler.load(v)
    probe = ("import sys; sys.path.insert(0, sys.argv[1]); import score, tempfile; "
             "score.render({'dur': 4, 'sections': [{'t': 0, 'energy': 0.8}]}, tempfile.mkdtemp()); "
             "bad = [m for m, x in sys.modules.items() if 'lemo' in (m + str(getattr(x, '__file__', ''))).lower()]; assert not bad, bad")
    subprocess.run([sys.executable, "-c", probe, str(ROOT / "kit" / "audio")], check=True)   # fresh process: nothing from lemo loads
    print("ok: score without lemo (style voices load)")

# subtitle chunks: 2-4 words, script spelling, timed to the voice, no orphans, no gaps
from beats import chunks, split_words
for s in ["Güneş paneli ışığı nasıl elektriğe çevirir? Altı adımda bakalım.", "Çarpmanın enerjisi, elektronları atomlarından koparır.", "Ve güneşin ışığı, evdeki lambayı yakar."]:
    ws, _ = split_words(s)
    assert all(2 <= len(c) <= 4 for c in ws), ws
    assert " ".join(" ".join(c) for c in ws) == s
cw = {"x": [["Photonlar,", 0.0, .5], ["panelin", .5, .9], ["içindeki", .9, 1.3], ["silisium", 1.3, 1.9], ["hücreye", 1.9, 2.3], ["çarpar.", 2.3, 2.8]]}
cs = chunks(cw, {"x": 10.0}, {"x": "Fotonlar, panelin içindeki silisyum hücreye çarpar."})
assert [c["text"] for c in cs] == ["Fotonlar panelin", "içindeki silisyum hücreye", "çarpar."] or all(2 <= len(c["text"].split()) <= 4 for c in cs), cs
assert "silisyum" in " ".join(c["text"] for c in cs) and "silisium" not in " ".join(c["text"] for c in cs), "script spelling, not whisper's"
assert all(a["t1"] == b["t0"] for a, b in zip(cs, cs[1:])) and abs(cs[0]["t0"] - 9.94) < 1e-6
print("ok: subtitle chunks")

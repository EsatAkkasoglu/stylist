"""Turkish voice lines with Chatterbox Multilingual (local, GPU).

  python tts.py <work>/src/<slug> [--cast narrator=default] [--only 03,05] [--seed 7]
    reads <slug>/script.json  {"voices": {speaker: preset}, "lines": [{id, start, until, speaker, tr}]}
    writes <slug>/tts/<id>.wav (mono, model rate, edge silence trimmed) and prints each line's length against its slot

A preset is a voice reference plus delivery: "default" is Chatterbox's own voice, "esat" clones refs/esat.wav (the
user's own voice). --cast overrides a speaker's preset. Numbers in the script are written out in words.
"""
import argparse, copy, json, os, subprocess, tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

REFS = Path(os.environ.get("TTS_REFS", "refs"))   # folder with esat.wav (the voice reference, kept out of git)
# ref: None = Chatterbox's built-in voice. pitch in semitones (rubberband, formants kept), so one reference can carry
# two characters. exaggeration = emotional intensity, cfg = how closely it follows the reference's pacing.
PRESETS = {
    "narrator":    dict(ref="esat.wav", exaggeration=0.45, cfg=0.5, pitch=0),    # the user's own voice: narrators, men
    "esat_low":    dict(ref="esat.wav", exaggeration=0.3, cfg=0.4, pitch=-3),    # deadpan, gruff, older
    "esat_high":   dict(ref="esat.wav", exaggeration=0.8, cfg=0.3, pitch=2),     # nervous, excited, younger
    "esat_warm":   dict(ref="esat.wav", exaggeration=0.55, cfg=0.5, pitch=-1),   # gentle storyteller
    "female":      dict(ref=None, exaggeration=0.5, cfg=0.5, pitch=0),           # Chatterbox's own voice: women
    "female_high": dict(ref=None, exaggeration=0.75, cfg=0.4, pitch=3),          # bright, small, child-like
    "female_low":  dict(ref=None, exaggeration=0.45, cfg=0.5, pitch=-2),         # calm, mature
}
# names the pilot scripts used
PRESETS |= {"default": PRESETS["female"], "deadpan": PRESETS["esat_low"], "nervous": PRESETS["esat_high"],
            "chirpy": PRESETS["female_high"], "warm": PRESETS["esat_warm"]}


def trim(x: np.ndarray, sr: int, thr_db: float = -42.0, pad: float = 0.04) -> np.ndarray:
    env = np.convolve(np.abs(x), np.ones(int(sr * 0.01)) / int(sr * 0.01), "same")
    on = np.where(env > 10 ** (thr_db / 20) * np.abs(x).max())[0]
    if not len(on): return x
    a, b = max(0, on[0] - int(pad * sr)), min(len(x), on[-1] + int(pad * sr))
    return x[a:b]


def pitch(x: np.ndarray, sr: int, st: float) -> np.ndarray:
    if not st: return x
    with tempfile.TemporaryDirectory() as t:
        i, o = Path(t) / "i.wav", Path(t) / "o.wav"
        sf.write(i, x, sr)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(i), "-af", f"rubberband=pitch={2 ** (st / 12):.5f}:formant=preserved", str(o)], check=True)
        return sf.read(o)[0]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("dirs", nargs="+")
    ap.add_argument("--cast", action="append", default=[], help="speaker=preset")
    ap.add_argument("--only", default="")
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--out", default="tts")
    ap.add_argument("--redo", help="redo.json from listen.py: only these lines, of these films")
    ap.add_argument("--skip-done", action="store_true", help="keep lines that already have a wav")
    a = ap.parse_args()
    model = ChatterboxMultilingualTTS.from_pretrained(device=torch.device("cuda"))
    builtin = copy.deepcopy(model.conds)   # generate() keeps the last reference's voice; restore this for "default"
    redo = json.loads(Path(a.redo).read_text(encoding="utf-8")) if a.redo else None
    for d in map(Path, a.dirs):
        if redo is not None and d.name not in redo: continue
        s = json.loads((d / "script.json").read_text(encoding="utf-8"))
        if s.get("mode", "dub") != "dub": continue
        cast = {**s.get("voices", {}), **dict(c.split("=", 1) for c in a.cast)}
        only = set(filter(None, a.only.split(",")))
        out = d / a.out; out.mkdir(exist_ok=True)
        for L in s["lines"]:
            if only and L["id"] not in only: continue
            if redo is not None and L["id"] not in redo[d.name]: continue
            if not L["tr"].strip():           # a silent cue (an on-screen credit): no audio, never an empty prompt
                (out / f"{L['id']}.wav").unlink(missing_ok=True); continue
            if a.skip_done and (out / f"{L['id']}.wav").exists(): continue
            p = PRESETS[cast.get(L["speaker"], "default")]
            torch.manual_seed(a.seed + int(L["id"]) if L["id"].isdigit() else a.seed)
            if not p["ref"]: model.conds = copy.deepcopy(builtin)
            wav = model.generate(L["tr"], language_id="tr", audio_prompt_path=str(REFS / p["ref"]) if p["ref"] else None,
                                 exaggeration=p["exaggeration"], cfg_weight=p["cfg"])
            x = trim(pitch(wav.squeeze(0).cpu().numpy(), model.sr, p["pitch"]), model.sr)
            sf.write(out / f"{L['id']}.wav", x, model.sr)
            slot = L["until"] - L["start"]
            dur = len(x) / model.sr
            print(f"{d.name} {L['id']} {dur:4.2f}s / slot {slot:4.2f}s {'OVER ' if dur > slot else ''}{L['tr']}", flush=True)


if __name__ == "__main__":
    main()

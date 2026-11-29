"""Split each film's soundtrack into the voice and the bed (music + foley) with Demucs htdemucs on the GPU.

  python separate.py <work>/src/<slug> [...]      -> <slug>/vocals.wav, <slug>/bed.wav (44.1 kHz stereo float)

Runs serially (one model on the GPU). Needs torch with CUDA and demucs 4.0.1 on PYTHONPATH (see README.md here).
"""
import subprocess, sys
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from demucs.apply import apply_model
from demucs.pretrained import get_model

SR = 44100


def load(mp4: Path) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp4), "-vn", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).T.copy()


def main(dirs: list[str]) -> None:
    model = get_model("htdemucs").cuda().eval()
    vocals_i = model.sources.index("vocals")
    for d in map(Path, dirs):
        mp4 = next(d.glob("*.mp4"))
        if (d / "bed.wav").exists():
            print(d.name, "already split"); continue
        wav = load(mp4)
        ref = wav.mean(0)
        x = torch.from_numpy((wav - ref.mean()) / (ref.std() + 1e-8))[None].cuda()
        with torch.no_grad():
            out = apply_model(model, x, shifts=1, overlap=0.25, progress=False)[0].cpu().numpy()
        out = out * (ref.std() + 1e-8) + ref.mean()
        vocals = out[vocals_i]
        bed = out.sum(0) - vocals          # everything but the voice: music + foley
        sf.write(d / "vocals.wav", vocals.T, SR, subtype="FLOAT")
        sf.write(d / "bed.wav", bed.T, SR, subtype="FLOAT")
        rms = lambda a: float(np.sqrt((a ** 2).mean()) + 1e-12)
        print(f"{d.name}: {wav.shape[1] / SR:.1f}s, voice/bed {20 * np.log10(rms(vocals) / rms(bed)):+.1f} dB", flush=True)


if __name__ == "__main__":
    main(sys.argv[1:])

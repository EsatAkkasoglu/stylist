"""Copy the encoded files into one folder (what gets uploaded) and write the list the site reads.

  python manifest.py <work>/src <work>/out <publish dir> <site>/src/data/previews.json [base url]
    base url: where the files are served, e.g. the R2 bucket's public address; default "/previews/" (same origin)

previews.json: {"base": url, "items": {slug: {"film", "dur", "dub", "subs", "credits"}}}. Only styles whose files
(mp4, loop, poster, and vtt when subtitled) all exist are listed, so the site never points at a missing file.
"""
import json, shutil, sys
from pathlib import Path


def main(src: str, out: str, pub: str, manifest: str, base: str = "/previews/") -> None:
    src, out, pub = Path(src), Path(out), Path(pub)
    pub.mkdir(parents=True, exist_ok=True)
    items = {}
    for d in sorted(p for p in src.iterdir() if p.is_dir()):
        slug = d.name
        dub = (d / "dub.wav").exists()
        subs = dub or (out / f"{slug}.tr.vtt").exists()
        files = [f"{slug}.mp4", f"{slug}-loop.mp4", f"{slug}.webp"] + ([f"{slug}.tr.vtt"] if subs else [])
        if not all((out / f).exists() for f in files):
            print("skip (not encoded):", slug); continue
        for f in files: shutil.copy2(out / f, pub / f)
        meta = json.loads((d / "style.json").read_text(encoding="utf-8"))
        credits = (d / "CREDITS").read_text(encoding="utf-8").strip() if (d / "CREDITS").exists() else ""
        items[slug] = {"film": meta.get("film", ""), "dur": meta.get("dur"), "dub": dub, "subs": subs, "credits": credits}
    base = base if base.endswith("/") else base + "/"
    Path(manifest).write_text(json.dumps({"base": base, "items": items}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(items)} previews listed, served from {base}")


if __name__ == "__main__":
    main(*sys.argv[1:6])

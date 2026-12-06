"""Build styles/catalog.json (the list the router and the site read) from styles/*/style.json, and validate every style.

  python tools/build_catalog.py

Each style is two files we write ourselves: styles/<slug>/STYLE.md and style.json (schema: docs/style-template.md).
Fails with a list of problems if any style breaks the schema; nothing is written then.
"""
import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STYLES = ROOT / "styles"
CATEGORIES = {"Cartoons", "Painting & Illustration", "Print & Printmaking", "Traditional Crafts", "Graphic & Type", "Line Diagrams",
              "Sketch & Board", "3D & Miniature", "Screens & Interfaces", "Instruments & Evidence", "Data & Maps",
              "Edit & Documentary", "Film & Tape", "Light & Lines", "Games"}
FORMATS = {"narrated", "music-led", "art", "promo"}
RIGS = {"calm", "lively", "handheld"}
THREE_D = {"none", "A", "B"}
REVEALS = {"wipe", "rise", "focus", "track", "draw"}
GENRES = {"none", "cinematic-pulse", "future-pop", "lofi-chill", "synthwave", "ambient-wonder", "chiptune", "jazz-combo", "hot-jazz",
          "minimal-pulse", "folk-acoustic", "chamber-march", "baroque-motor", "east-asian", "drone-sparse", "city-pop", "rock-opening"}
ROLES = {"UI/CLICK", "IMPACT/HIT", "DESIGNED/RISER", "DESIGNED/CHIME", "DESIGNED/ALERT", "FOLEY/PAPER", "FOLEY/DOOR",
         "FOLEY/MECHANICAL", "AMBIENCE", "MISC"}
FIELDS = ["slug", "name", "category", "pitch", "uses", "format", "needs_images", "three_d"]


def check(d, folder):
    """Problems with one style.json, as strings (empty list = valid)."""
    bad = []
    need = lambda ok, msg: ok or bad.append(msg)
    st, m, sc = d.get("stylist") or {}, (d.get("stylist") or {}).get("motion") or {}, (d.get("stylist") or {}).get("score") or {}
    need(d.get("slug") == folder, f"slug {d.get('slug')!r} != folder")
    for k in ("name", "pitch"):
        need(isinstance(d.get(k), str) and d[k].strip(), f"{k} missing")
    need(isinstance(d.get("uses"), list) and d["uses"], "uses missing")
    need(isinstance(d.get("film"), dict) and d["film"].get("title") and d["film"].get("logline"), "film.title/logline missing")
    need(d.get("category") in CATEGORIES, f"category {d.get('category')!r}")
    need(d.get("format") in FORMATS, f"format {d.get('format')!r}")
    need(isinstance(d.get("needs_images"), bool), "needs_images not a boolean")
    need(st.get("three_d") in THREE_D, f"three_d {st.get('three_d')!r}")
    need(m.get("rig") in RIGS, f"motion.rig {m.get('rig')!r}")
    need(m.get("reveal") in REVEALS, f"motion.reveal {m.get('reveal')!r}")
    need(isinstance(m.get("mblur"), bool), "motion.mblur not a boolean")
    need(sc.get("genre") in GENRES, f"score.genre {sc.get('genre')!r}")
    need(sc.get("genre") == "none" or isinstance(sc.get("band"), dict), "score.band missing")
    need("edit" not in st, "stylist.edit is retired: the edit grammar lives in STYLE.md §4-§6 and §9")
    need(all(f.get("role") in ROLES and f.get("query") for f in st.get("sfx_families") or [None]), "sfx_families empty or bad role")
    return bad


def build():
    rows, problems = [], []
    for f in sorted(STYLES.glob("*/style.json")):
        d = json.loads(f.read_text("utf8"))
        if not (f.parent / "STYLE.md").exists():
            problems.append(f"{f.parent.name}: STYLE.md missing")
        problems += [f"{f.parent.name}: {p}" for p in check(d, f.parent.name)]
        rows.append({k: d.get("stylist", {}).get(k) if k == "three_d" else d.get(k) for k in FIELDS})
    return sorted(rows, key=lambda r: (r["name"] or "").lower()), problems


if __name__ == "__main__":
    rows, problems = build()
    if problems:
        sys.exit("catalog not written:\n  " + "\n  ".join(problems))
    (STYLES / "catalog.json").write_text(json.dumps(rows, ensure_ascii=False, indent=1) + "\n", "utf8")
    print(f"{len(rows)} styles -> styles/catalog.json")
    for name, key in (("category", "category"), ("format", "format"), ("3D", "three_d")):
        print(f"  {name}: " + ", ".join(f"{k} {n}" for k, n in sorted(Counter(r[key] for r in rows).items())))
    print(f"  needs images: {sum(r['needs_images'] for r in rows)}")

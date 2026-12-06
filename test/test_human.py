"""human_build.py: spec -> rigged GLB with game_engine body + finger bones, within the triangle budget, heads as asked.
python test/test_human.py   (builds in a temp dir when Blender + MPFB are installed; otherwise only the GLB checker's negative case)"""
import json, struct, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]; KB = ROOT / "kit" / "blender"
sys.path.insert(0, str(KB))
import human_build as HB
from mesh_export import find_blender

# negative case without Blender: a GLB with one unskinned mesh and no skin must fail the checker
g = {"asset": {"version": "2.0"}, "nodes": [{"name": "box", "mesh": 0}], "meshes": [{"primitives": [{"attributes": {"POSITION": 0}}]}],
     "accessors": [{"count": 3, "type": "VEC3", "componentType": 5126}]}
js = json.dumps(g).encode(); js += b" " * (-len(js) % 4)
tmp = Path(tempfile.mkdtemp(prefix="human_test_"))
(tmp / "bad.glb").write_bytes(b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js)) + struct.pack("<I", len(js)) + b"JSON" + js)
ok, rep = HB.check(tmp / "bad.glb")
assert not ok and rep["unskinned"] == ["box"] and "thumb_01_l" in rep["missing_fingers"], rep

def mpfb_ready():
    b = find_blender()
    if not b: return False
    r = subprocess.run([b, "-b", "--python-expr", "import bpy,sys; sys.exit(0 if any('mpfb' in m for m in bpy.context.preferences.addons.keys()) else 3)"],
                       capture_output=True, timeout=300)
    return r.returncode == 0

if mpfb_ready():
    spec = {"name": "t", "sex": 0.0, "age": 30, "heads": 7.5, "stylise": "real", "outfit": ["male_casualsuit06:outfit", "shoes02:shoes"],
            "anime_hair": {"bangs": 5}, "jacket": None, "budget": 60000}
    (tmp / "spec.json").write_text(json.dumps(spec))
    assert HB.host(tmp / "spec.json", tmp) == 0
    ok, rep = HB.check(tmp / "t.glb", spec["budget"]); assert ok, rep
    info = json.loads((tmp / "t.json").read_text())
    assert abs(info["heads"] - 7.5) < 0.1, info["heads"]
    assert (tmp / "t_turnaround.png").exists()
    print("ok: human_build (built, checked)", rep["triangles"], "triangles,", info["heads"], "heads")
    # v2: fitted garments in layer order with bands, bob locks, alice band, then pose_dump (arm IK + a cylinder grip)
    spec2 = {"name": "g", "sex": 1.0, "age": 16, "heads": 6.2, "stylise": "anime", "lower_face": .88, "budget": 120000,
             "palette": {"hair": "#3E2A5E", "jacket": "#EDE3C8", "trim": "#2E7A80", "trousers": "#3F5C9A", "top": "#E6B040", "shoes": "#F4F2EC", "sole": "#D8D4CC"},
             "garments": [{"kind": "top", "part": "top", "hem": .6, "sleeve": .3, "ease": .004},
                          {"kind": "trousers", "part": "trousers", "rise": .66, "length": .93, "cuff": {"part": "trim", "t": .1}},
                          {"kind": "shoes", "part": "shoes", "sole": {"part": "sole", "h": .018}},
                          {"kind": "jacket", "part": "jacket", "hem": .655, "sleeve": .99, "open": .045, "puff": .018, "hem_band": {"part": "trim", "h": .05}}],
             "bob": {"clumps": 24}, "alice_band": {"color": "trim"}}
    (tmp / "spec2.json").write_text(json.dumps(spec2))
    assert HB.host(tmp / "spec2.json", tmp) == 0
    info2 = json.loads((tmp / "g.json").read_text())
    for part in ("top", "trousers", "trim", "shoes", "sole", "jacket", "hair", "hair_under", "skin"): assert part in info2["parts"], (part, info2["parts"])
    poses = {"poses": [{"name": "grip", "arms": {"r": {"wrist": [-.2, -.25, 1.25], "fwd": [0, -1, 0], "palm": [1, 0, 0]}},
                        "hands": {"r": {"preset": "cylinder", "size": .016, "prop": "rod"}}}], "landmarks": info2["landmarks"]}
    (tmp / "poses.json").write_text(json.dumps(poses))
    r = subprocess.run([sys.executable, str(KB / "pose_dump.py"), str(tmp / "g.blend"), str(tmp / "poses.json"), str(tmp / "posed")], capture_output=True, text=True, timeout=900)
    assert r.returncode == 0, r.stdout + r.stderr
    posed = json.loads((tmp / "posed" / "grip.posed.json").read_text())
    parts = {m["part"] for m in posed["meshes"]}
    assert {"jacket", "hair", "prop"} <= parts and posed["head"]["r"] > .05, parts
    print("ok: human_build v2 garments + bob + pose_dump", sorted(parts))
else:
    print("ok: human_build checker (Blender/MPFB missing: build skipped; run python kit/blender/human_build.py --setup)")

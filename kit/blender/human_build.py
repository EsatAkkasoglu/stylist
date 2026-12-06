"""Real 3D human from a spec: MakeHuman/MPFB2 body (CC0) shaped to a style, game-engine rig with finger bones, CC0 clothes and hair, flat palette, built-in pieces (jacket shell, ponytail, headband, messenger bag) -> rigged GLB + turnaround PNG.

  python human_build.py --setup [pack ...]       # once: install MPFB into Blender, fetch the CC0 asset packs (default PACKS)
  python human_build.py spec.json out_dir        # -> out_dir/<name>.glb, <name>.json (landmarks, heights), <name>_turnaround.png, <name>.blend
  python human_build.py --check out.glb [budget]  # no Blender: bones, finger bones, skin, triangles (exit 0 pass, 1 fail)

Render it with kit three/toon_character.js (cel, painterly, flat, pixel). Licences and sources: kit three/CHARACTERS.md.
spec.json (every field optional):
  {"name": "courier", "sex": 1.0 (0 male .. 1 female; 0.5 neutral), "age": 16, "height": 1.58, "heads": 7.0,
   "build": {"weight": 0.4, "muscle": 0.5}, "stylise": "anime" | "cartoon" | "real", "face": "drawn" | "mesh",
   "targets": {"nose/nose-volume-decr": 0.3},                   # extra MPFB targets (dir/name: weight); both sides if "l-" given
   "skin": "#F2CDB4", "palette": {"hair": "#5A2E2A", "top": "#F4F1E8", "jacket": "#D9452B", ...},
   "hair": "learning_anime_hair" | null, "ponytail": {"color": "hair", "length": 0.34, "tie": "accent"} | null,
   "outfit": ["female_casualsuit02:top", "cortu_jeans_shorts:shorts", "shoes05:shoes"],   # MPFB asset[:palette part]
   "jacket": {"crop": 0.62, "sleeve": 0.85, "open": 0.05, "color": "jacket"} | null,     # shell over the body: crop = height
   "headband": {"color": "accent"} | null, "bag": {"color": "bag", "strap": "strap"} | null,   # (0 feet .. 1 neck), sleeve = arm share
   "hand_poses": ["fist", "cylinder", "point", "flat"],         # baked as one-frame actions <pose>_L/_R (kit hand_pose.py)
   "budget": 60000,                                             # triangle budget, checked
   # v2 (for 3D / pixel-from-3D styles; 2D styles draw with kit motion/cel_char.js):
   "garments": [{"kind": "top"|"jacket"|"trousers"|"shoes", "part": "jacket", "ease": .007, "smooth": 10, "hide": true,
                 top/jacket: "hem" (0 feet .. 1 neck), "sleeve" (arm share), "open", "collar", "puff", "sleeve_puff",
                 "hem_band": {"part", "h", "ease"}, "cuff": {"part", "t", "ease"};  trousers: "rise", "length", "flare", "seat",
                 "waist", "cuff": {"part", "t", "ease"};  shoes: "top", "toe", "sole": {"part", "h", "ease"}}],   # in layer order
   "bob": {"length", "back", "fringe", "volume", "clumps", "thick", "overlap", "taper", "curl", "layer", "under"},
   "alice_band": {"color", "tilt", "width", "thick"}, "lower_face": 0.86}                     # anime: shorter lower face
"heads" is reached by scaling the head (MPFB head-scale targets) until height / head height measures it (+-0.05).
stylise "anime": long legs, slim neck/limbs, small hands/feet, narrow V jaw; "cartoon": big head, short legs, big hands;
face "drawn": the face is smoothed to one clean surface (no eye sockets, lips, nostrils) for kit toon_character.js to draw
eyes/brows/nose/mouth on it (fixed highlights, expressions); "mesh" keeps MakeHuman eyes and brows.
Rig: MPFB "game_engine" (pelvis, spine_01-03, neck_01, head, clavicle/upperarm/lowerarm/hand, thumb/index/middle/ring/
pinky_01-03, thigh/calf/foot/ball, _l/_r) + ponytail_01-03 when a ponytail is built. Same names as hand_pose.py "game_engine".
"""
import json, math, os, subprocess, sys
from pathlib import Path

PACKS = ["makehuman_system_assets", "hair01", "pants01", "shirts01", "shoes01"]
PACK_URL = "https://files.makehumancommunity.org/asset_packs/{p}/{p}_cc0.zip"   # every pack used here is CC0 (CHARACTERS.md)
STYLISE = {   # MPFB target recipes (weights); l-/r- targets are applied to both sides
    "anime": {"legs/upperlegs-height-incr": .55, "legs/lowerlegs-height-incr": .55, "neck/measure-neck-circ-decr": .7,
              "neck/measure-neck-height-incr": .25, "hands/l-hand-scale-decr": .35, "feet/l-foot-scale-decr": .45,
              "torso/measure-waist-circ-decr": .55, "torso/measure-shoulder-dist-decr": .25, "legs/measure-thigh-circ-decr": .25,
              "legs/measure-calf-circ-decr": .2, "arms/measure-upperarm-circ-decr": .35, "chin/chin-width-decr": .55,
              "chin/chin-triangle": .4, "cheek/l-cheek-volume-decr": .3, "nose/nose-scale-vert-decr": .4, "nose/nose-volume-decr": .5},
    "cartoon": {"legs/upperlegs-height-decr": .6, "legs/lowerlegs-height-decr": .5, "hands/l-hand-scale-incr": .5,
                "feet/l-foot-scale-incr": .5, "torso/measure-waist-circ-incr": .2, "neck/measure-neck-height-decr": .6,
                "chin/chin-width-decr": .3, "nose/nose-volume-decr": .4},
    "real": {}}
HEAD_T = ["head/head-scale-vert-incr", "head/head-scale-horiz-incr", "head/head-scale-depth-incr"]


BODY_BONES = ["pelvis", "spine_01", "spine_02", "spine_03", "neck_01", "head"] + [f"{b}_{s}" for s in "lr" for b in (
    "clavicle", "upperarm", "lowerarm", "hand", "thigh", "calf", "foot", "ball")]
FINGER_BONES = [f"{d}_0{j}_{s}" for s in "lr" for d in ("thumb", "index", "middle", "ring", "pinky") for j in (1, 2, 3)]


def check(glb, budget=60000):
    """read a GLB with the standard library: the skin's joints carry the game_engine body and finger bones, every mesh is
    skinned, triangles within budget. Returns (ok, report)."""
    import struct
    data = Path(glb).read_bytes()
    assert data[:4] == b"glTF", "not a GLB"
    n = struct.unpack_from("<I", data, 12)[0]; g = json.loads(data[20:20 + n])
    names = [nd.get("name", "") for nd in g.get("nodes", [])]
    joints = {names[j] for sk in g.get("skins", []) for j in sk["joints"]}
    tris = 0; unskinned = []
    for i, nd in enumerate(g["nodes"]):
        if "mesh" not in nd: continue
        if "skin" not in nd: unskinned.append(nd.get("name", i))
        for pr in g["meshes"][nd["mesh"]]["primitives"]:
            tris += (g["accessors"][pr["indices"]]["count"] if "indices" in pr else g["accessors"][pr["attributes"]["POSITION"]]["count"]) // 3
    rep = {"missing_body": [b for b in BODY_BONES if b not in joints], "missing_fingers": [b for b in FINGER_BONES if b not in joints],
           "unskinned": unskinned, "triangles": tris, "budget": budget, "animations": [a.get("name") for a in g.get("animations", [])]}
    ok = not rep["missing_body"] and not rep["missing_fingers"] and not unskinned and tris <= budget
    return ok, rep


def host(spec, out):
    sys.path.insert(0, str(Path(__file__).parent))
    from mesh_export import run_blender
    Path(out).mkdir(parents=True, exist_ok=True)
    code = run_blender(__file__, spec, out, factory=False, timeout=1800, show=("HUMAN", "Error", "Traceback", "  File"))
    s = json.loads(Path(spec).read_text("utf8")); name = s.get("name", "human")
    views = sorted(Path(out).glob("_view_*.png"))
    if views:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(Path(out) / "_view_%d.png"), "-vf", f"tile={len(views)}x1",
                        str(Path(out) / f"{name}_turnaround.png")], check=False)
        for v in views: v.unlink()
    return code


def setup(packs):
    sys.path.insert(0, str(Path(__file__).parent))
    from mesh_export import find_blender, run_blender
    b = find_blender()
    if not b: sys.exit("Blender not found (set STYLIST_BLENDER)")
    subprocess.run([b, "-c", "extension", "install", "-s", "-e", "mpfb"], check=False)        # MPFB2 (GPL code, not copied here)
    return run_blender(__file__, "--fetch", ",".join(packs), factory=False, timeout=3600, show=("HUMAN", "Error", "Traceback"))


# ------------------------------------------------------------------ inside Blender
def _imp(path, key):
    import importlib
    for m in list(sys.modules):
        if m.endswith(path): return getattr(importlib.import_module(m), key)
    raise RuntimeError("MPFB is not installed/enabled: run  python human_build.py --setup")


def fetch(packs):
    import urllib.request, zipfile, tempfile
    LS = _imp("mpfb.services.locationservice", "LocationService"); data = LS.get_user_data()
    for p in packs:
        z = Path(tempfile.gettempdir()) / f"{p}_cc0.zip"
        if not z.exists():
            print("HUMAN fetching", PACK_URL.format(p=p)); urllib.request.urlretrieve(PACK_URL.format(p=p), z)
        zipfile.ZipFile(z).extractall(data); print("HUMAN unpacked", p, "->", data)


def _hex(c):
    c = c.lstrip("#"); return tuple(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))


def _lin(c):   # sRGB hex -> linear RGBA (Blender colours are linear; glTF baseColorFactor too)
    return tuple(((v / 12.92) if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in _hex(c)) + (1.0,)


def _co(ob):
    import numpy as np
    a = np.empty(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get("co", a); return a.reshape(-1, 3)


def _keyed(b):
    """vertex positions with the shape-key mix (what MPFB shows), without modifiers"""
    import numpy as np
    if not b.data.shape_keys: return _co(b)
    kb = b.data.shape_keys.key_blocks; base = np.empty(len(b.data.vertices) * 3); kb[0].data.foreach_get("co", base); out = base.copy()
    for k in kb[1:]:
        if k.value and not k.mute:
            a = np.empty_like(base); k.data.foreach_get("co", a); out += k.value * (a - base)
    return out.reshape(-1, 3)


def _vg_idx(ob, name, thr=.5):
    g = ob.vertex_groups.get(name)
    if not g: return []
    return [v.index for v in ob.data.vertices for e in v.groups if e.group == g.index and e.weight >= thr]


def measure(b, P=None):
    """heights from the body mesh (Blender Z-up, front -Y): top of skull, chin, total, head height, heads"""
    import numpy as np
    P = _keyed(b) if P is None else P
    hidden = set(_vg_idx(b, "HelperGeometry", .5)) | set(_vg_idx(b, "JointCubes", .5))
    keep = np.array([i not in hidden for i in range(len(P))]); Q = P[keep]
    top, ground = Q[:, 2].max(), Q[:, 2].min()
    mouth = P[_vg_idx(b, "joint-mouth", .5)].mean(0)
    mid = Q[(abs(Q[:, 0]) < .006) & (Q[:, 2] < mouth[2]) & (Q[:, 2] > mouth[2] - .12)]
    front = mid[mid[:, 1] < mouth[1] + .03]                      # profile still in front of the mouth plane = the chin, not the throat
    chin = front[:, 2].min() if len(front) else mouth[2] - .05
    return {"top": float(top), "ground": float(ground), "chin": float(chin), "height": float(top - ground),
            "head": float(top - chin), "heads": float((top - ground) / (top - chin))}


def _target(b, rel, w, T):
    TS = _imp("mpfb.services.targetservice", "TargetService")
    names = [rel] + ([rel.replace("/l-", "/r-")] if "/l-" in rel else [])
    for n in names:
        p = os.path.join(T, n + ".target.gz")
        if not os.path.exists(p): print("HUMAN WARN no target", n); continue
        TS.load_target(b, p, weight=w)


def _key(b, rel):
    kb = b.data.shape_keys.key_blocks; stem = rel.split("/")[-1]
    return next((k for k in kb if stem in k.name), None)


def smooth_face(b, iters=40):
    """one clean face surface for a drawn face: Laplacian-smooth the front of the head (falloff to the ears/neck)"""
    import bmesh, numpy as np
    from mathutils import Vector
    P = _co(b); m = measure(b, P)
    eyes = [P[_vg_idx(b, f"helper-{s}-eye", .5)].mean(0) for s in "lr"]
    c = (eyes[0] + eyes[1]) / 2; c[2] -= .025                   # face centre a little under the eye line
    hidden = set(_vg_idx(b, "HelperGeometry", .5)) | set(_vg_idx(b, "JointCubes", .5))
    R = (m["top"] - m["chin"]) * .48
    w = {}
    for i, p in enumerate(P):
        if i in hidden or p[1] > c[1] + .045 or p[2] < m["chin"] - .015: continue
        d = math.sqrt((p[0] - c[0]) ** 2 / .85 + ((p[2] - c[2]) * .95) ** 2)
        if d < R: w[i] = min(1.0, (1 - d / R) * 2.2)
    bm = bmesh.new(); bm.from_mesh(b.data); bm.verts.ensure_lookup_table()
    for _ in range(iters):
        new = {}
        for i, k in w.items():
            v = bm.verts[i]; nb = [e.other_vert(v).co for e in v.link_edges]
            if nb: new[i] = v.co.lerp(sum(nb, Vector()) / len(nb), .6 * k)
        for i, co in new.items(): bm.verts[i].co = co
    bm.to_mesh(b.data); bm.free(); b.data.update()
    return len(w)


def squash_lower_face(b, k=.88):
    """anime / cartoon heads: a shorter lower face (eye line -> chin scaled by k toward the eye line), faded out behind the head
    axis and over 4 cm under the chin so the jaw stays joined to the neck"""
    import numpy as np
    P = _co(b); m = measure(b, P); ez = float(np.mean([P[_vg_idx(b, f"helper-{s}-eye", .5)].mean(0)[2] for s in "lr"]))
    cy = float(np.mean([P[_vg_idx(b, f"helper-{s}-eye", .5)].mean(0)[1] for s in "lr"])) + .07
    n = 0
    for i, p in enumerate(P):
        if p[2] >= ez or p[2] < m["chin"] - .045 or p[1] > cy: continue
        sz = 1.0 if p[2] >= m["chin"] else 1 - (m["chin"] - p[2]) / .045; f = min(1.0, (cy - p[1]) / .06)
        b.data.vertices[i].co.z = ez - (ez - p[2]) * (1 - (1 - k) * sz * f); n += 1
    b.data.update(); return n


def close_mouth(b, mouth, half_w=.032, up=.012, down=.06, depth=.12):
    """drawn face: the lips' slit and the mouth cavity are pulled flush to the front surface, so a painter sees one clean face
    (no depth step, no dark ellipse where the mouth will be drawn). mouth = the mouth joint (Blender space)."""
    import numpy as np
    P = _co(b); hidden = set(_vg_idx(b, "HelperGeometry", .5)) | set(_vg_idx(b, "JointCubes", .5))
    # MPFB's mouth joint sits above and behind the lips (a jaw marker), so the window reaches well below it
    idx = [i for i in range(len(P)) if i not in hidden and abs(P[i, 0]) < half_w and mouth[2] - down < P[i, 2] < mouth[2] + up and P[i, 1] < mouth[1] + depth]
    if not idx: return 0
    cell = .003; front = {}
    for i in idx:
        k = (round(P[i, 0] / cell), round(P[i, 2] / cell)); front[k] = min(front.get(k, 9), P[i, 1])
    moved = 0
    for i in idx:
        kx, kz = round(P[i, 0] / cell), round(P[i, 2] / cell)
        f = min(front.get((kx + dx, kz + dz), 9) for dx in (-1, 0, 1) for dz in (-1, 0, 1))
        if P[i, 1] > f + .002: b.data.vertices[i].co.y = f + .0015; moved += 1
    b.data.update(); return moved


def _mat(name, color, rough=.6):
    import bpy
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True; bsdf = m.node_tree.nodes.get("Principled BSDF")
    for n in list(m.node_tree.nodes):
        if n.type not in ("BSDF_PRINCIPLED", "OUTPUT_MATERIAL"): m.node_tree.nodes.remove(n)
    bsdf.inputs["Base Color"].default_value = _lin(color); bsdf.inputs["Roughness"].default_value = rough
    if "Alpha" in bsdf.inputs: bsdf.inputs["Alpha"].default_value = 1.0
    m.diffuse_color = _lin(color)
    return m


def _paint(ob, part, color):
    ob.data.materials.clear(); ob.data.materials.append(_mat(part, color)); ob["part"] = part
    for p in ob.data.polygons: p.material_index = 0


def _new_mesh(name, verts, faces, rig, groups):
    """mesh object skinned to rig; groups = {bone: [weight per vertex]}"""
    import bpy
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    ob.parent = rig
    for bone, ws in groups.items():
        g = ob.vertex_groups.new(name=bone)
        for i, w in enumerate(ws):
            if w > 1e-4: g.add([i], float(w), "REPLACE")
    mod = ob.modifiers.new("Armature", "ARMATURE"); mod.object = rig
    for p in me.polygons: p.use_smooth = True
    return ob


def _bone(rig, name):
    return rig.data.bones[name]


def _shell(b, keep_fn, name, offset, relax=3):
    """a garment/hair shell: the body's own vertices where keep_fn(v, wsum) is true (so it carries the body's weights), pushed out
    along the normals by offset(co), cut edges relaxed into a clean line. Returns (object, bmesh) for more shaping."""
    import bpy, bmesh
    ob = b.copy(); ob.data = b.data.copy(); ob.name = name; bpy.context.scene.collection.objects.link(ob)
    for md in list(ob.modifiers):
        if md.type != "ARMATURE": ob.modifiers.remove(md)
    if ob.data.shape_keys: ob.shape_key_clear()
    idx = {g.index: g.name for g in ob.vertex_groups}
    wsum = lambda v, pre: sum(e.weight for e in v.groups if idx[e.group].startswith(pre))
    hidden = set(_vg_idx(ob, "HelperGeometry", .5)) | set(_vg_idx(ob, "JointCubes", .5))
    keep = {v.index for v in ob.data.vertices if v.index not in hidden and keep_fn(v, wsum)}
    bm = bmesh.new(); bm.from_mesh(ob.data); bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.index not in keep], context="VERTS")
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    bm.normal_update()
    for v in bm.verts: v.co += v.normal * offset(v.co)
    for _ in range(relax):
        for v in [v for v in bm.verts if v.is_boundary]:
            nb = [e.other_vert(v).co for e in v.link_edges if e.is_boundary]
            if len(nb) == 2: v.co = v.co.lerp((nb[0] + nb[1]) / 2, .5)
    return ob, bm


def jacket(b, rig, spec, col):
    """cropped jacket: a shell of the body cut at the crop height, the sleeves and an open front, pushed out over the top,
    a collar folded out from the neck edge, thickness by Solidify (the hem reads as a real edge)"""
    import bmesh
    from mathutils import Vector
    m = measure(b, _co(b)); z0 = m["ground"] + spec.get("crop", .62) * (_bone(rig, "neck_01").head_local.z - m["ground"])
    neck_z = _bone(rig, "neck_01").head_local.z + .012; sleeve = spec.get("sleeve", .85); opn = spec.get("open", .05)
    hand_b = ("hand", "thumb", "index", "middle", "ring", "pinky")
    def arm_t(co, s):   # 0 at shoulder .. 1 at wrist along the arm
        sh, wr = _bone(rig, f"upperarm_{s}").head_local, _bone(rig, f"hand_{s}").head_local
        d = wr - sh; return (co - sh).dot(d) / d.length_squared
    def keep(v, wsum):
        co = v.co; s = "l" if co.x > 0 else "r"
        if sum(wsum(v, p) for p in hand_b) > .3: return False
        if wsum(v, "upperarm") + wsum(v, "lowerarm") > .5: return arm_t(co, s) < sleeve
        if not (z0 < co.z < neck_z): return False
        if wsum(v, "neck") + wsum(v, "head") > .5 and co.z > neck_z - .03: return False
        return not (co.y < 0 and abs(co.x) < opn * (1 + 1.5 * (neck_z - co.z) / max(.05, neck_z - z0)) and co.z < neck_z - .02)
    ob, bm = _shell(b, keep, "jacket", lambda co: .016)
    col_e = [e for e in bm.edges if e.is_boundary and all(v.co.z > neck_z - .035 for v in e.verts)]   # collar: up and out
    if col_e:
        r = bmesh.ops.extrude_edge_only(bm, edges=col_e)
        for v in [g for g in r["geom"] if isinstance(g, bmesh.types.BMVert)]:
            out = Vector((v.co.x, v.co.y + .01, 0)).normalized(); v.co += Vector((0, 0, .012)) + out * .03
    bm.to_mesh(ob.data); bm.free()
    sol = ob.modifiers.new("Solidify", "SOLIDIFY"); sol.thickness = .006; sol.offset = 1.0; sol.use_even_offset = True
    for p in ob.data.polygons: p.use_smooth = True
    _paint(ob, "jacket", col)
    return ob


def _head_frame(b, rig):
    P = _co(b); eyes = [P[_vg_idx(b, f"helper-{s}-eye", .5)].mean(0) for s in "lr"]
    return {"eyeZ": float((eyes[0][2] + eyes[1][2]) / 2), "eyeY": float((eyes[0][1] + eyes[1][1]) / 2), "eyeX": float(abs(eyes[0][0])),
            "cy": float(_bone(rig, "head").head_local.y + .01), "neckZ": float(_bone(rig, "neck_01").head_local.z), "m": measure(b, P)}


def _hairline(hf, x, y, front=.062, side=.028):
    """hairline height around the head: forehead (front), above the ears (side), nape (back)"""
    a = math.atan2(y - hf["cy"], x); f = -math.sin(a)                     # +1 front (-Y), -1 back
    if f >= 0: return hf["eyeZ"] + side + (front - side) * f ** 1.5
    return hf["eyeZ"] + side + (hf["neckZ"] + .03 - hf["eyeZ"] - side) * (-f) ** .8


def anime_hair(b, rig, spec, col):
    """stylised hair that reads in cel shading: a smooth cap (head shell, fuller on top), pointed bang clumps laid over the
    forehead down to the brows, two side locks over the cheeks to the jaw, all on the head bone.
    spec: {"bangs": 7, "sidelocks": true, "volume": 1.0, "bang_len": 0.0 (metres longer than the brows)}"""
    import bpy, bmesh
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    hf = _head_frame(b, rig); vol = spec.get("volume", 1.0)
    def keep(v, wsum): return wsum(v, "head") > .5 and v.co.z > _hairline(hf, v.co.x, v.co.y) - .004
    off = lambda co: (.007 + .016 * min(1, max(0, (co.z - hf["eyeZ"] - .03) / .09))) * vol
    cap, bm = _shell(b, keep, "hair", off, relax=4)
    for _ in range(6):                                                   # smooth the scalp into one clean mass (keep the edge)
        for v in [v for v in bm.verts if not v.is_boundary]:
            nb = [e.other_vert(v).co for e in v.link_edges]
            v.co = v.co.lerp(sum(nb, Vector()) / len(nb), .5)
    edge = [e for e in bm.edges if e.is_boundary]                        # tuck the edge in toward the head: reads as thickness
    r = bmesh.ops.extrude_edge_only(bm, edges=edge)
    for v in [g for g in r["geom"] if isinstance(g, bmesh.types.BMVert)]:
        v.co += (Vector((0, hf["cy"], v.co.z)) - v.co).normalized() * .006 + Vector((0, 0, -.004))
    bm.to_mesh(cap.data); bm.free()
    for g in list(cap.vertex_groups): cap.vertex_groups.remove(g)
    cap.vertex_groups.new(name="head").add(list(range(len(cap.data.vertices))), 1.0, "REPLACE")
    for p in cap.data.polygons: p.use_smooth = True
    sub = cap.modifiers.new("Subsurf", "SUBSURF"); sub.levels = 1                    # the scalp is coarse: one level, baked at export
    cap.modifiers.move(len(cap.modifiers) - 1, 0)
    _paint(cap, "hair", col)
    dg = bpy.context.evaluated_depsgraph_get(); tree = BVHTree.FromObject(b, dg)
    def surf(x, z, side=0):   # the face surface under (x, z) seen from the front, or from the side
        o, d = (Vector((x, -1, z)), Vector((0, 1, 0))) if not side else (Vector((side * 1.0, hf["eyeY"] + .035, z)), Vector((-side, 0, 0)))
        loc, n, i, dist = tree.ray_cast(o, d)
        return (loc, n) if loc is not None else (Vector((x, hf["eyeY"], z)), Vector((0, -1, 0)))
    V, F = [], []
    def clump(path, width, thick, ring=8):   # lens cross-section along path [(point, normal)], tapering to a point
        base = len(V); n = len(path)
        for i, (c, nrm) in enumerate(path):
            t = i / (n - 1); c2 = path[i + 1][0] if i < n - 1 else c + (c - path[i - 1][0]); tg = (c2 - c).normalized()
            lat = tg.cross(nrm).normalized(); nn = lat.cross(tg).normalized()
            w = width * (1 - t) ** .85 + .0006; th = thick * (1 - t) ** .6 + .0004
            for a in range(ring):
                ang = 2 * math.pi * a / ring; V.append(c + lat * math.cos(ang) * w / 2 + nn * math.sin(ang) * th / 2)
        for i in range(n - 1):
            for a in range(ring):
                q = base + i * ring; F.append((q + a, q + (a + 1) % ring, q + ring + (a + 1) % ring, q + ring + a))
        F.append(tuple(base + a for a in reversed(range(ring))))
    nb = spec.get("bangs", 7); zt0 = hf["eyeZ"] + .02 - spec.get("bang_len", 0.0); zr = _hairline(hf, 0, hf["eyeY"] - .1) + .03
    span = hf["eyeX"] * 2.3
    for k in range(nb):
        u = (k + .5) / nb * 2 - 1; x0 = u * span / 2
        tipz = zt0 + (.014 if k % 2 else 0.0) + .02 * abs(u) ** 2       # alternate lengths, shorter toward the temples
        x1 = x0 * 1.18 + (.004 if k % 2 else -.004)
        path = []
        for i in range(10):
            t = i / 9; loc, n = surf(x0 + (x1 - x0) * t, zr + (tipz - zr) * t)
            path.append((loc + n * ((.019 * (1 - t) + .008 * t) * vol), n))
        clump(path, span / nb * 1.55, .009)
    if spec.get("sidelocks", True):
        for sd in (1, -1):
            path = []
            for i in range(10):
                t = i / 9; z = hf["eyeZ"] + .035 + (hf["m"]["chin"] - .005 - hf["eyeZ"] - .035) * t
                loc, n = surf(0, z, sd); path.append((loc + n * .012 * vol + Vector((0, -.004 * t, 0)), n))
            clump(path, .03, .009)
    cl = _new_mesh("hair_clumps", V, F, rig, {"head": [1.0] * len(V)}); _paint(cl, "hair", col)
    return cap, cl


def ponytail(b, rig, spec, col, tie_col):
    """a high ponytail: three tapered clumps from a tie at the back of the crown, arcing out and down, on 3 bones (head child)"""
    import bpy
    from mathutils import Vector
    P = _co(b); m = measure(b, P); head = _bone(rig, "head")
    L = spec.get("length", .34); hz = m["top"] - .045
    back = max(P[(abs(P[:, 0]) < .01) & (abs(P[:, 2] - hz) < .01)][:, 1])   # back of the skull at that height (+Y = back)
    root = Vector((0, back + .045, hz))
    pts = lambda t, k: root + Vector((k * .03 * t ** 1.6, .10 * math.sin(t * 1.9) * L / .34 + .02 * t, -L * (t ** 1.25) * .95))
    bpy.ops.object.mode_set(mode="OBJECT"); bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode="EDIT")
    eb = rig.data.edit_bones; prev = eb["head"]; names = []
    for j in range(3):
        bb = eb.new(f"ponytail_0{j + 1}"); bb.head = pts(j / 3, 0); bb.tail = pts((j + 1) / 3, 0); bb.parent = prev
        bb.use_connect = j > 0; bb.roll = 0; prev = bb; names.append(bb.name)
    bpy.ops.object.mode_set(mode="OBJECT")
    V, F, G = [], [], {n: [] for n in names + ["head"]}
    def tube(k, r0, seg=14, ring=10, squash=.8):
        base = len(V)
        for i in range(seg + 1):
            t = i / seg; c = pts(t, k); c2 = pts(min(1, t + .02), k); d = (c2 - c).normalized()
            x = Vector((1, 0, 0)); y = d.cross(x).normalized(); x = y.cross(d).normalized()
            r = r0 * (.55 + .9 * math.sin(math.pi * min(1, t * 1.15 + .12)) ** .8) * (1 - t) ** .55 + .002
            for a in range(ring):
                th = 2 * math.pi * a / ring; V.append(c + x * math.cos(th) * r + y * math.sin(th) * r * squash)
                bt = t * 3; wb = {n: 0.0 for n in G}
                if t < .06: wb["head"] = 1.0
                else:
                    jj = min(2, int(bt)); f = bt - jj; wb[names[jj]] = 1 - f * .5; wb[names[min(2, jj + 1)]] += f * .5
                for n in G: G[n].append(wb[n])
        for i in range(seg):
            for a in range(ring):
                q = base + i * ring; F.append((q + a, q + (a + 1) % ring, q + ring + (a + 1) % ring, q + ring + a))
        F.append(tuple(base + seg * ring + a for a in reversed(range(ring))))
    tube(0, .045); tube(1.4, .022); tube(-1.4, .022)
    ob = _new_mesh("ponytail", V, F, rig, G); _paint(ob, "hair", col)
    tie = bpy.data.meshes.new("tie"); import bmesh
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=.03, radius2=.03, depth=.025); bm.to_mesh(tie); bm.free()
    to = bpy.data.objects.new("tie", tie); bpy.context.scene.collection.objects.link(to)
    to.location = pts(.04, 0); to.rotation_euler = (math.radians(-75), 0, 0)
    bpy.context.view_layer.update(); to.data.transform(to.matrix_world); to.matrix_world.identity()
    to.parent = rig; g = to.vertex_groups.new(name="head"); g.add([v.index for v in tie.vertices], 1.0, "REPLACE")
    to.modifiers.new("Armature", "ARMATURE").object = rig
    for p in tie.polygons: p.use_smooth = True
    _paint(to, "accent", tie_col)
    return ob


def _ring_radius(objs, z, cx, cy, n=48, slab=.006):
    """max radius around (cx, cy) per angle sector of the vertices of objs within z +- slab"""
    import numpy as np
    rad = np.zeros(n)
    for ob in objs:
        P = _co(ob); P = P[abs(P[:, 2] - z) < slab]
        a = ((np.arctan2(P[:, 1] - cy, P[:, 0] - cx) + math.pi) / (2 * math.pi) * n).astype(int) % n
        r = np.hypot(P[:, 0] - cx, P[:, 1] - cy)
        for k, rr in zip(a, r): rad[k] = max(rad[k], rr)
    for k in range(n):
        if rad[k] == 0: rad[k] = max(rad[(k - 1) % n], rad[(k + 1) % n])
    return rad


def headband(b, rig, hair, col):
    """sweatband over the hair: front just above the hairline (the bangs come out under it), lower at the back;
    radius sampled per sector from the head and the hair"""
    from mathutils import Vector
    hf = _head_frame(b, rig); cx, cy = 0.0, hf["cy"]
    zf = _hairline(hf, 0, cy - .1) + .004; zb = hf["eyeZ"] + .012; h = .022; n = 64
    objs = [b] + [o for o in hair if o]
    V, F = [], []; zs, rs = [], []
    for k in range(n):
        th = -math.pi + 2 * math.pi * (k + .5) / n; back = (1 + math.sin(th)) / 2; z = zf + (zb - zf) * back   # +Y = back
        zs.append(z); rs.append(max(_ring_radius(objs, z, cx, cy, n)[k], _ring_radius(objs, z + h, cx, cy, n)[k]) + .003)
    for _ in range(4): rs = [max(rs[k], (rs[k - 1] + rs[k] + rs[(k + 1) % n]) / 3) for k in range(n)]   # smooth, never inside
    for _ in range(3): rs = [(rs[k - 1] + 2 * rs[k] + rs[(k + 1) % n]) / 4 for k in range(n)]
    for k in range(n):
        th = -math.pi + 2 * math.pi * (k + .5) / n; dirv = Vector((math.cos(th), math.sin(th), 0)); z, r = zs[k], rs[k] + .002
        V += [Vector((cx, cy, z)) + dirv * (r + .001), Vector((cx, cy, z + h)) + dirv * r]
    for k in range(n):
        a_, c = 2 * k, 2 * ((k + 1) % n); F.append((a_, c, c + 1, a_ + 1))
    ob = _new_mesh("headband", V, F, rig, {"head": [1.0] * len(V)})
    sol = ob.modifiers.new("Solidify", "SOLIDIFY"); sol.thickness = .005; sol.offset = 1.0
    _paint(ob, "accent", col)
    return ob


def bag(b, rig, outer, col, strap_col):
    """messenger bag on the right hip, strap from the left shoulder across chest and back, laid on the outer surface"""
    import bpy, bmesh
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    pel, sh_l = _bone(rig, "pelvis").head_local, _bone(rig, "clavicle_l").tail_local
    arm = ("upperarm", "lowerarm", "hand", "thumb", "index", "middle", "ring", "pinky")
    torso, tb = _shell(b, lambda v, ws: sum(ws(v, a) for a in arm) < .35 and ws(v, "head") < .5 and v.co.z > pel.z - .12, "_torso",
                       lambda co: .03 if co.z > pel.z + .2 else .018, relax=0)
    tb.to_mesh(torso.data); tb.free()
    dg = bpy.context.evaluated_depsgraph_get(); trees = [BVHTree.FromObject(torso, dg)]
    bpy.data.objects.remove(torso)
    P = _co(b); hip_x = max(P[(abs(P[:, 2] - pel.z) < .02) & (abs(P[:, 0]) < .25)][:, 0])   # torso only (A-pose hands hang at hip height)
    c = Vector((-hip_x * .95, .085, pel.z - .07))                        # behind the right hip (-X, +Y = back)
    me = bpy.data.meshes.new("bag"); bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * .07, v.co.y * .27, v.co.z * .2))
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.012, segments=3, affect="EDGES")
    flap = bmesh.ops.create_cube(bm, size=1.0)["verts"]
    for v in flap: v.co = Vector((v.co.x * .078 - .005, v.co.y * .275, v.co.z * .12 + .045))
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new("bag", me); bpy.context.scene.collection.objects.link(ob)
    me.transform(__import__("mathutils").Matrix.Translation(c) @ __import__("mathutils").Matrix.Rotation(math.radians(-8), 4, "Y") @ __import__("mathutils").Matrix.Rotation(math.radians(-35), 4, "Z"))
    ob.parent = rig; g = ob.vertex_groups.new(name="pelvis"); g.add([v.index for v in me.vertices], 1.0, "REPLACE")
    ob.modifiers.new("Armature", "ARMATURE").object = rig
    _paint(ob, "bag", col)

    def on_surface(p):   # nearest point on the outer surface (body, clothes, jacket), lifted off it
        best = None
        for t in trees:
            loc, n, i, d = t.find_nearest(p)
            if loc is not None and (best is None or d < best[2]): best = (loc + n * .003, n, d)
        return (best[0], best[1]) if best else (p, Vector((0, -1, 0)))
    sh = Vector((sh_l.x * .55, sh_l.y, sh_l.z + .045)); w = .045; V, F, G = [], [], {"spine_03": [], "spine_02": [], "spine_01": [], "pelvis": []}
    for side, yoff in (("front", -.25), ("back", .25)):
        end = c + Vector((.02, yoff * .15, .1)); base = len(V); seg = 26
        pts = []
        for i in range(seg + 1):
            t = i / seg; p = sh.lerp(end, t); p.y += yoff * math.sin(math.pi * t) * .9
            pts.append(on_surface(p))
        for i, (q, nrm) in enumerate(pts):
            tg = (pts[min(seg, i + 1)][0] - pts[max(0, i - 1)][0]).normalized()
            across = tg.cross(nrm).normalized() * w / 2
            V += [q - across, q + across]
            z = q.z; bone = "spine_03" if z > pel.z + .33 else "spine_02" if z > pel.z + .22 else "spine_01" if z > pel.z + .1 else "pelvis"
            for k in G: G[k] += [1.0 if k == bone else 0.0] * 2
        for i in range(seg): a = base + 2 * i; F.append((a, a + 2, a + 3, a + 1))
    st = _new_mesh("strap", V, F, rig, G)
    sol = st.modifiers.new("Solidify", "SOLIDIFY"); sol.thickness = .005; sol.offset = 0.0
    _paint(st, "strap", strap_col)
    return ob, st


def bake_hand_poses(rig, poses, skin):
    """hand poses from kit hand_pose.py (anatomical limits, closed on contact) stored as one-frame actions <pose>_L / _R"""
    import bpy
    sys.path.insert(0, str(Path(__file__).parent)); import hand_pose as HP
    done = []
    for side in "LR":
        for name in poses:
            try:
                h = HP.Hand(rig, side, bones="game_engine", skin=skin); h.reset(); h.place_front()
                g = HP.PRESETS[name](h); v = HP.validate(h, g)
            except Exception as e:
                print("HUMAN WARN hand pose", name, side, e); continue
            act = bpy.data.actions.new(f"{name}_{side}"); rig.animation_data_create(); rig.animation_data.action = act
            for pb in rig.pose.bones:
                if pb.name.endswith("_" + side.lower()) and pb.name.split("_")[0] in ("thumb", "index", "middle", "ring", "pinky"):
                    pb.rotation_mode = "QUATERNION"; pb.keyframe_insert("rotation_quaternion", frame=1)
            act.use_fake_user = True; done.append((act.name, bool(v.get("ok")), [str(f)[:90] for f in v.get("fails", [])[:2]]))
            tr = rig.animation_data.nla_tracks.new(); tr.name = act.name; tr.strips.new(act.name, 1, act); rig.animation_data.action = None
            for pb in rig.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.rotation_euler = (0, 0, 0); pb.location = (0, 0, 0)
            for o in [o for o in bpy.data.objects if o.name.startswith("hand_obj")]: bpy.data.objects.remove(o)
    print("HUMAN hand poses", done)
    return done


# ------------------------------------------------------------------ fitted garments and bob hair (v2: the anti-balloon rules)
# Learned on robinson-crusoe (CONTRACT §11.1, build_crusoe.py gshell) and on the rejected courier jacket (docs research-anime-
# characters §0.1): a garment is an offset shell of the body faces it covers, so it keeps the body's weights and bends with it,
# but (1) the offset is an EASE PROFILE, not uniform (thin where cloth hangs from the shoulder, fuller where it blouses or
# flares), (2) it is Taubin-smoothed so pecs, ribs, kneecaps and toes do not read through, then pushed back out to >= 70 % of
# its thickness, (3) hems, cuffs and soles are their own parts (own colour, own ease: a rib band gathers in), and (4) the skin
# under the garments is deleted (2-ring margin), so elbows and knees never poke through at a bend.
def _body_arrays(b, rig):
    import numpy as np
    me = b.data; V = _co(b); n = len(V)
    VN = np.empty(n * 3); me.vertices.foreach_get("normal", VN); VN = VN.reshape(-1, 3)
    gi = {g.index: g.name for g in b.vertex_groups}; W = {}
    for v in me.vertices:
        for e in v.groups:
            nm = gi[e.group]
            if nm in rig.data.bones: W.setdefault(nm, np.zeros(n))[v.index] = e.weight
    pre = lambda *ps: sum((w for k, w in W.items() if k.startswith(ps)), np.zeros(n))
    hidden = np.zeros(n, bool)
    for g in ("HelperGeometry", "JointCubes"):
        for i in _vg_idx(b, g, .5): hidden[i] = True
    F = [tuple(p.vertices) for p in me.polygons]
    return {"V": V, "VN": VN, "W": W, "pre": pre, "hidden": hidden, "F": F, "n": n}


def _axis_t(V, a, b):
    import numpy as np
    d = np.array(b) - np.array(a); return ((V - np.array(a)) @ d) / (d @ d)


def _sstep(x):
    import numpy as np
    x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)


def _garment_fields(BA, rig, g, m):
    """per-vertex keep mask, thickness and zone name for one garment spec (Blender rest space: Z up, front -Y)"""
    import numpy as np
    V, pre, n = BA["V"], BA["pre"], BA["n"]; bh = lambda nm: np.array(rig.data.bones[nm].head_local)
    kind = g["kind"]; ground = m["ground"]; neck_z = bh("neck_01")[2]; zf = lambda f: ground + f * (neck_z - ground)
    hand = pre("hand", "thumb", "index", "middle", "ring", "pinky"); arm = pre("upperarm", "lowerarm"); leg = pre("thigh", "calf")
    foot = pre("foot", "ball"); head = pre("head", "neck")
    left = V[:, 0] > 0
    at = np.where(left, _axis_t(V, bh("upperarm_l"), bh("hand_l")), _axis_t(V, bh("upperarm_r"), bh("hand_r")))
    lt = np.where(left, _axis_t(V, bh("thigh_l"), bh("foot_l")), _axis_t(V, bh("thigh_r"), bh("foot_r")))
    T = np.full(n, g.get("ease", .006)); zone = np.array([g["part"]] * n, dtype=object); keep = np.zeros(n, bool)
    if kind in ("top", "jacket"):
        z0 = zf(g.get("hem", .62)); sleeve = g.get("sleeve", 1.0)
        armv = arm > .5
        trunk = ~armv & (hand < .3) & (V[:, 2] > z0) & (V[:, 2] < neck_z + g.get("collar", .01)) & ~((head > .5) & (V[:, 2] > neck_z - .02))
        keep = trunk | (armv & (at < sleeve) & (hand < .3))
        if g.get("open"):   # open front: a V from the neck widening to the hem
            o = g["open"]; k = (neck_z - V[:, 2]) / max(.05, neck_z - z0)
            keep &= ~((V[:, 1] < 0) & (np.abs(V[:, 0]) < o * (1 + 1.6 * k)) & (V[:, 2] < neck_z - .015) & ~armv)
        # ease: thin over the shoulders (the cloth hangs from the acromion), fuller toward the hem (blouson) and the cuff
        down = np.clip((neck_z - .04 - V[:, 2]) / max(.05, neck_z - .04 - z0), 0, 1)
        T = g.get("ease", .006) + g.get("puff", .0) * _sstep(down / .85) * np.where(armv, 0, 1)
        T = T + np.where(armv, g.get("sleeve_puff", 0.0) * _sstep((at - .4) / max(.05, sleeve - .45)), 0)
        if g.get("hem_band"):   # a rib band: its own part, gathered in (thin)
            hb = g["hem_band"]; inb = ~armv & (V[:, 2] < z0 + hb.get("h", .035))
            zone[inb] = hb["part"]; T[inb] = hb.get("ease", g.get("ease", .006) + .002)
        if g.get("cuff"):
            cb = g["cuff"]; inc = armv & (at > sleeve - cb.get("t", .1))
            zone[inc] = cb["part"]; T[inc] = cb.get("ease", g.get("ease", .006) + .002)
    elif kind == "trousers":
        z_top = zf(g.get("rise", .6)); L = g.get("length", .97)
        keep = ((leg > .3) | (pre("pelvis") > .3) | (V[:, 2] < z_top)) & (V[:, 2] <= z_top) & (lt < L) & (foot < .5) & (hand < .3) & (arm < .3)
        T = g.get("ease", .006) + g.get("flare", .012) * _sstep((lt - .45) / .5) * (leg > .3)
        T = T + g.get("seat", .004) * (pre("pelvis") > .3)
        T = T + g.get("waist", .006) * _sstep((V[:, 2] - (z_top - .06)) / .05)   # the waistband sits clearly over the tucked top
        if g.get("cuff"):   # rolled cuff: a thicker band of its own part
            cb = g["cuff"]; inc = lt > L - cb.get("t", .07)
            zone[inc] = cb["part"]; T[inc] = T[inc] + cb.get("ease", .006)
    elif kind == "shoes":
        ank = g.get("top", .97)
        keep = (foot > .3) | ((lt > ank) & (leg > .3))
        T = np.full(n, g.get("ease", .008)) + g.get("toe", .006) * (pre("ball") > .3)
        if g.get("sole"):
            sb = g["sole"]; ins = V[:, 2] < ground + sb.get("h", .02)
            zone[ins] = sb["part"]; T[ins] += sb.get("ease", .004)   # the sole stands proud of the upper
    keep &= ~BA["hidden"]
    return keep, T, zone


def garment(b, rig, BA, g, m, colors):
    """fitted garment shell (see the block comment above); one object per part (body / band / cuff), all with the body's weights"""
    import bpy, numpy as np
    keep, T, zone = _garment_fields(BA, rig, g, m)
    V, VN, F = BA["V"], BA["VN"], BA["F"]
    faces = [f for f in F if all(keep[i] for i in f)]
    vs = np.array(sorted({i for f in faces for i in f})); loc = -np.ones(BA["n"], int); loc[vs] = np.arange(len(vs))
    Fl = [tuple(int(loc[i]) for i in f) for f in faces]
    P = V[vs] + VN[vs] * T[vs][:, None]
    ec = {}
    for f in Fl:
        for k in range(len(f)): a, c = f[k], f[(k + 1) % len(f)]; ec[(min(a, c), max(a, c))] = ec.get((min(a, c), max(a, c)), 0) + 1
    E = np.array(list(ec.keys())); fixed = np.zeros(len(vs), bool)
    for (a, c), cnt in ec.items():
        if cnt == 1: fixed[a] = fixed[c] = True
    C = np.zeros(len(vs)); np.add.at(C, E[:, 0], 1); np.add.at(C, E[:, 1], 1)
    for _ in range(g.get("smooth", 8)):      # Taubin (lambda / mu): smooths without shrinking
        for lam in (.5, -.53):
            Sm = np.zeros_like(P); np.add.at(Sm, E[:, 0], P[E[:, 1]]); np.add.at(Sm, E[:, 1], P[E[:, 0]])
            Lp = Sm / np.maximum(C, 1)[:, None] - P; Lp[fixed] = 0; P = P + lam * Lp
    under = BA.setdefault("under", np.zeros(BA["n"]))   # how far out the garments built before this one reach (layer order = spec order)
    d = ((P - V[vs]) * VN[vs]).sum(1); lo = np.maximum(.7 * T[vs], np.where(under[vs] > 0, under[vs] + .003, 0)); mm = d < lo; P[mm] += VN[vs][mm] * (lo - d)[mm, None]
    if g["kind"] == "shoes": P[:, 2] = np.maximum(P[:, 2], m["ground"])
    under[vs] = np.maximum(under[vs], ((P - V[vs]) * VN[vs]).sum(1))
    # straight cut lines: the cut follows MPFB's quads, so hems, cuffs and zone seams start as staircases. Relax every vertex on a
    # feature edge (open edge or a seam between two parts) along its two feature neighbours.
    fz0 = [max(sorted(set(zone[vs[list(f)]])), key=lambda z, zz=list(zone[vs[list(f)]]): (zz.count(z), z != g["part"])) for f in Fl]   # ties go to the band
    ef = {}
    for fi, f in enumerate(Fl):
        for k in range(len(f)): a, c = f[k], f[(k + 1) % len(f)]; ef.setdefault((min(a, c), max(a, c)), []).append(fz0[fi])
    feat = {}
    for (a, c), zs in ef.items():
        if len(zs) == 1 or zs[0] != zs[1]: feat.setdefault(a, []).append(c); feat.setdefault(c, []).append(a)
    for _ in range(g.get("cut_relax", 40)):
        Q = P.copy()
        for v, nb in feat.items():
            if len(nb) == 2:   # tangential only: a plain average would shrink every closed hem / cuff ring into the limb
                dv = (P[nb[0]] + P[nb[1]]) * .25 - P[v] * .5; nv = VN[vs[v]]; Q[v] = P[v] + dv - nv * (dv @ nv)
        P = Q
    # rims: the open edges get a short wall back into the skin (reads as cloth thickness at hems and cuffs)
    gi = {gr.index: gr.name for gr in b.vertex_groups}
    wts = {}
    for k, i in enumerate(vs):
        for e in b.data.vertices[int(i)].groups:
            nm = gi[e.group]
            if nm in rig.data.bones and e.weight > 1e-4: wts.setdefault(nm, np.zeros(len(vs)))[k] = e.weight
    objs = []
    fz = fz0
    for part in sorted(set(fz)):
        sel = [f for f, z in zip(Fl, fz) if z == part]; used = sorted({i for f in sel for i in f}); li = {v: k for k, v in enumerate(used)}
        Vp = [P[i] for i in used]; Fp = [tuple(li[i] for i in f) for f in sel]
        # wall: open edges of this part pushed in toward the body by the local thickness
        ecp = {}
        for f in Fp:
            for k in range(len(f)): a, c = f[k], f[(k + 1) % len(f)]; ecp[(a, c)] = ecp.get((a, c), 0) + 1; ecp.setdefault((c, a), 0)
        wall = {}
        for f in list(Fp):
            for k in range(len(f)):
                a, c = f[k], f[(k + 1) % len(f)]
                if ecp.get((c, a), 0) == 0 and ecp[(a, c)] == 1:
                    for x in (a, c):
                        if x not in wall:
                            gv = used[x]; wall[x] = len(Vp); Vp.append(P[gv] - VN[vs[gv]] * (T[vs[gv]] * .9))   # follows the relaxed edge
                    Fp.append((c, a, wall[a], wall[c]))
        groups = {}
        for nm, w in wts.items():
            ws = [w[i] for i in used] + [0.0] * len(wall)
            for x, j in wall.items(): ws[j] = w[used[x]]
            if max(ws) > 1e-4: groups[nm] = ws
        ob = _new_mesh(f"{g['part']}_{part}" if part != g["part"] else part, [tuple(p) for p in Vp], Fp, rig, groups)
        _paint(ob, part, colors(part)); objs.append(ob)
    return objs, keep


def delete_covered_skin(b, BA, masks, rings=2):
    """delete body vertices covered by the union of garment masks, keeping a `rings`-ring margin under every open edge"""
    import bmesh, numpy as np
    cov = np.zeros(BA["n"], bool)
    for mk in masks: cov |= mk
    nb = [[] for _ in range(BA["n"])]
    for f in BA["F"]:
        for k in range(len(f)): a, c = f[k], f[(k + 1) % len(f)]; nb[a].append(c); nb[c].append(a)
    for _ in range(rings): cov = np.array([cov[i] and all(cov[j] for j in nb[i]) for i in range(BA["n"])])
    bm = bmesh.new(); bm.from_mesh(b.data); bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.nonzero(cov)[0]], context="VERTS"); bm.to_mesh(b.data); bm.free(); b.data.update()
    return int(cov.sum())


def bob_hair(b, rig, spec, col):
    """a bob as clumps (meridians from a crown pole, robinson/hd2d lesson: locks converge at one pole, never a star or a
    smooth helmet): each clump lies on the scalp with growing volume, then hangs to the cut line with the outer silhouette
    widest near the jaw, the tip curling under; the fringe stops at the brows. Pointed, staggered tips give the hem a broken
    silhouette; a thin darker under-cap fills the gaps between clumps. One object per clump, so the painter draws a line
    where one clump overlaps another. spec: {"length": metres below the eye line at the sides, "back": metres below the eye
    line at the nape, "fringe": metres above the eye line, "volume": metres, "clumps": 30, "part": x offset of the crown pole}"""
    import bpy, numpy as np
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    hf = _head_frame(b, rig); m = hf["m"]; dg = bpy.context.evaluated_depsgraph_get(); tree = BVHTree.FromObject(b, dg)
    cy = hf["cy"] + .005; top = m["top"]; ez = hf["eyeZ"]; vol = spec.get("volume", .018)
    def radius(a, z):   # skull radius along a horizontal ray from the head axis at azimuth a (0 = front, -Y), height z
        d = Vector((math.sin(a), -math.cos(a), 0)); o = Vector((0, cy, z)) + d * .3
        hit = tree.ray_cast(o, -d, .3)[0]; return (hit - Vector((0, cy, z))).length if hit is not None else None
    zc = ez + .045                                            # the skull's widest level (temples)
    Rmax = {}
    def rmax(a):
        k = round(a, 3)
        if k not in Rmax: Rmax[k] = max(r for r in (radius(a, z) or 0 for z in np.linspace(ez - .01, zc + .03, 6)))
        return Rmax[k]
    N = spec.get("clumps", 30); L_side = spec.get("length", .085); L_back = spec.get("back", .07); fr = spec.get("fringe", .012)
    objs = []; rng = lambda k, s: (math.sin(k * 12.9898 + s * 78.233) * 43758.5453) % 1
    pole = Vector((spec.get("part", .012), cy + .01, top - .004))
    for k in range(N):
        a = -math.pi + 2 * math.pi * (k + .5) / N; front = max(0.0, math.cos(a))   # 1 = front, 0 = side / back
        fringe = abs(a) < math.radians(spec.get("fringe_deg", 52))
        back = max(0.0, -math.cos(a))
        tipz = ez + fr - .012 * rng(k, 1) if fringe else ez - (L_side * (1 - back) + L_back * back) - .01 * rng(k, 2)
        pts = []; S = 22
        for i in range(S + 1):
            s = i / S; z = top - .004 + (tipz - (top - .004)) * s
            r0 = radius(a, z) if z > m["chin"] else None
            hang = z < zc
            if fringe:
                r = (r0 or rmax(a)) + vol * (.45 + .55 * min(1, (top - z) / .06)) * (1 - .55 * s ** 2)
            else:
                rr = max(r0 or 0, rmax(a) * (1 if hang else 0))
                swell = vol * (.5 + .5 * min(1, (top - z) / .07)) + (.012 * _sstep((zc - z) / .06) if hang else 0) * (1 - back * .3)
                r = max(rr, (r0 or 0)) + swell
                if s > .84: r -= spec.get("curl", .016) * _sstep((s - .84) / .16)   # the ends curl under
            r += spec.get("layer", .004) * (k % 2) * min(1, s / .15)   # alternate clumps lie a little proud: the overlaps read as lock lines
            d = Vector((math.sin(a), -math.cos(a), 0)); p = Vector((0, cy, z)) + d * r
            if s < .12: p = pole.lerp(p, _sstep(s / .12) * .85 + .15)
            pts.append(p)
        # lens cross-section; width from the circumference share, tapering to a point
        V, F = [], []; ring = 6
        for i, c in enumerate(pts):
            s = i / S; tg = (pts[min(S, i + 1)] - pts[max(0, i - 1)]).normalized(); out = Vector((c.x, c.y - cy, 0)).normalized()
            lat = tg.cross(out).normalized(); nn = lat.cross(tg).normalized()
            circ = 2 * math.pi * max(.02, Vector((c.x, c.y - cy, 0)).length) / N
            w = circ * spec.get("overlap", 1.55) * (min(1, s / .1) ** .5) * (1 - _sstep((s - .72) / .28) * spec.get("taper", .75)) + .0008
            th = spec.get("thick", .007) * (1 - .6 * s) + .001
            for q in range(ring):
                an = 2 * math.pi * q / ring; V.append(c + lat * math.cos(an) * w / 2 + nn * math.sin(an) * th / 2)
        for i in range(S):
            for q in range(ring): o_ = i * ring; F.append((o_ + q, o_ + (q + 1) % ring, o_ + ring + (q + 1) % ring, o_ + ring + q))
        F.append(tuple(reversed(range(ring)))); F.append(tuple(S * ring + q for q in range(ring)))
        ob = _new_mesh(f"hair_{k:02d}", V, F, rig, {"head": [1.0] * len(V)}); _paint(ob, "hair", col); objs.append(ob)
        import bmesh
        bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(ob.data); bm.free()
    # under-cap: the scalp above the hairline, a few mm out, in the hair's shade colour
    def keep(v, wsum): return wsum(v, "head") > .5 and v.co.z > _hairline(hf, v.co.x, v.co.y) - .006
    cap, bm = _shell(b, keep, "hair_under", lambda co: .004, relax=3); bm.to_mesh(cap.data); bm.free()
    for gr in list(cap.vertex_groups): cap.vertex_groups.remove(gr)
    cap.vertex_groups.new(name="head").add(list(range(len(cap.data.vertices))), 1.0, "REPLACE")
    _paint(cap, "hair_under", spec.get("under", col)); objs.append(cap)
    return objs


def alice_band(b, rig, hair, spec, col):
    """a hairband over the crown from ear to ear (not a sweatband ring): an arc in a plane tilted back by `tilt` degrees,
    laid on the outermost hair surface + 2 mm, `width` wide, on the head bone"""
    import bpy
    from mathutils import Vector, Matrix
    from mathutils.bvhtree import BVHTree
    hf = _head_frame(b, rig); dg = bpy.context.evaluated_depsgraph_get(); trees = [BVHTree.FromObject(o, dg) for o in [b] + list(hair)]
    C = Vector((0, hf["cy"] + .005, hf["eyeZ"] + .01)); R = Matrix.Rotation(math.radians(spec.get("tilt", 18)), 3, "X")
    w = spec.get("width", .012); th = spec.get("thick", .004); n = 48; V, F, rs = [], [], []
    for i in range(n + 1):
        ph = math.radians(-spec.get("span", 98) + 2 * spec.get("span", 98) * i / n); d = R @ Vector((math.sin(ph), 0, math.cos(ph)))
        o = C + d * .4; r = 0.0
        for t in trees:
            hit = t.ray_cast(o, -d, .4)[0]
            if hit is not None: r = max(r, (hit - C).length)
        rs.append(r)
    for _ in range(6): rs = [max(rs[i], (rs[max(0, i - 1)] + rs[i] + rs[min(n, i + 1)]) / 3) for i in range(n + 1)]   # ride over clump steps
    for i in range(n + 1):
        ph = math.radians(-spec.get("span", 98) + 2 * spec.get("span", 98) * i / n); d = R @ Vector((math.sin(ph), 0, math.cos(ph)))
        p = C + d * (rs[i] + .002); ax = R @ Vector((0, 1, 0)); nn = d
        V += [p - ax * w / 2, p + ax * w / 2, p + ax * w / 2 - nn * th, p - ax * w / 2 - nn * th]
    for i in range(n):
        q = 4 * i
        for k in range(4): F.append((q + k, q + (k + 1) % 4, q + 4 + (k + 1) % 4, q + 4 + k))
    F += [(0, 1, 2, 3)[::-1], (4 * n, 4 * n + 1, 4 * n + 2, 4 * n + 3)]
    ob = _new_mesh("hairband", V, F, rig, {"head": [1.0] * len(V)}); _paint(ob, "accent", col); return ob


def turnaround(objs, out, m):
    import bpy
    from mathutils import Vector
    sc = bpy.context.scene; sc.render.engine = "BLENDER_WORKBENCH"; sc.display.shading.light = "FLAT"
    sc.display.shading.color_type = "MATERIAL"; sc.display.shading.show_object_outline = True
    sc.render.resolution_x, sc.render.resolution_y = 520, 720; sc.render.film_transparent = False
    sc.world = sc.world or bpy.data.worlds.new("w"); sc.display.shading.background_type = "VIEWPORT"
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = "ORTHO"; cam.data.ortho_scale = m["height"] * 1.12
    rig = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    cam.location = Vector((0, -6, m["height"] / 2 + m["ground"])); cam.rotation_euler = (math.pi / 2, 0, 0)
    for i, a in enumerate((0, 45, 90, 180)):
        rig.rotation_euler = (0, 0, math.radians(a))
        sc.render.filepath = str(Path(out) / f"_view_{i}.png"); bpy.ops.render.render(write_still=True)
    rig.rotation_euler = (0, 0, 0)
    bpy.data.objects.remove(cam)


def build(spec_path, out):
    import bpy, numpy as np
    spec = json.loads(Path(spec_path).read_text("utf8")); name = spec.get("name", "human"); pal = spec.get("palette", {})
    color = lambda part, dflt="#B8B0A8": pal.get(part, part if str(part).startswith("#") else dflt)
    HS = _imp("mpfb.services.humanservice", "HumanService"); AS = _imp("mpfb.services.assetservice", "AssetService")
    HOP = _imp("mpfb.entities.objectproperties", "HumanObjectProperties"); TS = _imp("mpfb.services.targetservice", "TargetService")
    LS = _imp("mpfb.services.locationservice", "LocationService"); ES = _imp("mpfb.services.exportservice", "ExportService")
    T = LS.get_mpfb_data("targets")
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    b = HS.create_human()
    age = float(spec.get("age", 25)); a = age / 11 * .1875 if age < 11 else .1875 + (age - 11) / 14 * .3125 if age < 25 else .5 + (age - 25) / 65 * .5
    bld = spec.get("build", {})
    for k, v in {"gender": spec.get("sex", .5), "age": min(1, a), "muscle": bld.get("muscle", .5), "weight": bld.get("weight", .5),
                 "proportions": bld.get("proportions", 1.0), "height": bld.get("height_macro", .5)}.items():
        HOP.set_value(k, float(v), entity_reference=b)
    TS.reapply_macro_details(b)
    for rel, w in {**STYLISE[spec.get("stylise", "real")], **spec.get("targets", {})}.items(): _target(b, rel, w, T)
    want = spec.get("heads")
    if want:   # secant on the head size, then (if the head targets run out) on the leg length, until height / head = heads
        def solve(rels, lo, hi, label):
            for rel in rels + [r.replace("-incr", "-decr") for r in rels]: _target(b, rel, .01, T)
            inc = [_key(b, r) for r in rels]; dec = [_key(b, r.replace("-incr", "-decr")) for r in rels]
            def heads_at(w):
                for k in inc: k.value = max(0.0, w)      # signed weight: + = the incr targets, - = the decr targets
                for k in dec: k.value = max(0.0, -w)
                return measure(b)["heads"]
            w0, w1 = 0.0, (hi if (want - heads_at(0.0)) * (heads_at(hi) - heads_at(0.0)) > 0 else lo) * .5
            h0, h1 = heads_at(w0), heads_at(w1)
            for _ in range(10):
                if abs(h1 - want) < .03 or h1 == h0: break
                w0, h0, w1 = w1, h1, max(lo, min(hi, w1 + (want - h1) * (w1 - w0) / (h1 - h0))); h1 = heads_at(w1)
            print(f"HUMAN heads {h1:.2f} ({label} weight {w1:.2f})")
            return h1
        if abs(solve(HEAD_T, -1.0, 1.5, "head-scale") - want) > .05:
            solve(["legs/upperlegs-height-incr", "legs/lowerlegs-height-incr"], -1.0, 1.0, "leg-length")
    bpy.context.view_layer.objects.active = b
    b.shape_key_add(name="mix", from_mix=True)                         # bake the shape (MPFB macros + targets) into the mesh
    for k in list(b.data.shape_keys.key_blocks)[:-1]: b.shape_key_remove(k)
    b.shape_key_remove(b.data.shape_keys.key_blocks[0])
    face = spec.get("face", "drawn"); m0 = measure(b)
    # landmarks before smoothing (eyes, mouth) in Blender space
    P = _co(b); eyeL = P[_vg_idx(b, "helper-l-eye", .5)].mean(0); eyeR = P[_vg_idx(b, "helper-r-eye", .5)].mean(0)
    mouth = P[_vg_idx(b, "joint-mouth", .5)].mean(0)
    eye_w = float(np.ptp(P[_vg_idx(b, "helper-l-eye", .5)][:, 0]))
    if face == "drawn": print("HUMAN face smoothed", smooth_face(b), "verts; mouth closed", close_mouth(b, mouth))
    if spec.get("lower_face"): print("HUMAN lower face", spec["lower_face"], squash_lower_face(b, spec["lower_face"]))
    rig = HS.add_builtin_rig(b, "game_engine")
    assets = []
    if face != "drawn":
        assets += [("eyes", "low-poly", "Eyes", None), ("eyebrows", "eyebrow001", "Eyebrows", "hair"), ("eyelashes", "eyelashes01", "Eyelashes", "line")]
    if spec.get("hair"): assets.append(("hair", spec["hair"], "Hair", "hair"))
    for item in spec.get("outfit", []):
        asset, _, part = item.partition(":"); assets.append(("clothes", asset, "Clothes", part or asset))
    made = {}
    for sub, f, typ, part in assets:
        p = AS.find_asset_absolute_path(f + ".mhclo", asset_subdir=sub)
        if not p: print("HUMAN WARN missing asset", sub, f, "(python human_build.py --setup <pack>)"); continue
        ob = HS.add_mhclo_asset(p, b, asset_type=typ, material_type="GAMEENGINE")
        if ob is not None and part: _paint(ob, part, color(part)); made[part] = ob
        if ob is not None and len(ob.data.polygons) > 12000:              # dense hair cards / clothes: collapse to ~10k faces
            dm = ob.modifiers.new("Decimate", "DECIMATE"); dm.ratio = 10000 / len(ob.data.polygons)
            bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_apply(modifier=dm.name)
    _paint(b, "skin", spec.get("skin", "#F2CDB4"))
    for o in bpy.data.objects:
        for md in list(o.modifiers):
            if md.type == "SUBSURF": o.modifiers.remove(md)
    extra = []
    if spec.get("garments"):   # v2 fitted garments (ease profiles, Taubin, bands, skin deleted under them)
        BA = _body_arrays(b, rig); masks = []
        for g in spec["garments"]:
            objs, mk = garment(b, rig, BA, g, m0, color); extra += objs
            if g.get("hide", True): masks.append(mk)
        print("HUMAN garments", [o.name for o in extra], "skin deleted", delete_covered_skin(b, BA, masks))
    if spec.get("bob"):
        made["hair_bob"] = bob_hair(b, rig, spec["bob"], color(spec["bob"].get("color", "hair")))
        made.update({o.name: o for o in made.pop("hair_bob")})
    if spec.get("anime_hair"):
        made["hair_cap"], made["hair_clumps"] = anime_hair(b, rig, spec["anime_hair"], color(spec["anime_hair"].get("color", "hair")))
    if spec.get("jacket"): j = spec["jacket"]; extra.append(jacket(b, rig, j, color(j.get("color", "jacket"))))
    if spec.get("ponytail"):
        pt = spec["ponytail"]; extra.append(ponytail(b, rig, pt, color(pt.get("color", "hair")), color(pt.get("tie", "accent"))))
    if spec.get("alice_band"):
        extra.append(alice_band(b, rig, [o for o in made.values() if str(o.get("part", "")).startswith("hair")], spec["alice_band"], color(spec["alice_band"].get("color", "accent"))))
    if spec.get("headband"): extra.append(headband(b, rig, [o for o in made.values() if str(o.get("part", "")).startswith("hair")], color(spec["headband"].get("color", "accent"))))
    if spec.get("bag"):
        bg = spec["bag"]; extra += bag(b, rig, [b] + list(made.values()) + [e for e in extra if e.name == "jacket"], color(bg.get("color", "bag")), color(bg.get("strap", "strap")))
    ES.bake_modifiers_remove_helpers(b, bake_masks=True, bake_subdiv=False, remove_helpers=True, also_proxy=True)
    for o in bpy.data.objects:                                      # Solidify baked; Armature kept
        if o.type != "MESH": continue
        bpy.context.view_layer.objects.active = o
        for md in [md for md in o.modifiers if md.type in ("SOLIDIFY", "SUBSURF")]: bpy.ops.object.modifier_apply(modifier=md.name)
        for p in o.data.polygons: p.use_smooth = True
    m = m0                                                           # (the masks removed the feet under the shoes)
    per = {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == "MESH"}
    print("HUMAN triangles", per)
    tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == "MESH")
    if spec.get("hand_poses"): bake_hand_poses(rig, spec["hand_poses"], b)
    g = lambda v: [round(float(v[0]), 4), round(float(v[2]), 4), round(float(-v[1]), 4)]   # Blender -> glTF (Y up, front +Z)
    info = {"name": name, "height": round(m["height"], 3), "heads": round(m["heads"], 2), "head": round(m["head"], 4), "triangles": tris,
            "landmarks": {"eyeL": g(eyeL), "eyeR": g(eyeR), "mouth": g(mouth), "chin": round(m["chin"], 4), "top": round(m["top"], 4),
                          "eye_w": round(eye_w, 4)}, "face": face, "stylise": spec.get("stylise", "real"),
            "bones": [bn.name for bn in rig.data.bones], "parts": sorted({o.get("part", o.name) for o in bpy.data.objects if o.type == "MESH"}),
            "palette": {p: color(p) for p in sorted({o.get("part", "") for o in bpy.data.objects if o.type == "MESH"}) if p}}
    info["palette"]["skin"] = spec.get("skin", "#F2CDB4")
    Path(out, f"{name}.json").write_text(json.dumps(info, indent=1), "utf8")
    print("HUMAN", json.dumps({k: info[k] for k in ("height", "heads", "triangles", "parts")}))
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(out, f"{name}.blend")))
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(filepath=str(Path(out, f"{name}.glb")), export_format="GLB", use_selection=True, export_skins=True,
                              export_animations=bool(spec.get("hand_poses")), export_animation_mode="NLA_TRACKS", export_yup=True,
                              export_apply=False, export_morph=False)
    turnaround([o for o in bpy.data.objects if o.type == "MESH"], out, m)
    if tris > spec.get("budget", 60000): print(f"HUMAN WARN {tris} triangles over the budget {spec.get('budget', 60000)}")


if __name__ == "__main__":
    if "bpy" in sys.modules:
        a = sys.argv[sys.argv.index("--") + 1:]
        if Path(a[1]).name == "--fetch": fetch(Path(a[2]).name.split(","))
        else: build(a[1], a[2])
    elif "--check" in sys.argv:
        a = sys.argv[sys.argv.index("--check") + 1:]
        ok, rep = check(a[0], int(a[1]) if len(a) > 1 else 60000); print(("PASS " if ok else "FAIL ") + json.dumps(rep)); sys.exit(0 if ok else 1)
    elif "--setup" in sys.argv:
        sys.exit(setup(sys.argv[sys.argv.index("--setup") + 1:] or PACKS))
    elif len(sys.argv) == 3:
        sys.exit(host(sys.argv[1], sys.argv[2]))
    else:
        print(__doc__); sys.exit(2)

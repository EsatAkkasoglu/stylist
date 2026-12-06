"""Pose a rigged character in Blender and dump the posed geometry for a style painter (kit render/char_paint.js): no rendering here.

  python pose_dump.py char.blend poses.json out_dir     # -> out_dir/<pose>.posed.json, one per pose

The 3D body is the ground truth for volume, weights and foreshortening; the painter turns it into a style (cel, pixel ...).
poses.json: {"poses": [{"name": "stand",
    "bones": {"spine_02": [5, 0, 0], "head": [0, 0, -12]},       # local euler XYZ degrees, added to the rest
    "arms": {"l": {"wrist": [x, y, z], "fwd": [..], "palm": [..], "pole": [..]}, "r": "hang"},   # world, Blender axes (Z up, face -Y);
                                                                  # "hang" = arm down beside the thigh, elbow soft
    "hands": {"l": "relaxed", "r": {"preset": "cylinder", "size": 0.016, "length": 0.2, "prop": "flashlight"}},
    "props": {"flashlight": {"part": "prop", "color": "#5A6070"}}}],
  "landmarks": char.json landmarks (glTF axes, rest pose) or null}
Hands: "relaxed" (hanging: graded curl index < pinky, thumb resting beside the index, never a claw), or any kit hand_pose.py
preset (fist, cylinder, pinch, point ...) closed on its own object, which is dumped as the prop.
Output (glTF axes: Y up, front +Z, metres): {"meshes": [{"part", "color", "pos", "nrm", "vol", "bone", "tri"}], "bones": [names],
 "landmarks": {name: [x, y, z]} posed, "head": {"c": centre, "r": radius}}. Arrays are base64 little-endian (pos/nrm/vol Float32 xyz,
bone Uint8 = dominant deforming bone index, tri Uint32). "vol" is the volume normal the painter blends into the light
(robinson-crusoe CONTRACT §10.2, §13.7): radial from the skull centre for head-weighted vertices, from one torso capsule
(pelvis -> neck) for the trunk, from the dominant bone's segment for the limbs. Licence note: this file drives Blender (GPL) through
bpy; it talks to the JS kit only through the files it writes.
"""
import base64, json, math, sys
from pathlib import Path

TORSO = ("pelvis", "spine_01", "spine_02", "spine_03", "clavicle_l", "clavicle_r")
RELAXED = {"index": (12, 16, 9), "middle": (16, 22, 13), "ring": (20, 28, 17), "pinky": (24, 34, 21)}   # MCP, PIP, DIP: graded, no hook
RELAXED_ABD = {"index": 2, "middle": 0, "ring": -2, "pinky": -5}


def b64(a): return base64.b64encode(a.tobytes()).decode()


def run(blend, poses_path, out):
    import bpy, numpy as np
    from mathutils import Vector, Euler
    sys.path.insert(0, str(Path(__file__).parent)); import hand_pose as HP
    bpy.ops.wm.open_mainfile(filepath=str(blend))
    spec = json.loads(Path(poses_path).read_text("utf8")); Path(out).mkdir(parents=True, exist_ok=True)
    rig = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    meshes = [o for o in bpy.data.objects if o.type == "MESH" and not o.name.startswith("hand_obj")]
    body = max(meshes, key=lambda o: len(o.data.vertices))
    names = [b.name for b in rig.data.bones]; bix = {n: i for i, n in enumerate(names)}
    rig.animation_data_clear() if rig.animation_data else None
    # rest landmarks (glTF axes in char.json) -> Blender, with the head bone's rest matrix
    lm_rest = {k: Vector((v[0], -v[2], v[1])) for k, v in (spec.get("landmarks") or {}).items() if isinstance(v, list)}
    head_rest_inv = (rig.matrix_world @ rig.data.bones["head"].matrix_local).inverted()

    def reset():
        for pb in rig.pose.bones:
            pb.rotation_mode = "QUATERNION"; pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0); pb.scale = (1, 1, 1)
        bpy.context.view_layer.update()

    def hang(h, side):
        S = h.head("upper"); sx = 1 if side == "l" else -1; L = h.lenU + h.lenL
        wrist = S + Vector((.035 * sx, -.02, -.95 * L))          # beside the thigh, a little forward; elbow soft and back
        return h.place(wrist, Vector((.05 * sx, -.12, -1)), Vector((-sx, -.25, 0)), pole=S + Vector((.10 * sx, .8, -.35)))

    def relaxed(h):
        for f in h.fingers: h.set_finger(f, *RELAXED[f], abd=RELAXED_ABD[f])
        t = h.rest["thumb"]; h.set_thumb(t["t_aa"] * .55 + 8, t["t_fe"] + 8, 4, 14, 16); bpy.context.view_layer.update()

    for P in spec["poses"]:
        reset()
        for bn, e in (P.get("bones") or {}).items():
            pb = rig.pose.bones[bn]; pb.rotation_mode = "XYZ"; pb.rotation_euler = Euler([math.radians(a) for a in e], "XYZ")
        bpy.context.view_layer.update()
        props = []
        for side in "lr":
            arm = (P.get("arms") or {}).get(side, "hang"); hs = (P.get("hands") or {}).get(side, "relaxed")
            h = HP.Hand(rig, side.upper(), bones="game_engine", skin=body)
            if arm == "hang": hang(h, side)
            elif arm:
                a = {k: Vector(v) for k, v in arm.items()}; h.place(a["wrist"], a["fwd"], a["palm"], a.get("pole"))
            bpy.context.view_layer.update()
            if hs == "relaxed": relaxed(h); continue
            hs = hs if isinstance(hs, dict) else {"preset": hs}
            kw = {k: v for k, v in hs.items() if k in ("size", "length", "tilt")}
            g = HP.PRESETS[hs["preset"]](h, **kw); v = HP.validate(h, g)
            print("DUMP hand", P["name"], side, hs["preset"], "ok" if v.get("ok") else v.get("fails", [])[:2])
            ob = bpy.data.objects.get(h.obj)
            if ob and hs.get("prop"):
                ob.name = f"prop_{side}_{hs['prop']}"; pr = (P.get("props") or {}).get(hs["prop"], {})
                ob["part"] = pr.get("part", "prop"); ob["color"] = pr.get("color", "#606870"); props.append(ob)
            elif ob: ob.hide_render = True
        bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get()
        Wb = {pb.name: rig.matrix_world @ pb.matrix for pb in rig.pose.bones}
        seg = {n: (np.array(Wb[n].translation), np.array(rig.matrix_world @ rig.pose.bones[n].tail)) for n in names}
        t0 = seg["pelvis"][0]; t1 = seg["neck_01"][0]
        out_meshes = []
        for ob in meshes + props:
            if ob.hide_render or ob.hide_get(): continue
            ev = ob.evaluated_get(dg); me = ev.to_mesh(); me.calc_loop_triangles(); M = ob.matrix_world; R = M.to_3x3().inverted().transposed()
            n = len(me.vertices); co = np.empty(n * 3); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
            no = np.empty(n * 3); me.vertices.foreach_get("normal", no); no = no.reshape(-1, 3)
            Mn = np.array(M); co = co @ Mn[:3, :3].T + Mn[:3, 3]; no = no @ np.array(R).T; no /= np.linalg.norm(no, axis=1, keepdims=True) + 1e-12
            tri = np.empty(len(me.loop_triangles) * 3, dtype=np.uint32); me.loop_triangles.foreach_get("vertices", tri)
            dom = np.zeros(n, dtype=np.uint8)
            if ob.vertex_groups and ob not in props:
                gi = {g.index: g.name for g in ob.vertex_groups}; src = ob.data
                for v in src.vertices[:n]:
                    best = max(((e.weight, gi[e.group]) for e in v.groups if gi[e.group] in bix), default=(0, None))
                    if best[1]: dom[v.index] = bix[best[1]]
            else:
                hb = props and ob in props and (f"hand_{ob.name.split('_')[1]}")
                dom[:] = bix.get(hb or "pelvis", 0)
            part = ob.get("part", ob.name)
            # volume normal
            vol = np.zeros_like(co)
            for k in np.unique(dom):
                nm = names[k]; m = dom == k
                if nm == "head" or part == "hair": continue   # radial from the skull centre, set below
                a, b = (t0, t1) if nm in TORSO else seg[nm]
                d = b - a; t = np.clip(((co[m] - a) @ d) / (d @ d + 1e-12), 0, 1); r = co[m] - (a + t[:, None] * d)
                vol[m] = r
            out_meshes.append([ob, part, co, no, vol, dom, tri])
            ev.to_mesh_clear()
        # skull centre: the body's head-dominated vertices (posed), radius from their spread
        hb = [o for o in out_meshes if o[0] == body][0]; hmask = np.array([names[k] == "head" for k in hb[5]])
        # bbox centre: the face is dense, so a vertex mean leans forward
        HC = (hb[2][hmask].min(0) + hb[2][hmask].max(0)) / 2 if hmask.any() else seg["head"][0]
        HR = float(np.percentile(np.linalg.norm(hb[2][hmask] - HC, axis=1), 90)) if hmask.any() else .1
        res = {"name": P["name"], "bones": names, "meshes": [], "head": {"c": [float(HC[0]), float(HC[2]), float(-HC[1])], "r": HR}}
        for ob, part, co, no, vol, dom, tri in out_meshes:
            hm = np.array([names[k] == "head" for k in dom]) | (part == "hair")
            vol[hm] = co[hm] - HC
            vol /= np.linalg.norm(vol, axis=1, keepdims=True) + 1e-12
            g = lambda A: np.stack([A[:, 0], A[:, 2], -A[:, 1]], 1).astype("<f4")
            res["meshes"].append({"part": part, "color": ob.get("color", ""), "pos": b64(g(co)), "nrm": b64(g(no)), "vol": b64(g(vol)),
                                  "bone": b64(dom), "tri": b64(tri.astype("<u4"))})
        Hw = Wb["head"]; res["landmarks"] = {k: (lambda q: [q.x, q.z, -q.y])(Hw @ (head_rest_inv @ v)) for k, v in lm_rest.items()}
        for nm in ("hand_l", "hand_r", "head", "neck_01", "pelvis", "foot_l", "foot_r"):
            q = Wb[nm].translation; res["landmarks"]["bone_" + nm] = [q.x, q.z, -q.y]
        res["landmarks"]["headX"] = (lambda q: [q.x, q.z, -q.y])(Hw.to_3x3() @ Vector((1, 0, 0)))
        res["landmarks"]["headY"] = (lambda q: [q.x, q.z, -q.y])(Hw.to_3x3() @ Vector((0, 1, 0)))
        res["landmarks"]["headZ"] = (lambda q: [q.x, q.z, -q.y])(Hw.to_3x3() @ Vector((0, 0, 1)))
        Path(out, f"{P['name']}.posed.json").write_text(json.dumps(res), "utf8")
        print("DUMP", P["name"], sum(len(m[6]) // 3 for m in out_meshes), "triangles")
        for ob in props: bpy.data.objects.remove(ob)
        for ob in [o for o in bpy.data.objects if o.name.startswith("hand_obj")]: bpy.data.objects.remove(ob)


if __name__ == "__main__":
    if "bpy" in sys.modules:
        a = sys.argv[sys.argv.index("--") + 1:]; run(a[1], a[2], a[3])
    elif len(sys.argv) == 4:
        sys.path.insert(0, str(Path(__file__).parent)); from mesh_export import run_blender
        sys.exit(run_blender(__file__, *sys.argv[1:], factory=False, timeout=1800, show=("DUMP", "Error", "Traceback", "  File", "WARN")))
    else:
        print(__doc__); sys.exit(2)

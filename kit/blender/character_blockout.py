"""Rig-ready PROXY body for a character: the blockout you refine, never the finished character. It gives correct
proportions, a clean quad base with loops at the joints, a named .L/.R armature with IK + poles and automatic weights,
so animation and the 2D layer can start while the real model is still being built (proxy first, swap later).

  python character_blockout.py spec.json out.blend [out.glb]

spec.json (every field optional; units metres, "heads" = body height in head heights: chibi 3, cartoon 5, real 7.5, hero 8.5):
  {"name": "courier", "height": 1.75, "heads": 6.5, "build": 1.0, "shoulders": 1.0, "hips": 1.0, "limbs": 1.0,
   "head": 1.0, "hands": 1.0, "feet": 1.0, "a_pose_deg": 45, "fingers": 5,
   "colors": {"skin": "#D9A27E", "top": "#3E6FA8", "bottom": "#2B2F35", "shoes": "#1B1B1F"}}
  "fingers": 5 (default when heads >= 5), 4 (cartoon: thumb + index, middle, pinky), 0 (one mitten hand bone, the
  default under 5 heads). With fingers the hand can grip: pose it with hand_pose.py.

What it does, in the order a technical artist would:
  1. left half + centre line as a skin graph (A-pose, facing -Y, feet on Z=0, centred on X), extra rings beside every
     joint (shoulder, elbow, wrist, hip, knee, ankle, neck) so it bends without pinching
  2. Mirror (clipping, merge) -> Skin -> applied to quads -> cut at X=0 -> Mirror modifier again: the half you edit
  3. Principled materials by region, Smart UV, smooth shading, Subdivision (non-destructive, after the Armature)
  4. before rigging: Mirror applied, transforms applied (rotation 0, scale 1)
  5. armature from the same graph: root, spine, chest, neck, head, shoulder/upper_arm/forearm/hand, thigh/shin/foot (.L/.R),
     rolls recalculated, display In Front; IK (chain 2) with hand_ik/foot_ik targets and elbow/knee poles
  6. automatic weights, Preserve Volume on; out.glb (optional) gets Subdivision applied for export
Fingers (fingers > 0): hand.L runs wrist -> knuckle line; thumb_01..03 (thumb_01 = first metacarpal) and
index/middle/ring/pinky_01..03 (.L/.R), real proportions (phalanges in units of palm length, knuckle arc, metacarpals
fanning from a point inside the wrist), each roll set so local Z is the pulp side and the bone flexes about local +X.
Palm and digits are closed quad tubes (a loop either side of every knuckle), weighted to their bones by hand (bone heat
cannot separate fingers), joined to the body after the automatic weights; the arm below the shoulder is re-weighted
along its chain (bone heat smears this coarse arm, and a rigid hand would come off the forearm).
Then run character_check.py on out.blend and open its sheet.
"""
import json, math, sys
from pathlib import Path


def host(spec, blend, glb=None):
    sys.path.insert(0, str(Path(__file__).parent))
    from mesh_export import run_blender
    return run_blender(__file__, spec, blend, *([glb] if glb else []), show=("BLOCKOUT", "Error", "Traceback", "  File"))


# ------------------------------------------------------------------ inside Blender
def build(spec_path, blend, glb=None):
    import bpy, bmesh
    from mathutils import Vector
    S = {"name": "character", "height": 1.75, "heads": 7.0, "build": 1.0, "shoulders": 1.0, "hips": 1.0, "limbs": 1.0,
         "head": 1.0, "hands": 1.0, "feet": 1.0, "a_pose_deg": 45, "fingers": None,
         "colors": {"skin": "#D9A27E", "top": "#3E6FA8", "bottom": "#2B2F35", "shoes": "#1B1B1F"}}
    S.update(json.loads(Path(spec_path).read_text("utf8")) if Path(spec_path).exists() else {})
    H, hh = S["height"], S["height"] / S["heads"]                  # body height, head height
    NF = S["fingers"] if S["fingers"] is not None else (5 if S["heads"] >= 5 else 0)
    assert NF in (0, 4, 5), "fingers: 0, 4 or 5"
    chin = H - hh
    k = chin / (H * (1 - 1 / 7.5))                                # landmarks below the chin follow a 7.5-head figure, rescaled
    y = lambda f: f * H * k                                       # fraction of a real body height -> metres
    b, L = S["build"], S["limbs"]
    bpy.ops.wm.read_factory_settings(use_empty=True)

    # 1. skin graph: (name, position, radius); left side x > 0, front = -Y
    P = {}
    def pt(n, x, yy, z, r): P[n] = (Vector((x, yy, z)), r * b)
    sw, hw = .19 * H * S["shoulders"] * k ** .5, .085 * H * S["hips"]
    pt("pelvis", 0, 0, y(.53), .105 * H * S["hips"]); pt("spine", 0, 0, y(.62), .095 * H)
    pt("chest", 0, 0, y(.72), .11 * H * S["shoulders"]); pt("neck_base", 0, 0, chin - .045 * H * k, .055 * H)
    pt("neck", 0, 0, chin - .01 * H, .042 * H)
    pt("head", 0, -.01 * H, chin + hh * .45, hh * .42 * S["head"]); pt("head_top", 0, -.005 * H, H - hh * .08, hh * .3 * S["head"])
    pt("clav", sw * .45, 0, y(.80), .05 * H)
    a = math.radians(S["a_pose_deg"]); d = Vector((math.cos(a), 0, -math.sin(a)))
    sh = Vector((sw, 0, y(.805))); el = sh + d * (.172 * H * L * k) + Vector((0, .012 * H, 0)); wr = el + d * (.157 * H * L * k)
    pt("shoulder", *sh, .052 * H); pt("elbow", *el, .036 * H * L ** .5); pt("wrist", *wr, .026 * H * L ** .5)
    if NF:   # the arm tube stops at the wrist (slimmer, to meet the palm); palm and digits are added after the weights
        HAND = hand_layout(wr, d, Vector((0, -1, 0)), Vector((-math.sin(a), 0, -math.cos(a))), .108 * H * S["hands"] * k, NF)
        P["wrist"] = (wr, .48 * HAND["pw"]); pt("hand_end", *(wr + d * .3 * HAND["pl"]), .44 * HAND["pw"] / b)
    else:
        pt("hand_end", *(wr + d * (.10 * H * S["hands"] * k)), .03 * H * S["hands"])
    hp = Vector((hw, 0, y(.50))); kn = Vector((hw * .95, -.012 * H, y(.285))); an = Vector((hw * .9, 0, y(.045)))
    pt("hip", *hp, .07 * H); pt("knee", *kn, .05 * H * L ** .5); pt("ankle", *an, .035 * H * L ** .5)
    pt("toe", hw * .9, -.13 * H * S["feet"], .02 * H, .035 * H * S["feet"])
    chain = [("pelvis", "spine"), ("spine", "chest"), ("chest", "neck_base"), ("neck_base", "neck"), ("neck", "head"),
             ("head", "head_top"), ("chest", "clav"), ("clav", "shoulder"), ("shoulder", "elbow"), ("elbow", "wrist"),
             ("wrist", "hand_end"), ("pelvis", "hip"), ("hip", "knee"), ("knee", "ankle"), ("ankle", "toe")]
    JOINT = {"shoulder", "elbow", "wrist", "hip", "knee", "ankle", "neck"}
    verts, rads, edges, idx = [], [], [], {}
    def add(p, r): verts.append(p); rads.append(r); return len(verts) - 1
    for n, (p, r) in P.items(): idx[n] = add(p, r)
    for a_, b_ in chain:   # rings either side of a joint (8 % of the bone) = the deformation loops
        pa, ra = P[a_]; pb, rb = P[b_]; seq = [idx[a_]]
        for t in ([.08] if a_ in JOINT else []) + [.5] + ([.92] if b_ in JOINT else []):
            seq.append(add(pa.lerp(pb, t), ra + (rb - ra) * t))
        seq.append(idx[b_]); edges += list(zip(seq, seq[1:]))
    me = bpy.data.meshes.new("body"); me.from_pydata([tuple(v) for v in verts], edges, []); body = bpy.data.objects.new(S["name"], me)
    bpy.context.collection.objects.link(body); bpy.context.view_layer.objects.active = body; body.select_set(True)
    mi = body.modifiers.new("Mirror", "MIRROR"); mi.use_clip = True; mi.use_mirror_merge = True
    sk = body.modifiers.new("Skin", "SKIN"); sk.branch_smoothing = .4; sk.use_smooth_shade = True
    for i, sv in enumerate(me.skin_vertices[0].data):
        sv.radius = (rads[i], rads[i])
    me.skin_vertices[0].data[idx["pelvis"]].use_root = True
    bpy.ops.object.modifier_apply(modifier="Mirror"); bpy.ops.object.modifier_apply(modifier="Skin")

    # 2. clean quads, cut at X=0, mirror back as the editable half
    bm = bmesh.new(); bm.from_mesh(body.data)
    bmesh.ops.join_triangles(bm, faces=[f for f in bm.faces if len(f.verts) == 3], angle_face_threshold=math.radians(40), angle_shape_threshold=math.radians(40))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True)
    for v in bm.verts:
        if abs(v.co.x) < 1e-4: v.co.x = 0
    flat = [f for f in bm.faces if all(v.co.x == 0 for v in f.verts)]   # hull faces lying in the mirror plane: Mirror would double them
    if flat: bmesh.ops.delete(bm, geom=flat, context="FACES_ONLY")
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.delete(bm, geom=[e for e in bm.edges if not e.link_faces], context="EDGES")
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    ng = [f for f in bm.faces if len(f.verts) > 4]
    if ng: bmesh.ops.triangulate(bm, faces=ng)
    bmesh.ops.join_triangles(bm, faces=[f for f in bm.faces if len(f.verts) == 3], angle_face_threshold=math.radians(60), angle_shape_threshold=math.radians(60))
    for v in bm.verts:
        if abs(v.co.x) < 1e-4: v.co.x = 0
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(body.data); bm.free()
    mi = body.modifiers.new("Mirror", "MIRROR"); mi.use_clip = True; mi.use_mirror_merge = True; mi.use_mirror_vertex_groups = True

    # 3. materials by height band, UVs, smooth
    def mat(name, hexc):
        m = bpy.data.materials.new(name); m.use_nodes = True
        c = tuple(int(hexc[i:i + 2], 16) / 255 for i in (1, 3, 5)) + (1,)
        m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = c; m.diffuse_color = c
        body.data.materials.append(m)
    for n in ("skin", "top", "bottom", "shoes"): mat(f"{S['name']}_{n}", S["colors"][n])
    for p in body.data.polygons:
        c = body.matrix_world @ p.center; ax = abs(c.x)
        p.material_index = (3 if c.z < y(.06) else 0 if c.z > chin - .02 * H or (ax > sw + .1 * H * L * k) else
                            1 if c.z > y(.50) else 2)
        p.use_smooth = True
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.02); bpy.ops.object.mode_set(mode="OBJECT")

    # 4. before rigging: mirror applied, transforms applied
    bpy.ops.object.modifier_apply(modifier="Mirror")
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

    # 5. armature from the same landmarks
    ad = bpy.data.armatures.new(f"{S['name']}_rig"); arm = bpy.data.objects.new(f"{S['name']}_rig", ad)
    bpy.context.collection.objects.link(arm); ad.display_type = "OCTAHEDRAL"; arm.show_in_front = True
    bpy.ops.object.select_all(action="DESELECT"); bpy.context.view_layer.objects.active = arm; arm.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT"); eb = ad.edit_bones
    def bone(n, h, t, parent=None, deform=True, connect=False):
        e = eb.new(n); e.head, e.tail = h, t; e.use_deform = deform
        if parent: e.parent = eb[parent]; e.use_connect = connect
        return e
    p = lambda n: P[n][0]
    bone("root", Vector((0, 0, 0)), Vector((0, .25 * H, 0)), deform=False)
    bone("spine", p("pelvis"), p("spine"), "root"); bone("spine.001", p("spine"), p("chest"), "spine", connect=True)
    bone("chest", p("chest"), p("neck_base"), "spine.001", connect=True)
    bone("neck", p("neck_base"), p("neck"), "chest", connect=True); bone("head", p("neck"), p("head_top"), "neck", connect=True)
    bone("shoulder.L", p("clav"), p("shoulder"), "chest"); bone("upper_arm.L", p("shoulder"), p("elbow"), "shoulder.L", connect=True)
    bone("forearm.L", p("elbow"), p("wrist"), "upper_arm.L", connect=True)
    bone("hand.L", p("wrist"), HAND["knuckle"] if NF else p("hand_end"), "forearm.L", connect=True)
    bone("thigh.L", p("hip"), p("knee"), "spine"); bone("shin.L", p("knee"), p("ankle"), "thigh.L", connect=True)
    bone("foot.L", p("ankle"), p("toe"), "shin.L", connect=True)
    up = Vector((0, 0, .08 * H)); fwd = Vector((0, -.08 * H, 0))
    bone("hand_ik.L", p("wrist"), p("wrist") + d * .08 * H, "root", deform=False)
    bone("elbow_pole.L", p("elbow") + Vector((0, .35 * H, 0)), p("elbow") + Vector((0, .35 * H, 0)) + up * .5, "root", deform=False)
    bone("foot_ik.L", p("ankle"), p("ankle") + fwd, "root", deform=False)
    bone("knee_pole.L", p("knee") + Vector((0, -.4 * H, 0)), p("knee") + Vector((0, -.4 * H, 0)) + up * .5, "root", deform=False)
    bpy.ops.armature.select_all(action="SELECT"); bpy.ops.armature.calculate_roll(type="GLOBAL_NEG_Y")
    if NF:   # digit bones: _01 free on the hand (thumb_01 = metacarpal), _02/_03 connected; local Z = pulp, flexion about +X
        for dg, ch in HAND["digits"].items():
            for j, (h_, t_, r_, z_) in enumerate(ch, 1):
                e = bone(f"{dg}_0{j}.L", h_, t_, "hand.L" if j == 1 else f"{dg}_0{j - 1}.L", deform=False, connect=j > 1)
                e.align_roll(z_)
    bpy.ops.armature.select_all(action="DESELECT")
    for e in eb:
        if e.name.endswith(".L"): e.select = e.select_head = e.select_tail = True
    bpy.ops.armature.symmetrize(direction="POSITIVE_X")
    bpy.ops.object.mode_set(mode="POSE")
    for s_ in ("L", "R"):
        for bn, tg, pole, ang in ((f"forearm.{s_}", f"hand_ik.{s_}", f"elbow_pole.{s_}", -90), (f"shin.{s_}", f"foot_ik.{s_}", f"knee_pole.{s_}", -90)):
            c = arm.pose.bones[bn].constraints.new("IK"); c.target = arm; c.subtarget = tg
            c.pole_target = arm; c.pole_subtarget = pole; c.pole_angle = math.radians(ang); c.chain_count = 2
    bpy.ops.object.mode_set(mode="OBJECT")

    # 6. automatic weights, Preserve Volume, then Subdivision after the Armature (non-destructive)
    bpy.ops.object.select_all(action="DESELECT"); body.select_set(True); arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    am = next(m for m in body.modifiers if m.type == "ARMATURE"); am.use_deform_preserve_volume = True
    # bone heat leaks across the crotch and armpits: a .L bone may not move vertices on the right, and the reverse
    gname = {g.index: g.name for g in body.vertex_groups}
    for v in body.data.vertices:
        for g in list(v.groups):
            n = gname[g.group]
            if (n.endswith(".L") and v.co.x < -.01) or (n.endswith(".R") and v.co.x > .01):
                body.vertex_groups[n].remove([v.index])
        tot = sum(g.weight for g in v.groups)
        for g in v.groups:
            if tot > 0: g.weight /= tot
    if NF:
        arm_weights(body, ad, HAND)
        for b_ in ad.bones:
            if b_.name.split(".")[0][:-3] in HAND["digits"]: b_.use_deform = True
        add_hand(body, HAND, bmesh)
    # pole angle: pick the one that leaves the chain exactly in its rest pose
    for pb in arm.pose.bones:
        for c in pb.constraints:
            if c.type != "IK": continue
            def err(ang):
                c.pole_angle = math.radians(ang); bpy.context.view_layer.update()
                return sum((q.matrix - q.bone.matrix_local).to_3x3().to_quaternion().angle for q in (pb, pb.parent))
            c.pole_angle = math.radians(min(range(-180, 180, 1), key=err)); bpy.context.view_layer.update()
    sub = body.modifiers.new("Subdivision", "SUBSURF"); sub.levels = 1; sub.render_levels = 2
    coll = bpy.data.collections.new(S["name"]); bpy.context.scene.collection.children.link(coll)
    for o in (body, arm):
        for c in o.users_collection: c.objects.unlink(o)
        coll.objects.link(o)
    bpy.ops.wm.save_as_mainfile(filepath=blend)
    print(f"BLOCKOUT {S['name']}: {len(body.data.polygons)} cage faces, {len(ad.bones)} bones -> {blend}")
    if glb:
        bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", export_apply=True, export_skins=True)
        print(f"BLOCKOUT glb -> {glb}")


# ------------------------------------------------------------------ hand (inside Blender)
# digit: (knuckle along the palm, across in palm widths (+ = thumb side), phalanges in palm lengths, proximal radius in
# palm widths). Adult hand: palm (wrist crease -> middle knuckle) 0.54 of hand length, knuckle width 0.8 of the palm.
FINGERS5 = {"index": (.97, .375, (.38, .22, .17), .105), "middle": (1.0, .125, (.42, .26, .18), .105),
            "ring": (.96, -.125, (.39, .25, .18), .10), "pinky": (.88, -.375, (.31, .17, .16), .088)}
FINGERS4 = {"index": (.97, .33, (.40, .24, .18), .125), "middle": (1.0, 0, (.42, .26, .18), .125),
            "pinky": (.92, -.33, (.36, .22, .17), .115)}
THUMB = ((.47, .36, .29), (.15, .125, .115))   # first metacarpal, proximal, distal phalanx (palm lengths); radii (palm widths)


def hand_layout(W, d, rad, n, hl, nf):
    """bones and tube rings of one (left) hand: W wrist, d forward, rad thumb side, n palm normal, hl hand length"""
    import math
    pl, pw = .54 * hl, .8 * .54 * hl
    perp = lambda v, ax: (v - ax * v.dot(ax)).normalized()
    V0 = W - d * .57 * pl                      # the metacarpal lines fan from a point inside the wrist
    out = {"pl": pl, "pw": pw, "knuckle": W + d * pl, "digits": {}, "tubes": []}
    def chain(name, J, y, lens, rads, z):
        bones, p = [], J
        for L_, r_ in zip(lens, rads): bones.append((p, p + y * L_, r_, perp(z, y))); p = p + y * L_
        out["digits"][name] = bones
    for f, (al, ac, lens, r1) in (FINGERS5 if nf == 5 else FINGERS4).items():
        K = W + d * al * pl + rad * ac * pw
        y = (K - V0).normalized(); chain(f, K, y, [x * pl for x in lens], [r1 * pw * t for t in (1, .92, .84)], n)
    m = (out["digits"]["index"][0][0] - V0).normalized(); rp = perp(rad, m)
    c, s_ = lambda x: math.cos(math.radians(x)), lambda x: math.sin(math.radians(x))
    yt = (c(30) * (c(30) * m + s_(30) * rp) + s_(30) * n).normalized()          # 30 deg radial of the index metacarpal, 30 deg palmar
    chain("thumb", W + d * .3 * pl + rad * .30 * pw + n * .12 * pw, yt, [x * pl for x in THUMB[0]], [x * pw for x in THUMB[1]], n * .1 - rad)
    def ring(c, e1, e2, rx, rz, shape=(1, 1, 1, 1, 1, 1, 1, 1)):
        return [c + e1 * (rx * math.cos(i * math.pi / 4) * shape[i]) + e2 * (rz * math.sin(i * math.pi / 4) * shape[i]) for i in range(8)]
    for name, bones in out["digits"].items():   # rings at -0.5r / 0 / +0.5r around every joint (weights parent / half / child)
        R, par = [], "hand"
        for j, (h_, t_, r_, z_) in enumerate(bones, 1):
            y = (t_ - h_).normalized(); e1 = y.cross(z_).normalized(); bn = f"{name}_0{j}"
            mk = lambda c, r, w: R.append((ring(c, e1, z_, r, .9 * r), w))
            if j == 1: R.append(((h_ - y * r_ * 1.2), {par: 1.0}))       # base cap centre, inside the palm
            mk(h_ - y * .5 * r_, r_, {par: 1.0}); mk(h_, r_, {par: .5, bn: .5}); mk(h_ + y * .5 * r_, r_, {bn: 1.0})
            if j == 1: mk(h_.lerp(t_, .55), r_ * .97, {bn: 1.0})
            par = bn
        mk(t_ - y * .15 * r_, r_, {bn: 1.0}); R.append((t_ + y * .55 * r_, {bn: 1.0}))   # fingertip pad and cap
        out["tubes"].append(R)
    rr = (1, .95, 1, .95, 1, .95, 1, .95)          # palm: rounded box, wider at the knuckles than at the wrist
    out["tubes"].append([(W - d * .1 * pl, {"hand": .5, "forearm": .5})] + [
        (ring(W + d * u * pl, rad, n, .5 * w * pw, .5 * t * pw, rr), {"hand": .5, "forearm": .5} if u < 0 else {"hand": 1.0})
        for u, w, t in ((-.06, .74, .36), (.3, .9, .34), (.65, .98, .31), (.93, 1.0, .27))] + [(W + d * .99 * pl, {"hand": 1.0})])
    return out


def arm_weights(body, ad, HAND):
    """bone heat smears this coarse arm (a mid-forearm vertex gets hand .45, upper arm .27, forearm .21), so a rigid hand
    would come off the forearm: below the shoulder the arm is re-weighted along its chain, blending only at elbow and wrist"""
    ss = lambda x, a, b: 0.0 if x <= a else 1.0 if x >= b else ((x - a) / (b - a)) ** 2 * (3 - 2 * (x - a) / (b - a))
    for sd in ("L", "R"):
        U, F, Hb = (ad.bones[f"{n}.{sd}"] for n in ("upper_arm", "forearm", "hand"))
        lu, lf = U.length, F.length; ze, zw = .12 * lu, .3 * HAND["pl"]
        uv, fv = U.tail_local - U.head_local, F.tail_local - F.head_local     # (Bone.vector is in parent space)
        G = {n: body.vertex_groups[f"{n}.{sd}"] for n in ("upper_arm", "forearm", "hand")}; gi = {g.index: n for n, g in G.items()}
        for v in body.data.vertices:
            w = {gi[g.group]: g.weight for g in v.groups if g.group in gi}
            if sum(w.values()) < .5 or (v.co.x > 0) != (sd == "L"): continue
            tu = (v.co - U.head_local).dot(uv) / lu ** 2; tf = (v.co - F.head_local).dot(fv) / lf ** 2
            near_u = (v.co - U.head_local - uv * min(max(tu, 0), 1)).length < (v.co - F.head_local - fv * min(max(tf, 0), 1)).length
            if near_u and tu < .3: continue                                   # shoulder: bone heat is fine there
            u = tu * lu if near_u else lu + tf * lf
            geo = {"upper_arm": 1 - ss(u, lu - ze, lu + ze), "hand": ss(u, lu + lf - zw, lu + lf + zw)}
            geo["forearm"] = max(0.0, 1 - geo["upper_arm"] - geo["hand"])
            k = ss(tu, .3, .45) if near_u else 1.0
            for g in list(v.groups):                                          # chest/shoulder spill goes too, then the blend
                if g.group not in gi and k > .99: body.vertex_groups[g.group].remove([v.index])
            for n, g in G.items():
                x = k * geo[n] + (1 - k) * w.get(n, 0.0)
                if x > 1e-4: g.add([v.index], x, "REPLACE")
                else: g.remove([v.index])
            tot = sum(g.weight for g in v.groups)
            for g in v.groups: g.weight /= tot


def add_hand(body, HAND, bmesh):
    """append the palm and digit tubes of both hands (mirrored exactly) with their weights"""
    bm = bmesh.new(); bm.from_mesh(body.data); dl = bm.verts.layers.deform.verify()
    gi = lambda nm: (body.vertex_groups.get(nm) or body.vertex_groups.new(name=nm)).index
    for sd, sx in (("L", 1), ("R", -1)):
        for tube in HAND["tubes"]:
            def vert(p, w):
                v = bm.verts.new((p.x * sx, p.y, p.z))
                for bn, ww in w.items(): v[dl][gi(f"{bn}.{sd}")] = ww
                return v
            c0 = vert(*tube[0]); c1 = vert(*tube[-1]); rings = [[vert(p, w) for p in pts] for pts, w in tube[1:-1]]
            fs = [bm.faces.new((a[i], a[(i + 1) % 8], b[(i + 1) % 8], b[i])) for a, b in zip(rings, rings[1:]) for i in range(8)]
            for c, r in ((c0, rings[0]), (c1, rings[-1])):   # 8-ring capped with 4 quads: no triangles, no poles of 8
                fs += [bm.faces.new((r[i], r[i + 1], r[(i + 2) % 8], c)) for i in (0, 2, 4, 6)]
            for f in fs: f.smooth = True
            bmesh.ops.recalc_face_normals(bm, faces=fs)
    bm.to_mesh(body.data); bm.free()


if __name__ == "__main__":
    if "bpy" in sys.modules:
        a = sys.argv[sys.argv.index("--") + 1:]
        build(*a[1:])
    elif len(sys.argv) in (3, 4):
        sys.exit(host(*sys.argv[1:]))
    else:
        sys.exit(__doc__)

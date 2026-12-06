"""Pose a rigged hand by anatomy and close it on objects by contact: clamped angles, coupled DIP, oblique hinges, two-hinge thumb, arm IK, grip presets, a validator that reads the pose back from the bones.

Inside Blender, on a rig with finger bones (character_blockout.py "fingers": 5 or 4, a game-engine rig with
thumb_01_l .. pinky_03_l, or a Rigify rig with thumb.01.L / f_index.01.L):
  import sys; sys.path.append(KIT_BLENDER_DIR); import hand_pose as HP
  h = HP.Hand(rig, "L")                            # bones="blockout" | "game_engine" | "rigify" | (upper, fore, hand, digit) formats
  h.place(wrist, fwd, palm, pole=None)             # arm IK; fwd = wrist -> knuckles, palm = palm normal (world)
  g = HP.PRESETS["cylinder"](h, size=.015)          # builds its object in the hand's frame and closes the hand on it
  v = HP.validate(h, g); assert v["ok"], v["fails"]  # render only poses that pass
  h.set_finger("index", mcp, pip, dip=None, abd=0, rot=0); h.set_thumb(aa, fe, roll, mcp, ip)   # degrees, always clamped
  g = h.close_on([your_convex_objects], fingers=("index", "middle"), thumb=True)            # contact closing on your own props
Presets: rest, flat, point, fist, pinch, tripod, lateral (key), cylinder (power), cup, press; size = the object's radius or
thickness in metres (None = sized from the palm).

The model (degrees; + = flexion). Finger MCP -10..90, abduction narrowing to ~0 at MCP 90, PIP 0..110, DIP 0..80 and
DIP = k * PIP (k 0.57..0.77, +-12 deg; a pressed pad may flatten to -10); never PIP < 10 with DIP > 20. The hinges lean
2/4/7/11 deg (index..little) so a fist converges toward the base of the thumb; the metacarpal lines fan from a point
0.57 palm lengths inside the wrist. Thumb CMC = two hinges 87 deg apart, 0.044 palm lengths apart, from a neutral with
the metacarpal in the palm plane 30 deg radial of the index: palmar abduction 0..55, flexion -25..50, roll = 0.25 *
(abduction + flexion) + a free -10..15; MCP 0..60, IP -5..80. Arm: analytic two-bone IK with a pole, the forearm takes
the twist (pronation -85..80), the wrist only flexion -70..75 and deviation -20..30 (never a candy-wrap).
Closing: proximal first (MCP leading, then PIP with DIP coupled, then DIP alone), each a bracketed search (8-step scan,
13 bisections) on the deformed skin against the object (BVH; convex parts give an exact inside test), 0.75 mm skin
offset; the thumb by damped least squares onto its target with the pulp facing the object. Fixed iterations, no
randomness: the same input gives the same pose, bit for bit.
"""
import math
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from mathutils.bvhtree import BVHTree

FINGERS = ("index", "middle", "ring", "pinky")
TK = ("t_aa", "t_fe", "t_roll", "t_mcp", "t_ip")
D2R = math.pi / 180
LIMITS = {"mcp": (-10, 90), "pip": (0, 110), "dip": (0, 80),
          "abd": {"index": (-15, 20), "middle": (-12, 12), "ring": (-12, 12), "pinky": (-12, 15)},
          "rot": {"index": (-12, 24), "middle": (-8, 14), "ring": (-5, 8), "pinky": (-5, 10)},   # MCP axial, + = pulp to thumb
          "t_aa": (0, 55), "t_fe": (-25, 50), "t_roll": (-10, 15), "t_mcp": (0, 60), "t_ip": (-5, 80),
          "w_flex": (-70, 75), "w_dev": (-20, 30), "pron": (-85, 80)}
ROLL_TOTAL = (-20, 35)
K_DIP, COUPLE_TOL = (.57, .77), 12          # DIP/PIP ratio (glove data, little .. index) and the band around it
ANG_TOL, TWIST_TOL = .5, 3.0                # read-back tolerance; a phalanx twisted / side-bent beyond this fails
SKIN_OFF, PEN_TOL, CONTACT_TOL = .00075, .0005, .0012     # contact offset, allowed penetration, "touching" (m)
OVERLAP_TOL, FREE_GAP, CASCADE_TOL = .00075, .0015, 6.0   # finger-finger capsules, relaxed finger off the object, fist cascade
OPP_COS = math.cos(30 * D2R)                # pulps opposed: n_thumb . n_finger < -cos 30
PULP = {"thumb": (.8, 0.0, 20.0), "index": (.8, 25.0, 20.0)}   # pinch contact: t along the distal phalanx, turned toward the
                                            # thumb side (radio-palmar index pulp), leaning toward the tip (the rounded pulp)
OBLIQUE = {"index": 2.0, "middle": 4.0, "ring": 7.0, "pinky": 11.0}
CASCADE = {"index": (15, 25, 12), "middle": (20, 30, 16), "ring": (25, 35, 20), "pinky": (30, 40, 24)}
MC_BACK, TH_NEUTRAL, TH_OFFSET, TH_SKEW = .57, 30.0, .044, 87.0
BONEMAPS = {"blockout": ("upper_arm.{S}", "forearm.{S}", "hand.{S}", "{d}_0{j}.{S}"),
            "game_engine": ("upperarm_{s}", "lowerarm_{s}", "hand_{s}", "{d}_0{j}_{s}"),
            "rigify": ("upper_arm.{S}", "forearm.{S}", "hand.{S}", "{r}.0{j}.{S}")}   # r = thumb / f_index / ... / f_pinky
THUMB_STARTS = [{"t_aa": 40, "t_fe": 20, "t_roll": 5, "t_mcp": 15, "t_ip": 15}, {"t_aa": 30, "t_fe": 35, "t_roll": 10, "t_mcp": 20, "t_ip": 20},
                {"t_aa": 50, "t_fe": 10, "t_roll": 0, "t_mcp": 10, "t_ip": 10}]


def clampv(v, lh): return max(lh[0], min(lh[1], v))
def perp(v, ax): return (v - ax * v.dot(ax)).normalized()
def upd(): bpy.context.view_layer.update()


def abd_lim(f, mcp):
    """abduction range narrows with flexion (collateral ligaments over the cam-shaped metacarpal head), 3 deg floor"""
    k = max(0.0, 1 - max(0.0, mcp) / 90); lo, hi = LIMITS["abd"][f]
    return min(-3, lo * k), max(3, hi * k)


def dip_band(pip, press=False):
    lo = -10 if press else 0
    if pip < 10: return lo, 20
    return (max(lo, pip * K_DIP[0] - COUPLE_TOL) if pip > 20 and not press else lo), min(80, pip * K_DIP[1] + COUPLE_TOL)


def _gn(fun, x0, iters=25, h=1e-6):
    x = np.array(x0, float)
    for _ in range(iters):
        r0 = np.array(fun(x)); J = np.empty((len(r0), len(x)))
        for k in range(len(x)):
            xx = x.copy(); xx[k] += h; J[:, k] = (np.array(fun(xx)) - r0) / h
        dx = np.linalg.lstsq(J, r0, rcond=None)[0]; x -= dx
        if np.linalg.norm(dx) < 1e-11: break
    return x


def _rv(q):
    q = q if q.w >= 0 else -q; v = q.axis * q.angle
    return (v.x, v.y, v.z)


def _dec(q, a, b, c=Vector((0, 1, 0)), x0=(0, 0, 0)):
    """q = Q(a, x0) Q(b, x1) Q(c, x2): the exact angles (rad) about the rig's own axes. Near MCP 90 the first and last axes
    line up (abduction and axial rotation become one), so the solve starts from the written pose and keeps the nearest exact one"""
    x = _gn(lambda x: _rv((Quaternion(a, x[0]) @ Quaternion(b, x[1]) @ Quaternion(c, x[2])).rotation_difference(q)), x0)
    return (x + math.pi) % (2 * math.pi) - math.pi


def _twist(q, ax):
    v = Vector((q.x, q.y, q.z)); p = ax * v.dot(ax); t = Quaternion((q.w, p.x, p.y, p.z))
    if t.magnitude < 1e-9: return 0.0
    t.normalize(); a = 2 * math.atan2(Vector((t.x, t.y, t.z)).dot(ax), t.w)
    return (a + math.pi) % (2 * math.pi) - math.pi


def _seg(p1, q1, p2, q2):
    d1, d2, r = q1 - p1, q2 - p2, p1 - p2; a, e, f = d1.dot(d1), d2.dot(d2), d2.dot(r)
    c, b = d1.dot(r), d1.dot(d2); den = a * e - b * b
    s = clampv((b * f - c * e) / den, (0, 1)) if den > 1e-12 else 0.0
    t = (b * s + f) / e
    if t < 0: t, s = 0.0, clampv(-c / a, (0, 1))
    elif t > 1: t, s = 1.0, clampv((b - c) / a, (0, 1))
    return ((p1 + d1 * s) - (p2 + d2 * t)).length


def _dls(res, x, lim, iters=30, step=10.0):
    """damped least squares over clamped DOFs (deg), one-sided differences that stay inside the limits; fixed iterations"""
    for _ in range(iters):
        e0 = res(x); J = np.zeros((len(e0), len(x)))
        for i in range(len(x)):
            for hs in (.5, -.5):
                xx = x.copy(); xx[i] += hs; e1 = res(xx)
                if abs(xx[i] - x[i]) > 1e-9: J[:, i] = (e1 - e0) / (xx[i] - x[i]); break
        dq = np.linalg.solve(J.T @ J + np.eye(len(x)), -J.T @ e0)
        x = np.array([clampv(x[i] + clampv(dq[i], (-step, step)), lim[i]) for i in range(len(x))])
    e = res(x); return x, float(e @ e)


def _bracket(fn, lo, hi, off, n=8):
    """first parameter in [lo, hi] where fn (a gap) falls to off: fixed coarse scan (no tunnelling) + 13 bisections"""
    if fn(lo) <= off: return lo, True
    a = lo
    for k in range(1, n + 1):
        b = lo + (hi - lo) * k / n
        if fn(b) <= off: break
        a = b
    else: return hi, False
    for _ in range(13):
        m = (a + b) / 2
        if fn(m) <= off: b = m
        else: a = m
    return a, True


class Collider:
    """union of convex mesh objects: inside = behind every face plane (exact depth); outside near = exact BVH distance"""

    def __init__(self, objs):
        dg = bpy.context.evaluated_depsgraph_get(); self.objs, self.parts = list(objs), []
        for o in self.objs:
            e = o.evaluated_get(dg); bm = bmesh.new(); bm.from_mesh(e.to_mesh()); e.to_mesh_clear()
            bm.transform(o.matrix_world); bm.normal_update()
            self.parts.append((BVHTree.FromBMesh(bm), np.array([f.calc_center_median() for f in bm.faces]), np.array([f.normal for f in bm.faces])))
            bm.free()

    def sd(self, P):
        P = np.asarray(P, float).reshape(-1, 3); g = np.full(len(P), 1e9)
        for t, C, N in self.parts:
            m = np.einsum("pkj,kj->pk", P[:, None, :] - C[None], N).max(1)
            for i in np.where((m > 0) & (m < .004))[0]:
                hit = t.find_nearest(Vector(P[i]))
                if hit[0] is not None: m[i] = hit[3]
            g = np.minimum(g, m)
        return g

    def nearest(self, p):
        return min((t.find_nearest(p) for t, _, _ in self.parts), key=lambda h: h[3])[:2]


class Hand:
    """one hand of a rig: the anatomical frame measured from the rest bones, the pose written as clamped angles"""

    def __init__(self, rig, side="L", bones="blockout", skin=None):
        self.r, self.obj = rig, f"hand_obj.{side.upper()}"; up, fo, ha, dg = BONEMAPS[bones] if isinstance(bones, str) else bones
        kw = {"S": side.upper(), "s": side.lower()}
        self.nm = {"upper": up.format(**kw), "fore": fo.format(**kw), "hand": ha.format(**kw)}
        for d in ("thumb",) + FINGERS:
            for j in (1, 2, 3): self.nm[f"{d}_0{j}"] = dg.format(d=d, j=j, r=d if d == "thumb" else "f_" + d, **kw)
        bn = rig.data.bones
        miss = [self.nm[k] for k in ("upper", "fore", "hand", "thumb_01", "thumb_03", "index_03") if self.nm[k] not in bn]
        assert not miss, f"rig {rig.name} has no {miss}: pass bones= for its naming"
        self.fingers = tuple(f for f in FINGERS if self.nm[f + "_01"] in bn)
        self.digits = ("thumb",) + self.fingers
        self.canon = {v: k for k, v in self.nm.items() if v in bn}
        self.skin = skin or max((o for o in bpy.data.objects if o.type == "MESH" and any(m.type == "ARMATURE" and m.object == rig for m in o.modifiers)),
                                key=lambda o: len(o.data.vertices))
        Mw = rig.matrix_world; M3 = Mw.to_3x3()
        assert abs(M3.determinant() - 1) < 1e-4, "apply the rig's scale first"
        self.R0 = lambda k: (M3 @ bn[self.nm[k]].matrix_local.to_3x3()).normalized()
        hl = lambda k: Mw @ bn[self.nm[k]].head_local; tl = lambda k: Mw @ bn[self.nm[k]].tail_local
        for pb in (self.B(k) for k in ("upper", "fore", "hand")):
            for c in pb.constraints:
                if c.type == "IK": c.mute = True       # the analytic arm solve replaces the rig's IK while posing; release() restores
        self.reset()
        W0 = hl("hand"); K = {f: hl(f + "_01") for f in self.fingers}; f0 = (K["middle"] - W0).normalized()
        rad = perp(K[self.fingers[0]] - K[self.fingers[-1]], f0); n = f0.cross(rad).normalized()
        if (tl("thumb_03") - W0).dot(n) < 0: n = -n                       # the palm normal is on the thumb tip's side
        self.f0, self.n0, self.rad0, self.Hr = f0, n, rad, self.R0("hand")
        self.pl = (K["middle"] - W0).length; V0 = W0 - f0 * MC_BACK * self.pl
        self.ax, self.obl = {}, {}
        for f in self.fingers:
            d = rad if f in ("index", "middle") else -rad
            for j in (1, 2, 3):
                k = f"{f}_0{j}"; yb = (tl(k) - hl(k)).normalized(); pad = perp(n, yb); a = yb.cross(pad).normalized()
                al = OBLIQUE[f] * D2R * (1 if a.dot(rad) > 0 else -1); Ri = self.R0(k).inverted()
                self.ax[k] = {"flex": (Ri @ (Quaternion(yb, al) @ a)).normalized(), "abd": (Ri @ yb.cross(perp(d, yb))).normalized()}
                if j == 1:
                    self.obl[f] = al
                    self.ax[k]["rot"] = 1 if (Quaternion(yb, .05) @ pad).dot(rad) > pad.dot(rad) else -1
        # thumb: two-hinge CMC from the anatomical neutral
        Bt = self.Bt = self.R0("thumb_01"); m1 = (tl("thumb_01") - hl("thumb_01")).normalized()
        m2 = perp(K[self.fingers[0]] - V0, n); q = Quaternion(n, TH_NEUTRAL * D2R)
        if (q @ m2).dot(rad) < m2.dot(rad): q = Quaternion(n, -TH_NEUTRAL * D2R)
        m0 = (q @ m2).normalized(); aAA = m0.cross(n).normalized()
        if (Quaternion(aAA, .05) @ m0).dot(n) < m0.dot(n): aAA = -aAA        # + abduction moves the metacarpal palmar
        aFE = (n * math.cos((90 - TH_SKEW) * D2R) - perp(rad, m0) * math.sin((90 - TH_SKEW) * D2R)).normalized()   # 87 deg to AA (a true vector: mirrors)
        if (Quaternion(aFE, .05) @ m0).dot(rad) > m0.dot(rad): aFE = -aFE    # + flexion moves it across the palm
        z = self.R0("thumb_03") @ Vector((0, 0, 1)); self.tz = 1 if z.dot(n - rad) > 0 else -1   # thumb pulp = local +-Z
        pz = z * self.tz; self.th = {"m0": m0, "aAA": aAA, "aFE": aFE, "rs": 1 if (Quaternion(m1, .05) @ pz).dot(-n) > pz.dot(-n) else -1}
        a_r, b_r = _gn(lambda x: tuple(self._Rab(x[0], x[1]) @ m0 - m1), [.3, 0.0])
        self.Rr = self._R(a_r, b_r, .25 * (a_r + b_r))
        self.th["O"] = hl("thumb_01") - self._Rab(a_r, 0) @ (m0 * TH_OFFSET * self.pl); self.th["h0"] = hl("thumb_01")
        self.rest = {f: self._geo(f) for f in self.fingers}
        self.rest["thumb"] = {"t_aa": math.degrees(a_r), "t_fe": math.degrees(b_r), "t_roll": 0.0, "t_mcp": self._tflex(1, 2), "t_ip": self._tflex(2, 3)}
        yl = (tl("fore") - hl("fore")).normalized(); med = M3 @ Vector((-1 if bn[self.nm["hand"]].head_local.x > 0 else 1, 0, 0))
        self.ps = 1 if ((Quaternion(yl, .05) @ rad) - rad).dot(med) > 0 else -1   # + forearm twist = pronation (thumb to the midline)
        self.lenU = (hl("fore") - hl("upper")).length; self.lenL = (hl("hand") - hl("fore")).length
        self.h0 = (tl("upper") - hl("upper")).normalized().cross(yl).normalized()
        self.state, self.ik = {}, {}
        self._skin_sets()

    # —— geometry (world) ——
    def B(self, k): return self.r.pose.bones[self.nm[k]]
    def M(self, k): return self.r.matrix_world @ self.B(k).matrix
    def head(self, k): return self.r.matrix_world @ self.B(k).head
    def tail(self, k): return self.r.matrix_world @ self.B(k).tail
    def ydir(self, k): return (self.tail(k) - self.head(k)).normalized()
    def Rhand(self): return self.M("hand").to_3x3().normalized() @ self.Hr.inverted()
    def _Rab(self, a, b): return Matrix.Rotation(a, 3, self.th["aAA"]) @ Matrix.Rotation(b, 3, self.th["aFE"])
    def _R(self, a, b, g): return self._Rab(a, b) @ Matrix.Rotation(g * self.th["rs"], 3, self.th["m0"])

    def frame(self):
        """wrist, forward (to the knuckles), palm normal, radial (thumb side) - world, current pose"""
        R = self.Rhand(); return self.head("hand"), R @ self.f0, R @ self.n0, R @ self.rad0

    def _geo(self, f):
        """geometric angles (the rest baseline): MCP in the tilted hinge frame of the metacarpal line, PIP/DIP between phalanges"""
        W, fw, n, rad = self.frame(); m = (self.head(f + "_01") - (W - fw * MC_BACK * self.pl)).normalized()
        y1, y2, y3 = (self.ydir(f"{f}_0{j}") for j in (1, 2, 3)); d = rad if f in ("index", "middle") else -rad
        ht = Quaternion(m, self.obl[f]) @ n.cross(m).normalized(); lat = ht if ht.dot(d) > 0 else -ht
        nn = lat.cross(m).normalized(); nn = nn if nn.dot(n) > 0 else -nn; yp = y1 - lat * y1.dot(lat)
        fl = lambda ya, yb, par: math.copysign(math.degrees(ya.angle(yb)), ya.cross(yb).dot(self.M(par).to_3x3() @ self.ax[par]["flex"])) if ya.angle(yb) > 1e-6 else 0.0
        return {"mcp": math.degrees(math.atan2(yp.dot(nn), yp.dot(m))), "abd": math.degrees(math.asin(clampv(y1.dot(lat), (-1, 1)))),
                "pip": fl(y1, y2, f + "_01"), "dip": fl(y2, y3, f + "_02")}

    def _tflex(self, a, b):
        ya, yb = self.ydir(f"thumb_0{a}"), self.ydir(f"thumb_0{b}"); ax = (self.M(f"thumb_0{b}").to_3x3() @ Vector((1, 0, 0))).normalized()
        pa, pb = perp(ya, ax), perp(yb, ax); return math.degrees(math.atan2(pa.cross(pb).dot(ax), pa.dot(pb)))

    def _local(self, k):
        pb = self.B(k); par = pb.parent
        rr = par.bone.matrix_local.to_3x3().inverted() @ pb.bone.matrix_local.to_3x3()
        return (rr.inverted() @ par.matrix.to_3x3().normalized().inverted() @ pb.matrix.to_3x3().normalized()).to_quaternion()

    def measure(self):
        """every anatomical angle READ BACK from the posed bones (exact decomposition about the rig's own axes) + twist residuals"""
        out = {}
        for f in self.fingers:
            a1, r0, s = self.ax[f + "_01"], self.rest[f], self.state.get(f)
            x0 = ((s["abd"] - r0["abd"]) * D2R, (s["mcp"] - r0["mcp"]) * D2R, s["rot"] * a1["rot"] * D2R) if s else (0, 0, 0)
            x = _dec(self._local(f + "_01"), a1["abd"], a1["flex"], x0=x0)
            o = {"abd": r0["abd"] + math.degrees(x[0]), "mcp": r0["mcp"] + math.degrees(x[1]), "rot": math.degrees(x[2]) * a1["rot"]}
            for j, k in ((2, "pip"), (3, "dip")):
                aj = self.ax[f"{f}_0{j}"]["flex"]; xj = _dec(self._local(f"{f}_0{j}"), aj, aj.cross(Vector((0, 1, 0))).normalized())
                o[k] = r0[k] + math.degrees(xj[0]); o[f"off{j}"] = math.degrees(math.hypot(xj[1], xj[2]))
            out[f] = o
        D = self.Rhand().inverted() @ self.M("thumb_01").to_3x3().normalized() @ self.Bt.inverted() @ self.Rr
        r0 = self.rest["thumb"]; a, b, g = _gn(lambda x: _rv(self._R(*x).to_quaternion().rotation_difference(D.to_quaternion())), [r0["t_aa"] * D2R, r0["t_fe"] * D2R, 0])
        aa, fe, gg = math.degrees(a), math.degrees(b), math.degrees(g); o = {"t_aa": aa, "t_fe": fe, "t_roll": gg - .25 * (aa + fe), "t_roll_total": gg}
        for j, k in ((2, "t_mcp"), (3, "t_ip")):
            xj = _dec(self._local(f"thumb_0{j}"), Vector((1, 0, 0)), Vector((0, 0, 1)))
            o[k] = r0[k] + math.degrees(xj[0]); o[f"off{j}"] = math.degrees(math.hypot(xj[1], xj[2]))
        out["thumb"] = o
        return out

    # —— skin ——
    def skin_np(self):
        """deformed (evaluated: what renders) skin positions + normals, world, numpy"""
        e = self.skin.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); nv = len(me.vertices)
        co, nr = np.empty(nv * 3), np.empty(nv * 3); me.vertices.foreach_get("co", co); me.vertices.foreach_get("normal", nr)
        if not hasattr(self, "own"):   # per-phalanx vertex sets from the evaluated mesh's own weights (topology never changes)
            gi = {g.index: self.canon[g.name.removeprefix("DEF-")] for g in self.skin.vertex_groups if g.name.removeprefix("DEF-") in self.canon}   # Rigify skins DEF- bones
            self.own = [max(((gi[g.group], g.weight) for g in v.groups if g.group in gi and g.weight > .3), key=lambda t: t[1], default=(None, 0))[0] for v in me.vertices]
        e.to_mesh_clear(); M = np.array(self.skin.matrix_world)
        N = nr.reshape(-1, 3) @ M[:3, :3].T
        return co.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3], N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)

    def _skin_sets(self):
        P, _ = self.skin_np(); own = np.array([o or "" for o in self.own]); self.vidx, self.radius, self.pulp_r = {}, {}, {}
        for d in self.digits:
            for j in (1, 2, 3):
                k = f"{d}_0{j}"; ids = np.where(own == k)[0]; a, y = np.array(self.head(k)), np.array(self.ydir(k)); L = (self.tail(k) - self.head(k)).length
                assert len(ids), f"no skin of {self.skin.name} is weighted to {self.nm[k]} (its vertex group must carry the bone's name)"
                Q = P[ids] - a; u = Q @ y / L; R = Q - np.outer(Q @ y, y); rl = np.linalg.norm(R, axis=1)
                self.vidx[k], self.vidx[k + "*"] = ids, ids[u > .35]; self.radius[k] = float(np.median(rl)) if len(ids) else .1 * self.pl
                if j == 3:
                    pd = np.array(self.pad_dir(k)); sel = (np.abs(u - .6) < .15) & (R @ pd > rl * math.cos(25 * D2R))
                    self.pulp_r[d] = float((R[sel] @ pd).max()) if sel.any() else self.radius[k]
        self.vidx["hand"] = np.where(own == "hand")[0]

    def pad_dir(self, k):
        """pulp direction of a phalanx: the thumb's local +-Z; a finger carries the palm normal"""
        if k.startswith("thumb"): return (self.M(k).to_3x3() @ Vector((0, 0, self.tz))).normalized()
        R0 = self.R0(k); y = R0.col[1].normalized()
        return (self.M(k).to_3x3().normalized() @ (R0.inverted() @ perp(self.n0, y))).normalized()

    def pad_point(self, d, t=.6, side=0.0, tip=0.0):
        """a point on the pulp of digit d (t along its distal phalanx) and its outward normal; side = degrees turned toward the
        thumb side, tip = degrees leaning toward the fingertip (the pulp is rounded: a pinch meets it where it curves)"""
        k = f"{d}_03"; pad = self.pad_dir(k); y = self.ydir(k)
        if side: pad = perp(pad * math.cos(side * D2R) + perp(self.frame()[3], y) * math.sin(side * D2R), y)
        if tip: pad = (pad * math.cos(tip * D2R) + y * math.sin(tip * D2R)).normalized()
        return self.head(k).lerp(self.tail(k), t) + pad * self.pulp_r[d], pad

    def gap(self, col, bones, P=None):
        """min signed distance (m) of those phalanges' skin to the collider; negative = inside"""
        P = self.skin_np()[0] if P is None else P; idx = np.concatenate([self.vidx[b] for b in bones])
        return float(col.sd(P[idx]).min()) if len(idx) else 1.0

    def caps(self, d): return [(self.head(f"{d}_0{j}"), self.tail(f"{d}_0{j}"), self.radius[f"{d}_0{j}"] * .9) for j in (1, 2, 3)]

    def clearance(self, d, others):
        """min capsule gap (m) of digit d against others (negative = overlap); neighbouring finger bases share the web"""
        g = 1.0
        for o in others:
            for ja, A in enumerate(self.caps(d)):
                for jb, C in enumerate(self.caps(o)):
                    if not (ja == jb == 0 and "thumb" not in (d, o)): g = min(g, _seg(A[0], A[1], C[0], C[1]) - A[2] - C[2])
        return g

    # —— posing ——
    def reset(self):
        for k in self.nm:
            if self.nm[k] in self.r.pose.bones:
                pb = self.B(k); pb.rotation_mode = "QUATERNION"; pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
        self.state = {}; upd()

    def release(self):
        for k in ("upper", "fore", "hand"):
            for c in self.B(k).constraints:
                if c.type == "IK": c.mute = False

    def set_finger(self, f, mcp, pip, dip=None, abd=0.0, rot=0.0, press=False, clamp=True):
        """absolute anatomical angles (deg). dip None = 2/3 PIP. clamp=False only to build negative tests."""
        dip = pip * 2 / 3 if dip is None else dip
        if clamp:
            mcp, pip = clampv(mcp, LIMITS["mcp"]), clampv(pip, LIMITS["pip"]); dip = clampv(dip, dip_band(pip, press))
            abd, rot = clampv(abd, abd_lim(f, mcp)), clampv(rot, LIMITS["rot"][f])
        a, r0 = self.ax, self.rest[f]
        self.B(f + "_01").rotation_quaternion = (Quaternion(a[f + "_01"]["abd"], (abd - r0["abd"]) * D2R) @ Quaternion(a[f + "_01"]["flex"], (mcp - r0["mcp"]) * D2R)
                                                 @ Quaternion(Vector((0, 1, 0)), rot * a[f + "_01"]["rot"] * D2R))
        self.B(f + "_02").rotation_quaternion = Quaternion(a[f + "_02"]["flex"], (pip - r0["pip"]) * D2R)
        self.B(f + "_03").rotation_quaternion = Quaternion(a[f + "_03"]["flex"], (dip - r0["dip"]) * D2R)
        self.state[f] = {"mcp": mcp, "pip": pip, "dip": dip, "abd": abd, "rot": rot}

    def set_thumb(self, aa, fe, roll, mcp, ip, clamp=True):
        """CMC palmar abduction aa, flexion fe, free roll (on top of 0.25 (aa + fe)), MCP, IP (deg)"""
        if clamp: aa, fe, roll, mcp, ip = (clampv(v, LIMITS[k]) for v, k in zip((aa, fe, roll, mcp, ip), TK))
        g = .25 * (aa + fe) + roll
        if clamp: g = clampv(g, ROLL_TOTAL); roll = g - .25 * (aa + fe)
        D = self._R(aa * D2R, fe * D2R, g * D2R) @ self.Rr.inverted(); pb = self.B("thumb_01")
        pb.rotation_quaternion = (self.Bt.inverted() @ D @ self.Bt).to_quaternion()
        if not pb.bone.use_connect:   # the two CMC hinges are offset: the metacarpal head moves with abduction
            pb.location = self.Bt.inverted() @ (self.th["O"] + self._Rab(aa * D2R, 0) @ (self.th["m0"] * TH_OFFSET * self.pl) - self.th["h0"])
        r0 = self.rest["thumb"]
        self.B("thumb_02").rotation_quaternion = Quaternion(Vector((1, 0, 0)), (mcp - r0["t_mcp"]) * D2R)
        self.B("thumb_03").rotation_quaternion = Quaternion(Vector((1, 0, 0)), (ip - r0["t_ip"]) * D2R)
        self.state["thumb"] = dict(zip(TK, (aa, fe, roll, mcp, ip)))

    def place(self, wrist, fwd, palm, pole=None):
        """arm IK: analytic two-bone with pole; forearm takes the twist (clamped), the wrist the swing (clamped). World vectors."""
        for k in ("upper", "fore", "hand"): self.B(k).rotation_quaternion = (1, 0, 0, 0)
        upd(); S = self.head("upper"); a, b = self.lenU, self.lenL; d = wrist - S
        dist = clampv(d.length, (abs(a - b) + .02 * (a + b), (a + b) * .999)); u = d.normalized(); W = S + u * dist
        if pole is None: pole = S + d * .5 + self.r.matrix_world.to_3x3() @ Vector((math.copysign(.3, self.head("hand").x - S.x), .5, -.5))
        ca = (a * a + dist * dist - b * b) / (2 * a * dist); pp = perp(pole - S, u); E = S + u * a * ca + pp * a * math.sqrt(max(0, 1 - ca * ca))
        yu, yl = (E - S).normalized(), (W - E).normalized(); hh = yu.cross(yl).normalized()
        fr = lambda y, h_: Matrix((y, h_, y.cross(h_))).transposed()
        U0, L0, H0 = self.R0("upper"), self.R0("fore"), self.Hr
        U = fr(yu, hh) @ fr(U0.col[1].normalized(), self.h0).inverted() @ U0; Lp = fr(yl, hh) @ fr(L0.col[1].normalized(), self.h0).inverted() @ L0
        rel = L0.inverted() @ H0; Y = Vector((0, 1, 0))
        Hd = fr(fwd.normalized(), perp(palm, fwd.normalized())) @ fr(self.f0, self.n0).inverted() @ H0
        W0r = (Lp.inverted() @ Hd @ rel.inverted()).to_quaternion(); tau = _twist(W0r, Y)
        pron = clampv(math.degrees(tau) * self.ps, LIMITS["pron"]); tc = pron * D2R * self.ps
        L = Lp @ Matrix.Rotation(tc, 3, Y); Wr = Matrix.Rotation(-tc, 3, Y) @ W0r.to_matrix()
        fl, nl, ul = ((L0.inverted() @ v).normalized() for v in (self.f0, self.n0, -self.rad0)); v = Wr @ fl
        flex = clampv(math.degrees(math.atan2(v.dot(nl), v.dot(fl))), LIMITS["w_flex"]); dev = clampv(math.degrees(math.asin(clampv(v.dot(ul), (-1, 1)))), LIMITS["w_dev"])
        H = L @ Matrix.Rotation(dev * D2R, 3, fl.cross(ul).normalized()) @ Matrix.Rotation(flex * D2R, 3, fl.cross(nl).normalized()) @ rel
        for k, R in (("upper", U), ("fore", L), ("hand", H)): self._set_rot(k, R)
        self.ik = {"pron": round(pron, 1), "w_flex": round(flex, 1), "w_dev": round(dev, 1), "elbow": round(math.degrees(yu.angle(yl)), 1),
                   "orient_err": round(math.degrees(2 * math.acos(min(1.0, abs(H.to_quaternion().dot(Hd.to_quaternion()))))), 1),   # q = -q
                   "wrist_err_mm": round((self.head("hand") - wrist).length * 1000, 2)}
        return self.ik

    def place_front(self, fwd=(0, -1, 0), palm=(-1, 0, 0), reach=.8):
        """the hand in front of the chest of a character facing -Y: elbow bent, fingers along fwd, palm normal along palm
        (given for the left hand, mirrored in X for the right)"""
        sx = 1 if self.head("hand").x > self.r.matrix_world.translation.x else -1; S = self.head("upper"); self.reset()
        return self.place(S + Vector((.1 * sx, -.8, -.45)).normalized() * reach * (self.lenU + self.lenL),
                          Vector((fwd[0] * sx, fwd[1], fwd[2])), Vector((palm[0] * sx, palm[1], palm[2])))

    def _set_rot(self, k, R3):
        pb = self.B(k); upd(); Mi = self.r.matrix_world.inverted()
        h = pb.head.copy() if pb.parent is None else (pb.parent.matrix @ (pb.parent.bone.matrix_local.inverted() @ pb.bone.matrix_local)).translation
        M = (Mi.to_3x3() @ R3).to_4x4(); M.translation = h; pb.matrix = M; upd()

    # —— contact ——
    def close_finger(self, f, col, start=None, mcp_max=88, pip_max=105, dip_max=72, lead=.15, k=2 / 3, press=False, path=None, off=SKIN_OFF):
        """proximal first: (P) out of the object if it starts inside, (A) MCP leading with PIP following at `lead` - or with
        path = (mcp, pip, dip) all joints together toward that wrap pose - (B) PIP with DIP = k PIP until the far phalanges
        touch, (C) DIP alone inside its band"""
        s = dict(start or self.state[f]); m, p, d, ab, ro = s["mcp"], s["pip"], s["dip"], s.get("abd", 0), s.get("rot", 0)
        bones = [f"{f}_0{j}" for j in (1, 2, 3)]; far = [bones[1] + "*", bones[2]]; ph = ""
        def g(m_, p_, d_, sub=bones):
            self.set_finger(f, m_, p_, d_, ab, ro, press); upd(); return self.gap(col, sub)
        if g(m, p, d) < off * .5:
            lo, hi = 0.0, 1.0
            for _ in range(13):
                t = (lo + hi) / 2
                if g(m - t * (m + 5), p * (1 - t), d * (1 - t)) < off * .5: lo = t
                else: hi = t
            m, p, d = m - hi * (m + 5), p * (1 - hi), d * (1 - hi); ph += "P"
        A = ((lambda t: (m + t * (path[0] - m), p + t * (path[1] - p), d + t * (path[2] - d))) if path else
             (lambda t: (m + t * (mcp_max - m), p + lead * t * max(0, 100 - p), d + lead * t * max(0, 100 - p) * k)))
        t, hit = _bracket(lambda t: g(*A(t)), 0.0, 1.0, off); m, p, d = A(t); ph += "A" if hit else "a"
        if pip_max > p and g(m, p, d, far) > off * 1.6:
            t, hit = _bracket(lambda t: g(m, p + t * (pip_max - p), max(d, (p + t * (pip_max - p)) * k), far), 0.0, 1.0, off)
            p += t * (pip_max - p); d = max(d, p * k); ph += "B" if hit else "b"
        dm = min(dip_max, dip_band(p)[1] - COUPLE_TOL * .5)
        if dm > d and g(m, p, d, bones[2:]) > off * 1.6:
            t, hit = _bracket(lambda t: g(m, p, d + t * (dm - d), bones[2:]), 0.0, 1.0, off); d += t * (dm - d); ph += "C" if hit else "c"
        gp = g(m, p, d)
        return {"phase": ph, "gap_mm": round(gp * 1000, 2), "angles": [round(self.state[f][x], 1) for x in ("mcp", "pip", "dip")]}

    def oppose(self, target, normal, col=None, starts=None, prior=None, w_n=12.0, avoid=None, iters=30, t=.6):
        """thumb by damped least squares over (aa, fe, roll, MCP, IP), clamped every step: pulp point -> target (mm), pulp
        facing -normal (normal = the object's outward surface normal there), weak prior, soft barrier before the CMC stops,
        thumb skin kept out of the object and its capsules out of the `avoid` fingers. Fixed starts, fixed iterations."""
        pr = {k: (v if isinstance(v, (tuple, list)) else (v, .04)) for k, v in (prior or {"t_mcp": 15, "t_ip": 18}).items()}
        avoid = [f for f in (self.fingers if avoid is None else avoid) if f in self.fingers]; lim = [LIMITS[k] for k in TK]; best = None
        for st in starts or THUMB_STARTS:
            x = np.array([st[k] for k in TK], float)
            def res(x):
                self.set_thumb(*x); upd(); x[:] = [self.state["thumb"][k] for k in TK]; p, pad = self.pad_point("thumb", t)
                e = list((target - p) * 1000) + list((-normal - pad) * w_n) + [pr[k][1] * (pr[k][0] - x[i]) for i, k in enumerate(TK) if k in pr]
                e += [.5 * (max(0, v - lh[1] + 6) + max(0, lh[0] + 6 - v)) for v, lh in zip(x[:3], lim[:3])]
                if col is not None: e.append(8000 * max(0.0, SKIN_OFF * .9 - self.gap(col, ["thumb_01", "thumb_02", "thumb_03"])))
                return np.array(e + [8000 * max(0.0, .001 - self.clearance("thumb", [o])) for o in avoid])   # 1 mm clear: the trace closes after
            x, c = _dls(res, x, lim, iters)
            if best is None or c < best[0]: best = (c, x.copy())
        self.set_thumb(*best[1]); upd(); p, pad = self.pad_point("thumb", t)
        return {"res_mm": round((p - target).length * 1000, 2), "align": round(-pad.dot(normal), 3)}

    def close_thumb(self, col, span=(20, 18), off=SKIN_OFF):
        """final trace: MCP + IP open until the thumb skin clears the object to the offset, or flex until it touches it -
        or until it would pass into a finger"""
        s = dict(self.state["thumb"])
        def g(t, fingers):
            self.set_thumb(s["t_aa"], s["t_fe"], s["t_roll"], s["t_mcp"] + t * span[0], s["t_ip"] + t * span[1]); upd()
            return min(self.gap(col, ["thumb_02", "thumb_03"]), self.clearance("thumb", self.fingers) + OVERLAP_TOL + off if fingers else 1)
        opening = g(0, False) <= off; lo, hi = (-1.0, 0.0) if opening else (0.0, 1.0)
        if not opening and g(1, True) > off: return
        for _ in range(12):
            m = (lo + hi) / 2
            if g(m, not opening) <= off: hi = m
            else: lo = m
        g(lo, False)

    def place_seq(self, order, angles, col=None, placed=(), clear=.0002, obj_gap=FREE_GAP + .0001, s_min=.45):
        """non-holding fingers one by one, each at its angles scaled down (fixed scan) and spread (0/2/4 deg) until it
        clears the fingers already placed and the object"""
        done = list(placed)
        for f in (x for x in order if x in self.fingers):
            m, p, d = angles[f]; a0 = 0.0; sg = 1 if f in ("ring", "pinky") else -1; best = None
            for i in range(13):
                s = 1 - (1 - s_min) * i / 12
                for da in (0, 2, 4):
                    self.set_finger(f, m * s, p * s, d * s, a0 + sg * da); upd()
                    sc = min((self.clearance(f, done) if done else 1) - clear, (self.gap(col, [f"{f}_0{j}" for j in (1, 2, 3)]) if col else 1) - obj_gap)
                    if best is None or sc > best[0] + 1e-6: best = (sc, s, a0 + sg * da)
                    if sc >= 0: break
                if best[0] >= 0: break
            self.set_finger(f, m * best[1], p * best[1], d * best[1], best[2]); upd(); done.append(f)

    def close_on(self, objs, fingers=None, thumb=True, thumb_target=None):
        """close the given fingers (default all) on convex objects, then the thumb onto the nearest surface (or thumb_target)"""
        col = Collider(objs); fingers = self.fingers if fingers is None else fingers
        for f in fingers: self.close_finger(f, col)
        if thumb:
            p, _ = self.pad_point("thumb"); loc, nrm = (thumb_target or col.nearest(p)); self.oppose(loc + nrm * SKIN_OFF, nrm, col); self.close_thumb(col)
        return grasp(objs, col, load=tuple(fingers) + (("thumb",) if thumb else ()))


def detect(rig):
    """the BONEMAPS naming a rig's left hand uses (None = no finger bones)"""
    return next((k for k, v in BONEMAPS.items() if v[3].format(d="thumb", r="thumb", j=1, S="L", s="l") in rig.data.bones), None)


def grasp(objs=(), col=None, **kw):
    g = {"objs": list(objs), "col": col, "load": (), "free": (), "opp": None, "cascade": (), "press": ()}; g.update(kw); return g


def make_obj(name, kind, c, R, dims, color=(.85, .62, .3, 1)):
    """box (dims = sizes) | rod (radius, length along R's 3rd axis) | ball (radius), at c in frame R (3x3); replaces `name`"""
    bm = bmesh.new()
    if kind == "box": bmesh.ops.create_cube(bm, size=1.0); bmesh.ops.scale(bm, vec=dims, verts=bm.verts)
    elif kind == "rod": bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=dims[0], radius2=dims[0], depth=dims[1])
    else: bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=dims[0])
    if name in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[name])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = kind != "box"
    mt = bpy.data.materials.get(name) or bpy.data.materials.new(name); mt.diffuse_color = color; me.materials.append(mt)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.matrix_world = Matrix.Translation(c) @ R.to_4x4(); upd(); return o


def _frame(u, w):
    """3x3 with columns u, w x u, w (w normalised, u made perpendicular)"""
    w = w.normalized(); u = perp(u, w); return Matrix((u, w.cross(u), w)).transposed()


def _rest_on(h, size, thumb_settle, casc, abd, ext=1.0, press=False):
    """shared by rest / flat / press: a slab on the palm side, fingers traced onto it, thumb settled beside"""
    for f in h.fingers: h.set_finger(f, *casc[f], abd=abd.get(f, 0), press=press)
    h.set_thumb(*thumb_settle); upd()
    W, fw, n, rad = h.frame(); P, _ = h.skin_np()   # the slab meets the palm; fingers that start inside it open (P), then trace
    low = float(((P[np.concatenate([h.vidx["hand"], h.vidx["thumb_01"]])] - np.array(W)) @ np.array(n)).max()); face = W + n * (low + SKIN_OFF)
    o = make_obj(h.obj, "box", face + n * size / 2 + fw * .5 * h.pl * ext, _frame(fw, n), (3.2 * h.pl * ext, 2.4 * h.pl * ext, size))
    col = Collider([o]); rep = {}
    for f in h.fingers:
        s = h.state[f]; rep[f] = h.close_finger(f, col, mcp_max=s["mcp"] + 22, pip_max=s["pip"] + 26, dip_max=s["dip"] + 18, lead=.6, press=press)
    p, _ = h.pad_point("thumb"); h.oppose(p - n * ((p - face).dot(n) - SKIN_OFF), -n, col, w_n=3.0, prior={"t_mcp": (12, .25), "t_ip": (10, .35)},
                                          starts=[dict(zip(TK, thumb_settle))], avoid=h.fingers[:1]); h.close_thumb(col)
    s = dict(h.state["thumb"]); tb = ["thumb_01", "thumb_02", "thumb_03"]
    def g_aa(t):   # still in the slab with MCP/IP open: palmar abduction is what pushes the thumb into it, so back it off
        h.set_thumb(s["t_aa"] * (1 - t), s["t_fe"], s["t_roll"], s["t_mcp"], s["t_ip"]); upd(); return -h.gap(col, tb)
    g_aa(_bracket(g_aa, 0.0, 1.0, -SKIN_OFF)[0])
    return grasp([o], col, load=h.fingers, press=h.fingers if press else (), cascade=h.fingers if not press else (), rep=rep)


def rest(h, size=None):
    """resting on a table: palm down, mild cascade (index least), pads traced onto the surface"""
    return _rest_on(h, size or .2 * h.pl, (h.rest["thumb"]["t_aa"] * .6, -5, 0, 10, 10),
                    {"index": (10, 14, 8), "middle": (13, 18, 11), "ring": (16, 24, 15), "pinky": (20, 30, 19)}, {"index": 1, "ring": 1, "pinky": 3})


def press(h, size=None):
    """palm pressed flat on a surface: fingers straight and spread, the pads flattened by the pressure"""
    g = _rest_on(h, size or .2 * h.pl, (h.rest["thumb"]["t_aa"] * .5, -8, 0, 5, 0),
                 {f: (-4, 4, 0) for f in FINGERS}, {"index": 8, "ring": 5, "pinky": 10}, press=True)
    g["load"] = g["load"] + ("palm",); return g


def flat(h, size=None):
    """flat hand holding a plate / envelope lying on the palm, thumb alongside"""
    return _rest_on(h, size or .03 * h.pl, (4, -6, 0, 8, 8),
                    {f: (-4 + i, 4 + 2 * i, 2 + i) for i, f in enumerate(FINGERS)}, {"index": 2, "ring": 1, "pinky": 3}, ext=.8)


def _thumb_over(h, ks, col=None, avoid=None):
    """thumb pad across the dorsum of the middle phalanges `ks` (fist / point)"""
    a = sum((h.head(k) for k in ks), Vector()) / len(ks); b = sum((h.tail(k) for k in ks), Vector()) / len(ks); y = (b - a).normalized()
    dor = -perp(h.pad_dir(ks[-1]), y); tg = a.lerp(b, .5) + dor * (h.radius[ks[-1]] * 1.15 + SKIN_OFF)
    return h.oppose(tg, dor, col, w_n=6.0, avoid=avoid, prior={"t_mcp": (20, .1), "t_ip": (15, .1), "t_aa": (30, .06)},
                    starts=[{"t_aa": 28, "t_fe": 32, "t_roll": 5, "t_mcp": 20, "t_ip": 12}, {"t_aa": 20, "t_fe": 40, "t_roll": 8, "t_mcp": 25, "t_ip": 18}])


def fist(h, size=None):
    """closed fist: fingers folded index -> little with clearance (ulnar most flexed), thumb across index + middle"""
    h.set_thumb(45, 0, 0, 0, 0)
    h.place_seq(h.fingers, {"index": (80, 96, 62), "middle": (83, 99, 64), "ring": (85, 101, 66), "pinky": (87, 103, 67)}, s_min=.8)
    rep = _thumb_over(h, [f + "_02" for f in h.fingers[:2]])
    return grasp(cascade=h.fingers, rep=rep)


def point(h, size=None):
    """pointing: index straight, the others folded ring first with clearance, thumb across the middle phalanx"""
    h.set_finger("index", 6, 8, 6); h.set_thumb(45, 0, 0, 0, 0)
    h.place_seq(("ring", "middle", "pinky"), {"middle": (80, 96, 62), "ring": (82, 98, 63), "pinky": (85, 100, 65)}, placed=("index",), s_min=.8)
    rep = _thumb_over(h, ["middle_02"], avoid=("index", "ring"))
    return grasp(cascade=h.fingers[1:], rep=rep)


def pinch(h, size=None):
    """pulp pinch on a thin card: index pulp (supinated a little) against the thumb pulp, others in a loose cascade"""
    t = size or max(.0012, .013 * h.pl); rest_ = [f for f in h.fingers if f != "index"]
    h.place_seq(rest_, {"middle": (28, 40, 24), "ring": (36, 50, 30), "pinky": (45, 60, 36)}, placed=("index",), s_min=.6)
    lim = [LIMITS["mcp"], LIMITS["pip"], LIMITS["abd"]["index"], LIMITS["rot"]["index"]] + [LIMITS[k] for k in TK]; gap = t + 2 * SKIN_OFF
    prior = {0: (45, .05), 1: (45, .08), 3: (8, .15), 7: (15, .3), 8: (15, .3)}; mg = .2 * (h.radius["index_03"] + h.radius["thumb_03"])
    def res(x):   # one solve for index (MCP, PIP, abd, rot; DIP = .62 PIP) + thumb: pulps a card apart, normals opposed
        h.set_finger("index", x[0], x[1], .62 * x[1], x[2], x[3]); h.set_thumb(*x[4:]); upd(); s_, t_ = h.state["index"], h.state["thumb"]
        x[:] = [s_["mcp"], s_["pip"], s_["abd"], s_["rot"]] + [t_[k] for k in TK]
        pi, ni = h.pad_point("index", *PULP["index"]); pt, nt = h.pad_point("thumb", *PULP["thumb"])
        e = list((pi + ni * gap - pt) * 1000) + list((nt + ni) * 22) + [w * (x[i] - v) for i, (v, w) in prior.items()]
        e += [.5 * (max(0, x[i] - lim[i][1] + 6) + max(0, lim[i][0] + 6 - x[i])) for i in (3, 4, 5, 6)]
        return np.array(e + [8000 * max(0.0, mg - min(h.clearance("thumb", ["index", "middle"]), h.clearance("index", ["middle"])))])
    best = min((_dls(res, np.array(st, float), lim, 40, 8.0) for st in ((60, 30, 5, 10, 50, 15, 5, 10, 10), (50, 40, 5, 10, 45, 25, 5, 15, 15), (70, 25, 0, 12, 50, 5, 10, 5, 5))),
               key=lambda r: r[1])
    res(best[0]); pi, ni = h.pad_point("index", *PULP["index"]); pt, nt = h.pad_point("thumb", *PULP["thumb"]); rep = {"pair_cost": round(best[1], 2)}
    cn = (ni - nt).normalized(); W, fw, n, rad = h.frame(); c = (pi + pt) / 2
    away = perp(c - (h.head("index_01") + h.head("thumb_02")) / 2, cn)
    o = make_obj(h.obj, "box", c + away * .36 * h.pl, _frame(away, cn), (.9 * h.pl, .55 * h.pl, t)); col = Collider([o])
    h.close_finger("index", col, mcp_max=h.state["index"]["mcp"] + 3, pip_max=h.state["index"]["pip"] + 3, dip_max=h.state["index"]["dip"] + 3, k=.62)
    h.close_thumb(col, span=(5, 5)); h.place_seq(rest_, {f: tuple(h.state[f][x] for x in ("mcp", "pip", "dip")) for f in rest_}, col, placed=("index", "thumb"), s_min=.5)
    return grasp([o], col, load=("index", "thumb"), free=tuple(rest_), opp=("thumb", "index"), rep=rep)


def lateral(h, size=None):
    """key pinch: the key flat on the radial side of the index middle phalanx, the thumb pulp pressing it"""
    t = size or .02 * h.pl; h.set_finger("index", 50, 70, 35); upd()
    h.place_seq(h.fingers[1:], {"middle": (62, 84, 50), "ring": (70, 90, 56), "pinky": (78, 96, 60)}, placed=("index",))
    W, fw, n, rad = h.frame(); a, b = h.head("index_02"), h.tail("index_02"); y = (b - a).normalized(); rn = perp(rad, y)
    P, _ = h.skin_np(); Q = P[h.vidx["index_02"]]; mid = a.lerp(b, .45); face = mid + rn * (float((Q @ np.array(rn)).max()) - mid.dot(rn) + SKIN_OFF)
    u = perp(y * .8 - n * .2 + fw * .3, rn)
    o = make_obj(h.obj, "box", face + rn * t / 2 + u * .17 * h.pl, _frame(u, rn), (.55 * h.pl, .23 * h.pl, t)); col = Collider([o])
    rep = h.oppose(face + rn * (t + SKIN_OFF) + u * .04 * h.pl, rn, col, avoid=h.fingers[1:2],
                   starts=[{"t_aa": 15, "t_fe": 10, "t_roll": 0, "t_mcp": 20, "t_ip": 15}, {"t_aa": 25, "t_fe": 20, "t_roll": 5, "t_mcp": 25, "t_ip": 20}])
    h.close_thumb(col); h.close_finger("index", col, mcp_max=52, pip_max=72, dip_max=40)
    return grasp([o], col, load=("index", "thumb"), cascade=h.fingers[1:], rep=rep)


WRAP_ABD = {"index": -2.0, "middle": 0.0, "ring": 2.0, "pinky": 4.0}


WRAP = {"index": (55, 78), "middle": (60, 84), "ring": (65, 88), "pinky": (70, 92)}   # graded power wrap (MCP, PIP), DIP = .66 PIP


def fist_hole(h, ax, need, P, grid=19):
    """largest inscribed circle of the fist's hole for a rod along ax: on a fixed grid in the plane across ax, the point whose
    distance to the hand + finger skin is greatest among points enclosed by skin in >= 6 of 8 directions"""
    ids = np.concatenate([h.vidx["hand"]] + [h.vidx[f"{f}_0{j}"] for f in h.fingers for j in (1, 2, 3)]); Q = P[ids]
    W, fw, n, rad = h.frame(); K = sum((h.head(f + "_01") for f in h.fingers), Vector()) / len(h.fingers)
    e1 = perp(fw, ax); e2 = ax.cross(e1).normalized(); e2 = e2 if e2.dot(n) > 0 else -e2; A, E1, E2 = np.array(ax), np.array(e1), np.array(e2)
    best, sp, reach = (0.0, K + e2 * .3 * h.pl), .5 * h.pl, 1.6 * need + .06 * h.pl
    for i in range(grid):
        for j in range(grid):
            c = K + e1 * (-sp + 2 * sp * i / (grid - 1)) * .6 + e2 * (2 * sp * j / (grid - 1))
            D = Q - np.array(c); D -= np.outer(D @ A, A); dist = np.sqrt((D * D).sum(1)); near = dist < reach
            if near.sum() < 8: continue
            if len(set((((np.arctan2(D[near] @ E2, D[near] @ E1) + math.pi) / (2 * math.pi) * 8).astype(int) % 8).tolist())) < 6: continue
            if dist.min() > best[0] + 1e-9: best = (float(dist.min()), c)
    return best, e2


def cylinder(h, size=None, tilt=20.0, length=None):
    """power grip on a rod of radius `size`, solved hand-first: the graded wrap (MCP and PIP rising index -> little, DIP .66
    PIP) opens in 4 % steps until the rod fits its hole (axis along the distal palm crease, radial end distal by `tilt`), the
    rod settles toward the palm, every finger re-opens 12 % and closes along its wrap path to contact, the thumb closes
    round the far side beside the index"""
    r = size or .16 * h.pl; L = length or 2.2 * h.pl; h.set_thumb(50, -10, 0, 0, 0); need = r + SKIN_OFF
    W, fw, n, rad = h.frame(); ax0 = (rad * math.cos(tilt * D2R) + fw * math.sin(tilt * D2R)).normalized(); best = None
    ids = np.concatenate([h.vidx["hand"]] + [h.vidx[f"{f}_0{j}"] for f in h.fingers for j in (1, 2, 3)])
    for ph in (0.0, -10.0, -20.0, -30.0):   # out of the palm plane: the ulnar end deeper, for the short little finger
        ax = (ax0 * math.cos(ph * D2R) - n * math.sin(ph * D2R)).normalized(); A = np.array(ax)
        for i in range(10):
            s = 1 - .04 * i
            for f in h.fingers: h.set_finger(f, WRAP[f][0] * s, WRAP[f][1] * s, WRAP[f][1] * s * .66, WRAP_ABD[f])
            upd(); P, _ = h.skin_np(); (hole, c), e2 = fist_hole(h, ax, need, P)
            if hole >= need + .0005: break
        Q = P[ids]; lo, hi = 0.0, .3 * h.pl
        def clr(cc):
            D = Q - np.array(cc); D -= np.outer(D @ A, A); return float(np.sqrt((D * D).sum(1)).min()) - r
        for _ in range(14):   # settle toward the palm until something is at the offset
            m = (lo + hi) / 2
            if clr(c - e2 * m) > SKIN_OFF + .0002: lo = m
            else: hi = m
        c = c - e2 * lo; K = h.head(h.fingers[0] + "_01")
        top = c + ax * ((K - c).dot(ax) + .35 * h.pl); o = make_obj(h.obj, "rod", top - ax * L / 2, _frame(fw, ax), (r, L)); col = Collider([o])
        for f in h.fingers:
            w = (WRAP[f][0] * s, WRAP[f][1] * s, WRAP[f][1] * s * .66)
            h.close_finger(f, col, start=dict(zip(("mcp", "pip", "dip"), (x * .88 for x in w)), abd=WRAP_ABD[f]), k=.66,
                           path=tuple(x * 1.35 for x in w), pip_max=min(105, w[1] * 1.5))
        tot = [h.state[f]["mcp"] + h.state[f]["pip"] for f in h.fingers]; brk = max(a_ - b_ for a_, b_ in zip(tot, tot[1:]))
        miss = sum(h.gap(col, [f"{f}_0{j}" for j in (1, 2, 3)]) > CONTACT_TOL for f in h.fingers)
        key = (miss, brk > CASCADE_TOL - 1, brk)
        if best is None or key < best[0]: best = (key, ph, s, top, ax, c, {f: dict(h.state[f]) for f in h.fingers})
        if key[:2] == (0, False): break
    last = ph; key, ph, s, top, ax, c, st = best
    if ph != last:   # rebuild the winning seat
        o = make_obj(h.obj, "rod", top - ax * L / 2, _frame(fw, ax), (r, L)); col = Collider([o])
        for f in h.fingers: h.set_finger(f, *(st[f][x] for x in ("mcp", "pip", "dip", "abd", "rot")))
        upd()
    rep = {"wrap_scale": round(s, 2), "out_of_plane": ph}
    out = (n * .8 - fw * .45 + rad * .2).normalized(); cp = c + ax * ((K - c).dot(ax) + .12 * h.pl); tg = cp + out * (r + SKIN_OFF)
    rep["thumb"] = h.oppose(tg, out, col, avoid=h.fingers[:2], prior={"t_aa": (38, .12), "t_fe": (22, .12), "t_mcp": (18, .12), "t_ip": (22, .12)},
                            starts=[{"t_aa": 36, "t_fe": -6, "t_roll": 10, "t_mcp": 14, "t_ip": 35}, {"t_aa": 38, "t_fe": 22, "t_roll": 3, "t_mcp": 18, "t_ip": 20},
                                    {"t_aa": 50, "t_fe": 15, "t_roll": 5, "t_mcp": 10, "t_ip": 20}])
    h.close_thumb(col)
    return grasp([o], col, load=h.fingers + ("thumb",), cascade=h.fingers, rep=rep)


def cup(h, size=None):
    """a ball held in the cupped palm: fingers curl onto it in a graded cascade, the thumb against its radial side"""
    r = size or .38 * h.pl
    for f in h.fingers: h.set_finger(f, *CASCADE[f], abd=WRAP_ABD[f])
    h.set_thumb(45, -5, 0, 5, 5); upd()
    W, fw, n, rad = h.frame(); P, _ = h.skin_np(); Q = P[h.vidx["hand"]]; c0 = W + fw * .6 * h.pl
    c = c0 + n * (float(((Q - np.array(c0)) @ np.array(n)).max()) + SKIN_OFF + r)
    o = make_obj(h.obj, "ball", c, Matrix.Identity(3), (r,)); col = Collider([o])
    rep = {f: h.close_finger(f, col, mcp_max=75, pip_max=85) for f in h.fingers}
    tn = (rad * .9 + n * .2 + fw * .1).normalized()
    rep["thumb"] = h.oppose(c + tn * (r + SKIN_OFF), tn, col, avoid=h.fingers[:1], w_n=6.0); h.close_thumb(col)
    return grasp([o], col, load=h.fingers + ("thumb",), cascade=h.fingers, rep=rep)


def tripod(h, size=None):
    """pen grip: the shaft runs from the radial side of the tucked middle's distal phalanx over the first web; the index
    closes onto it from above with its pad, the middle under it, the thumb pulp from the radial side; ring and little tucked"""
    r = size or .045 * h.pl; h.set_thumb(45, 0, 0, 0, 0)
    h.set_finger("middle", 40, 52, 35, abd=4); upd(); W, fw, n, rad = h.frame(); k = "middle_03"
    T = h.head(k).lerp(h.tail(k), .5) + perp(rad, h.ydir(k)) * .8 * (h.radius[k] + r)    # the shaft rests on the middle's radial side
    Bp = h.head("index_01") - fw * .25 * h.pl + (rad - n * .2).normalized() * 1.2 * (h.radius["index_01"] + r)   # and in the first web
    ax = (Bp - T).normalized(); L = 1.6 * h.pl
    h.set_finger("index", 0, 0, 0, rot=6); h.set_finger("middle", 25, 35, 23, abd=4)
    h.place_seq(("ring", "pinky"), {"ring": (62, 84, 52), "pinky": (70, 92, 57)}, placed=("index", "middle"))
    o = make_obj(h.obj, "rod", T + ax * (L / 2 - .3 * h.pl), _frame(fw, ax), (r, L)); col = Collider([o])
    rep = {"middle": h.close_finger("middle", col, mcp_max=80, lead=.6), "index": h.close_finger("index", col, mcp_max=70, lead=.4)}
    pi, _ = h.pad_point("index"); c = T + ax * ((pi - T).dot(ax) + .05 * h.pl); tn = perp(rad * .4 + n, ax)   # palmar side, behind the index pad
    rep["thumb"] = h.oppose(c + tn * (r + SKIN_OFF), tn, col, avoid=("index", "middle")); h.close_thumb(col)
    return grasp([o], col, load=("thumb", "index", "middle"), rep=rep)


PRESETS = {"rest": rest, "flat": flat, "point": point, "fist": fist, "pinch": pinch, "tripod": tripod, "lateral": lateral, "key": lateral,
           "cylinder": cylinder, "power": cylinder, "cup": cup, "press": press}


def validate(h, g=None):
    """read the pose back from the bones and check it: {ok, fails[], num{}}. g = a preset/close_on result (object checks)"""
    g = g or grasp(); fails, num = [], {}; ang = h.measure(); P, _ = h.skin_np(); col = g["col"]
    pressed = set(g["press"]) | ({f for f in h.fingers if h.gap(col, [f + "_03"], P) <= CONTACT_TOL} if col else set())
    for f in h.fingers:
        a = ang[f]; T = ANG_TOL
        for k in ("mcp", "pip"):
            if not LIMITS[k][0] - T <= a[k] <= LIMITS[k][1] + T: fails.append(f"{f} {k.upper()} {a[k]:.1f} outside {LIMITS[k]}")
        lo, hi = dip_band(a["pip"], f in pressed)
        if a["pip"] < 10 - T and a["dip"] > 20 + T: fails.append(f"{f} DIP {a['dip']:.0f} hooked on a straight PIP {a['pip']:.0f}")
        elif not lo - T <= a["dip"] <= hi + T: fails.append(f"{f} DIP {a['dip']:.0f} not coupled to PIP {a['pip']:.0f} (want {lo:.0f}..{hi:.0f})")
        al = abd_lim(f, a["mcp"])
        if not al[0] - T <= a["abd"] <= al[1] + T: fails.append(f"{f} abduction {a['abd']:.1f} outside {al[0]:.0f}..{al[1]:.0f} at MCP {a['mcp']:.0f}")
        if not LIMITS["rot"][f][0] - T <= a["rot"] <= LIMITS["rot"][f][1] + T: fails.append(f"{f} MCP rotation {a['rot']:.1f} outside {LIMITS['rot'][f]}")
        if max(a["off2"], a["off3"]) > TWIST_TOL: fails.append(f"{f} phalanx twisted / side-bent {max(a['off2'], a['off3']):.1f} deg")
    t = ang["thumb"]
    for k in TK:
        if not LIMITS[k][0] - ANG_TOL <= t[k] <= LIMITS[k][1] + ANG_TOL: fails.append(f"thumb {k[2:]} {t[k]:.1f} outside {LIMITS[k]}")
    if max(t["off2"], t["off3"]) > TWIST_TOL: fails.append(f"thumb phalanx twisted {max(t['off2'], t['off3']):.1f} deg")
    if g["cascade"]:
        tot = [ang[f]["mcp"] + ang[f]["pip"] for f in g["cascade"]]; num["cascade"] = [round(x) for x in tot]
        for i in range(len(tot) - 1):
            if tot[i + 1] < tot[i] - CASCADE_TOL: fails.append(f"cascade breaks: {g['cascade'][i + 1]} MCP+PIP {tot[i + 1]:.0f} < {g['cascade'][i]} {tot[i]:.0f}")
    if h.ik.get("wrist_err_mm", 0) > 2: fails.append(f"wrist {h.ik['wrist_err_mm']} mm off its target (out of reach)")
    if h.ik.get("orient_err", 0) > 3: fails.append(f"hand orientation {h.ik['orient_err']} deg off (forearm / wrist limits)")
    if col:
        gaps = {d: h.gap(col, [f"{d}_0{j}" for j in (1, 2, 3)], P) for d in h.digits}; gaps["palm"] = h.gap(col, ["hand"], P)
        num["gap_mm"] = {d: round(v * 1000, 2) for d, v in gaps.items()}
        fails += [f"{d} penetrates the object {-v * 1000:.1f} mm" for d, v in gaps.items() if v < -PEN_TOL]
        fails += [f"load {d} not touching (gap {gaps[d] * 1000:.1f} mm)" for d in g["load"] if gaps[d] > CONTACT_TOL]
        fails += [f"relaxed {d} rests on the object (gap {gaps[d] * 1000:.1f} mm)" for d in g["free"] if gaps[d] < FREE_GAP]
    if g["opp"]:
        (pa, na), (pb, nb) = (h.pad_point(d, *PULP.get(d, PULP["index"])) for d in g["opp"]); num["opposition"] = round(na.dot(nb), 3)
        if na.dot(nb) > -OPP_COS: fails.append(f"{g['opp'][0]} pulp not opposing the {g['opp'][1]} pulp (n.n {na.dot(nb):+.2f}, want < -{OPP_COS:.2f})")
    for i, a in enumerate(h.digits):
        for b in h.digits[i + 1:]:
            c = h.clearance(a, [b])
            if c < -OVERLAP_TOL: fails.append(f"{a} through {b} {-c * 1000:.2f} mm")
    num["angles"] = {d: {k: round(v, 1) for k, v in ang[d].items() if not k.startswith("off")} for d in ang}; num["ik"] = dict(h.ik)
    return {"ok": not fails, "fails": fails, "num": num}

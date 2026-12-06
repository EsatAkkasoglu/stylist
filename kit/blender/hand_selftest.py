"""Self-test of hand_pose.py on blockouts with fingers: round trip, ROM fuzz, fist convergence, mirrored hands, a deterministic cylinder grip, negative cases.

  python hand_selftest.py [work_dir]      # builds 5- and 4-finger blockouts headless, tests them; exit 0 = pass
"""
import json, math, random, sys, tempfile
from pathlib import Path


def host(work=None):
    sys.path.insert(0, str(Path(__file__).parent))
    from mesh_export import run_blender
    import character_blockout as CB
    w = Path(work or tempfile.mkdtemp(prefix="hand_selftest_")); w.mkdir(parents=True, exist_ok=True); ok = True
    for nf in (5, 4):
        spec, blend, res = w / f"spec{nf}.json", w / f"hand{nf}.blend", w / f"hand_selftest_{nf}.json"
        spec.write_text(json.dumps({"name": f"hand{nf}", "heads": 6.5, "fingers": nf}))
        res.unlink(missing_ok=True)
        if CB.host(spec, blend): return 1
        run_blender(__file__, blend, res, show=("HAND", "Error", "Traceback", "  File"))
        r = json.loads(res.read_text("utf8")) if res.exists() else {"pass": False}
        print(f"{nf} fingers: {'PASS' if r['pass'] else 'FAIL'}"); ok &= r["pass"]
    return 0 if ok else 1


# ------------------------------------------------------------------ inside Blender
def inside(blend, out):
    import bpy
    sys.path.insert(0, str(Path(__file__).parent))
    import hand_pose as HP
    bpy.ops.wm.open_mainfile(filepath=blend)
    rig = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    R = {}
    def put(name, passed, **kw):
        R[name] = {"pass": bool(passed), **kw}; print("HAND", "PASS" if passed else "FAIL", name, json.dumps(kw, default=str)[:400])
    h = HP.Hand(rig, "L"); F = h.fingers

    # 1. round trip: angles written -> read back from the bones
    h.place_front(); err = 0.0
    for c in [(0, 0, 0, 0, 0), (45, 60, 40, 0, 5), (80, 100, 65, 2, 0), (-8, 5, 3, -10, -5), (30, 20, 12, 12, 8), (88, 108, 78, 3, 20)]:
        for f in F: h.set_finger(f, *c[:4], rot=c[4] if f == "index" else 0)
        HP.upd(); m = h.measure()
        err = max(err, *(abs(m[f][k] - h.state[f][k]) for f in F for k in ("mcp", "pip", "dip", "abd", "rot")))
    errt = 0.0
    for c in [(0, 0, 0, 0, 0), (40, 20, 5, 15, 18), (54, 49, 14, 59, 79), (10, -20, -9, 5, -4), (30, 10, 0, 30, 30)]:
        h.set_thumb(*c); HP.upd(); m = h.measure()["thumb"]; errt = max(errt, *(abs(m[k] - h.state["thumb"][k]) for k in HP.TK))
    put("round trip", err < .1 and errt < .1, fingers_deg=round(err, 4), thumb_deg=round(errt, 4))

    # 2. ROM fuzz: wild requests, measured back from the bones
    rnd = random.Random(7); bad = []; T = HP.ANG_TOL
    for i in range(200):
        f = rnd.choice(F)
        h.set_finger(f, rnd.uniform(-60, 160), rnd.uniform(-60, 180), rnd.uniform(-60, 150), rnd.uniform(-50, 50), rnd.uniform(-60, 60))
        h.set_thumb(*(rnd.uniform(-60, 120) for _ in range(5))); HP.upd(); m = h.measure(); a, t = m[f], m["thumb"]
        lo, hi = HP.dip_band(a["pip"]); al = HP.abd_lim(f, a["mcp"])
        ok = (HP.LIMITS["mcp"][0] - T <= a["mcp"] <= HP.LIMITS["mcp"][1] + T and -T <= a["pip"] <= 110 + T and lo - T <= a["dip"] <= hi + T
              and al[0] - T <= a["abd"] <= al[1] + T and HP.LIMITS["rot"][f][0] - T <= a["rot"] <= HP.LIMITS["rot"][f][1] + T
              and all(HP.LIMITS[k][0] - T <= t[k] <= HP.LIMITS[k][1] + T for k in HP.TK))
        if not ok: bad.append({k: round(v, 1) for k, v in a.items()})
    put("ROM fuzz 200", not bad, out_of_limits=len(bad), examples=bad[:2])

    # 3. fist: converges with oblique hinges (tips gather), passes validate; the mirrored hand reads the same angles
    def fist_spread(hh):
        hh.place_front(); g = HP.fist(hh); v = HP.validate(hh, g); W, fw, n, rad = hh.frame()
        tips = [hh.tail(f + "_03") for f in hh.fingers]
        return round(((tips[0] - tips[-1]).dot(rad)) * 1000, 1), v
    obl = dict(HP.OBLIQUE)
    for k in HP.OBLIQUE: HP.OBLIQUE[k] = 0.0
    par, _ = fist_spread(HP.Hand(rig, "L")); HP.OBLIQUE.update(obl)
    h = HP.Hand(rig, "L"); spread, v = fist_spread(h); angL = v["num"]["angles"]
    put("fist converges", spread < par and v["ok"], spread_mm_oblique=spread, spread_mm_parallel=par, fails=v["fails"])
    hr = HP.Hand(rig, "R"); _, vr = fist_spread(hr); angR = vr["num"]["angles"]
    diff = lambda ds: max((abs(angL[d][k] - angR[d][k]), f"{d} {k}") for d in ds for k in angL[d])
    (df, kf), (dt, kt) = diff(F), diff(["thumb"])
    put("mirrored fist (.R = .L)", df < 1.0 and dt < 1.0 and vr["ok"], fingers_deg=round(df, 2), thumb_deg=round(dt, 2), thumb_at=kt, fails=vr["fails"])
    hr.reset()

    # 4. determinism: a full cylinder grip (IK + BVH contact on the deformed skin + DLS thumb) solved twice
    def cyl():
        h.place_front(); g = HP.cylinder(h); v = HP.validate(h, g)
        return [tuple(round(x, 9) for x in pb.rotation_quaternion) + tuple(round(x, 9) for x in pb.location) for pb in rig.pose.bones], v
    q1, v1 = cyl(); q2, v2 = cyl()
    put("cylinder grip deterministic + valid", q1 == q2 and v1["ok"] and v1["num"] == v2["num"], fails=v1["fails"], gaps=v1["num"].get("gap_mm"),
        angles={d: v1["num"]["angles"][d] for d in ("index", "pinky", "thumb") if d in v1["num"]["angles"]})

    # 5. close_on on a prop of one's own (the rod of that grip, hand opened first)
    g = (h.place_front(), HP.cylinder(h))[1]
    for f in F: h.set_finger(f, 10, 10, 6, HP.WRAP_ABD[f])
    h.set_thumb(50, -10, 0, 0, 0); g2 = h.close_on(g["objs"]); v = HP.validate(h, g2)
    put("close_on (own prop)", v["ok"], fails=v["fails"], gaps=v["num"].get("gap_mm"))

    # 6. negative cases: from a passing pose, one broken rule each must fail validation with that rule
    def neg(name, expect, base, breakit):
        g = base(); v0 = HP.validate(h, g); breakit(g); HP.upd(); v = HP.validate(h, g); hit = [x for x in v["fails"] if expect in x]
        put(f"negative: {name}", v0["ok"] and hit, base_ok=v0["ok"], fired=hit[:1], fails=v["fails"][:3])
    fist_ = lambda: (h.place_front(), HP.fist(h))[1]
    neg("PIP 130", "PIP 130", fist_, lambda g: h.set_finger("middle", 80, 130, 75, clamp=False))
    neg("DIP uncoupled", "not coupled", fist_, lambda g: h.set_finger("index", 80, 96, 10, clamp=False))
    def sink(g):
        s = h.state["thumb"]; h.set_thumb(s["t_aa"], s["t_fe"], s["t_roll"], s["t_mcp"] + 25, s["t_ip"] + 40)
    neg("thumb through the rod", "thumb penetrates", lambda: (h.place_front(), HP.cylinder(h))[1], sink)
    h.release()
    ok = all(r["pass"] for r in R.values())
    Path(out).write_text(json.dumps({"pass": ok, "tests": R}, indent=1, default=str), "utf8")
    print("HAND SELFTEST", "PASS" if ok else "FAIL")


if __name__ == "__main__":
    if "bpy" in sys.modules:
        a = sys.argv[sys.argv.index("--") + 1:]
        inside(a[1], a[2])
    else:
        sys.exit(host(*sys.argv[1:2]))

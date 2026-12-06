// Anatomical hands for code films: clamped 3D skeleton, grip presets closed on contact, a validator and a non-plastic canvas renderer.
/**
 * kit/motion/hand.js — dependency-free ES module, deterministic (no randomness: same input → same pose and pixels).
 * Hand space: metres, RIGHT hand, wrist centre at the origin; x = radial (thumb side), y = distal (toward the fingers),
 * z = palmar (out of the palm). A left hand is the mirror image (side: "L"); colliders stay in the unmirrored hand space.
 *
 *   import * as H from "./tools/hand.js";
 *   const p = H.preset("tripod", { size: 0.008 });          // quill 8 mm thick: fingers closed on it, thumb opposed
 *   H.validate(p);                                          // → { ok: true, fails: [] }
 *   H.drawHand(ctx, p, { cam: { yaw: -30, pitch: 25 }, scale: 1800, x: 640, y: 420, at: p.collider.a, style: "painterly",
 *     palette: { skin: ["#5e3d30", "#86584a", "#b88a6c", "#d3a585", "#ecc9a8"], nail: "#e7c3ad", crease: "#5e3d30", sleeve: "#7a3222", cuff: "#8a3a28" },
 *     props: [{ at: p.collider.a, pts: [nib, top], draw: (g, pr, S) => {} }], propColors: ["#d8ccb0"] });
 *   // props join the hand's depth sort at `at` (split a long prop into pieces so it passes between fingers); pts widen the layer;
 *   // pr(handPoint) → [x, y, depth]; propColors keep their colours in the pixel style.
 *   H.joints(p, cam) → { wrist, thumb: [cmc, mcp, ip, tip], index: [mcp, pip, dip, tip], … } to drive a three.js mesh.
 * Manual poses: H.pose({ index: { mcp, pip, dip?, abd, rot }, …, thumb: { aa, fe, roll, mcp, ip }, k: 2/3 }) clamps to LIMITS,
 * narrows abduction with flexion and couples DIP = k·PIP. H.closeOn(pose, collider, digit, [["mcp", 90], ["pip", 110]]) closes a
 * digit proximal-first by bisection until its skin is ~0.75 mm off the collider (sphere | capsule | cylinder | box | plane | group).
 */
const FING = ["index", "middle", "ring", "pinky"], DIG = ["thumb", ...FING];
export const LIMITS = { mcp: [-10, 90], pip: [0, 110], dip: [0, 80], aa: [0, 55], fe: [-25, 50], roll: [-10, 15], tmcp: [0, 60], ip: [-5, 80],
  rollTotal: [-20, 35], abd: { index: [-15, 20], middle: [-12, 12], ring: [-12, 12], pinky: [-12, 15] },
  rot: { index: [-12, 24], middle: [-8, 14], ring: [-5, 8], pinky: [-5, 10] } };
export const K_DIP = [0.57, 0.77], COUPLE_TOL = 12;
export const OBLIQUE = { index: 2, middle: 4, ring: 7, pinky: 11 };                         // flexion axes tilt so a fist converges
export const CASCADE = { index: [15, 25], middle: [20, 30], ring: [25, 35], pinky: [30, 40] }; // relaxed fingers, little finger most flexed
export const PRESETS = ["rest", "flat", "point", "fist", "pulpPinch", "tripod", "lateral", "cylinder", "cup", "press"];
const PINCH_SIDE = 45, SKIN = 0.00075, PEN = 0.0005, TOUCH = 0.0012, PALM_T = 0.016, PALM_B = -0.010;
const HAND = { // metacarpal head (thumb: CMC), phalanx lengths, skin radius at MCP, PIP, DIP, tip (m, adult ~19 cm hand)
  index: { mc: [0.026, 0.092, 0.002], L: [0.040, 0.024, 0.016], R: [0.0094, 0.0083, 0.0071, 0.0060] },
  middle: { mc: [0.006, 0.097, 0.000], L: [0.045, 0.028, 0.017], R: [0.0096, 0.0085, 0.0073, 0.0061] },
  ring: { mc: [-0.012, 0.092, 0.002], L: [0.042, 0.027, 0.017], R: [0.0090, 0.0080, 0.0069, 0.0058] },
  pinky: { mc: [-0.028, 0.082, 0.006], L: [0.030, 0.017, 0.014], R: [0.0078, 0.0070, 0.0060, 0.0051] },
  thumb: { mc: [0.022, 0.030, 0.005], L: [0.043, 0.031, 0.021], R: [0.0110, 0.0104, 0.0094, 0.0082] } };
const PALM_XY = [[0.025, 0], [0.034, 0.03], [0.036, 0.062], [0.035, 0.088], [0.026, 0.1], [0.006, 0.104], [-0.012, 0.099], [-0.028, 0.089],
  [-0.038, 0.08], [-0.04, 0.045], [-0.034, 0.012], [-0.026, 0]];
const PALM_BOX = { type: "box", c: [-0.002, 0.052, (PALM_T + PALM_B) / 2], h: [0.036, 0.048, (PALM_T - PALM_B) / 2] };

// ———————————————— vectors ————————————————
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => mul(a, 1 / (len(a) || 1)), mix = (a, b, k) => add(a, mul(sub(b, a), k));
const lerpN = (a, b, t) => a + (b - a) * t;
const D2R = Math.PI / 180, clamp = (v, [lo, hi]) => Math.min(hi, Math.max(lo, v)), Z = [0, 0, 1];
const rot = (v, k, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return add(add(mul(v, c), mul(crs(k, v), s)), mul(k, dot(k, v) * (1 - c))); };
const rotF = (F, k, d) => ({ x: rot(F.x, k, d), y: rot(F.y, k, d), p: rot(F.p, k, d) });
const orth = (v, ax) => nrm(sub(v, mul(ax, dot(v, ax))));

// ———————————————— 1–2. skeleton and anatomy ————————————————
const SPREAD = { index: -1, middle: -1, ring: 1, pinky: 1 };   // + abduction = away from the middle finger axis
const TH0 = (() => { const m0 = [Math.sin(39 * D2R), Math.cos(39 * D2R), 0];  // thumb neutral: in the palm plane, 30° radial of the index metacarpal
  return { m0, aAA: nrm(crs(m0, Z)), aFE: rot(Z, m0, 3), p0: nrm(add(mul(Z, 0.55), mul(crs(Z, m0), 0.83))) }; })();
export function abdLimit(f, mcp) { const k = Math.max(0, 1 - Math.max(0, mcp) / 90), [lo, hi] = LIMITS.abd[f]; return [Math.min(-3, lo * k), Math.max(3, hi * k)]; }
const coupleDip = (pip, dip) => { const d = clamp(clamp(dip, [K_DIP[0] * pip - COUPLE_TOL, K_DIP[1] * pip + COUPLE_TOL]), LIMITS.dip); return pip < 10 ? Math.min(d, 20) : d; };

/** Any angle request → an anatomical pose (degrees). Missing fingers take the relaxed CASCADE; missing DIP = k·PIP. */
export function pose(spec = {}) {
  const k = clamp(spec.k ?? 2 / 3, K_DIP), P = { side: spec.side || "R", size: spec.size || 1, k, load: spec.load || [], collider: spec.collider || null, grip: spec.grip,
    fingers: spec.fingers ?? 1, palmW: spec.palmW ?? 1, taper: spec.taper ?? 1 };   // drawn proportions: finger length, palm breadth, fingertip taper (1 = adult anatomy)
  for (const f of FING) {
    const s = spec[f] || {}, mcp = clamp(s.mcp ?? CASCADE[f][0], LIMITS.mcp), pip = clamp(s.pip ?? CASCADE[f][1], LIMITS.pip);
    P[f] = { mcp, pip, dip: coupleDip(pip, s.dip ?? k * pip), abd: clamp(s.abd ?? 0, abdLimit(f, mcp)), rot: clamp(s.rot ?? 0, LIMITS.rot[f]) };
  }
  const t = spec.thumb || {};
  P.thumb = { aa: clamp(t.aa ?? 20, LIMITS.aa), fe: clamp(t.fe ?? 5, LIMITS.fe), roll: clamp(t.roll ?? 0, LIMITS.roll), mcp: clamp(t.mcp ?? 12, LIMITS.tmcp), ip: clamp(t.ip ?? 10, LIMITS.ip) };
  return P;
}
const clone = P => ({ ...P, ...Object.fromEntries(DIG.map(d => [d, { ...P[d] }])) });

/** One digit's chain: pts [base, joint, joint, tip], F = frame per segment {x: flexion axis, y: along bone, p: pulp}, r = skin radii. */
export function chain(P, d) {
  const D = HAND[d], s = P.size, a = P[d], pts = [], Fs = [], fl = d === "thumb" ? 1 - (1 - (P.fingers ?? 1)) * .5 : P.fingers ?? 1, pw = P.palmW ?? 1, mc = [D.mc[0] * pw, D.mc[1], D.mc[2]];
  let F, ang;
  if (d === "thumb") {   // two-hinge CMC: R_AA(α) · R_FE(β) · R_roll(γ), γ = 0.25(α+β) + δ (coupled pronation), axes 87° apart
    const { m0, aAA, aFE, p0 } = TH0, g = clamp(0.25 * (a.aa + a.fe) + a.roll, LIMITS.rollTotal);
    F = rotF(rotF(rotF({ y: m0, p: p0, x: crs(m0, p0) }, m0, -g), aFE, a.fe), aAA, a.aa);
    pts.push(add(mul(mc, s), mul(rot(m0, aAA, a.aa), 0.0046 * s))); ang = [0, a.mcp, a.ip];
  } else {               // metacarpal line from a virtual carpal point 70 mm proximal of the wrist (fan ≈ 18°)
    const y = nrm([mc[0], mc[1] + 0.07, 0]);
    F = rotF({ y, p: Z, x: crs(y, Z) }, Z, SPREAD[d] * a.abd); F = rotF(F, F.y, a.rot);
    pts.push(mul(mc, s)); ang = [a.mcp, a.pip, a.dip];
  }
  for (let j = 0; j < 3; j++) {
    if (ang[j]) F = rotF(F, d === "thumb" ? F.x : rot(F.x, F.y, OBLIQUE[d]), ang[j]);
    Fs.push(F); pts.push(add(pts[j], mul(F.y, D.L[j] * s * fl)));
  }
  const tp = P.taper ?? 1;
  return { pts, F: Fs, r: D.R.map((r, i) => r * s * (d === "thumb" ? 1 : lerpN(1, tp, i / 3)) * (d === "thumb" ? 1 : 1 + (pw - 1) * .5)) };
}
export const fk = P => Object.fromEntries(DIG.map(d => [d, chain(P, d)]));
const pulp = (c, k = 0.62, side = 0) => { const F = c.F[2], n = side ? rot(F.p, F.y, side) : F.p; return { p: add(mix(c.pts[2], c.pts[3], k), mul(n, c.r[2] + (c.r[3] - c.r[2]) * k)), n }; };

/** Joint positions (hand space, mirrored for "L"; camera space if cam is given), for driving your own mesh. */
export function joints(P, cam) {
  const H = fk(P), m = P.side === "L" ? -1 : 1, toC = cam ? camFn(cam) : v => v, T = v => toC([v[0] * m, v[1], v[2]]);
  return { wrist: T([0, 0, 0]), ...Object.fromEntries(DIG.map(d => [d, H[d].pts.map(T)])) };
}

// ———————————————— 4. colliders and closing on contact ————————————————
const segDist = (p, a, b) => { const ab = sub(b, a), t = clamp(dot(sub(p, a), ab) / (dot(ab, ab) || 1), [0, 1]); return len(sub(p, add(a, mul(ab, t)))); };
/** Signed distance (m, negative inside). Cylinder = flat-ended; box: { c, h: half sizes, axes?: [u, v, w] }; plane: { p, n out of the solid }. */
export function sdf(C, p) {
  switch (C.type) {
    case "sphere": return len(sub(p, C.c)) - C.r;
    case "capsule": return segDist(p, C.a, C.b) - C.r;
    case "cylinder": { const ax = sub(C.b, C.a), L = len(ax), u = mul(ax, 1 / L), q = sub(p, C.a), h = dot(q, u),
      dr = len(sub(q, mul(u, h))) - C.r, da = Math.abs(h - L / 2) - L / 2; return Math.hypot(Math.max(dr, 0), Math.max(da, 0)) + Math.min(Math.max(dr, da), 0); }
    case "box": { const q = sub(p, C.c), d = (C.axes || [[1, 0, 0], [0, 1, 0], Z]).map((a, i) => Math.abs(dot(q, a)) - C.h[i]);
      return Math.hypot(...d.map(v => Math.max(v, 0))) + Math.min(Math.max(...d), 0); }
    case "plane": return dot(sub(p, C.p), C.n);
    case "group": return Math.min(...C.items.map(c => sdf(c, p)));
  }
  return Infinity;
}
const segClear = (C, a, b, ra, rb) => { let m = Infinity; for (let i = 0; i <= 4; i++) m = Math.min(m, sdf(C, mix(a, b, i / 4)) - ra - (rb - ra) * i / 4); return m; };
const digClear = (C, c, from = 0) => { let m = Infinity; for (let j = from; j < 3; j++) m = Math.min(m, segClear(C, c.pts[j], c.pts[j + 1], c.r[j], c.r[j + 1])); return m; };
const FROM = { mcp: 0, pip: 1, aa: 0, fe: 0, ip: 2 };
function setJ(P, d, key, v) {
  const a = P[d];
  if (d === "thumb") a[key] = clamp(v, LIMITS[key === "mcp" ? "tmcp" : key]);
  else { a[key] = clamp(v, LIMITS[key]); if (key === "pip") a.dip = coupleDip(a.pip, P.k * a.pip); a.abd = clamp(a.abd, abdLimit(d, a.mcp)); }
}
/** Close `digit` stage by stage ([[joint, maxDeg], …], proximal first): coarse 2° scan, then 14 bisections; stops ~SKIN off C, never inside. */
export function closeOn(P, C, d, stages) {
  for (const [key, hi] of stages) {
    const from = d === "thumb" && key === "mcp" ? 1 : FROM[key], lo = P[d][key], g = th => (setJ(P, d, key, th), digClear(C, chain(P, d), from) - SKIN);
    if (hi <= lo || g(lo) < 0) { setJ(P, d, key, lo); continue; }
    let a = lo, b = null;
    for (let th = lo; th < hi && b === null;) { th = Math.min(th + 2, hi); if (g(th) < 0) b = th; else a = th; }
    if (b !== null) for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (g(m) < 0) b = m; else a = m; }
    setJ(P, d, key, a);
  }
  return P;
}
/** Thumb opposition: CMC α/β + MCP + IP put the thumb pulp on surface point T (outward normal nT), pulp facing −nT; fixed grid + pattern search, then closeOn. */
export function oppose(P, T, nT, C) {
  const t = P.thumb, goal = add(T, mul(nT, SKIN)), K = ["aa", "fe", "roll", "mcp", "ip"];
  const cost = () => { const c = chain(P, "thumb"), q = pulp(c, 0.7), e = sub(q.p, goal), cl = C ? Math.min(0, digClear(C, c) - SKIN) : 0;
    return dot(e, e) / 1e-4 + 2 * (1 + dot(q.n, nT)) + (cl / 0.002) ** 2 * 4; };
  let best = [Infinity];
  for (let aa = 0; aa <= 55; aa += 5) for (let fe = -25; fe <= 50; fe += 5) for (const roll of [-10, 2, 15]) for (let mcp = 0; mcp <= 60; mcp += 20) for (let ip = 0; ip <= 60; ip += 30) {
    Object.assign(t, { aa, fe, roll, mcp, ip }); const v = cost(); if (v < best[0]) best = [v, aa, fe, roll, mcp, ip];
  }
  let x = best.slice(1), v = best[0];
  for (let st = 2.5; st > 0.15; st /= 2) for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) for (const sg of [1, -1]) {
    const y = x.slice(); y[i] += sg * st; K.forEach((k, j) => setJ(P, "thumb", k, y[j])); const w = cost();
    if (w < v) { v = w; x = K.map(k => t[k]); }
  }
  K.forEach((k, j) => setJ(P, "thumb", k, x[j]));
  if (C) { setJ(P, "thumb", "mcp", t.mcp - 12); setJ(P, "thumb", "ip", t.ip - 8); closeOn(P, C, "thumb", [["mcp", t.mcp + 30], ["ip", t.ip + 30]]); }
  return P;
}
const digitCaps = (H, ds, from = 0, k = 1) => ({ type: "group", items: ds.flatMap(d => H[d].pts.slice(from, 3).map((a, j) => ({ type: "capsule", a, b: H[d].pts[j + from + 1], r: k * (H[d].r[j + from] + H[d].r[j + from + 1]) / 2 }))) });
const tuck = (P, fs) => fs.forEach(f => closeOn(P, PALM_BOX, f, [["pip", 110]]));   // curled fingers stop on the palm, not in it

// ———————————————— 3. grip presets ————————————————
/** Grip preset closed on its object. o.size = object diameter/thickness (m), o.hand = hand scale, o.side. Returns a pose with .collider, .load. */
export function preset(name, o = {}) {
  const base = { size: o.hand || 1, side: o.side, k: o.k, grip: name }, s = base.size, fist = (m, p) => Object.fromEntries(FING.map((f, i) => [f, { mcp: m[i], pip: p[i] }]));
  let P, C = null, load = [];
  switch (name) {
    case "rest": P = pose({ ...base, index: { ...c2(CASCADE.index), abd: 4 }, middle: { ...c2(CASCADE.middle), abd: 1 }, ring: { ...c2(CASCADE.ring), abd: 2 }, pinky: { ...c2(CASCADE.pinky), abd: 5 }, thumb: { aa: 22, fe: 2, mcp: 12, ip: 10 } }); break;
    case "flat": P = pose({ ...base, index: { mcp: 0, pip: 2, abd: 4 }, middle: { mcp: 0, pip: 2, abd: 1 }, ring: { mcp: 0, pip: 2, abd: 2 }, pinky: { mcp: 0, pip: 3, abd: 6 }, thumb: { aa: 8, fe: -8, mcp: 8, ip: 6 } }); break;
    case "fist": case "point": {
      P = pose({ ...base, ...fist([84, 87, 89, 90], [70, 70, 70, 70]), thumb: { aa: 45, fe: -10, mcp: 10, ip: 5 } });
      P.index.abd = 2; P.pinky.abd = -2;
      if (name === "point") Object.assign(P.index, { mcp: 4, pip: 4, dip: 2, abd: 2 });
      tuck(P, name === "point" ? ["middle", "ring", "pinky"] : FING);
      closeOn(P, digitCaps(fk(P), name === "point" ? ["middle", "ring"] : ["index", "middle"]), "thumb", [["fe", 50], ["mcp", 55], ["ip", 60]]); break;
    }
    case "pulpPinch": {   // coin / ring held between the radio-palmar index pulp and the thumb pulp
      const d = o.size || 0.024, t = 0.002 * s;
      P = pose({ ...base, index: { mcp: 35, pip: 45, dip: 25, abd: 8, rot: 20 }, middle: { mcp: 28, pip: 40 }, ring: { mcp: 36, pip: 50 }, pinky: { mcp: 45, pip: 60 } });
      const c = chain(P, "index"), q = pulp(c, 0.62, PINCH_SIDE), a = add(add(q.p, mul(q.n, SKIN + 0.0002)), mul(c.F[2].y, d * 0.3));
      C = { type: "cylinder", a, b: add(a, mul(q.n, t)), r: d / 2 }; load = ["thumb", "index"];
      oppose(P, add(q.p, mul(q.n, SKIN + 0.0002 + t)), q.n, C); break;
    }
    case "tripod": {      // pen / quill: index pulp on top, middle's radial side under it, thumb pulp from the radial side; ring + little tucked
      const r = (o.size || 0.008) / 2;
      P = pose({ ...base, index: { mcp: 5, pip: 10, rot: 4 }, middle: { mcp: 45, pip: 50, rot: 8 }, ring: { mcp: 62, pip: 70 }, pinky: { mcp: 70, pip: 70 } });
      const m = chain(P, "middle"), mid = mix(m.pts[2], m.pts[3], 0.5), A = add(add(mid, mul(m.F[2].x, m.r[2] + SKIN + 0.0003 + r)), mul(m.F[2].p, r * 0.4));
      const ic = chain(P, "index"), W = add(add(mix(ic.pts[0], ic.pts[1], 0.3), mul(ic.F[0].x, ic.r[0] + r + 0.002 * s)), mul(ic.F[0].p, -0.004 * s)), u = nrm(sub(W, A));
      C = { type: "capsule", a: sub(A, mul(u, 0.03 * s)), b: add(A, mul(u, 0.15 * s)), r }; load = ["thumb", "index", "middle"];
      const gap = SKIN + 0.0002 - digClear(C, m); if (gap > 0) { C.a = add(C.a, mul(m.F[2].x, gap)); C.b = add(C.b, mul(m.F[2].x, gap)); }
      closeOn(P, C, "index", [["mcp", 70], ["pip", 80]]); tuck(P, ["ring", "pinky"]);
      const ci = pulp(chain(P, "index")).p, Q = add(C.a, mul(u, dot(sub(ci, C.a), u))), nT = orth([1, 0, 0.6], u);
      oppose(P, add(sub(Q, mul(u, 0.006 * s)), mul(nT, r)), nT, C); break;
    }
    case "lateral": {     // key: thumb pulp presses it onto the radial side of the index middle phalanx
      const t = o.size || 0.003;
      P = pose({ ...base, index: { mcp: 55, pip: 70, dip: 35 }, ...Object.fromEntries(["middle", "ring", "pinky"].map((f, i) => [f, { mcp: 75 + 5 * i, pip: 70 }])) });
      tuck(P, ["middle", "ring", "pinky"]);
      const c = chain(P, "index"), F = c.F[1], q = add(mix(c.pts[1], c.pts[2], 0.5), mul(F.x, (c.r[1] + c.r[2]) / 2 + SKIN + 0.0002)), ax = [F.y, F.p, F.x];
      C = { type: "group", items: [{ type: "box", c: add(q, mul(F.x, t / 2)), h: [0.011 * s, 0.011 * s, t / 2], axes: ax },
        { type: "box", c: add(add(q, mul(F.x, t / 2)), mul(F.p, -0.026 * s)), h: [0.0035 * s, 0.016 * s, t / 2], axes: ax }] }; load = ["thumb", "index"];
      oppose(P, add(q, mul(F.x, t)), F.x, C); break;
    }
    case "cylinder": {    // handle / lantern ring / mug: four fingers wrap, thumb over the far side
      const r = (o.size || 0.034) / 2, u = nrm([1, 0.25, 0]), c = [0.004 * s, 0.074 * s, PALM_T * s + r + SKIN + 0.0004];
      C = { type: "cylinder", a: sub(c, mul(u, 0.06 * s)), b: add(c, mul(u, 0.06 * s)), r }; load = DIG;
      P = pose({ ...base, ...Object.fromEntries(FING.map((f, i) => [f, { mcp: 15, pip: 20, abd: [-2, 0, 2, 4][i] }])) });
      FING.forEach((f, i) => closeOn(P, i ? { type: "group", items: [C, digitCaps(fk(P), [FING[i - 1]], 0, 0.8)] } : C, f, [["mcp", 90], ["pip", 110]]));
      const nT = orth([0, 0.35, 1], u); oppose(P, add(add(c, mul(u, 0.038 * s)), mul(nT, r)), nT, { type: "group", items: [C, digitCaps(fk(P), FING)] }); break;
    }
    case "cup": {         // palm up holding something round (water, fruit): fingers together, lightly curled to it
      const r = (o.size || 0.05) / 2; C = { type: "sphere", c: [-0.002 * s, 0.052 * s, PALM_T * s + r + SKIN + 0.0003], r };
      P = pose({ ...base, ...Object.fromEntries(FING.map(f => [f, { mcp: 8, pip: 12, abd: -2 }])), thumb: { aa: 18, fe: 8, mcp: 10, ip: 8 } });
      FING.forEach(f => closeOn(P, C, f, [["mcp", 35], ["pip", 45]])); break;
    }
    case "press": {       // flat palm on a surface (stone, table), fingers slightly spread, every pad down
      C = { type: "plane", p: [0, 0, PALM_T * s + SKIN], n: [0, 0, -1] }; load = DIG;
      P = pose({ ...base, ...Object.fromEntries(FING.map((f, i) => [f, { mcp: -8, pip: 0, dip: 0, abd: [6, 2, 4, 8][i] }])), thumb: { aa: 0, fe: 0, mcp: 4, ip: 0 } });
      FING.forEach(f => closeOn(P, C, f, [["mcp", 30], ["pip", 30]])); closeOn(P, C, "thumb", [["aa", 45], ["mcp", 40], ["ip", 30]]); break;
    }
    default: throw new Error(`unknown preset ${name}; one of ${PRESETS.join(", ")}`);
  }
  return Object.assign(P, { collider: C, load });
}
const c2 = ([mcp, pip]) => ({ mcp, pip });

// ———————————————— 5. validation ————————————————
/** → { ok, fails }. Angles measured from the posed bones, DIP coupling, finger overlap, penetration, load contact, tips in o.frame (with o.cam/scale/x/y). */
export function validate(P, C = P.collider, o = {}) {
  const fails = [], H = fk(P), acos = v => Math.acos(clamp(v, [-1, 1])) / D2R, chk = (n, v, [lo, hi]) => (v < lo - 0.5 || v > hi + 0.5) && fails.push(`${n} ${v.toFixed(1)}° outside ${lo}..${hi}`);
  for (const f of FING) {
    const c = H[f], a = P[f], y0 = rot(nrm([HAND[f].mc[0], HAND[f].mc[1] + 0.07, 0]), Z, SPREAD[f] * a.abd);
    const mcp = Math.sign(dot(c.F[0].y, Z) || 1) * acos(dot(y0, c.F[0].y)), pip = acos(dot(c.F[0].y, c.F[1].y)), dip = acos(dot(c.F[1].y, c.F[2].y));
    chk(`${f} MCP`, mcp, LIMITS.mcp); chk(`${f} PIP`, pip, LIMITS.pip); chk(`${f} DIP`, dip, LIMITS.dip);
    chk(`${f} abduction`, a.abd, abdLimit(f, mcp)); chk(`${f} rotation`, a.rot, LIMITS.rot[f]);
    if (pip > 20) chk(`${f} DIP/PIP coupling`, dip, [K_DIP[0] * pip - COUPLE_TOL, K_DIP[1] * pip + COUPLE_TOL]);
    if (pip < 10 && dip > 20) fails.push(`${f} DIP ${dip.toFixed(0)}° bent on a straight PIP`);
    if (digClear(PALM_BOX, c, 1) < -0.002) fails.push(`${f} tip inside the palm`);
  }
  const t = H.thumb;
  chk("thumb CMC abduction", P.thumb.aa, LIMITS.aa); chk("thumb CMC flexion", P.thumb.fe, LIMITS.fe);
  chk("thumb MCP", acos(dot(t.F[0].y, t.F[1].y)), LIMITS.tmcp); chk("thumb IP", acos(dot(t.F[1].y, t.F[2].y)), LIMITS.ip);
  const caps = d => H[d].pts.slice(0, 3).map((a, j) => [a, H[d].pts[j + 1], (H[d].r[j] + H[d].r[j + 1]) / 2]);
  const pairs = [["index", "middle"], ["middle", "ring"], ["ring", "pinky"], ...FING.map(f => ["thumb", f])];
  for (const [d1, d2] of pairs) for (const [a, b, r1] of caps(d1)) for (const [c, e, r2] of caps(d2)) {
    let m = Infinity; for (let i = 0; i <= 4; i++) m = Math.min(m, segDist(mix(a, b, i / 4), c, e), segDist(mix(c, e, i / 4), a, b));
    if (m < 0.85 * (r1 + r2)) { fails.push(`${d1}/${d2} overlap ${((r1 + r2 - m) * 1000).toFixed(1)} mm`); break; }
  }
  if (C) {
    for (const d of DIG) { const cl = digClear(C, H[d]); if (cl < -PEN) fails.push(`${d} penetrates ${(-cl * 1000).toFixed(1)} mm`);
      if (P.load.includes(d) && cl > TOUCH) fails.push(`${d} not in contact (${(cl * 1000).toFixed(1)} mm)`); }
    for (const [x, y] of PALM_XY) for (const z of [PALM_T, PALM_B]) { const q = [x * 0.85 * P.size, (y * 0.85 + 0.008) * P.size, z * P.size]; if (sdf(C, q) < -PEN) { fails.push("object inside the palm"); break; } }
  }
  if (P.grip === "pulpPinch" && dot(pulp(H.thumb, 0.7).n, pulp(H.index, 0.62, PINCH_SIDE).n) > -Math.cos(45 * D2R)) fails.push("thumb pulp does not face the index pulp");
  if (o.frame) { const { pr } = projector(P, o), f = o.frame;
    for (const d of DIG) { const [x, y] = pr(H[d].pts[3]); if (x < f.x || y < f.y || x > f.x + f.w || y > f.y + f.h) fails.push(`${d} tip out of frame`); } }
  return { ok: !fails.length, fails };
}

// ———————————————— 6. projection and the canvas renderer ————————————————
function camFn(cam = {}) {   // hand → camera (x right, y up, z toward the viewer). Default: back of the hand to camera, fingers up.
  if (Array.isArray(cam)) { const m = cam.flat(); return v => [0, 3, 6].map(i => m[i] * v[0] + m[i + 1] * v[1] + m[i + 2] * v[2]); }
  const { yaw = 0, pitch = 0, roll = 0 } = cam;
  return v => rot(rot(rot([-v[0], v[1], -v[2]], [0, 1, 0], yaw), [1, 0, 0], pitch), Z, roll);
}
function projector(P, o) {
  const toC = camFn(o.cam), m = P.side === "L" ? -1 : 1, S = o.scale || 1500, C = v => toC([v[0] * m, v[1], v[2]]);
  let ox = o.x || 0, oy = o.y || 0; if (o.at) { const c = C(o.at); ox -= c[0] * S; oy += c[1] * S; }
  return { C, S, pr: v => { const c = C(v); return [ox + c[0] * S, oy - c[1] * S, c[2]]; } };
}
export const project = (P, v, o) => projector(P, o).pr(v);
const hex = c => typeof c === "string" ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c;
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const tint = (ramp, c, k) => ramp.map(r => r.map((v, i) => v + (c[i] - v) * k));
const shade = (c, k) => c.map(v => k < 0 ? v * (1 + k) : v + (255 - v) * k);
const hsh = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TH = { flat: [0.42, 0.72], ink: [0.42, 0.72], painterly: [0.38, 0.7], pixel: [0.3, 0.54, 0.78] }, LO = { flat: 1, ink: 1, painterly: 1, pixel: 0 };
const WARM = [196, 70, 64], COOL = [214, 196, 128];
function capPath(g, A, B, ra, rb, bulge = 0, open = false) {   // tapered capsule; bulge swells one side mid-way (the palmar pad)
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1e-6, wx = -dy / L, wy = dx / L, an = Math.atan2(dy, dx), rm = (ra + rb) / 2,
    mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, bp = (Math.max(0, bulge) * 2 - 0.08) * rm, bn = (Math.max(0, -bulge) * 2 - 0.08) * rm;   // waisted between joints, pad swells
  g.beginPath(); g.moveTo(A[0] + wx * ra, A[1] + wy * ra); g.quadraticCurveTo(mx + wx * (rm + bp), my + wy * (rm + bp), B[0] + wx * rb, B[1] + wy * rb);
  g.arc(B[0], B[1], rb, an + Math.PI / 2, an - Math.PI / 2, true); g.quadraticCurveTo(mx - wx * (rm + bn), my - wy * (rm + bn), A[0] - wx * ra, A[1] - wy * ra);
  if (!open) { g.arc(A[0], A[1], ra, an - Math.PI / 2, an + Math.PI / 2, true); g.closePath(); }
  return [wx, wy];
}
function smoothPoly(g, pts) { g.beginPath(); pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; i ? g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2) : g.moveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); });
  const [p, q] = pts; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); g.closePath(); }
function hull(pts) { const s = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of s) { while (lo.length > 1 && x(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of s.reverse()) { while (up.length > 1 && x(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); }

/** Draw the posed hand on a 2D canvas. Tone steps are fixed thresholds on half-Lambert shading (no gradients, no flicker). */
export function drawHand(ctx, P, o = {}) {
  const style = o.style || "painterly", { C, S, pr } = projector(P, o), H = fk(P), Lt = nrm(o.light || [-0.45, 0.6, 0.66]), s = P.size;
  const pal = o.palette || {}, skin = (pal.skin || ["#5e3d30", "#86584a", "#b88a6c", "#d3a585", "#ecc9a8"]).map(hex), crease = hex(pal.crease || pal.skin?.[0] || "#5e3d30");
  const nailC = hex(pal.nail || "#e7c3ad"), sleeve = hex(pal.sleeve || "#7a3222"), cuffC = hex(pal.cuff || sleeve), ink = hex(o.outline || skin[0].map(v => v * 0.45));
  const th = TH[style], lo = LO[style], hl = n => 0.5 + 0.5 * dot(n, Lt), band = h => Math.min(4, lo + th.filter(t => h >= t).length);
  const used = [], ramp = (r) => (used.push(...r), r), skinR = ramp(skin), warmR = ramp(tint(skin, WARM, 0.12)), coolR = ramp(tint(skin, COOL, 0.08));
  const slR = ramp([-0.62, -0.4, -0.15, 0.08, 0.2].map(k => shade(sleeve, k))), cfR = ramp([-0.6, -0.36, -0.1, 0.12, 0.25].map(k => shade(cuffC, k)));
  ramp([nailC, crease, ink, ...(o.propColors || []).map(hex)]);
  const px = style === "pixel" ? o.px || 4 : 1, e = style === "pixel" ? px : Math.max(1.2, 0.0011 * S * s), view = C(Z)[2] < 0 ? "dorsal" : "palmar";
  const sleeveOn = o.sleeve !== false, cuffY = (o.cuffY ?? 0.008) * s, slen = (o.sleeveLen ?? 0.16) * s;
  const ring = (y, rx, rz) => Array.from({ length: 36 }, (_, i) => [Math.cos(i / 36 * 2 * Math.PI) * rx, y, 0.003 * s + Math.sin(i / 36 * 2 * Math.PI) * rz]);
  // —— items: skin capsules, props; palm stage separately ——
  const items = [];
  for (const d of DIG) { const c = H[d]; for (let j = 0; j < 3; j++) items.push({ d, j, a: c.pts[j], b: c.pts[j + 1], ra: c.r[j], rb: c.r[j + 1], F: c.F[j], R: j === 2 ? warmR : skinR }); }
  for (const pp of o.props || []) items.push({ prop: pp, a: pp.at, b: pp.at });
  const z0 = 0.003 * s, dep = it => (pr(it.a)[2] + pr(it.b)[2]) / 2, front = it => {   // in front of the palm slab = nearer the camera than its closest palm point
    const m = mix(it.a, it.b, 0.5), q = m.map((v, i) => clamp(v, [(PALM_BOX.c[i] - PALM_BOX.h[i]) * s, (PALM_BOX.c[i] + PALM_BOX.h[i]) * s]));
    return len(sub(m, q)) < 1e-9 ? (m[2] - z0) * (view === "dorsal" ? -1 : 1) > 0 : C(m)[2] > C(q)[2]; };
  const back = items.filter(it => !front(it)).sort((a, b) => dep(a) - dep(b)), fore = items.filter(front).sort((a, b) => dep(a) - dep(b));
  // —— layer bounds ——
  const all = [...items.flatMap(it => [it.a, it.b, ...(it.prop?.pts || [])]), ...(sleeveOn ? ring(cuffY - slen, 0.036 * s, 0.03 * s) : [])].map(pr), pad = 0.03 * S * s + 8;
  const x0 = Math.floor(Math.min(...all.map(p => p[0])) - pad), y0 = Math.floor(Math.min(...all.map(p => p[1])) - pad);
  const W = Math.ceil((Math.max(...all.map(p => p[0])) + pad - x0) / px), Hh = Math.ceil((Math.max(...all.map(p => p[1])) + pad - y0) / px);
  const mk = (w, h) => typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h });
  const cv = mk(W, Hh), g = cv.getContext("2d", { willReadFrequently: true }); g.setTransform(1 / px, 0, 0, 1 / px, -x0 / px, -y0 / px); g.lineCap = g.lineJoin = "round";
  const fill = (c, a = 1) => { g.fillStyle = css(c, a); g.fill(); };
  // cylinder bands across a capsule: exact for the visible half of a cylinder, sampled at fixed s → same pixels every frame
  function cylBands(A, B, ra, rb, ax3, R, pathFn, seed = 0) {   // seed: fixed per segment, so the brush strokes stay put while the hand moves
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), [wx, wy] = L > 1e-6 ? [-dy / L, dx / L] : [1, 0], [ux, uy] = [wy, -wx];
    const W3 = Math.abs(dot(nrm([wx, -wy, 0]), ax3)) > 0.99 ? [1, 0, 0] : orth([wx, -wy, 0], ax3); let C3 = crs(ax3, W3); if (C3[2] < 0) C3 = mul(C3, -1);
    const bs = Array.from({ length: 49 }, (_, i) => { const t = -1 + i / 24; return band(hl(add(mul(W3, t), mul(C3, Math.sqrt(1 - t * t))))); });
    g.save(); pathFn(); g.clip(); pathFn(); fill(R[Math.min(...bs)]);
    for (let b = Math.min(...bs) + 1; b <= Math.max(...bs); b++) {
      const idx = bs.map((v, i) => v >= b ? i : -1).filter(i => i >= 0), s0 = -1 + idx[0] / 24 - 1 / 48, s1 = -1 + idx[idx.length - 1] / 24 + 1 / 48;
      const P4 = [[A, ra, -1, s0], [A, ra, -1, s1], [B, rb, 1, s1], [B, rb, 1, s0]].map(([Q, r, k, t]) => [Q[0] + ux * r * k * 1.1 + wx * r * t, Q[1] + uy * r * k * 1.1 + wy * r * t]);
      g.beginPath(); P4.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); fill(R[b]);
      if (style === "painterly") for (let k = 0; k < 3; k++) {   // deterministic brush strokes soften the band edge
        const h1 = hsh(seed * 7.31 + b * 7 + k * 13), h2 = hsh(seed * 3.17 + b * 3 + k * 5 + 0.5), t0 = 0.1 + 0.3 * h1, t1 = 0.6 + 0.35 * h2, off = s0 + (h2 - 0.5) * 0.12;
        g.beginPath(); g.moveTo(A[0] + dx * t0 + wx * ra * off, A[1] + dy * t0 + wy * ra * off); g.lineTo(A[0] + dx * t1 + wx * rb * (off + 0.05), A[1] + dy * t1 + wy * rb * (off + 0.05));
        g.strokeStyle = css(R[b - (k & 1)], 0.55); g.lineWidth = (ra + rb) * (0.18 + 0.12 * h1); g.stroke();
      }
    }
    g.restore();
  }
  function drawSeg(it) {
    if (it.prop) { g.save(); g.globalCompositeOperation = "source-over"; it.prop.draw(g, pr, S); g.restore(); return; }
    const A = pr(it.a), B = pr(it.b), ra = it.ra * S, rb = it.rb * S, ax3 = nrm(sub(C(it.b), C(it.a))), pd = sub(pr(add(it.a, mul(it.F.p, 0.01))), A);
    const [wx, wy] = capPath(g, A, B, ra, rb), bulge = 0.1 * (pd[0] * wx + pd[1] * wy) / (0.01 * S), path = () => capPath(g, A, B, ra, rb, bulge);
    if (!it.soft) { g.save(); g.globalCompositeOperation = "source-atop"; capPath(g, mix(A, B, 0.22), it.j < 2 ? mix(A, B, 0.85) : B, ra, rb, bulge, true);   // digit separation (no arc across its own joints): dark inner tone on what lies behind
      g.strokeStyle = css(it.R[0]); g.lineWidth = 2 * e; g.stroke(); g.restore(); }
    cylBands(A, B, ra, rb, ax3, it.R, path, it.seed ?? DIG.indexOf(it.d) * 3 + it.j + 1);
    const dors = mul(it.F.p, -1), facing = C(dors)[2];
    if (style === "ink" && !it.soft) { path(); g.strokeStyle = css(ink); g.lineWidth = e * (1.7 - hl(C(dors))) * (1.2 - 0.4 * Math.tanh(dep(it) * 8)); capPath(g, mix(A, B, 0.15), it.j < 2 ? mix(A, B, 0.85) : B, ra, rb, bulge, true); g.stroke(); }
    if (it.j > 0 && facing > 0.25 && it.d !== "thumb" || it.d === "thumb" && it.j === 2 && facing > 0.25) {   // dorsal skin folds over PIP/DIP (back side only)
      g.strokeStyle = css(crease, 0.35); g.lineWidth = Math.max(e * 0.6, px);
      for (let k = 0; k < (it.j === 1 ? 2 : 1); k++) { const c = add(add(it.a, mul(it.F.y, (k - 0.5) * 0.0018 * s)), mul(dors, it.ra * 0.92)), half = mul(it.F.x, it.ra * (0.32 - 0.08 * k));
        const p1 = pr(sub(c, half)), p2 = pr(add(c, half)), pm = pr(add(c, mul(it.F.y, 0.0012 * s))); g.beginPath(); g.moveTo(p1[0], p1[1]); g.quadraticCurveTo(pm[0], pm[1], p2[0], p2[1]); g.stroke(); }
    }
    if (it.j === 2 && facing > 0.5) {   // nail: plate ≥ skin + 1 step only, never the top step; free edge only on big plates
      const c = add(add(mix(it.a, it.b, 0.62), mul(dors, it.rb * 0.86)), mul(it.F.y, 0.002 * s)), ca = pr(c), ay = sub(pr(add(c, mul(it.F.y, 0.0058 * s))), ca), bx = sub(pr(add(c, mul(it.F.x, it.rb * 0.74))), ca);
      const area = Math.PI * Math.abs(ay[0] * bx[1] - ay[1] * bx[0]) / (px * px), tone = Math.min(3, band(hl(C(dors))) + 1);
      if (area >= 14) { const nc = skinR[tone].map((v, i) => v * 0.6 + nailC[i] * 0.4); used.push(nc);
        g.save(); g.transform(ay[0], ay[1], bx[0], bx[1], ca[0], ca[1]); g.beginPath(); g.arc(0, 0, 1, 0, 7); g.restore(); fill(nc);
        if (area >= 60) { g.save(); g.transform(ay[0], ay[1], bx[0], bx[1], ca[0], ca[1]); g.beginPath(); g.arc(0, 0, 1, 0, 7); g.clip(); g.beginPath(); g.arc(0.8, 0, 0.4, 0, 7); g.restore(); fill(skinR[Math.min(4, tone + 1)], 0.8); }
      }
    }
  }
  function drawPalm() {
    const zf = view === "dorsal" ? PALM_B : PALM_T, nf = view === "dorsal" ? mul(Z, -1) : Z, n3 = C(nf), L2 = nrm([Lt[0], -Lt[1], 0]), R = view === "dorsal" ? skinR : coolR;
    const pts3 = [...PALM_XY.flatMap(([x, y]) => [[x * s, y * s, PALM_B * 0.45 * s], [x * s, y * s, PALM_T * 0.5 * s],   // rounded rim, full thickness inside
        [x * 0.7 * s, (0.05 + (y - 0.05) * 0.8) * s, PALM_B * s - 0.003 * s * (1 - Math.abs(x) / 0.04)], [x * 0.7 * s, (0.05 + (y - 0.05) * 0.8) * s, PALM_T * s]]),
      ...FING.map(f => add(mul(HAND[f].mc, s), mul([0, 0.006, -0.008], s)))];
    const hp = hull([...pts3, mix(H.thumb.pts[0], H.thumb.pts[1], 0.55)].map(pr)), cx = hp.reduce((a, p) => a + p[0], 0) / hp.length, cy = hp.reduce((a, p) => a + p[1], 0) / hp.length, size = Math.max(...hp.map(p => Math.hypot(p[0] - cx, p[1] - cy)));
    const Lp = sub(Lt, mul(n3, dot(Lt, n3))), lvl = (k, sh) => hp.map(p => [cx + (p[0] - cx) * k + L2[0] * sh * size, cy + (p[1] - cy) * k + L2[1] * sh * size]);
    const wrist = { a: [0, 0.012 * s, z0], b: [0, sleeveOn ? cuffY - 0.012 * s : -0.06 * s, z0], ra: 0.0235 * s, rb: 0.024 * s, F: { p: Z, x: [1, 0, 0], y: [0, -1, 0] }, R: skinR, j: 0, d: "wrist", soft: 1, seed: 20 };
    const T = H.thumb.pts, ix = H.index.pts[0], thenar = { a: add(T[0], [-0.006 * s, 0.004 * s, 0]), b: add(T[1], mul(sub(ix, T[1]), 0.25)), ra: 0.0135 * s, rb: 0.0095 * s, F: H.thumb.F[0], R: coolR, j: 0, d: "thenar", soft: 1, seed: 21 };
    const web = () => { const [a, b, c] = [T[0], mix(T[1], T[2], 0.35), add(ix, [0.006 * s, -0.004 * s, 0])].map(pr), m = mix(mix(b, c, 0.5), a, 0.22);   // first web: thumb to index, concave free edge
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.quadraticCurveTo(m[0], m[1], c[0], c[1]); g.closePath(); fill(R[band(hl(n3))]); };
    drawSeg(wrist); if (view === "dorsal") { drawSeg(thenar); web(); }
    g.save(); smoothPoly(g, hp); g.clip(); smoothPoly(g, hp); fill(R[Math.max(band(hl(n3)) - 1, band(hl(nrm(sub(n3, mul(Lp, 1.6))))))]);
    smoothPoly(g, lvl(0.97, 0.06)); fill(R[band(hl(n3))]);
    const tl = band(hl(nrm(add(n3, mul(Lp, 0.9))))); if (tl > band(hl(n3))) { smoothPoly(g, lvl(0.6, 0.24)); fill(R[tl]); }
    const facing = n3[2];
    if (view === "dorsal" && facing > 0.2) {   // MCP heads catch the light (warm); extensor tendons when the hand is flat
      for (const f of FING) { const c = add(mul(HAND[f].mc, s), [0, 0.002 * s, -0.009 * s]), nk = C(nrm(add(mul(Z, -1), mul(H[f].F[0].y, 0.8)))), tk = band(hl(nk));
        if (tk > band(hl(n3))) { const q = pr(c), ax = sub(pr(add(c, [0.0068 * s, 0, 0])), q), ay = sub(pr(add(c, mul(H[f].F[0].y, 0.0058 * s))), q);
          g.save(); g.transform(ax[0], ax[1], ay[0], ay[1], q[0], q[1]); g.beginPath(); g.arc(0, 0, 1, 0, 7); g.restore(); fill(warmR[tk]); } }
      if (FING.every(f => P[f].mcp < 30)) for (const f of FING) { const a = pr([HAND[f].mc[0] * 0.6 * s, 0.045 * s, PALM_B * s - 0.002 * s]), b = pr(add(mul(HAND[f].mc, s), [0, -0.006 * s, -0.011 * s]));
        g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.strokeStyle = css(R[Math.min(4, band(hl(n3)) + 1)], 0.3); g.lineWidth = Math.max(px, 0.0012 * S * s); g.stroke();
        g.beginPath(); g.moveTo(a[0] + 0.7 * e, a[1] + 0.7 * e); g.lineTo(b[0] + 0.7 * e, b[1] + 0.7 * e); g.strokeStyle = css(R[Math.max(0, band(hl(n3)) - 1)], 0.2); g.stroke(); }
    }
    if (view === "palmar" && facing > 0.3) {   // palm creases only when the palm faces the camera
      g.strokeStyle = css(crease, 0.45); g.lineWidth = Math.max(px, 0.0008 * S * s);
      for (const cr of [[[0.031, 0.072], [0.012, 0.05], [0.009, 0.014]], [[0.031, 0.072], [0.0, 0.07], [-0.03, 0.058]], [[-0.038, 0.079], [-0.012, 0.086], [0.014, 0.093]]]) {
        const q = cr.map(([x, y]) => pr([x * s, y * s, (PALM_T + 0.0005) * s])); g.beginPath(); g.moveTo(q[0][0], q[0][1]); g.quadraticCurveTo(q[1][0], q[1][1], q[2][0], q[2][1]); g.stroke(); }
    }
    g.restore();
    if (style === "ink") { smoothPoly(g, hp); g.strokeStyle = css(ink); g.lineWidth = e * 1.2; g.stroke(); }
    if (view === "palmar") { web(); drawSeg(thenar); }
  }
  function drawSleeve() {
    if (!sleeveOn) return;
    const near = ring(cuffY, 0.033 * s, 0.028 * s), far = ring(cuffY - slen, 0.036 * s, 0.03 * s), hp = hull([...near, ...far].map(pr)), ax3 = nrm(C([0, -1, 0])), A = pr([0, cuffY, z0]), B = pr([0, cuffY - slen, z0]);
    g.save(); g.globalCompositeOperation = "source-atop"; g.beginPath(); ring(cuffY + 0.007 * s, 0.037 * s, 0.032 * s).map(pr).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); fill([20, 10, 8], 0.3); g.restore();   // cuff shadow on the hand
    const path = () => { g.beginPath(); hp.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); }, rr = 0.034 * S * s;
    cylBands(A, B, rr, rr, ax3, slR, path, 30);
    const band3 = ring(cuffY - 0.02 * s, 0.034 * s, 0.029 * s), cuffHull = hull([...near, ...band3].map(pr));
    cylBands(A, pr([0, cuffY - 0.02 * s, z0]), rr, rr, ax3, cfR, () => { g.beginPath(); cuffHull.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); }, 31);
    const arc = (pts, col, w) => { const vis = pts.map(p => pr(p)[2] >= pr([0, p[1], z0])[2] - 1e-9), i0 = Math.max(0, vis.indexOf(false));   // the visible run of the ring, in ring order
      const fr = [...pts.slice(i0), ...pts.slice(0, i0)].filter((p, i) => vis[(i + i0) % pts.length]).map(pr);
      g.beginPath(); fr.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = css(col); g.lineWidth = w; g.stroke(); };
    if (sleeveFirst) { g.beginPath(); near.map(pr).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); fill(slR[0]); }   // inside of the sleeve
    arc(near, cfR[3], Math.max(px, 0.0028 * S * s)); arc(band3, cfR[0], Math.max(px, 0.0016 * S * s));
    [0.045, 0.072, 0.11].forEach((y, k) => { const pts = ring(cuffY - y * s, 0.0345 * s, 0.0292 * s).map((p, i) => add(p, [0, Math.sin(i * 0.7 + k * 2.1) * (0.0025 + 0.0015 * hsh(k)) * s, 0]));   // folds
      arc(pts, slR[0], Math.max(px, 0.0018 * S * s)); arc(pts.map(p => add(p, [0, -0.003 * s, 0])), slR[3], Math.max(px, 0.0012 * S * s)); });
    if (style === "ink") { path(); g.strokeStyle = css(ink); g.lineWidth = e * 1.3; g.stroke(); }
  }
  const sleeveFirst = C([0, 1, 0])[2] > 0.6;
  if (sleeveFirst) drawSleeve();
  back.forEach(drawSeg); drawPalm(); if (!sleeveFirst) drawSleeve(); fore.forEach(drawSeg);
  // —— pixel: hard palette snap, alpha threshold, no islands of light, 1 px selective outline ——
  if (style === "pixel") {
    const im = g.getImageData(0, 0, W, Hh), d = im.data, lum = c => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11, idx = new Int16Array(W * Hh).fill(-1);
    for (let i = 0; i < W * Hh; i++) { if (d[i * 4 + 3] < 128) { d[i * 4 + 3] = 0; continue; }
      let bi = 0, bd = Infinity; used.forEach((c, k) => { const q = (c[0] - d[i * 4]) ** 2 + (c[1] - d[i * 4 + 1]) ** 2 + (c[2] - d[i * 4 + 2]) ** 2; if (q < bd) { bd = q; bi = k; } });
      idx[i] = bi; [d[i * 4], d[i * 4 + 1], d[i * 4 + 2], d[i * 4 + 3]] = [...used[bi], 255]; }
    const nb = i => [i - 1, i + 1, i - W, i + W].filter(j => j >= 0 && j < W * Hh && idx[j] >= 0);
    for (let i = 0; i < W * Hh; i++) if (idx[i] >= 0) { const n = nb(i); if (n.length === 4 && n.every(j => lum(used[idx[i]]) > lum(used[idx[j]]) + 18)) {
      const j = n.reduce((a, b) => lum(used[idx[a]]) > lum(used[idx[b]]) ? a : b); d.set([...used[idx[j]], 255], i * 4); } }
    if (o.outline !== false) for (let i = 0; i < W * Hh; i++) if (idx[i] < 0) { const n = nb(i); if (n.length) d.set([...used[idx[n[0]]].map(v => v * 0.42), 255], i * 4); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(im, 0, 0);
  }
  // —— composite: soft cast shadow, silhouette outline, the hand ——
  const tinted = (col) => { const t = mk(W, Hh), tg = t.getContext("2d", { willReadFrequently: true }); tg.drawImage(cv, 0, 0); tg.globalCompositeOperation = "source-in"; tg.fillStyle = col; tg.fillRect(0, 0, W, Hh); return t; };
  ctx.save(); ctx.imageSmoothingEnabled = style !== "pixel";
  if (o.shadow) { const sh = o.shadow; ctx.globalAlpha = sh.alpha ?? 0.25; if (sh.blur) ctx.filter = `blur(${sh.blur}px)`; ctx.drawImage(tinted(sh.color || "#1a0c06"), x0 + (sh.dx ?? 12), y0 + (sh.dy ?? 16), W * px, Hh * px); ctx.filter = "none"; ctx.globalAlpha = 1; }
  if (o.outline && style !== "pixel" && style !== "ink") { const t = tinted(css(hex(o.outline))), w = Math.max(1, 0.0007 * S * s);
    for (let k = 0; k < 8; k++) ctx.drawImage(t, x0 + Math.cos(k * Math.PI / 4) * w, y0 + Math.sin(k * Math.PI / 4) * w); }
  ctx.drawImage(cv, x0, y0, W * px, Hh * px); ctx.restore();
  return { x: x0, y: y0, w: W * px, h: Hh * px };
}

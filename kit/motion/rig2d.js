// 2D character rig: head-height skeleton, joint-space poses and arcs, follow-through, two-bone IK, locked feet, CMU mocap retarget, voice gestures, validator.
/**
 * kit/motion/rig2d.js — dependency-free ES module; every result is a pure function of its inputs (a frame = f(t)).
 * Character space: +x = the way the character faces (root.face = -1 mirrors it on screen), canvas y down.
 * An ABSOLUTE bone angle a points along [sin a, cos a]: 0 = straight down, 90 = forward, 180 = up.
 * A pose holds LOCAL angles (child relative to parent; 0 = rest: torso up, arms hanging, legs straight, foot forward):
 *   { root: { x, y, rot, face }, a: { spine1, spine2, neck, head, armL, foreL, handL, thighL, shinL, footL, …R },
 *     w: [hips, shoulders] front-ness (0 side … ±1 front), near: "R" | "L", hand: { L: "open" | {curl, spread, thumb}, R } }
 * Elbow flexion is positive (the forearm swings forward round the elbow), knee flexion negative; the validator holds both.
 *   const rig = R.makeRig({ heads: 5, height: 420 });                 // chibi 3 · cartoon 5 · real 7.5 head heights
 *   const pose = R.poseAt(keys, t);                                   // keys [{ t, pose, ease }] blended in joint space
 *   const live = R.follow(t => R.poseAt(keys, t), t);                 // hands / head / forearms drag 3 frames behind
 *   R.reach(rig, pose, "R", [x, y]).pose                              // arm IK, elbow on the natural side
 *   R.sampleClip(rig, clip, t, { at: [x, groundY], yaw: 0, loop: true })   // mocap → pose, feet locked on contacts
 *   R.drawFigure(ctx, rig, pose, { skin, top, bottom, shoe, hair, line });  // reference flat skin (styles may skin their own)
 */
const D2R = Math.PI / 180, R2D = 180 / Math.PI, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const wrap = a => ((a % 360) + 540) % 360 - 180, winTo = (a, lo) => lo + (((a - lo) % 360) + 360) % 360;
const dir = a => [Math.sin(a * D2R), Math.cos(a * D2R)], angOf = (dx, dy) => Math.atan2(dx, dy) * R2D;
const go = (p, a, l) => { const d = dir(a); return [p[0] + d[0] * l, p[1] + d[1] * l]; };

// —— 1. skeleton ——
const LIMB = ["arm", "fore", "hand", "thigh", "shin", "foot"];
export const BONES = ["spine1", "spine2", "neck", "head", ...["L", "R"].flatMap(s => LIMB.map(b => b + s))];
const PARENT = { spine1: "root", spine2: "spine1", neck: "spine2", head: "neck" }, REST = { spine1: 180 };
for (const s of "LR") Object.assign(PARENT, { ["arm" + s]: "spine2", ["fore" + s]: "arm" + s, ["hand" + s]: "fore" + s, ["thigh" + s]: "root", ["shin" + s]: "thigh" + s, ["foot" + s]: "shin" + s }),
  Object.assign(REST, { ["arm" + s]: 180, ["foot" + s]: 90 });
export const LIMITS = { spine1: [-120, 120], spine2: [-45, 35], neck: [-55, 45], head: [-50, 50], arm: [-90, 270], fore: [0, 155], hand: [-75, 80],
  thigh: [-45, 150], shin: [-160, 0], foot: [-55, 30] };
const kind = b => LIMITS[b] ? b : b.slice(0, -1), WIN = { arm: -90 };
export const BONESET = { arms: BONES.filter(b => /^(arm|fore|hand)/.test(b)), legs: BONES.filter(b => /^(thigh|shin|foot)/.test(b)) };
BONESET.upper = ["spine2", "neck", "head", ...BONESET.arms]; BONESET.lower = ["spine1", ...BONESET.legs];
// bone lengths in head heights; head = chin to crown, ankle = ankle joint above the sole, shoulder / hip = half widths
export const PROPS = {
  3: { spine1: .45, spine2: .45, neck: .05, head: 1, arm: .55, fore: .45, hand: .35, thigh: .45, shin: .42, ankle: .13, foot: .5, shoulder: .5, hip: .3 },
  5: { spine1: .8, spine2: .85, neck: .2, head: 1, arm: 1, fore: .85, hand: .55, thigh: 1, shin: .9, ankle: .2, foot: .75, shoulder: .75, hip: .45 },
  7.5: { spine1: 1.15, spine2: 1.3, neck: .35, head: 1, arm: 1.45, fore: 1.2, hand: .75, thigh: 1.85, shin: 1.6, ankle: .3, foot: 1, shoulder: .95, hip: .6 },
};
export function makeRig({ heads = 5, height = 400 } = {}) {
  const ks = [3, 5, 7.5], h = clamp(heads, 3, 7.5), i = h <= 5 ? 0 : 1, k = (h - ks[i]) / (ks[i + 1] - ks[i]), H = height / heads, L = {};
  for (const n in PROPS[3]) L[n] = lerp(PROPS[ks[i]][n], PROPS[ks[i + 1]][n], k) * H;
  return { heads, H, L, legLen: L.thigh + L.shin + L.ankle };
}
const blank = () => ({ root: { x: 0, y: 0, rot: 0, face: 1 }, a: Object.fromEntries(BONES.map(b => [b, 0])), w: [0, 0], near: "R", hand: {} });
export const restPose = (o = {}) => ({ ...blank(), ...o, root: { ...blank().root, ...o.root }, a: { ...blank().a, ...o.a } });
export const clone = P => ({ ...P, root: { ...P.root }, a: { ...P.a }, w: [...(P.w || [0, 0])], hand: { ...P.hand } });
/** Absolute angle of a bone (character space) from the locals alone. */
export function absAngle(P, b) { return b === "root" ? (P.root?.rot ?? 0) : absAngle(P, PARENT[b]) + (REST[b] || 0) + (P.a?.[b] ?? 0); }
/** Forward kinematics → { p: screen points, c: character-space points, abs: absolute angles, face }. */
export function fk(rig, P) {
  const L = rig.L, r = P.root || {}, f = r.face ?? 1, w = P.w || [0, 0], A = {}, c = {};
  for (const b of BONES) A[b] = absAngle(P, b);
  c.hip = [0, 0]; c.chest = go(c.hip, A.spine1, L.spine1); c.neckBase = go(c.chest, A.spine2, L.spine2);
  c.neckTop = go(c.neckBase, A.neck, L.neck); c.headC = go(c.neckTop, A.head, L.head * .5); c.headTop = go(c.neckTop, A.head, L.head);
  for (const s of "LR") {
    const sg = s === "L" ? 1 : -1;
    c["hip" + s] = go(c.hip, A.spine1 - 90, L.hip * w[0] * sg); c["knee" + s] = go(c["hip" + s], A["thigh" + s], L.thigh);
    c["ankle" + s] = go(c["knee" + s], A["shin" + s], L.shin); c["sole" + s] = go(c["ankle" + s], A["foot" + s] - 90, L.ankle);
    c["toe" + s] = go(c["sole" + s], A["foot" + s], L.foot * .72); c["heel" + s] = go(c["sole" + s], A["foot" + s], -L.foot * .28);
    c["sh" + s] = go(c.neckBase, A.spine2 - 90, L.shoulder * w[1] * sg); c["elbow" + s] = go(c["sh" + s], A["arm" + s], L.arm);
    c["wrist" + s] = go(c["elbow" + s], A["fore" + s], L.fore); c["tip" + s] = go(c["wrist" + s], A["hand" + s], L.hand);
  }
  const p = {}; for (const k in c) p[k] = [(r.x ?? 0) + f * c[k][0], (r.y ?? 0) + c[k][1]];
  return { p, c, abs: A, face: f };
}
/** The hand's frame: attached at the wrist, oriented by the forearm + wrist bend. roll feeds hand.js drawHand({cam:{roll}}). */
export function handFrame(rig, P, side, F = fk(rig, P)) {
  const a = F.abs["hand" + side], d = dir(a);
  return { wrist: F.p["wrist" + side], abs: a, screen: [F.face * d[0], d[1]], roll: 180 + F.face * a, len: rig.L.hand, side };
}
export const clampPose = P => { const Q = clone(P); for (const b of BONES) { const [lo, hi] = LIMITS[kind(b)]; Q.a[b] = clamp(Q.a[b] ?? 0, lo, hi); } return Q; };

// —— 2. joint-space animation ——
export const HANDS = { relaxed: { curl: [.35, .42, .5, .58], spread: .05, thumb: .35 }, open: { curl: [.05, .06, .08, .12], spread: .3, thumb: 1 },
  point: { curl: [0, 1, 1, 1], spread: 0, thumb: .1 }, fist: { curl: [1, 1, 1, 1], spread: 0, thumb: .2 }, flat: { curl: [.03, .03, .04, .06], spread: .04, thumb: .5 } };
export const handOf = h => typeof h === "string" ? HANDS[h] : h || HANDS.relaxed;
// fingers move one after another (closing: little finger leads; opening: index leads), the cast_gest rule
export function lerpHand(A, B, k) {
  A = handOf(A); B = handOf(B); if (A === B) return A;
  return { curl: A.curl.map((c, i) => { const d = .08 * (B.curl[i] > c ? 3 - i : i); return lerp(c, B.curl[i], EASE.io(clamp((k - d) / .76))); }),
    spread: lerp(A.spread, B.spread, k), thumb: lerp(A.thumb, B.thumb, k) };
}
/** In-between of two poses: every LOCAL angle is interpolated, so limbs travel on arcs round their joints. */
export function lerpPose(A, B, k) {
  const a = {}, ra = A.root || {}, rb = B.root || {}, hand = {};
  for (const b of BONES) a[b] = lerp(A.a?.[b] ?? 0, B.a?.[b] ?? 0, k);
  for (const s of "LR") if (A.hand?.[s] || B.hand?.[s]) hand[s] = lerpHand(A.hand?.[s], B.hand?.[s], clamp(k));
  return { root: { x: lerp(ra.x ?? 0, rb.x ?? 0, k), y: lerp(ra.y ?? 0, rb.y ?? 0, k), rot: (ra.rot ?? 0) + wrap((rb.rot ?? 0) - (ra.rot ?? 0)) * k, face: k < .5 ? ra.face ?? 1 : rb.face ?? 1 },
    a, w: [0, 1].map(i => lerp(A.w?.[i] ?? 0, B.w?.[i] ?? 0, k)), near: k < .5 ? A.near : B.near, hand };
}
/** Take `bones` from `over` (weight w) on top of `base`: a clip on the legs, a gesture on the arms. */
export function layer(base, over, bones = BONESET.arms, w = 1) {
  const Q = clone(base); for (const b of bones) Q.a[b] = lerp(base.a[b] ?? 0, over.a[b] ?? 0, w);
  for (const s of "LR") if (bones.includes("hand" + s) && over.hand?.[s]) Q.hand[s] = lerpHand(base.hand?.[s], over.hand[s], w);
  return Q;
}
const c1 = 1.70158, c2 = c1 * 1.525, c3 = c1 + 1;
export const EASE = { linear: k => k, io: k => k * k * (3 - 2 * k), in: k => k * k * k,
  out: k => 1 - (1 - k) ** 3 * (1 + 3 * k),                                   // a strike: fastest at 1/3, long soft landing
  anticipate: k => c3 * k ** 3 - c1 * k * k,                                   // dips ~10 % back first
  overshoot: k => 1 + c3 * (k - 1) ** 3 + c1 * (k - 1) ** 2,                  // passes ~10 % and comes back
  both: k => k < .5 ? ((2 * k) ** 2 * ((c2 + 1) * 2 * k - c2)) / 2 : ((2 * k - 2) ** 2 * ((c2 + 1) * (2 * k - 2) + c2) + 2) / 2,
  settle: k => 1 - Math.exp(-5 * k) * Math.cos(2.5 * Math.PI * k) };          // ~13 % over, one wobble, rests at 1
/** Pose at t from keys [{ t, pose, ease }] (the arriving key's ease shapes the move); clamped to LIMITS. */
export function poseAt(keys, t) {
  if (t <= keys[0].t) return keys[0].pose; if (t >= keys[keys.length - 1].t) return keys[keys.length - 1].pose;
  let i = 0; while (keys[i + 1].t <= t) i++;
  const A = keys[i], B = keys[i + 1]; return clampPose(lerpPose(A.pose, B.pose, (EASE[B.ease] || EASE.io)((t - A.t) / (B.t - A.t))));
}
export const DRAG = { handL: 1, handR: 1, head: .8, foreL: .35, foreR: .35 };
/** Follow-through: the dragged bones keep pointing where their parent pointed `lag` s ago (3 frames at 30 fps). */
export function follow(sample, t, o = {}) {
  const lag = o.lag ?? .1, W = o.bones || DRAG, max = o.max ?? 40, now = sample(t), was = sample(t - lag), Q = clone(now);
  for (const b in W) Q.a[b] += clamp(wrap(absAngle(was, PARENT[b]) - absAngle(now, PARENT[b])) * W[b], -max, max);
  return clampPose(Q);
}
/** Secondary motion on a held pose: breathing (chest, shoulders) and a slow weight shift; feet stay put if rig is given. */
export function idle(P, t, o = {}) {
  const amt = o.amt ?? 1, s = o.seed ?? 0, br = Math.sin(2 * Math.PI * t / (o.breath ?? 3.8) + s), sw = Math.sin(2 * Math.PI * t / (o.sway ?? 6.5) + 1.7 * s);
  const Q = clone(P), A = Q.a; A.spine2 += 1.4 * br * amt; A.neck -= .8 * br * amt; A.head -= .5 * br * amt;
  for (const x of "LR") { A["arm" + x] -= .9 * br * amt; A["fore" + x] += .6 * br * amt; A["hand" + x] += 2 * Math.sin(t * 1.3 + s + (x === "L")) * amt; }
  if (!o.rig) return clampPose(Q);
  A.spine1 += 1.5 * sw * amt; Q.root.x += sw * amt * o.rig.H * .05 * Q.root.face; Q.root.y += Math.abs(sw) * amt * o.rig.H * .012;
  const F = fk(o.rig, P); return plantFeet(o.rig, Q, { L: F.p.ankleL, R: F.p.ankleR });
}

// —— IK ——
/** Two-bone IK in character space: A root joint, T target. bend +1 puts the middle joint forward (knees), -1 back (elbows). */
export function ik2(A, T, l1, l2, bend = 1) {
  const dx = T[0] - A[0], dy = T[1] - A[1], d0 = Math.hypot(dx, dy), d = clamp(d0, Math.abs(l1 - l2) + 1e-6, l1 + l2 - 1e-6);
  const a1 = angOf(dx, dy) + bend * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * R2D, e = go(A, a1, l1);
  return { a1, a2: angOf(T[0] - e[0], T[1] - e[1]), mid: e, reached: Math.abs(d0 - d) < 1e-3 };
}
const toChar = (P, T) => [(T[0] - (P.root?.x ?? 0)) * (P.root?.face ?? 1), T[1] - (P.root?.y ?? 0)];
/** Put the wrist on a screen target. o.bend (-1 natural elbow, +1 flipped), o.handAbs: hold the hand at that absolute angle. */
export function reach(rig, P, side, target, o = {}) {
  const F = fk(rig, P), s = ik2(F.c["sh" + side], toChar(P, target), rig.L.arm, rig.L.fore, o.bend ?? -1), Q = clone(P);
  Q.a["arm" + side] = winTo(s.a1 - F.abs.spine2 - 180, WIN.arm); Q.a["fore" + side] = wrap(s.a2 - s.a1);
  if (o.handAbs != null) Q.a["hand" + side] = wrap(o.handAbs - s.a2);
  return { pose: Q, reached: s.reached };
}
/** Put an ankle on a screen target with the knee forward; the foot keeps its absolute angle (flat stays flat). */
export function legIK(rig, P, side, target) {
  const F = fk(rig, P), s = ik2(F.c["hip" + side], toChar(P, target), rig.L.thigh, rig.L.shin, 1), Q = clone(P);
  Q.a["thigh" + side] = wrap(s.a1 - (P.root?.rot ?? 0)); Q.a["shin" + side] = wrap(s.a2 - s.a1); Q.a["foot" + side] = clamp(wrap(F.abs["foot" + side] - s.a2 - 90), ...LIMITS.foot);
  return { pose: Q, reached: s.reached };
}
export function plantFeet(rig, P, anchors) { let Q = P; for (const s in anchors) if (anchors[s]) Q = legIK(rig, Q, s, anchors[s]).pose; return Q; }

// —— 3. motion capture ——
/** Minimal BVH reader → { joints: [{ name, parent, off, ch }], frames, dt, nc, data }. End Sites become "<parent>_end". */
export function parseBVH(text) {
  const T = text.split(/\s+/).filter(Boolean), J = [], st = []; let i = 0;
  while (T[i] !== "MOTION") {
    const t = T[i++];
    if (t === "ROOT" || t === "JOINT") J.push({ name: T[i++], parent: st.length ? st[st.length - 1] : -1, off: [0, 0, 0], ch: [] });
    else if (t === "End") { i++; J.push({ name: J[st[st.length - 1]].name + "_end", parent: st[st.length - 1], off: [0, 0, 0], ch: [] }); }
    else if (t === "{") st.push(J.length - 1); else if (t === "}") st.pop();
    else if (t === "OFFSET") { J[st[st.length - 1]].off = [+T[i], +T[i + 1], +T[i + 2]]; i += 3; }
    else if (t === "CHANNELS") { const n = +T[i++]; J[st[st.length - 1]].ch = T.slice(i, i + n); i += n; }
  }
  const frames = +T[i + 2], dt = +T[i + 5], nc = J.reduce((s, j) => s + j.ch.length, 0), data = new Float64Array(frames * nc);
  for (let k = 0; k < data.length; k++) data[k] = +T[i + 6 + k];
  return { joints: J, frames, dt, nc, data };
}
const mm = (A, B) => A.map((r, i) => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
const rotM = (ax, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R);
  return ax === "X" ? [[1, 0, 0], [0, c, -s], [0, s, c]] : ax === "Y" ? [[c, 0, s], [0, 1, 0], [-s, 0, c]] : [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
/** World positions of every joint at BVH frame f (channels applied in file order). */
export function bvhPositions(B, f) {
  const P = [], R = []; let c = f * B.nc;
  B.joints.forEach((J, j) => {
    const t = [...J.off]; let M = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (const ch of J.ch) { const v = B.data[c++]; if (ch[1] === "p") t[ch.charCodeAt(0) - 88] += v; else M = mm(M, rotM(ch[0], v)); }
    if (J.parent < 0) { P[j] = t; R[j] = M; return; }
    const Rp = R[J.parent], q = P[J.parent]; P[j] = [0, 1, 2].map(i => q[i] + Rp[i][0] * t[0] + Rp[i][1] * t[1] + Rp[i][2] * t[2]); R[j] = mm(Rp, M);
  });
  return P;
}
// clip JSON (kit/motion/mocap/*.json): { name, src, fps, loop, n, J: joint names, p: ints [x,y,z]·J per frame (leg = 100, +x facing, y up, ground 0), c: { L, R } contact strings }
export const MOCAP_BONES = { spine1: ["hips", "chest"], spine2: ["chest", "neck"], neck: ["neck", "head"], head: ["head", "top"],
  ...Object.fromEntries([..."LR"].flatMap(s => [["arm" + s, ["sh" + s, "el" + s]], ["fore" + s, ["el" + s, "wr" + s]], ["hand" + s, ["wr" + s, "fi" + s]],
    ["thigh" + s, ["hip" + s, "kn" + s]], ["shin" + s, ["kn" + s, "an" + s]], ["foot" + s, ["an" + s, "to" + s]]])) };
function clipFrame(clip, g) {   // joint positions at global frame g (float); loops carry the root forward cycle by cycle
  const n = clip.n, nj = clip.J.length, per = n - 1; let cyc = 0, f = g;
  if (clip.loop) { cyc = Math.floor(g / per); f = g - cyc * per; } else f = clamp(g, 0, n - 1);
  const i0 = Math.min(Math.floor(f), n - 1), i1 = Math.min(i0 + 1, n - 1), k = f - i0, p = clip.p, D = [0, 2].map(a => p[per * nj * 3 + a] - p[a]);
  const out = {}; clip.J.forEach((nm, j) => { const o0 = (i0 * nj + j) * 3, o1 = (i1 * nj + j) * 3;
    out[nm] = [0, 1, 2].map(a => lerp(p[o0 + a], p[o1 + a], k) + (a === 1 ? 0 : cyc * D[a >> 1])); });
  return out;
}
const TABLES = new WeakMap();
// per clip and camera yaw, every frame read once as local angles, unwrapped against the frame before (no 360° spins), and a bone
// that points at the camera (no 2D direction) eases toward its previous value instead of guessing
function angleTable(clip, yaw) {
  let M = TABLES.get(clip.p); if (!M) TABLES.set(clip.p, M = new Map()); if (M.has(yaw)) return M.get(yaw);
  const cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), side = Math.abs(sy) < .5, T = [];
  for (let f = 0; f < clip.n; f++) {
    const Jg = clipFrame({ ...clip, loop: false }, f), J = {}, A = {}, R3 = {}, prev = T[f - 1];
    for (const k in Jg) { const [x, y, z] = Jg[k]; J[k] = [x * cy - z * sy, -y]; }
    const len3 = (u, v) => Math.hypot(...[0, 1, 2].map(i => Jg[v][i] - Jg[u][i])) || 1;
    for (const b of BONES) { const [u, v] = MOCAP_BONES[b]; A[b] = angOf(J[v][0] - J[u][0], J[v][1] - J[u][1]); R3[b] = Math.hypot(J[v][0] - J[u][0], J[v][1] - J[u][1]) / len3(u, v); }
    // the torso: CMU hip joints sit forward of the lumbar spine, so read the chord hips→neck and keep half of the spine's bend
    const tor = angOf(J.neck[0] - J.hips[0], J.neck[1] - J.hips[1]), bend = wrap(A.spine2 - A.spine1) * .5; A.spine1 = tor - bend / 2; A.spine2 = tor + bend / 2;
    const bend3 = (u, m, v) => { const a = [0, 1, 2].map(i => Jg[m][i] - Jg[u][i]), c = [0, 1, 2].map(i => Jg[v][i] - Jg[m][i]);
      return Math.acos(clamp((a[0] * c[0] + a[1] * c[1] + a[2] * c[2]) / (len3(u, m) * len3(m, v)), -1, 1)) * R2D; };
    const rot = prev ? prev.rot + wrap(wrap(A.spine1 - 180) - prev.rot) : wrap(A.spine1 - 180), a = {};   // the pelvis follows the torso, so hips flex against the body lying down too
    for (const b of BONES) {
      const pa = PARENT[b] === "root" ? A.spine1 - 180 : A[PARENT[b]], k = kind(b), x = b.slice(-1); let v = winTo(A[b] - pa - (REST[b] || 0), WIN[k] ?? -180);
      if (prev) { v = prev.a[b] + wrap(v - prev.a[b]); if (R3[b] < .45 && !(side && (k === "fore" || k === "shin"))) v = lerp(prev.a[b], v, clamp((R3[b] - .15) / .3)); }
      // side views: elbow / knee flexion = the 3D angle on the anatomical side (a forearm toward the camera is drawn folded, never
      // bent back); front views keep the projected fold, since there an arm mostly swings out to the side
      if (side && k === "fore") v = Math.min(bend3("sh" + x, "el" + x, "wr" + x), LIMITS.fore[1]);
      if (side && k === "shin") v = -Math.min(bend3("hip" + x, "kn" + x, "an" + x), -LIMITS.shin[0]);
      if (k === "hand") { v = clamp(.5 * v, -35, 35); if (prev) v = prev.a[b] + clamp(v - prev.a[b], -10, 10); }   // mocap wrists are noisy: half, ≤ 10°/frame
      a[b] = v;
    }
    const sep = (u, v) => (J[u][0] - J[v][0]) / len3(u, v);
    T.push({ a, rot, w: [clamp(sep("hipL", "hipR"), -1, 1), clamp(sep("shL", "shR"), -1, 1)] });
  }
  M.set(yaw, T); return T;
}
// ponytail: fixed calibration — CMU hip joints sit forward of the spine and the skull axis tips back, so a drawn torso and face
// read leaning back by ~6–10°; o.calib overrides per bone
export const CALIB = { spine1: -6, neck: -2, head: -4 };
/** Clip frame g (float) → pose on this rig: joints projected on a camera plane (yaw 0 side, 90 front), read back as local angles. */
export function retarget(rig, clip, g, o = {}) {
  const yaw = o.yaw ?? 0, cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), s = rig.legLen / 100, face = o.face ?? 1, at = o.at || [0, 0];
  const T = angleTable(clip, yaw), per = clip.n - 1, f = clip.loop ? g - Math.floor(g / per) * per : clamp(g, 0, per), i0 = Math.min(Math.floor(f), per), i1 = Math.min(i0 + 1, per), k = f - i0;
  const A = T[i0], B = T[i1], P = blank(), h = clipFrame(clip, g).hips;
  for (const b of BONES) P.a[b] = lerp(A.a[b], B.a[b], k) + ((o.calib ?? CALIB)[b] || 0);
  P.w = [0, 1].map(i => lerp(A.w[i], B.w[i], k)); P.near = cy >= 0 ? "R" : "L"; P.view = Math.abs(sy) < .5 ? "side" : "front";
  P.root = { x: at[0] + face * (h[0] * cy - h[2] * sy) * s, y: at[1] - h[1] * s, rot: lerp(A.rot, B.rot, k), face };
  for (const x of "LR") P.hand[x] = o.hand || "relaxed";
  return P;
}
const contact = (clip, s, g) => { const n = clip.n; let f = Math.round(g); f = clip.loop ? ((f % (n - 1)) + (n - 1)) % (n - 1) : clamp(f, 0, n - 1); return clip.c[s][f] === "1"; };
/** Clip pose at time t (s). o: { at, yaw, face, loop, speed, offset, lock (default on): feet held where they landed, released over 5 frames }. */
export function sampleClip(rig, clip, t, o = {}) {
  const loop = o.loop ?? clip.loop, C = { ...clip, loop }, g = (t * (o.speed ?? 1) + (o.offset ?? 0)) * clip.fps;
  let P = retarget(rig, C, g, o); if (o.lock === false) return P;
  const ank = (gf, s) => fk(rig, retarget(rig, C, gf, o)).p["ankle" + s], gi = Math.round(g);
  for (const s of "LR") {
    let e = gi, k = 0; while (!contact(C, s, e) && k < 5) { e--; k++; }     // in contact now, or released < 5 frames ago
    if (!contact(C, s, e) || (!loop && e < 0)) continue;
    let b = e, m = 0; while (contact(C, s, b - 1) && m < clip.n && (loop || b > 0)) { b--; m++; }
    const A = ank(b, s), w = e === gi ? 1 : EASE.io(1 - (g - e) / 5), now = fk(rig, P).p["ankle" + s];
    P = legIK(rig, P, s, [lerp(now[0], A[0], w), lerp(now[1], Math.min(A[1], now[1]), w)]).pose;   // x held; the heel may rise (roll onto the toe)
  }
  return P;
}
export const clipDuration = clip => (clip.n - 1) / clip.fps;

// —— 4. gestures from the voice ——
const STOP = new Set("a an the and or but of to in on at for with by from as is are was were be been am i you he she it we they me him her us them my your his its our their this that these those do did does not so if then than there here what who which when how just very can will would should could has have had into up out about over it's i'm".split(" "));
/** words.json line ([[word, start], …] or [{ w, s, e }]) → phrases [{ a, b, st: [stressed times] }]: breaks at punctuation or ≥ 0.3 s gaps. */
export function voicePhrases(words) {
  const W = words.map((x, i, A) => { const w = Array.isArray(x) ? x[0] : x.w, s = Array.isArray(x) ? x[1] : x.s, nx = A[i + 1], ns = nx ? (Array.isArray(nx) ? nx[1] : nx.s) : Infinity;
    return { w, s, e: Array.isArray(x) || x.e == null ? Math.min(ns - .02, s + .12 + .065 * w.length) : x.e, ns }; });
  const P = []; let cur = null;
  for (const x of W) {
    const clean = x.w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, ""), stressed = clean.length >= 3 && !STOP.has(clean) || /\d/.test(clean);
    if (!cur) P.push(cur = { a: x.s, b: x.e, st: [] });
    if (stressed && (!cur.st.length || x.s - cur.st[cur.st.length - 1] >= .32)) cur.st.push(+(x.s + .06).toFixed(3));   // the vowel lands ~60 ms after onset
    cur.b = x.e; if (/[,.;:!?—–]$/.test(x.w) || x.ns - x.e >= .3) cur = null;
  }
  return P;
}
// gesturing-arm poses (local angles, side / three-quarter view): arm, fore, hand + a hand shape
export const GPOSE = { rest: { arm: 4, fore: 12, hand: 4, h: "relaxed" }, low: { arm: 12, fore: 58, hand: 0, h: "relaxed" },
  palmUp: { arm: 24, fore: 88, hand: -10, h: "open" }, offer: { arm: 48, fore: 52, hand: -6, h: "open" }, point: { arm: 80, fore: 8, hand: 2, h: "point" },
  raise: { arm: 92, fore: 62, hand: -12, h: "open" }, beatUp: { arm: 26, fore: 104, hand: -14, h: "relaxed" }, beatDn: { arm: 20, fore: 74, hand: 6, h: "relaxed" },
  chest: { arm: 8, fore: 128, hand: -24, h: "flat" } };
const GT = { palmUp: ["palmUp"], offer: ["offer"], point: ["point"], raise: ["raise"], chest: ["chest"], beat: ["beatUp", "beatDn"] };
const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) / 2 ** 32; };
/** Gesture plan: per phrase one gesture whose STROKE lands on its first stressed word, beats on later stresses, a settle at the
 *  phrase end, arms down in pauses ≥ 1.1 s. → keys [{ t, g, e, dip }] for gestureArm. o.pool [[name, weight]], o.seed. */
export function gesturePlan(words, o = {}) {
  const ph = voicePhrases(words), pool = o.pool || [["palmUp", 1.4], ["offer", 1.1], ["beat", 1.2], ["point", .7], ["raise", .5], ["chest", .4]];
  const K = [{ t: -1e9, g: "rest" }], push = (t, g, e = "io", dip = 0) => { t = Math.max(t, K[K.length - 1].t + .06); K.push({ t, g, e, dip }); };
  let cur = "rest", prev = null;
  const pick = k => { const W = pool.filter(([g]) => g !== prev), tot = W.reduce((s, x) => s + x[1], 0); let r = hash((o.seed ?? "") + k) * tot;
    for (const [g, w] of W) if ((r -= w) < 0) return g; return W[0][0]; };
  ph.forEach((p, i) => {
    const G = pick(i); prev = G; const stroke = p.st[0] ?? p.a + .15, travel = cur === "rest" ? .42 : .3, last = K[K.length - 1].t;
    if (stroke - travel < last + .06 && p.b - p.a < .5) return;   // too short to gesture: hold
    push(stroke - travel, cur); push(stroke, GT[G][0], "out"); cur = GT[G][0];
    let since = stroke;
    for (const s of p.st.slice(1)) if (s < p.b + .05) {
      if (s - since > 1.3) { const G2 = pick(i * 7 + s); prev = G2; push(s - .3, cur); push(s, GT[G2][0], "out"); cur = GT[G2][0]; since = s; continue; }   // a long phrase moves on
      if (G === "beat") { push(s - .14, "beatUp"); push(s, "beatDn", "out"); cur = "beatDn"; } else { push(s - .12, cur, "io", -1); push(s + .05, cur, "out", 1); push(s + .3, cur); } }
    const nx = ph[i + 1], gap = nx ? nx.a - p.b : 99;
    push(p.b - .02, cur); push(p.b + .3, cur, "io", .6);                                 // settle: the hand sinks a little at the phrase end
    if (gap >= 1.1) { push(p.b + Math.min(1, gap * .6), gap > 2 ? "rest" : "low"); cur = gap > 2 ? "rest" : "low"; }
  });
  if (cur !== "rest") push(K[K.length - 1].t + .5, "rest");
  return K;
}
/** Arm angles at t from a plan (joint-space blend, a live drift while a gesture holds). → { arm, fore, hand, h } */
export function gestureArm(K, t, o = {}) {
  let i = 0; while (i + 1 < K.length && K[i + 1].t <= t) i++;
  const A = K[i], B = K[i + 1] || A, k = B === A ? 0 : (EASE[B.e] || EASE.io)(clamp((t - A.t) / (B.t - A.t))), P = o.poses || GPOSE;
  const pa = P[A.g], pb = P[B.g], dip = lerp(A.dip || 0, B.dip || 0, k), g = k < .5 ? A.g : B.g, live = g === "rest" ? 0 : 1;
  return { arm: lerp(pa.arm, pb.arm, k) - 3 * dip + live * 1.5 * Math.sin(t * 1.7), fore: lerp(pa.fore, pb.fore, k) - 9 * dip + live * 2 * Math.sin(t * 2.3 + 1),
    hand: lerp(pa.hand, pb.hand, k) + 8 * dip + live * 3 * Math.sin(t * 2.1 + .4), h: lerpHand(pa.h, pb.h, k), g };
}
export function applyArm(P, side, G) { const Q = clone(P); Q.a["arm" + side] = G.arm; Q.a["fore" + side] = G.fore; Q.a["hand" + side] = G.hand; Q.hand[side] = G.h; return clampPose(Q); }

// —— 5. validator ——
/** frames: [{ pose, contact?: { L, R } }] or poses, in frame order. Checks bone lengths, bend sides, attached hands, planted feet,
 *  limits and per-frame joint jumps. o: { maxJump: 25°, tol: 0.5 px, slide: 0.02 H } → { ok, fails } */
export function validate(rig, frames, o = {}) {
  const fails = [], L = rig.L, maxJ = o.maxJump ?? 25, tol = o.tol ?? .5, slide = (o.slide ?? .02) * rig.H, d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const bonesOf = s => [["sh" + s, "elbow" + s, L.arm], ["elbow" + s, "wrist" + s, L.fore], ["wrist" + s, "tip" + s, L.hand], ["hip" + s, "knee" + s, L.thigh], ["knee" + s, "ankle" + s, L.shin]];
  let prev = null, prevF = null;
  frames.forEach((fr, n) => {
    const P = fr.pose || fr, F = fk(rig, P), side = P.view ? P.view === "side" : Math.abs(P.w?.[0] ?? 0) < .5, bad = m => fails.length < 40 && fails.push(`frame ${n}: ${m}`);
    for (const s of "LR") {
      for (const [u, v, l] of bonesOf(s)) if (Math.abs(d(F.p[u], F.p[v]) - l) > tol) bad(`${u}-${v} length ${d(F.p[u], F.p[v]).toFixed(1)} ≠ ${l.toFixed(1)}`);
      if (d(handFrame(rig, P, s, F).wrist, F.p["wrist" + s]) > tol) bad(`hand ${s} off the wrist`);
      if (side && P.a["fore" + s] < -.5) bad(`elbow ${s} bends backwards (${P.a["fore" + s].toFixed(1)}°)`);
      if (side && P.a["shin" + s] > .5) bad(`knee ${s} bends backwards (${P.a["shin" + s].toFixed(1)}°)`);
      const dx = Math.abs(F.p["ankle" + s][0] - (prevF?.p["ankle" + s][0] ?? 0));   // skating = sliding along the ground (a rising heel is fine)
      if (fr.contact?.[s] && prev?.contact?.[s] && dx > slide) bad(`foot ${s} skates ${dx.toFixed(2)} px`);
    }
    if (side) for (const b of BONES) { const [lo, hi] = LIMITS[kind(b)]; if (P.a[b] < lo - .5 || P.a[b] > hi + .5) bad(`${b} ${P.a[b].toFixed(1)}° outside ${lo}…${hi}`); }
    if (prev) for (const b of BONES) { const j = Math.abs((prev.pose || prev).a[b] - P.a[b]); if (j > maxJ) bad(`${b} jumps ${j.toFixed(1)}°`); }
    prev = fr; prevF = F;
  });
  return { ok: !fails.length, fails };
}

// —— reference skin: flat cartoon (outlined groups, round joints, a hand attached at the wrist) ——
function cap(g, a, b, r0, r1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-6, an = Math.atan2(dy, dx), nx = -dy / l, ny = dx / l;
  g.moveTo(a[0] + nx * r0, a[1] + ny * r0); g.lineTo(b[0] + nx * r1, b[1] + ny * r1); g.arc(b[0], b[1], r1, an + Math.PI / 2, an - Math.PI / 2, true);
  g.lineTo(a[0] - nx * r0, a[1] - ny * r0); g.arc(a[0], a[1], r0, an - Math.PI / 2, an + Math.PI / 2, true); g.closePath();
}
const add2 = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l], rotv = (d, a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return [d[0] * c - d[1] * s, d[0] * s + d[1] * c]; };
/** Flat hand parts (capsules) at the wrist W along screen direction u; ts = -face puts the thumb forward of a hanging hand; shape from HANDS. */
export function handParts(W, u, len, shape, ts = 1) {
  const H = handOf(shape), v = [-u[1] * ts, u[0] * ts], parts = [], L = len, P = (a, b) => add2(add2(W, u, a * L), v, b * L);
  parts.push([P(.08, .02), P(.4, .03), .15 * L, .19 * L]);
  [.15, .05, -.05, -.15].forEach((lane, i) => {
    const c = H.curl[i], fl = [1, 1.06, .98, .8][i] * L; let p = P(.46, lane * 1.1), d = rotv(u, ts * H.spread * 40 * lane / .15);
    for (let j = 0; j < 2; j++) { const dj = rotv(d, ts * c * 55 * (j + 1)), q = add2(p, dj, [.3, .24][j] * fl * (1 - .55 * c)); parts.push([p, q, .065 * L * (1 - .1 * j), .058 * L * (1 - .1 * j)]); p = q; d = dj; }
  });
  const b = P(.14, .16), t1 = add2(b, rotv(u, ts * (8 + 34 * H.thumb)), .26 * L), t2 = add2(t1, rotv(u, ts * (2 + 18 * H.thumb)), .22 * L);
  parts.push([b, t1, .08 * L, .07 * L], [t1, t2, .068 * L, .06 * L]);
  return parts;
}
/** Draw the figure. st: { skin, top, bottom, shoe, hair, line, lw, sleeve: 1 long | 0 short, drawHand(ctx, frame) to swap in hand.js }. */
export function drawFigure(g, rig, P, st = {}) {
  const F = fk(rig, P), p = F.p, H = rig.H, L = rig.L, w = Math.abs(P.w?.[1] ?? 0), lw = st.lw ?? Math.max(1.5, H * .035), near = P.near || "R", far = near === "R" ? "L" : "R";
  const limbR = { arm: .17, fore: .14, thigh: .23, shin: .17 }, sc = Math.min(1, 7.5 / rig.heads) ** .35, R = k => limbR[k] * H * sc;
  const group = shapes => { g.save(); g.lineJoin = "round"; g.strokeStyle = st.line || "#2b2230"; g.lineWidth = lw * 2;
    for (const [fn] of shapes) { g.beginPath(); fn(); g.stroke(); } for (const [fn, col] of shapes) { g.beginPath(); fn(); g.fillStyle = col; g.fill(); } g.restore(); };
  const arm = s => { const S = [[() => cap(g, p["sh" + s], p["elbow" + s], R("arm"), R("arm") * .85), st.top || "#c84a3c"],
      [() => cap(g, p["elbow" + s], p["wrist" + s], R("fore") * 1.05, R("fore") * .8), st.sleeve ? st.top || "#c84a3c" : st.skin || "#e8b48f"]];
    const hf = handFrame(rig, P, s, F);
    if (!st.drawHand) for (const [a, b, r0, r1] of handParts(hf.wrist, hf.screen, L.hand, P.hand?.[s], -F.face)) S.push([() => cap(g, a, b, r0, r1), st.skin || "#e8b48f"]);
    group(S); if (st.drawHand) st.drawHand(g, hf, P.hand?.[s]); };
  const leg = s => group([[() => cap(g, p["hip" + s], p["knee" + s], R("thigh"), R("thigh") * .8), st.bottom || "#35507a"],
    [() => cap(g, p["knee" + s], p["ankle" + s], R("shin"), R("shin") * .75), st.bottom || "#35507a"],
    [() => cap(g, p["heel" + s], p["toe" + s], L.foot * .2, L.foot * .17), st.shoe || "#3a2c28"]]);
  arm(far); leg(far);
  const tw = lerp(.5, L.shoulder / H + .1, w) * H * sc, th = lerp(.5, L.hip / H + .2, Math.abs(P.w?.[0] ?? 0)) * H * sc;
  group([[() => cap(g, p.hip, p.chest, th, tw * .92), st.top || "#c84a3c"], [() => cap(g, p.chest, p.neckBase, tw * .95, tw * .82), st.top || "#c84a3c"],
    [() => cap(g, p.hipL, p.hipR, R("thigh") * 1.3, R("thigh") * 1.3), st.bottom || "#35507a"]]);
  leg(near);
  const ha = F.abs.head, hc = p.headC, f = F.face, r = L.head * .5, up = [f * Math.sin(ha * D2R), Math.cos(ha * D2R)], fw = [-up[1] * f, up[0] * f], ang = Math.atan2(fw[1], fw[0]);
  group([[() => cap(g, p.neckBase, p.neckTop, R("fore") * .9, R("fore") * .9), st.skin || "#e8b48f"], [() => g.ellipse(hc[0], hc[1], r * .9, r, ang, 0, Math.PI * 2), st.skin || "#e8b48f"]]);
  // hair over the crown and the back of the skull, one eye on the facing side: a reference look only
  g.save(); g.beginPath(); g.ellipse(hc[0], hc[1], r * .94, r * 1.04, ang, -f * 1.05, f * 2.25, f > 0); g.lineTo(...add2(add2(hc, fw, -r * .12), up, -r * .2)); g.closePath();
  g.fillStyle = st.hair || "#3b2a22"; g.fill(); g.strokeStyle = st.line || "#2b2230"; g.lineWidth = lw; g.stroke();
  const E = add2(add2(hc, fw, r * .5), up, r * .08); g.beginPath(); g.ellipse(E[0], E[1], r * .07, r * .12, ang, 0, Math.PI * 2); g.fillStyle = st.line || "#2b2230"; g.fill(); g.restore();
  arm(near);
  return F;
}

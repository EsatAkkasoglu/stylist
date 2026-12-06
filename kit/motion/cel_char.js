// 2D cel character: parts per view on rig2d's skeleton, layered 3D-placed hair locks, fixed-threshold form shadows, joint correctives, hand.js hands, staggered expressions, anatomy checks A1-A16, model sheet.
/**
 * kit/motion/cel_char.js — dependency-free ES module next to rig2d.js and hand.js. For 2D character styles (80s cel anime,
 * storybook, flat TV cartoon): a character is a SPEC (proportions in head heights, face, hair, outfit, palette); every view has
 * its own construction (an animator's model sheet, never a rotated 3D model); parts hang on rig2d bones, so poses, IK, mocap,
 * follow-through and rig2d.validate all apply. Pure data first (build → layers of polygons + landmarks, testable in Node),
 * then draw (flat base + one hard shadow + optional rim + thin line).
 *
 *   import * as C from "./cel_char.js";
 *   const kid = C.makeChar({ family: "anime", heads: 7, hair: { style: "bob" }, outfit: { top: { kind: "jacket" } }, palette: { … } });
 *   const pose = C.standPose(kid, "3q", { face: 1 });                       // rig2d pose + view, expr, look, blink, hair time …
 *   pose.expr = "worried"; pose.a.armR = 30;                                // any rig2d local angle; R.reach / R.poseAt / R.follow work
 *   C.draw(ctx, kid, pose, { x: 640, y: C.floorY(kid, pose, 660, 90), scale: 90, light: [.55, .83], rim: "#3FE0E8", lw: 2 });
 *   C.checkAnatomy(kid) → { ok, checks: [{ id: "A10", label, value, lo, hi, ok, kind: "measured" | "look" }] }   (research A1-A16)
 * Order: write the spec fresh for each film (never reuse a preset character), run checkAnatomy on it before drawing anything
 * (it builds the outlines without a canvas and measures the drawn landmarks, so a bad jaw or shoulder fails even when the
 * spec numbers look right), then draw the sheet and review it by eye for 2-3 rounds. Parts pivot on the rig's joints, so
 * shoulders and elbows cannot drift.
 * Drawing rules built in (studied from 80s cel turnarounds, measured, never traced):
 *   hands: about 0.65 HH and slimmer than real; a hanging hand is a soft cascade, almost a loose fist, the thumb along the
 *     index; grips stack four fingers round the object, the thumb crossing; spread fingers only for an open palm.
 *   sleeves: looser than the arm, gathered folds stacked just above a ribbed cuff that is wider than the wrist.
 *   blouson: the body puffs over a ribbed hem that gathers it in; open front shows the top; lapels lie flat.
 *   folds: few and graphic; zigzags on the inner elbow and behind the knee, long tension lines from the stress points.
 *   trousers: straight with a slight taper, hip and seat volume, a soft knee, rolled cuffs with thickness.
 *   back view: a yoke seam across the shoulder blades, pull folds from the armpits, back pockets, the backs of the hands.
 *   hair: wider than the skull at the temples and the jaw, ends curling under, a fringe of separate locks, the ear covered,
 *     a shorter nape, the highlight a band broken lock by lock; hair spec: len, sideLen, bangLen, vol, locks (30), overlap,
 *     fringeDeg, earDeg, sweep, curl, nape, coverEars, shadeTh, hiTh, hiRing; outfit.headband { style: "alice", tilt, w } is a band over the crown on the same 3D head.
 *   C.drawSheet(ctx, kid, { expressions: ["neutral", "worried", "joy"], actions: [{ pose, prop }] })   // the design gate
 * Learned from robinson-crusoe / hd2d-roman (docs/lessons-crusoe-sherlock.md):
 *   form: each round part (limb, sleeve, trouser leg, trunk) gets ONE hard shadow shape from a fixed threshold on N·L of its own
 *     cross-section (formShade, FORM_TH): it follows the taper and moves across the part as it turns, never an offset copy.
 *   hair: layered locks laid as meridians from one crown pole on a 3D skull, turned by the view's yaw (front/3q/side/back are one
 *     design), each lock its own shape, shadow and broken highlight; side locks sweep back to the ear so the face stays clear.
 *   joints: elbow corrective by bend angle (the flexed side bulges, sleeves follow); a heads change scales torso, legs and arms.
 *   hands: natural size, relaxed = open graded curl with the thumb beside the index (never a fist, a claw or splayed).
 *   expressions: C.exprChange(from, to, t) moves brows, eyes, mouth and blush on staggered clocks with a Back ease, on twos.
 * Units: HH = head height (crown to chin of the skull). Views: "front" | "3q" | "side" | "back"; pose.root.face = ±1 mirrors.
 * pose extras: view, expr (name or {brow:[raise, tilt], eye:{open, shape, look}, mouth:{shape, open}, blush}), look [x,y],
 * blink 0..1, mouth (overrides expr mouth: "a" | "o" | "m" | "line" …), hairT (s, for sway; step it on twos), wind [x,y] in HH,
 * hands { L, R }: hand.js preset names (or poses) + handCam { L: {yaw, pitch}, R }.
 */
import * as R from "./rig2d.js";
import * as HJ from "./hand.js";

const D2R = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1], len = a => Math.hypot(a[0], a[1]), nrm = a => mul(a, 1 / (len(a) || 1)), perp = a => [-a[1], a[0]];
const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], sstep = k => (k = clamp(k), k * k * (3 - 2 * k));
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rotv = (v, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };

// ———————————————— geometry ————————————————
/** Catmull-Rom through pts ([x, y] or [x, y, 1] = sharp corner), n samples per span. */
export function smooth(pts, closed = true, n = 6) {
  const N = pts.length, out = [], g = i => closed ? pts[(i % N + N) % N] : pts[clamp(i, 0, N - 1)];
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p1 = g(i), p2 = g(i + 1), p0 = p1[2] ? p1 : g(i - 1), p3 = p2[2] ? p2 : g(i + 2);
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); }
  }
  if (!closed) out.push(pts[N - 1].slice(0, 2));
  return out;
}
export const area = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const orient = P => area(P) < 0 ? P.slice().reverse() : P;
export function bounds(P) { const xs = P.map(p => p[0]), ys = P.map(p => p[1]); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; }
/** Crossings of polygon P with the line y = c (axis 1) or x = c (axis 0): the other coordinate of each crossing. */
export function cross(P, c, axis = 1) {
  const o = 1 - axis, r = [];
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length];
    if ((a[axis] - c) * (b[axis] - c) < 0 || (a[axis] === c && b[axis] !== c)) r.push(a[o] + (b[o] - a[o]) * (c - a[axis]) / (b[axis] - a[axis])); }
  return r.sort((x, y) => x - y);
}
export function inside(P, q) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j];
  if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
/** Distance from q to the outline of polygon P. */
export function polyDist(P, q) { let m = Infinity; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], e = sub(b, a), t = clamp(dot(sub(q, a), e) / (dot(e, e) || 1));
  m = Math.min(m, len(sub(q, add(a, mul(e, t))))); } return m; }
const ellipse = (c, rx, ry, rot = 0, n = 28) => Array.from({ length: n }, (_, i) => add(c, rotv([Math.cos(i / n * 2 * Math.PI) * rx, Math.sin(i / n * 2 * Math.PI) * ry], rot)));
const quadP = (a, pk, b, n = 8) => quad(a, sub(mul(pk, 2), mix(a, b, .5)), b, n);   // passes through pk
const quad = (a, c, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return add(add(mul(a, (1 - t) ** 2), mul(c, 2 * t * (1 - t))), mul(b, t * t)); });
/** Local frame: at(s, d) = o + x·s + y·d (x, y already scaled to pixels). */
const frame = (o, x, y) => ({ o, x, y, at: (s, d) => [o[0] + x[0] * s + y[0] * d, o[1] + x[1] * s + y[1] * d] });
const mapP = (Fr, pts) => pts.map(p => p.length > 2 ? [...Fr.at(p[0], p[1]), p[2]] : Fr.at(p[0], p[1]));
/** A tapered limb A→B: out / inn = [[t, r]] radius profiles (HH; t along the bone), n = unit "out" side, sc = px per HH. */
function limb(A, B, sc, out, inn, n, o = {}) {
  const u = nrm(sub(B, A)), Lb = len(sub(B, A)), P = (t, r, s) => add(add(A, mul(u, t * Lb)), mul(n, s * r * sc));
  const so = smooth(out.map(([t, r]) => [t, r]), false, 4), si = smooth(inn.map(([t, r]) => [t, r]), false, 4);
  const pts = [...(o.start || []), ...so.map(([t, r]) => P(t, r, 1))], rb = (out.at(-1)[1] + inn.at(-1)[1]) / 2, tb = out.at(-1)[0];
  if (o.capB !== false) for (let k = 1; k < 8; k++) { const a = k / 8 * Math.PI, c = add(A, mul(u, tb * Lb)); pts.push(add(c, add(mul(n, Math.cos(a) * rb * sc), mul(u, Math.sin(a) * rb * sc * .9)))); }
  pts.push(...si.reverse().map(([t, r]) => P(t, r, -1)), ...(o.end || []));
  if (o.capA) { const ra = (out[0][1] + inn[0][1]) / 2, c = add(A, mul(u, out[0][0] * Lb)); for (let k = 1; k < 8; k++) { const a = k / 8 * Math.PI; pts.push(add(c, add(mul(n, -Math.cos(a) * ra * sc), mul(u, -Math.sin(a) * ra * sc * .9)))); } }
  return pts;
}
/** A band of width w0→w1 (px) along a polyline: collars, straps, ribbons. */
export function strip(pts, w0, w1 = w0) { const P = smooth(pts, false, 4), n = P.length, L = [], Rr = [];
  P.forEach((q, i) => { const d = nrm(sub(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)])), w = lerp(w0, w1, i / (n - 1)) / 2, nn = perp(d); L.push(add(q, mul(nn, w))); Rr.push(add(q, mul(nn, -w))); });
  return [...L, ...Rr.reverse()]; }
const offsetProf = (prof, f) => prof.map(([t, r]) => [t, r + (typeof f === "function" ? f(t) : f)]);
/** The form shadow of a round part (a cylinder along A→B with radius profiles out/inn on the +n / −n side), from the Crusoe
 *  tone rule: a FIXED threshold on N·L, never per frame. The cross-section normal at angle φ is cos φ·n + sin φ·view; the
 *  terminator sits where (cos φ·Ln + sin φ·Lz) = th, so it moves across the limb as the limb turns against the light and keeps
 *  the limb's taper. Returns one polygon over the dark side (overshooting outward; draw() clips it to the part). */
export const FORM_TH = .12, FORM_LZ = .62;
/** Cloth folds are FLAT shadow shapes in the part's shade tone (never scratch lines): a triangle from a base of width w at b to a
 *  tip, or a diamond. Screen px. Clip to the garment when drawing (draw() does). */
export const foldTri = (b, tip, w) => { const d = nrm(sub(tip, b)), n = perp(d); return [add(b, mul(n, w / 2)), tip, add(b, mul(n, -w / 2))]; };
export const foldDiamond = (a, c, w) => { const m = mix(a, c, .5), n = perp(nrm(sub(c, a))); return [a, add(m, mul(n, w / 2)), c, add(m, mul(n, -w / 2))]; };
function formShade(A, B, sc, out, inn, n, Lt, o = {}) {
  const L3 = [-Lt[0], -Lt[1], o.lz ?? FORM_LZ], l = Math.hypot(...L3), ln = dot(n, [L3[0] / l, L3[1] / l]), lz = L3[2] / l, th = o.th ?? FORM_TH;
  const Rr = Math.hypot(ln, lz); if (th >= Rr) return null;
  const f0 = Math.atan2(lz, ln), dl = Math.acos(th / Rr), fb = ln >= 0 ? f0 + dl : f0 - dl;
  if (fb >= Math.PI || fb <= 0) return null;
  const u = nrm(sub(B, A)), Lb = len(sub(B, A)), cs = Math.cos(fb), t0 = o.t0 ?? 0, t1 = o.t1 ?? 1, edge = [], far = [], sg = ln >= 0 ? -1 : 1;
  for (let i = 0; i <= 12; i++) { const t = lerp(t0, t1, i / 12), rp = pl(out, t), rn = pl(inn, t), base = add(A, mul(u, t * Lb));
    const fade = o.fadeA ? sstep((t - t0) / o.fadeA) : 1, wav = o.wave ? o.wave * Math.sin(t * (o.waveF ?? 11) + (o.phase ?? 0)) : 0;   // cloth: a wavy terminator
    const sOff = lerp(sg * (sg > 0 ? rp : rn), (cs >= 0 ? cs * rp : cs * rn) + wav, fade);   // the shadow can enter from the far edge (no hard end)
    edge.push(add(base, mul(n, sOff * sc))); far.push(add(base, mul(n, sg * ((sg > 0 ? rp : rn) + .25) * sc))); }
  return [...edge, ...far.reverse()];
}

// ———————————————— the spec ————————————————
/** Proportion and face families (HH). anime: research A1-A16 anime column; cartoon / storybook: rounder, bigger heads. */
export const FAMILIES = {
  anime: { heads: 7, crownSh: 1.35, sh: .52, trap: 15, neckW: .13, waist: .3, hipW: .44, bust: .42, arm: 1.32, fore: 1.12, hand: .76, thigh: 1.72, shin: 1.48, ankle: .3, hip: .2,
    head: { R: .41, cheekW: .375, jawW: .245, jawY: .86, chinW: .04, eyeY: .59, eyeW: .2, eyeH: .175, eyeGap: .18, noseUp: .42, mouthUp: .23, mouthW: .1, face: "anime" },
    limbR: { arm: .085, fore: .072, wrist: .052, thigh: .2, knee: .105, calf: .115, ankle: .058 } },
  cartoon: { heads: 4.5, crownSh: 1.15, sh: .5, trap: 12, neckW: .14, waist: .36, hipW: .44, bust: .4, arm: .78, fore: .66, hand: .61, thigh: .92, shin: .78, ankle: .2, hip: .2,
    head: { R: .46, cheekW: .45, jawW: .4, jawY: .8, chinW: .2, eyeY: .57, eyeW: .17, eyeH: .2, eyeGap: .2, noseUp: .46, mouthUp: .24, mouthW: .14, face: "cartoon" },
    limbR: { arm: .1, fore: .09, wrist: .07, thigh: .17, knee: .12, calf: .125, ankle: .085 } },
  storybook: { heads: 5.5, crownSh: 1.25, sh: .5, trap: 14, neckW: .13, waist: .33, hipW: .42, bust: .4, arm: 1.0, fore: .86, hand: .66, thigh: 1.22, shin: 1.05, ankle: .24, hip: .19,
    head: { R: .44, cheekW: .42, jawW: .34, jawY: .82, chinW: .12, eyeY: .58, eyeW: .12, eyeH: .14, eyeGap: .2, noseUp: .44, mouthUp: .23, mouthW: .1, face: "dot" },
    limbR: { arm: .09, fore: .078, wrist: .058, thigh: .18, knee: .11, calf: .12, ankle: .065 } },
};
const PAL = { line: "#2A1E24", skin: "#F6D9C4", skinShade: "#C98F8A", hair: "#4B2E5A", hairShade: "#2E1B3E", hairHi: "#8A6AA8", eye: "#5A3A7A", eyeDark: "#2A1E3A",
  white: "#FFFDF6", mouth: "#7A2E3A", tongue: "#D9737A", blush: "#E99A9A", top: "#E8DCC0", topShade: "#B8A58E", trim: "#C2453F", trimShade: "#8C2E30",
  inner: "#3B4A7A", innerShade: "#26305A", bottom: "#3D4F7E", bottomShade: "#27345A", shoe: "#F2EEE6", shoeShade: "#B9B2AA", sole: "#C2453F", band: "#C2453F", bandShade: "#8C2E30" };
const deep = (a, b) => { const o = { ...a }; for (const k in b || {}) o[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) ? deep(a[k] || {}, b[k]) : b[k]; return o; };
/** spec → character: merged proportions, a rig2d rig in HH units (H = 1), palette, hair and outfit. */
export function makeChar(spec = {}) {
  const fam = FAMILIES[spec.family || "anime"], P = deep(fam, spec.body || {}), heads = spec.heads ?? P.heads;
  // a heads change scales everything below the shoulders together (torso, legs AND arms), so the elbow stays at the navel and
  // the wrist at the crotch (A15); only a spec.body override changes one segment alone
  const k = (heads - P.crownSh) / Math.max(.1, fam.heads - fam.crownSh), kk = n => spec.body?.[n] != null ? P[n] : P[n] * k;
  const spine = (fam.heads - fam.crownSh - fam.thigh - fam.shin - fam.ankle) * k;
  const L = { head: 1, neck: P.crownSh - 1, spine2: spine * .58, spine1: spine * .42, arm: kk("arm"), fore: kk("fore"), hand: P.hand, thigh: kk("thigh"), shin: kk("shin"), ankle: kk("ankle"),
    foot: P.hand * 1.35, shoulder: P.sh, hip: P.hip };
  const head = deep(P.head, spec.face || {});
  return { spec, name: spec.name || "character", family: spec.family || "anime", heads, P, head, rig: { heads, H: 1, L, legLen: L.thigh + L.shin + L.ankle },
    hair: deep({ style: "bob", len: 1.18, vol: .065, bangLen: .5, sideLen: 1.0 }, spec.hair || {}),
    outfit: deep({ top: { kind: "jacket", hem: 1.95, loose: .09, collar: "band", sleeve: "long" }, inner: { kind: "tee" }, bottom: { kind: "trousers", rise: 1.15 }, shoes: { kind: "sneaker" }, headband: null }, spec.outfit || {}),
    pal: { ...PAL, ...(spec.palette || {}) } };
}
const W_OF = { front: [1, 1], "3q": [.7, .7], side: [0, 0], back: [-1, -1] };
/** A relaxed standing pose in a view (arms down, slight contrapposto); pass rig2d angles in o.a. */
export function standPose(ch, view = "front", o = {}) {
  const side = view === "side" || view === "3q", P = R.restPose({ root: { x: 0, y: 0, face: o.face ?? 1 } });
  Object.assign(P.a, side ? { armL: -4, foreL: 10, armR: 6, foreR: 14, thighL: 2, thighR: -2 } : view === "back" ? { armL: -7, foreL: -4, armR: 7, foreR: 4 } : { armL: 7, foreL: 6, armR: -7, foreR: -6, thighL: 4, shinL: -7, footL: 3, thighR: -1.5 }, o.a || {});
  P.w = W_OF[view].slice(); P.view = view; P.near = o.near || "R"; P.expr = o.expr || "neutral";
  return P;
}
/** y (px) to give draw() so the lowest sole of this pose stands on floor y. */
export function floorY(ch, pose, floor, scale) { const F = R.fk(ch.rig, { ...pose, root: { ...pose.root, x: 0, y: 0 } }); return floor - Math.max(F.p.soleL[1], F.p.soleR[1]) * scale; }

// ———————————————— expressions ————————————————
export const EXPR = {
  neutral: { brow: [0, 0], eye: { open: 1 }, mouth: { shape: "line" } },
  smile: { brow: [.01, .1], eye: { open: .88 }, mouth: { shape: "smile" } },
  joy: { brow: [.035, .25], eye: { shape: "happy" }, mouth: { shape: "open", open: .75, smile: 1 }, blush: 1 },
  worried: { brow: [.02, 1], eye: { open: 1, look: [0, .15] }, mouth: { shape: "frown", open: .12 } },
  determined: { brow: [-.012, -.9], eye: { open: .78 }, mouth: { shape: "set" } },
  surprised: { brow: [.05, .35], eye: { open: 1.12, shape: "wide" }, mouth: { shape: "o", open: .6 } },
  sad: { brow: [.0, .9], eye: { open: .7, look: [0, .3] }, mouth: { shape: "frown" } },
  shout: { brow: [-.01, -.7], eye: { open: .95 }, mouth: { shape: "open", open: 1 } },
  talkA: { mouth: { shape: "open", open: .55 } }, talkO: { mouth: { shape: "o", open: .45 } }, talkM: { mouth: { shape: "line" } },
};
/** An expression change with overlapping action (studied from hand-built SVG + GSAP character work): every face part moves on
 *  its own clock: brows lead, the eyes follow 2 frames later, the mouth 3, the blush last, each with a Back ease that
 *  overshoots a little and settles; held drawings on twos. t in seconds since the change; returns an expr object for pose.expr.
 *  o: { fps: 12, dur: 0.33 s per part, lag: { brow: 0, eye: 2, mouth: 3, blush: 4 } frames, over: 1.6 (Back overshoot) } */
export function exprChange(from, to, t, o = {}) {
  const A = typeof from === "string" ? EXPR[from] || EXPR.neutral : from, B = typeof to === "string" ? EXPR[to] || EXPR.neutral : to, base = EXPR.neutral;
  const fps = o.fps ?? 12, tq = Math.floor(t * fps + 1e-6) / fps, lag = { brow: 0, eye: 2, mouth: 3, blush: 4, ...(o.lag || {}) }, dur = o.dur ?? .33, ov = o.over ?? 1.6;
  const back = x => { x = clamp(x); const c = ov + 1; return 1 + c * (x - 1) ** 3 + ov * (x - 1) ** 2; };   // easeOutBack
  const k = part => back((tq - lag[part] / fps) / dur), mixN = (a, b, w) => a + (b - a) * w;
  const ea = { ...base.eye, ...(A.eye || {}) }, eb = { ...base.eye, ...(B.eye || {}) }, ma = { ...base.mouth, ...(A.mouth || {}) }, mb = { ...base.mouth, ...(B.mouth || {}) };
  const bA = A.brow || base.brow, bB = B.brow || base.brow, kb = k("brow"), ke = k("eye"), km = k("mouth");
  return { brow: [mixN(bA[0], bB[0], kb), mixN(bA[1], bB[1], kb)],
    eye: { ...(ke < .5 ? ea : eb), open: mixN(ea.open ?? 1, eb.open ?? 1, ke), look: [0, 1].map(i => mixN((ea.look || [0, 0])[i], (eb.look || [0, 0])[i], ke)) },
    mouth: { ...(km < .5 ? ma : mb), open: Math.max(0, mixN(ma.open ?? 0, mb.open ?? 0, km)), smile: mixN(ma.smile ?? 0, mb.smile ?? 0, km) },
    blush: mixN(A.blush || 0, B.blush || 0, clamp((tq - lag.blush / fps) / dur)) };
}
const exprOf = (pose) => { const e = typeof pose.expr === "string" ? EXPR[pose.expr] || EXPR.neutral : pose.expr || EXPR.neutral, base = EXPR.neutral;
  const x = { brow: e.brow || base.brow, eye: { ...base.eye, ...(e.eye || {}) }, mouth: { ...base.mouth, ...(e.mouth || {}) }, blush: e.blush || 0 };
  if (pose.mouth) x.mouth = typeof pose.mouth === "string" ? (EXPR["talk" + pose.mouth.toUpperCase()] || EXPR[pose.mouth] || {}).mouth || { shape: pose.mouth } : pose.mouth;
  if (pose.look) x.eye.look = pose.look; if (pose.blink != null) x.eye.open = (x.eye.open ?? 1) * (1 - pose.blink);
  return x; };

// ———————————————— head: one construction per view (head-local HH: s toward the facing side, d down from the crown) ————————————————
function headSkin(h, view) {
  const { R: r, cheekW, jawW, jawY, chinW, eyeY } = h;
  if (view === "front" || view === "back") { const half = [[r * .62, .055], [r * .93, .19], [r, .4], [cheekW, eyeY + .07], [jawW, jawY], [chinW, .985]];
    return [[0, 0], ...half, [0, 1.0], ...half.slice().reverse().map(([s, d]) => [-s, d])]; }
  if (view === "3q") { const cx = .16;
    return [[-.02, 0], [.24, .06], [.36, .2], [r * .95, .4], [r * .92, eyeY - .025], [cheekW + .015, eyeY + .06], [jawW + .07, jawY - .04], [cx + chinW + .05, .965], [cx + .03, 1.0, 1],
      [cx - .07, .985], [-.13, jawY + .01], [-.19, .74], [-r * .86, .62], [-r, .42], [-r * .88, .2], [-.2, .05]]; }
  return [[0, 0], [.22, .06], [.33, .22], [.355, .42], [.36, .52], [.335, .575], [.365, .68], [.405, .80, 1], [.38, .835], [.378, .875], [.366, .905], [.364, .935], [.338, .975],   // side
    [.29, 1.0], [.17, .97], [.02, .88], [-.07, .81], [-.11, .72], [-r * .8, .66], [-r * 1.06, .45], [-r, .22], [-.24, .06]];
}
const EYES = { front: h => [{ c: [-(h.eyeGap / 2 + h.eyeW / 2), h.eyeY], w: h.eyeW, o: -1 }, { c: [h.eyeGap / 2 + h.eyeW / 2, h.eyeY], w: h.eyeW, o: 1 }],
  "3q": h => [{ c: [-.035, h.eyeY], w: h.eyeW, o: -1 }, { c: [.275, h.eyeY], w: h.eyeW * .66, o: 1, far: 1 }],
  side: h => [{ c: [.275, h.eyeY], w: h.eyeW * .45, o: 1, profile: 1 }], back: () => [] };
const FACE_X = { front: 0, "3q": .17, side: .36, back: 0 };
/** Head layers in head-local coordinates (mapped later). */
function headParts(ch, view, x, Fr, sc, pal) {
  const h = ch.head, L = [], at = pts => mapP(Fr, pts), skin = orient(at(smooth(headSkin(h, view), true, 5)));
  const mark = { skin }, chinD = 1, eyeD = h.eyeY, noseD = chinD - h.noseUp * (chinD - eyeD), mouthD = chinD - h.mouthUp * (chinD - eyeD);
  const ear = view === "front" ? [[-1, [-h.R - .005, h.eyeY - .03]], [1, [h.R + .005, h.eyeY - .03]]] : view === "3q" ? [[-1, [-.24, h.eyeY - .02]]] : view === "side" ? [[-1, [-.06, h.eyeY - .02]]] : [[-1, [-h.R - .005, h.eyeY - .03]], [1, [h.R + .005, h.eyeY - .03]]];
  for (const [o, c] of (ch.hair.coverEars ?? ch.hair.len > .85 ? [] : ear)) { /* a bob or longer hair covers the ears (hair.coverEars overrides) */ const w = view === "side" || view === "3q" ? .085 : .06, e = [[c[0], c[1]], [c[0] + o * w, c[1] - .01], [c[0] + o * w * 1.15, c[1] + .07], [c[0] + o * w * .6, c[1] + .17], [c[0], c[1] + .16]];
    L.push({ name: "ear", z: 4, polys: [orient(at(smooth(e, true, 4)))], fill: pal.skin, shade: pal.skinShade, shadeD: .025 }); }
  L.push({ name: "headSkin", z: 5, polys: [skin], fill: pal.skin, shade: pal.skinShade, shadeD: view === "side" ? .025 : .028, rim: true });
  if (view === "back") return { L, mark };
  const fx = FACE_X[view], ex = h.face, eyes = EYES[view](h), line = [];
  // eyes
  for (const E of eyes) {
    const op = clamp(x.eye.open ?? 1, 0, 1.15), shape = x.eye.shape || "normal", w = E.w, hh = h.eyeH * (E.far ? .95 : 1), c = E.c, o = E.o, lk = x.eye.look || [0, 0];
    if (ex === "dot") { L.push({ name: "eye", z: 7, polys: [at(ellipse([c[0] + lk[0] * .01, c[1]], .028 * (E.far ? .7 : 1), .036 * Math.max(.15, op)))], fill: pal.line, line: false }); mark.eyes = (mark.eyes || []).concat([{ c: at([c]).pop(), w: .06 * sc, inner: at([[c[0] - o * .03, c[1]]]).pop(), outer: at([[c[0] + o * .03, c[1]]]).pop() }]); continue; }
    const I = [c[0] - o * w * .5, c[1] + hh * .05], O = [c[0] + o * w * .5, c[1] - hh * .12], top = c[1] - hh * .55;
    if (E.profile) {   // side view: an opening toward the nose, set back from its tip
      const front = [c[0] + w * .55, c[1] + hh * .08], bt = [c[0] - w * .5, c[1] + hh * .42], tp = [c[0] - w * .55, top + hh * .1];
      const lidY = (1 - Math.min(1, op)) * hh * .9, white = at([front, [c[0], top + lidY], tp, [c[0] - w * .62, c[1]], bt, [c[0] + w * .2, c[1] + hh * .38]]);
      if (op > .12 && shape !== "happy") { L.push({ name: "eyeWhite", z: 7, polys: [white], fill: pal.white, line: false, kind: "eye",
        iris: at(ellipse([c[0] + w * .05 + lk[0] * .01, c[1] + hh * .05 + lk[1] * .02], w * .42, hh * .44)), pupil: at(ellipse([c[0] + w * .1, c[1]], w * .2, hh * .25)),
        hi: [at(ellipse([c[0] - w * .1, c[1] - hh * .2], w * .14, hh * .12)), at(ellipse([c[0] + w * .25, c[1] + hh * .22], w * .07, w * .07))] }); }
      L.push({ name: "lid", z: 8, polys: [at([[front[0] + .01, front[1] - hh * .02], [c[0], top + lidY - hh * .06], [tp[0] - .025, tp[1] + hh * .05], [tp[0] - .05, tp[1] + hh * .32, 1], [tp[0] - .01, tp[1] + hh * .14], [c[0], top + lidY + hh * .08]])], fill: pal.line, line: false });
      mark.eyes = (mark.eyes || []).concat([{ c: at([c]).pop(), w: w * sc, inner: at([front]).pop(), outer: at([tp]).pop() }]); continue;
    }
    mark.eyes = (mark.eyes || []).concat([{ c: at([c]).pop(), w: w * sc, inner: at([I]).pop(), outer: at([O]).pop() }]);
    if (ex === "cartoon") { const ry = hh * .5 * Math.max(.08, Math.min(1, op));
      L.push({ name: "eyeWhite", z: 7, polys: [at(ellipse([c[0], c[1]], w * .5, ry))], fill: pal.white, kind: "eye", iris: at(ellipse([c[0] + lk[0] * w * .2, c[1] + hh * .08 + lk[1] * hh * .1], w * .3, Math.min(ry, hh * .36))),
        pupil: at(ellipse([c[0] + lk[0] * w * .2, c[1] + hh * .1], w * .14, Math.min(ry, hh * .2))), hi: [at(ellipse([c[0] - w * .08, c[1] - hh * .1], w * .09, w * .09))] }); continue; }
    if (shape === "happy" || op < .12) {   // closed: a lid line (blink: arcs down; happy: arcs up)
      const up = shape === "happy" ? -1 : 1, mid = [c[0], c[1] + up * hh * .14];
      L.push({ name: "lidClosed", z: 8, polys: [at([...quad([I[0], I[1] + hh * .05], mid, [O[0], O[1] + hh * .16], 10), [O[0] + o * w * .1, O[1] + hh * .08], ...quad([O[0], O[1] + hh * .26], [mid[0], mid[1] + hh * .1], [I[0], I[1] + hh * .1], 10).slice(1)])], fill: pal.line, line: false });
      continue;
    }
    const lid = top + (1 - Math.min(1, op)) * hh * .8, wide = shape === "wide" ? 1.08 : 1, pk = [c[0] + o * w * .1, lid - hh * .04 * wide];
    const upper = [...quadP(I, pk, O, 12)], lower = quadP([O[0] - o * w * .06, O[1] + hh * .38], [c[0], c[1] + hh * .56 * wide], [I[0] + o * w * .03, I[1] + hh * .12], 10);
    const white = at([...upper, ...lower]), ic = [c[0] + lk[0] * w * .16, c[1] + hh * .06 + lk[1] * hh * .12], rx = w * .3 * (E.far ? 1.05 : 1), ry = hh * .56 * (shape === "wide" ? .85 : 1);
    L.push({ name: "eyeWhite", z: 7, polys: [white], fill: pal.white, line: false, kind: "eye", iris: at(ellipse(ic, rx, ry)), irisTop: at(ellipse([ic[0], ic[1] - ry * .5], rx * 1.1, ry * .6)),
      pupil: at(ellipse([ic[0], ic[1] - ry * .05], rx * .48, ry * .55)), hi: [at(ellipse([ic[0] - rx * .38, ic[1] - ry * .42], rx * .42, ry * .3, -.3)), at(ellipse([ic[0] + rx * .42, ic[1] + ry * .38], rx * .17, rx * .17))],
      irisLight: at(ellipse([ic[0], ic[1] + ry * .45], rx * .7, ry * .35)) });
    const lidPoly = [...quadP([I[0] - o * w * .02, I[1] + hh * .02], pk, O, 12), [O[0] + o * w * .16, O[1] + hh * .22, 1], [O[0] + o * w * .03, O[1] + hh * .1],
      ...quadP([O[0] - o * w * .02, O[1] + hh * .1], [pk[0], pk[1] + hh * .13], [I[0] + o * w * .1, I[1] + hh * .03], 12)];
    L.push({ name: "lid", z: 8, polys: [at(lidPoly)], fill: pal.line, line: false });
    line.push({ pts: at(quad([c[0] + o * w * .1, c[1] + hh * .52], [c[0] + o * w * .3, c[1] + hh * .5], [O[0] - o * w * .04, O[1] + hh * .36], 4)), w: .55 });
  }
  // brows
  const [raise, tilt] = x.brow;
  for (const E of eyes) { if (ex === "dot" && !E) continue;
    const c = E.c, o = E.o, w = E.w * (E.profile ? 1.6 : 1), by = c[1] - h.eyeH * .55 - .055 - raise;
    const inn = [c[0] - o * w * .45, by - tilt * .035 + .008], mid = [c[0] + o * w * .05, by - .022 - tilt * .01], out = [c[0] + o * w * .62, by + .012 + tilt * .012];
    if (E.profile) { inn[0] = c[0] + w * .3; out[0] = c[0] - w * .5; }
    const th = ex === "cartoon" ? .02 : .013, poly = [...quad(inn, mid, out, 8), [out[0], out[1] + th * .4], ...quad([out[0], out[1] + th * .4], [mid[0], mid[1] + th * 1.2], [inn[0], inn[1] + th], 8).slice(1)];
    L.push({ name: "brow", z: 8, polys: [at(poly)], fill: pal.line, line: false });
  }
  // nose and mouth
  if (view === "front") line.push({ pts: at([[fx + .012, noseD - .035], [fx + .022, noseD - .004], [fx - .004, noseD + .004]]), w: .7 });
  else if (view === "3q") line.push({ pts: at([[fx + .06, noseD - .04], [fx + .078, noseD - .002], [fx + .05, noseD + .006]]), w: .6 });
  else line.push({ pts: at([[.395, noseD + .028], [.37, noseD + .02]]), w: .5 });
  mark.nose = at([[fx + (view === "3q" ? .06 : 0), noseD]]).pop(); mark.chin = at([[fx, chinD]]).pop();
  const m = x.mouth, mw = h.mouthW * (view === "3q" ? .78 : view === "side" ? .35 : 1), mx = view === "3q" ? fx - .005 : view === "side" ? .355 : fx, op = m.open ?? 0;
  mark.mouth = at([[mx, mouthD]]).pop();
  if (m.shape === "open" || m.shape === "o") {
    const ow = m.shape === "o" ? mw * .45 : mw * (.55 + .2 * (m.smile || 0)), oh = .02 + .085 * op, up = (m.smile || 0) * .015;
    const P = m.shape === "o" ? ellipse([mx, mouthD + oh * .4], ow, oh * .8) : [[mx - ow, mouthD - up], [mx + ow, mouthD - up], [mx + ow * .7, mouthD + oh * .5], [mx, mouthD + oh], [mx - ow * .7, mouthD + oh * .5]];
    L.push({ name: "mouth", z: 8, polys: [orient(at(m.shape === "o" ? P : smooth(P, true, 4)))], fill: pal.mouth, kind: "mouth", tongue: at(ellipse([mx, mouthD + oh * .85], ow * .55, oh * .3)), tongueFill: pal.tongue, lwK: .7 });
  } else {
    const curve = { line: .004, smile: -.018, frown: .016, set: 0 }[m.shape] ?? 0, open = op * .02;
    line.push({ pts: at(quad([mx - mw * .5, mouthD + curve * .3], [mx, mouthD - curve], [mx + mw * .5, mouthD + curve * .3], 6)), w: .7 });
    if (m.shape === "frown" && op) line.push({ pts: at([[mx - mw * .2, mouthD + open + .012], [mx + mw * .2, mouthD + open + .012]]), w: .45 });
    if (m.shape === "set") line.push({ pts: at([[mx + mw * .45, mouthD - .004], [mx + mw * .56, mouthD + .006]]), w: .5 });
  }
  if (x.blush > .5) for (const E of eyes) { const c = E.c, o = E.o; for (let k = 0; k < 3; k++) line.push({ pts: at([[c[0] + o * (k * .028 - .02), c[1] + .1], [c[0] + o * (k * .028 - .035), c[1] + .135]]), w: .5, col: pal.blush }); }
  L.push({ name: "faceLines", z: 8, lines: line });
  return { L, mark };
}

// ———————————————— hair: layered locks placed on a 3D skull, projected per view ————————————————
// Lessons (docs/lessons-crusoe-sherlock.md §Hair): one smooth mass reads as a helmet in every view (hd2d BACKHEAD rounds 1-2,
// robinson CONTRACT §26-27); locks laid as meridians from ONE crown pole never cross and never star; each lock is its own
// tapered shape with its own fixed-threshold shadow, the overlaps give the lock lines, and the highlight is a band broken by
// the locks. The skull is a sphere in head-local HH (s right, d down from the crown, z toward the viewer in the front view);
// views turn it by yaw, so front, 3/4, side and back are one design.
const YAW = { front: 0, "3q": 35, side: 90, back: 180 }, HI_AX = [0, -.86, .5];
/** 3D lock centreline for azimuth a (rad, 0 = front): over the dome from the crown pole, then hanging to the tip, the end curling under. */
function lockPath(hs, h, a, yTip, k, t, wind, fringe) {
  const R = h.R, cy = .42, vol = hs.vol, pole = [0, .42 - R - vol * .9, -.05], n = 14, out = [];   // the crown pole sits on the hair surface
  for (let i = 0; i <= n; i++) {
    const u = i / n, y = lerp(.03, yTip, u), dome = Math.sqrt(Math.max(0, R * R - (y - cy) ** 2));
    let rho = (y < cy ? dome : R) + vol * (fringe ? .75 : 1) * (.45 + .55 * Math.min(1, y / .25)) + (k % 2) * .012 * Math.min(1, u / .2);
    if (!fringe && y > cy) rho += .03 * sstep((y - cy) / .35) - (hs.curl ?? .09) * sstep((u - .8) / .2);   // fuller toward the jaw, the end turned under
    if (fringe) rho -= .02 * sstep((u - .8) / .2);
    // locks between the fringe and the ear sweep back to the ear line as they fall, so the cheek and the eye stay clear in 3/4 and profile
    const sweep = fringe ? 0 : Math.sign(a) * Math.max(0, (hs.earDeg ?? 90) * D2R - Math.abs(a)) * (hs.sweep ?? .6) * sstep((y - .3) / .3), aa = a + sweep;
    let p = [Math.sin(aa) * rho, y, Math.cos(aa) * rho];
    if (u < .14) p = p.map((v, j) => lerp(pole[j], v, sstep(u / .14) * .85 + .15));
    const sway = Math.sin(t * 5.2 - u * 3 + a * 2) * .012 * u + wind[0] * u * u;
    out.push([p[0] + sway, p[1] + wind[1] * u * u, p[2]]);
  }
  return out;
}
function hairParts(ch, view, Fr, sc, pal, pose, light) {
  const hs = ch.hair, h = ch.head, t = pose.hairT || 0, wind = pose.wind || [0, 0], at = pts => mapP(Fr, pts), face = pose.root?.face ?? 1;
  const yaw = YAW[view] * D2R, cy = Math.cos(yaw), sy = Math.sin(yaw), V = q => [q[0] * cy + q[2] * sy, q[1], -q[0] * sy + q[2] * cy];   // head-local 3D → view
  const Ls = nrm3([-(light[0]) * face, -light[1], .75]), dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const N = hs.locks ?? 30, fr = (hs.fringeDeg ?? 50) * D2R, locks = [];
  for (let k = 0; k < N; k++) {
    const a = -Math.PI + 2 * Math.PI * (k + .5) / N, fringe = Math.abs(a) < fr, back = Math.max(0, -Math.cos(a));
    const jit = (hash(k * 3.1) - .5) * .05, yTip = fringe ? hs.bangLen + .02 * (k % 2) + jit * .4 : lerp(hs.sideLen, hs.len, sstep((Math.abs(a) - fr) / 1.4)) - back * (hs.nape ?? .06) + jit;
    const P3 = lockPath(hs, h, a, yTip, k, t, wind, fringe), n = P3.length, L = [], Rr = [], fS = [], fH = [];
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), p = P3[i], tg = sub3(P3[Math.min(n - 1, i + 1)], P3[Math.max(0, i - 1)]), rad = nrm3([p[0], 0, p[2]]);
      const lat = nrm3(cross3(tg, rad)), circ = 2 * Math.PI * Math.max(.05, Math.hypot(p[0], p[2])) / N;
      const w = circ * (hs.overlap ?? 1.8) * (.85 + .3 * hash(k * 7.7)) * (1 - (fringe ? .8 : .45) * sstep((u - .7) / .3)) + .004;
      L.push(V(add3(p, mul3(lat, w / 2)))); Rr.push(V(add3(p, mul3(lat, -w / 2))));
      const nn = nrm3(sub3(p, [0, .42, 0])), Nn = V(p[1] < .42 ? nn : nrm3([rad[0], .25, rad[2]]));
      const hj = (hash(k * 5.3) - .5) * .06, l = dot3(Nn, Ls);   // the highlight band breaks lock by lock
      const ring = Math.acos(Math.max(-1, Math.min(1, dot3(nn, HI_AX)))) / D2R;   // the highlight is a ring round the skull, tilted toward the viewer: an arc
      fS.push((hs.shadeTh ?? .05) - l);   // > 0: in the lock's shadow (fixed threshold)
      fH.push(Math.min((l - (hs.hiTh ?? .5)) * 40, ring - (hs.hiRing?.[0] ?? 30) - hj * 60, (hs.hiRing?.[1] ?? 44) + hj * 80 - ring, (.42 - p[1]) * 100));   // > 0: in the highlight ring
    }
    const z = L.concat(Rr).reduce((s_, q) => s_ + q[2], 0) / (2 * n), poly = [...L, ...Rr.slice().reverse()].map(q => [q[0], q[1]]);
    // runs where f > 0, cut at the interpolated crossing (no steps at the samples)
    const seg = f => { const out = []; let cur = null, l2 = (A, B, w) => [lerp(A[0], B[0], w), lerp(A[1], B[1], w)];
      for (let i = 0; i < n; i++) {
        if (f[i] > 0) { if (!cur) { cur = { l: [], r: [] }; if (i > 0) { const w = f[i - 1] / (f[i - 1] - f[i]); cur.l.push(l2(L[i - 1], L[i], w)); cur.r.push(l2(Rr[i - 1], Rr[i], w)); } }
          cur.l.push(L[i]); cur.r.push(Rr[i]); }
        else if (cur) { const w = f[i - 1] / (f[i - 1] - f[i]); cur.l.push(l2(L[i - 1], L[i], w)); cur.r.push(l2(Rr[i - 1], Rr[i], w)); out.push(cur); cur = null; } }
      if (cur) out.push(cur);
      return out.map(c => at([...c.l, ...c.r.reverse()].map(q => [q[0], q[1]]))); };
    const edge = i0 => at([...L.slice(i0), ...Rr.slice(i0).reverse()].map(q => [q[0], q[1]]));   // the outline skips the root: no star at the crown
    locks.push({ z, poly: orient(at(poly)), edge: edge(3), shade: seg(fS), hi: seg(fH), front: z > -.06 || (view === "back") });
  }
  locks.sort((A, B) => A.z - B.z);
  // an alice band over the crown, ear to ear, on the outside of the hair (same 3D head, so it agrees in every view)
  let band = null; const hb = ch.outfit.headband;
  if (hb && hb.style === "alice") {
    const tilt = (hb.tilt ?? 25) * D2R, rr = h.R + hs.vol * .9 + .006, wb = hb.w ?? .055, pts = [], runs = []; let cur = null;
    for (let i = 0; i <= 40; i++) { const ph = (-100 + 200 * i / 40) * D2R, d = [Math.sin(ph), -Math.cos(ph) * Math.cos(tilt), Math.cos(ph) * Math.sin(tilt)], ax = [0, Math.sin(tilt), Math.cos(tilt)];   // tilted forward: seen from the front, hidden from behind
      const c = add3([0, .42, 0], mul3(d, rr)), A = V(add3(c, mul3(ax, wb / 2))), B = V(add3(c, mul3(ax, -wb / 2))), vis = V(c)[2] > -.04;
      if (vis) (cur ||= []).push([A, B]); else if (cur) { runs.push(cur); cur = null; } }
    if (cur) runs.push(cur);
    band = runs.filter(r => r.length > 3).map(r => orient(at([...r.map(q => [q[0][0], q[0][1]]), ...r.slice().reverse().map(q => [q[1][0], q[1][1]])])));
  }
  // a cap under the locks (the skull + half the volume, above the hairline): no scalp shows between the roots
  const cap = at(Array.from({ length: 33 }, (_, i) => { const t = Math.PI * (1 + i / 32), c3 = [Math.cos(t) * (h.R + hs.vol * .5), .42 + Math.sin(t) * (h.R + hs.vol * .5), 0]; return [c3[0], c3[1]]; }).concat([[h.R * .9, .5], [-h.R * .9, .5]]));
  return { back: locks.filter(l => !l.front), front: locks.filter(l => l.front), band, cap: orient(cap) };
}
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm3 = a => mul3(a, 1 / (Math.hypot(...a) || 1));
// ———————————————— torso (torso-local: s toward the facing side, y down from the shoulder line) ————————————————
const TFRONT = (P) => [[.45, P.sh - .08], [.66, P.bust], [.92, (P.bust + P.waist) / 2 + .02], [1.2, P.waist], [1.6, (P.waist + P.hipW) / 2 + .03], [1.95, P.hipW], [2.25, P.hipW - .02]];
const TSIDE_F = [[-.17, .12], [-.02, .17], [.15, .22], [.5, .3], [.64, .33], [.82, .25], [1.1, .2], [1.25, .19], [1.6, .22], [2.0, .21], [2.25, .15]];
const TSIDE_B = [[-.28, -.12], [-.12, -.2], [.15, -.25], [.6, -.23], [1.15, -.16], [1.55, -.2], [1.95, -.3], [2.25, -.22]];
const pl = (T, y) => { if (y <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (y <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (y - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T.at(-1)[1]; };
function torsoMap(F, rig, face, sc) {
  const L = rig.L, nb = F.p.neckBase, ch = F.p.chest, hp = F.p.hip, d2 = nrm(sub(ch, nb)), d1 = nrm(sub(hp, ch)), lat = d => mul(perp(d), -face);
  const ky = (L.spine1 + L.spine2) / 2.15;   // the torso tables are drawn for a 2.15 HH shoulder → hip; other proportions stretch them
  return (s, y) => { y *= ky; const k = sstep((y - (L.spine2 - .25)) / .5), d = nrm(mix(d2, d1, k)), o = y <= L.spine2 ? add(nb, mul(d2, y * sc)) : add(ch, mul(d1, (y - L.spine2) * sc));
    return add(o, mul(lat(d), s * sc)); };
}
const VK = { front: 0, "3q": .5, side: 1, back: 0 };

// ———————————————— build: every layer of one drawing ————————————————
const LCOLS = ["fill", "shade"];
/** → { layers: [{ name, z, polys, fill, shade, shadeD, lines, kind … }], mark: landmarks (px), F: rig2d fk }. Pure; no canvas. */
export function build(ch, pose, o = {}) {
  const sc = o.scale ?? 100, ox = o.x ?? 0, oy = o.y ?? 0, view = pose.view || "front", face = pose.root?.face ?? 1, pal = ch.pal, rig = ch.rig, LL = rig.L, P = ch.P, out = ch.outfit;
  const Q = { ...pose, w: pose.w || W_OF[view], root: { ...pose.root, x: ox + (pose.root?.x || 0) * sc, y: oy + (pose.root?.y || 0) * sc } };
  const F = R.fk({ ...rig, L: Object.fromEntries(Object.entries(LL).map(([k, v]) => [k, v * sc])) }, Q), p = F.p, layers = [], mark = { F, sc };
  const push = (Lr) => { Lr.polys = Lr.polys?.map(orient); layers.push(Lr); return Lr; };
  const vk = VK[view], back = view === "back", near = pose.near || "R", far = near === "R" ? "L" : "R", T = torsoMap(F, rig, face, sc), down = nrm(sub(p.chest, p.neckBase)), up = mul(down, -1);
  const lat = mul(perp(down), -face), Lt = nrm(o.light || [.55, .83]);
  // —— torso contour (body) ——
  const tf = TFRONT(P), ys = [-.05, .15, .45, .66, .92, 1.2, 1.6, 1.95, 2.25], frontW = y => y < .45 ? lerp(P.sh + .02, P.sh - .08, sstep((y - .15) / .3)) : pl(tf, y);
  const facing = y => lerp(frontW(y), pl(TSIDE_F, y), vk), behind = y => lerp(-frontW(y), pl(TSIDE_B, y), vk);
  const outward = s => { const v = sub(p["sh" + s], p.neckBase); return len(v) > .02 * sc ? nrm(v) : mul(lat, s === "L" ? 1 : -1); };
  const acro = s => vk === 1 ? add(p["sh" + s], add(mul(up, .1 * sc), mul(lat, -.01 * sc))) : add(add(p["sh" + s], mul(outward(s), .07 * sc * Math.max(.4, Math.abs(Q.w[1])))), mul(up, .05 * sc));
  const trapRise = Math.tan(P.trap * D2R) * (P.sh + .07 - P.neckW), neckRoot = s => vk === 1 ? T(s === "L" ? -.12 : .1, -.2) : add(add(p.neckBase, mul(outward(s), P.neckW * sc * Math.max(.6, Math.abs(Q.w[1])))), mul(up, (trapRise + .05) * sc));
  mark.acromion = { L: acro("L"), R: acro("R") }; mark.neckRoot = { L: neckRoot("L"), R: neckRoot("R") };
  const sideOf = s => { const v = dot(sub(p["sh" + s], p.neckBase), lat); return Math.abs(v) < .02 * sc ? (s === "L" ? -1 : 1) : Math.sign(v); };   // +1 = the facing side in torso space
  const sPlus = sideOf("L") > 0 ? "L" : "R", sMinus = sPlus === "L" ? "R" : "L";
  const contour = (off = () => 0, yEnd = 2.25) => {
    const yy = ys.filter(y => y <= yEnd).concat(yEnd > ys.at(-1) ? [] : [yEnd]);
    const right = yy.map(y => T(facing(y) + off(y, 1), y)), left = yy.map(y => T(behind(y) - off(y, -1), y)).reverse();
    const top = vk === 1 ? [T(.12, -.17), T(-.06, -.14), T(-.12, -.28)] : [neckRoot(sMinus), acro(sMinus), acro(sPlus), neckRoot(sPlus)];
    if (vk === 1) return [...top.slice(0, 1), ...right, ...left, ...top.slice(1).reverse()];
    const shoulderPad = (s, sg) => add(acro(s), mul(outward(s), off(-.05, sg) * sc));
    return [neckRoot(sPlus), [...shoulderPad(sPlus, 1), 1], ...right, ...left, [...shoulderPad(sMinus, -1), 1], neckRoot(sMinus)];
  };
  const bodyPoly = orient(smooth(contour(), true, 3)); mark.torso = bodyPoly;
  // the trunk's form shadow: one cylinder down the spine, its radius the half-width on each side (fixed threshold, as formShade)
  const torsoForm = (off = 0, y0 = -.1, y1 = 2.3) => { const L3 = [-Lt[0], -Lt[1], FORM_LZ], l = Math.hypot(...L3), ln = dot(lat, [L3[0] / l, L3[1] / l]), lz = L3[2] / l, Rr = Math.hypot(ln, lz);
    if (FORM_TH >= Rr) return null; const f0 = Math.atan2(lz, ln), dl = Math.acos(FORM_TH / Rr), fb = ln >= 0 ? f0 + dl : f0 - dl; if (fb >= Math.PI || fb <= 0) return null;
    const cs = Math.cos(fb), sg = ln >= 0 ? -1 : 1, edge = [], far = [];
    for (let i = 0; i <= 16; i++) { const y = lerp(y0, y1, i / 16), rp = facing(y) + off, rn = -behind(y) + off, mid = (facing(y) + behind(y)) / 2, half = (rp + rn) / 2;
      edge.push(T(mid + cs * half, y)); far.push(T(mid + sg * (half + .4), y)); }
    return [...edge, ...far.reverse()]; };
  // —— neck (head frame ↔ torso) ——
  const hd = nrm(sub(p.neckTop, p.headTop)), Fh = frame(p.headTop, mul(perp(hd), -face * sc), mul(hd, sc));
  const nTop = view === "side" ? [[.13, .9], [-.13, .7]] : view === "3q" ? [[.14, .88], [-.17, .72]] : [[P.neckW * .92, .8], [-P.neckW * .92, .8]];
  const nBot = vk === 1 ? [T(.12, -.12), T(-.11, -.22)] : view === "3q" ? [add(neckRoot(sPlus), mul(down, .05 * sc)), add(neckRoot(sMinus), mul(down, .03 * sc))] : [neckRoot(sPlus), neckRoot(sMinus)];
  const neckPoly = orient(smooth([[...Fh.at(...nTop[0])], [...nBot[0], 1], add(mix(nBot[0], nBot[1], .5), mul(down, .1 * sc)), [...nBot[1], 1], Fh.at(...nTop[1])], true, 4));
  const jaw = mapP(Fh, smooth(headSkin(ch.head, view).filter(q => q[1] > .7), false, 4)).map(q => add(q, mul(hd, .06 * sc)));
  push({ name: "neck", z: 3, polys: [neckPoly], fill: pal.skin, shade: pal.skinShade, shadeD: .04, shadows: back ? [] : [orient([...jaw, add(jaw.at(-1), mul(hd, .3 * sc)), add(jaw[0], mul(hd, .3 * sc))])] });
  // —— legs and trousers ——
  const LR = ch.P.limbR, legPoly = (s, extra = 0, cloth = false) => {
    const nOut = sideOf(s) * (vk === 1 ? 1 : 1), A = p["hip" + s], K = p["knee" + s], An = p["ankle" + s], uT = nrm(sub(K, A)), nT = mul(perp(uT), dot(perp(uT), lat) * nOut >= 0 ? 1 : -1);
    const ex = t => extra * lerp(1.15, .75, clamp(t));
    // trousers: seat and hip volume at the top, the cloth falls from the thigh's widest point past the knee (no calf shape)
    const tO = cloth ? [[-.12, LR.thigh + extra * 1.35], [.3, LR.thigh * .95 + extra], [.85, LR.knee + extra * .95], [1.05, LR.knee + extra * .95]] : offsetProf([[-.1, LR.thigh + .02], [.3, LR.thigh * .95], [.8, LR.knee * 1.1], [1.05, LR.knee]], ex);
    const tI = cloth ? [[-.12, LR.thigh * .8 + extra], [.5, LR.thigh * .66 + extra * .9], [1.05, LR.knee * .95 + extra * .9]] : offsetProf([[-.1, LR.thigh * .8], [.5, LR.thigh * .62], [1.05, LR.knee * .95]], ex);
    const thigh = limb(A, K, sc, tO, tI, nT, { capA: true });
    const uS = nrm(sub(An, K)), nS = mul(perp(uS), dot(perp(uS), lat) * nOut >= 0 ? 1 : -1), calfSide = vk === 1 ? -1 : 1;
    const hemR = (LR.knee + LR.ankle) / 2 + extra * 1.05;
    const sO = cloth ? [[-.05, LR.knee + extra * .95], [.5, lerp(LR.knee + extra, hemR, .5)], [1.02, hemR]] : offsetProf([[-.05, LR.knee], [.3, calfSide > 0 ? LR.calf : LR.calf * .85], [.85, LR.ankle * 1.1], [1.02, LR.ankle]], t => extra * lerp(.75, 1.2, clamp(t)));
    const sI = cloth ? [[-.05, LR.knee * .95 + extra * .9], [1.02, hemR * .97]] : offsetProf([[-.05, LR.knee * .95], [.3, LR.calf * .95], [1.02, LR.ankle]], t => extra * lerp(.75, 1.2, clamp(t))), nS2 = calfSide > 0 ? nS : mul(nS, -1);
    const shin = limb(K, An, sc, sO, sI, nS2, { capA: true });
    const cw = cloth ? { wave: .03, waveF: 9, th: .3 } : {};   // cloth: a narrower, wavy core shadow (the folds carry the rest)
    const res = [thigh, shin]; res.form = [formShade(A, K, sc, tO, tI, nT, Lt, { t0: cloth ? .08 : -.12, fadeA: .3, ...cw, phase: 1 }), formShade(K, An, sc, sO, sI, nS2, Lt, { ...cw, phase: 2.5 })].filter(Boolean);
    Object.assign(res, { A, K, An, uT, nT, uS, nS: nS2, tO, tI, sO, sI, hemR });
    return res;
  };
  const bot = out.bottom, legs = [];
  for (const s of (vk ? [far, near] : ["L", "R"])) {
    const skinL = legPoly(s); mark["leg" + s] = skinL;
    if (bot.kind === "trousers") {
      const loose = bot.loose ?? .06, G = legPoly(s, loose, true), [th, sh] = G, Lt_ = len(sub(G.K, G.A)), Ls = len(sub(G.An, G.K));
      const qT = (t, r) => add(add(G.A, mul(G.uT, t * Lt_)), mul(G.nT, r * sc)), qS = (t, r) => add(add(G.K, mul(G.uS, t * Ls)), mul(G.nS, r * sc));
      const rT = t => pl(G.tO, t), rS = t => pl(G.sO, t), inn = -1, wq = .028 * sc;   // the leg's inner side faces the other leg
      // flat fold shapes: two long tension folds from the crotch down the inner thigh, a soft break at the knee, the hem stacking on the shoe
      const folds = [foldTri(qT(.02, inn * rT(.02) * .9), qT(.55, inn * .01), wq * 1.2), foldTri(qT(.12, inn * rT(.12) * .95), qT(.42, inn * rT(.4) * .35), wq * .8),
        foldDiamond(qT(.86, inn * rT(.86) * .9), qT(1.02, -inn * rT(1) * .1), wq * .9), foldDiamond(qS(.02, -inn * rS(.02) * .8), qS(.16, inn * .02), wq * .7),
        foldTri(qS(.82, inn * rS(.82) * .95), qS(.62, inn * rS(.6) * .2), wq * .9), foldTri(qS(.8, -inn * rS(.8) * .95), qS(.66, -inn * rS(.66) * .3), wq * .7)];
      let cuff = null;
      if (bot.cuff !== false) { const cr = G.hemR + .03, top_ = .84, bt = 1.0;   // rolled cuff: wider than the leg, thick, with its lining showing at the opening
        cuff = orient(smooth([qS(top_, cr * 1.02), qS(bt, cr), qS(bt + .01, 0), qS(bt, -cr), qS(top_, -cr * 1.02), qS(top_ - .01, 0)], true, 3));
      }
      legs.push({ s, polys: [th, sh], cuff, folds, form: G.form }); }
    else legs.push({ s, polys: skinL, skin: true });
  }
  const seat = (bot.seat ?? .07) * (vk === 1 ? 1.4 : 1);   // hip and seat volume: the cloth stands off the hips and the seat (side: behind)
  const pelvis = orient(smooth([T(behind(bot.rise) - .03, bot.rise), T(facing(bot.rise) + .03, bot.rise), T(facing(1.85) + .05, 1.85), T(facing(2.2) + .05, 2.25), T(lerp(0, .05, vk), 2.42), T(behind(2.2) - (vk === 1 ? seat : .05), 2.25), T(behind(1.95) - seat, 1.95)], true, 3));
  mark.crotch = T(lerp(0, .05, vk), 2.4);
  // shoes
  const shoes = [];
  for (const s of (vk ? [far, near] : ["L", "R"])) {
    const An = p["ankle" + s], ft = nrm(sub(p["toe" + s], p["heel" + s])), dn = nrm(sub(p["sole" + s], An)), sideV = vk > 0, k = vk === 1 ? 1 : .62;
    let poly;
    if (!sideV) { const Fs = frame(An, mul(lat, sc * (back ? -1 : 1)), mul(dn, sc)), o = s === sPlus ? 1 : -1, a = LL.ankle;
      poly = mapP(Fs, [[-.1, -.06], [.1, -.06], [.135 + o * .015, a * .4], [.165 + o * .02, a * .8], [.145 + o * .025, a * 1.02, 1], [-.13 + o * .025, a * 1.02, 1], [-.15 + o * .01, a * .8], [-.135, a * .4]]); }
    else { const Fs = frame(An, mul(ft, sc), mul(dn, sc)), L1 = LL.foot * k, a = LL.ankle;
      poly = mapP(Fs, [[-.13, -.05], [.07, -.04], [L1 * .45, a * .45], [L1 * .72 + .02, a * .66], [L1 * .74 + .04, a * .98, 1], [-.17, a * 1.0, 1], [-.18, a * .6]]); }
    const sp = orient(smooth(poly, true, 4)), sole = sp.filter(q => dot(sub(q, An), dn) > LL.ankle * .82 * sc);
    shoes.push({ s, poly: sp, sole }); mark["sole" + s] = Math.max(...sp.map(q => q[1]));
  }
  // —— arms (body + sleeve + cuff + hand) ——
  const arms = {};
  for (const s of ["L", "R"]) {
    const S = p["sh" + s], E = p["elbow" + s], Wr = p["wrist" + s], uA = nrm(sub(E, S)), ow = outward(s);
    let nA = mul(perp(uA), dot(perp(uA), ow) >= 0 ? 1 : -1); if (vk === 1) nA = mul(perp(uA), dot(perp(uA), lat) >= 0 ? -1 : 1);
    const ac = acro(s), pit = add(add(S, mul(uA, .3 * LL.arm * sc)), mul(nA, -LR.arm * .8 * sc)), joint = add(S, mul(nA, -.02 * sc));
    const outA = [[.04, LR.arm * .85], [.18, LR.arm + .032], [.36, LR.arm + .02], [.5, LR.arm * 1.02], [.8, LR.arm * .92], [1.0, LR.fore * 1.02]];
    const uF = nrm(sub(Wr, E)), bendSign = Math.sign(uA[0] * uF[1] - uA[1] * uF[0]) || 1, nF = mul(perp(uF), dot(perp(uF), nA) >= 0 ? 1 : -1);
    // elbow corrective (robinson cor_elbow, driven by the bend angle, never keyed): the flexed side bulges where biceps and forearm
    // press together, the outer side keeps a bony point
    const bend = Math.acos(clamp(dot(uA, uF), -1, 1)) / D2R, cor = sstep((bend - 25) / 95), innSide = dot(sub(Wr, S), nA) >= 0 ? 1 : -1;
    const bulge = (prof, side, k0, k1) => side === innSide ? offsetProf(prof, t => cor * .022 * sstep((t - k0) / (k1 - k0))) : prof;
    const innA = bulge([[.32, LR.arm * .82], [.55, LR.arm * .95], [1.0, LR.fore * .98]], -1, .6, 1), outA2 = bulge(outA, 1, .6, 1);
    const upper = limb(S, E, sc, outA2, innA, nA, { start: [[...ac, 1]], end: [pit, joint], capB: true });
    const fOut = [[-.04, LR.fore], [.25, LR.fore * 1.1], [.7, LR.wrist * 1.15], [1.02, LR.wrist]], fInn = [[-.04, LR.fore * .95], [.3, LR.fore], [1.02, LR.wrist]];
    const fOut2 = bulge(fOut, 1, .35, -.05), fInn2 = bulge(fInn, -1, .35, -.05);
    const fore = limb(E, Wr, sc, fOut2, fInn2, nF, { capA: true });
    const A = { s, upper, fore, nA, uA, nF, uF, ac, bend, bendSign,
      form: [formShade(S, E, sc, outA2, innA, nA, Lt), formShade(E, Wr, sc, fOut2, fInn2, nF, Lt)].filter(Boolean) };
    A.raise = Math.acos(clamp(dot(uA, down), -1, 1)) / D2R;   // upper arm against the trunk axis: 0 hanging, 180 straight up
    if (out.top.sleeve !== "none" && out.top.kind !== "none") {
      // the sleeve is its own shape over the arm: it hugs the shoulder (A5), stands off the arm toward the elbow (ease), the
      // forearm part hangs wider than the wrist and gathers in waves above the cuff; folds are flat shade shapes
      const sl = out.top.sleeve, ta = out.top.pad ?? .016, ez = out.top.sleeveEase ?? .06, slOut = offsetProf(outA2, t => lerp(ta, ez, sstep((t - .15) / .7))), slInn = offsetProf(innA, t => lerp(.035, ez, sstep(t)));
      const acS = add(ac, mul(sub(ac, S), ta / Math.max(.05, len(sub(ac, S)) / sc)));
      A.sleeveUp = limb(S, E, sc, sl === "short" ? slOut.filter(q => q[0] <= .55).concat([[.6, LR.arm + .06]]) : slOut, sl === "short" ? [[.32, LR.arm * .82 + .05], [.6, LR.arm + .055]] : slInn, nA,
        { start: [[...acS, 1]], end: [add(pit, mul(nA, -.04 * sc)), joint], capB: sl !== "short" });
      if (sl === "short") A.sleeveUp = limb(S, add(S, mul(uA, .6 * len(sub(E, S)))), sc, slOut.filter(q => q[0] <= .5).map(([t, r]) => [t / .6, r]).concat([[1, LR.arm + .06]]), [[.5, LR.arm * .9 + .05], [1, LR.arm + .055]], nA, { start: [[...acS, 1]], end: [add(pit, mul(nA, -.04 * sc)), joint], capB: false });
      A.formSleeve = [formShade(S, E, sc, slOut, slInn, nA, Lt)];
      const Lu = len(sub(E, S)), qU = (t, r) => add(add(S, mul(uA, t * Lu)), mul(nA, r * sc)), inS = bend > 25 ? innSide : -1, folds = [], wq = .03 * sc;
      A.seam = [qU(.17, pl(slOut, .17) * 1.02), qU(.2, 0), qU(.17, -pl(slInn, .32) * .9)];   // dropped shoulder: the seam sits down on the arm
      if (sl === "long") {
        const cuffT = .84, gat = t => t > .5 && t < cuffT ? .014 * Math.sin((t - .5) / (cuffT - .5) * Math.PI * 3) : 0, dense = f => Array.from({ length: 19 }, (_, i) => { const t = -.08 + (cuffT + .08) * i / 18; return [t, f(t)]; });
        const sfO = bulge(dense(t => lerp(LR.fore + ez, LR.wrist + ez + .03, sstep(t / .7)) + gat(t)), 1, .35, -.05), sfI = bulge(dense(t => lerp(LR.fore + ez * .9, LR.wrist + ez + .045, sstep(t / .75)) - gat(t + .03)), -1, .35, -.05);
        A.sleeveFore = limb(E, Wr, sc, sfO, sfI, nF, { capA: true, capB: false }); A.formSleeve.push(formShade(E, Wr, sc, sfO, sfI, nF, Lt, { t1: cuffT, wave: .02, waveF: 14 }));
        const Lf = len(sub(Wr, E)), qF = (t, r) => add(add(E, mul(uF, t * Lf)), mul(nF, r * sc)), rF = t => (inS > 0 ? pl(sfO, t) : pl(sfI, t));
        // gathers: triangles pointing up the sleeve from the cuff, alternating sides
        for (let k = 0; k < 3; k++) { const sg = k % 2 ? 1 : -1; folds.push(foldTri(qF(cuffT - .01, sg * (LR.wrist + .03) * (.5 + .2 * k)), qF(cuffT - .15 - .05 * k, sg * .01), wq * .9)); }
        // the inner elbow compresses into diamonds (more with the bend); the outer elbow stretches into one long tension fold
        const nC = 1 + Math.round(2 * cor);
        for (let k = 0; k < nC; k++) folds.push(foldDiamond(qF(-.04 + .09 * k, inS * rF(.05) * .95), qF(.06 + .09 * k, inS * rF(.1) * .25), wq * (.7 + .5 * cor)));
        folds.push(foldTri(qU(.82, inS * pl(slInn, .82) * .9), qU(.55, inS * .01), wq * .8));
        if (cor > .3) folds.push(foldTri(qU(.97, -inS * pl(slOut, .97) * .9), qF(.45, -inS * .02), wq * .6 * cor));
        else folds.push(foldTri(qF(.08, inS * rF(.08) * .9), qF(.5, -inS * .03), wq * .9));   // a hanging sleeve: the cloth sags from the elbow
        const c0 = qF(cuffT - .02, 0), c1 = qF(1.02, 0), cw = (LR.wrist + .045) * sc;
        A.cuff = orient([add(c0, mul(nF, cw * 1.04)), add(c1, mul(nF, cw * .98)), add(c1, mul(nF, -cw * .98)), add(c0, mul(nF, -cw * 1.04))]); }
      if (A.raise > 75) { const k = sstep((A.raise - 75) / 70);   // a raised arm: the armpit folds fan out along the sleeve
        folds.push(foldTri(qU(.05, inS * .02), qU(.6, -inS * pl(slOut, .6) * .5), wq * (.6 + k)), foldTri(qU(.1, -inS * .01), qU(.45, inS * pl(slInn, .45) * .7), wq * .7 * k)); }
      A.sleeveFolds = folds;
    }
    arms[s] = A;
  }
  mark.upperArm = { L: arms.L.upper, R: arms.R.upper }; mark.sleeveUp = { L: arms.L.sleeveUp, R: arms.R.sleeveUp };
  // —— top garment ——
  const top = out.top, inner = out.inner;
  // The cloth hangs from the shoulders (contact) with ease that grows downward; a blouson puffs out over a rib band that gathers it
  // in; a raised arm lifts the hem on its side and pulls a diagonal fold from the armpit. Folds are flat shade shapes.
  const bandH = top.band === false || top.kind !== "jacket" ? 0 : (top.bandH ?? .17), puff = top.puff ?? (top.kind === "jacket" ? .13 : .04);
  const lift = { [sPlus]: 0, [sMinus]: 0 }; for (const s of ["L", "R"]) lift[s] = (top.lift ?? .22) * sstep(((arms[s].raise || 0) - 70) / 80);
  const ease = y => y < .05 ? (top.pad ?? .016) : lerp(.03, top.loose, sstep((y - .2) / .7)) + puff * sstep((y - (top.hem - bandH - .55)) / .5);
  const bodyBot = top.hem - bandH * .8, hemAt = sg => bodyBot - lift[sg > 0 ? sPlus : sMinus];
  const garment = top.kind === "none" ? null : (() => {
    const yy = [-.05, .15, .45, .66, .92, 1.2, 1.5, 1.8, 2.1].filter(y => y < Math.min(hemAt(1), hemAt(-1)) - .05);
    const right = [...yy.map(y => T(facing(y) + ease(y), y)), T(facing(hemAt(1)) + ease(hemAt(1)) * .92, hemAt(1))], left = [...yy.map(y => T(behind(y) - ease(y), y)), T(behind(hemAt(-1)) - ease(hemAt(-1)) * .92, hemAt(-1))].reverse();
    const bot = []; for (let i = 1; i < 8; i++) { const k = i / 8, sg = 1 - 2 * k, y = lerp(hemAt(1), hemAt(-1), k) + (bandH ? .012 + .018 * Math.abs(Math.sin(k * Math.PI * 4)) : 0);   // the blouse overhangs the band in soft scallops
      bot.push(T(lerp(facing(y) + ease(y) * .9, behind(y) - ease(y) * .9, k), y)); }
    const topP = vk === 1 ? [T(.12, -.17), T(-.06, -.14), T(-.12, -.28)] : [neckRoot(sMinus), acro(sMinus), acro(sPlus), neckRoot(sPlus)];
    const shoulder = (s_, sg) => add(acro(s_), mul(outward(s_), (top.pad ?? .016) * sc));
    const P_ = vk === 1 ? [topP[0], ...right, ...bot, ...left, ...topP.slice(1).reverse()] : [neckRoot(sPlus), [...shoulder(sPlus, 1), 1], ...right, ...bot, ...left, [...shoulder(sMinus, -1), 1], neckRoot(sMinus)];
    return orient(smooth(P_, true, 3)); })();
  mark.garment = garment;
  const hemBand = bandH ? orient(smooth([T(behind(top.hem - bandH) - top.loose * .45, top.hem - bandH - lift[sMinus] * .9), T(facing(top.hem - bandH) + top.loose * .45, top.hem - bandH - lift[sPlus] * .9),
    [...T(facing(top.hem) + top.loose * .4, top.hem - lift[sPlus]), 1], [...T(behind(top.hem) - top.loose * .4, top.hem - lift[sMinus]), 1]], true, 2)) : null;
  // folds on the body: gathers pointing up from the band, a drape from each armpit, the raised arm's diagonal pull
  const topFolds = [], wt = .035 * sc;
  if (garment && bandH) for (let i = 0; i < 6; i++) { const k = (i + .5) / 6, y = lerp(hemAt(1), hemAt(-1), k), s_ = lerp(facing(y) + ease(y) * .7, behind(y) - ease(y) * .7, k);
    topFolds.push(foldTri(T(s_, y + .02), T(s_ + (k - .5) * .05, y - .2 - .08 * (i % 2)), wt * (.8 + .3 * (i % 2)))); }
  if (garment) for (const sg of [1, -1]) { const s_ = sg > 0 ? sPlus : sMinus, w_ = sg > 0 ? facing : (y => -behind(y));
    topFolds.push(foldTri(T(sg * (w_(.4) + ease(.4) * .6), .38), T(sg * (w_(1.2) * .6), hemAt(sg) - .1), wt * .9));
    if (lift[s_] > .02) topFolds.push(foldTri(T(sg * (w_(.35) + ease(.35) * .5), .3), T(-sg * w_(1.4) * .3, hemAt(-sg) - .05), wt * (1 + lift[s_] * 3)), foldTri(T(sg * w_(.5) * .9, .5), T(-sg * .05, 1.3), wt * .7)); }
  // collar / opening (front and 3/4): the inner shirt shows in a V between the open fronts
  const cxs = lerp(0, .2, vk), openTop = top.kind === "jacket" && !back && vk < 1;
  const vee = openTop ? orient([T(cxs - .2, -.1), T(cxs + .2, -.1), T(cxs + .07, top.hem - .05), T(cxs - .05, top.hem - .05)]) : null;
  const cw = .08 * sc, collarSide = sg => { const s = sg > 0 ? sPlus : sMinus, nr = neckRoot(s);
    return strip([add(add(nr, mul(up, .03 * sc)), mul(outward(s), -.03 * sc)), add(add(nr, mul(outward(s), .04 * sc)), mul(down, .04 * sc)), T(cxs + sg * .19, .08), T(cxs + sg * .17, .17)], cw * 1.1, cw * .85); };
  const lapel = sg => { const s = sg > 0 ? sPlus : sMinus, nr = neckRoot(s);
    return orient(smooth([[...add(nr, mul(up, .045 * sc)), 1], add(add(nr, mul(outward(s), .1 * sc)), mul(down, .03 * sc)), [...T(cxs + sg * .31, .2), 1], [...T(cxs + sg * .125, .52), 1], T(cxs + sg * .19, .06), add(nr, mul(outward(s), -.035 * sc))], true, 4)); };
  const shirtCollar = sg => { const s_ = sg > 0 ? sPlus : sMinus, nr = neckRoot(s_);   // stands round the neck at the back, folds down to a point on the chest
    return orient(smooth([[...add(add(nr, mul(up, .09 * sc)), mul(outward(s_), -.02 * sc)), 1], add(add(nr, mul(outward(s_), .1 * sc)), mul(down, .01 * sc)), [...T(cxs + sg * .23, .2), 1], [...T(cxs + sg * .05, .1), 1], add(add(nr, mul(outward(s_), -.05 * sc)), mul(up, .02 * sc))], true, 4)); };
  const collar = top.collar === "shirt" && !back ? (vk === 1 ? [orient(strip([T(-.2, -.36), T(-.04, -.28), T(.1, -.13), T(.2, .1)], .09 * sc, .05 * sc))] : [shirtCollar(1), shirtCollar(-1)])
    : top.collar === "lapel" && !back ? (vk === 1 ? [orient(strip([T(-.13, -.27), T(.04, -.15), T(.16, .04), T(.2, .24)], .06 * sc, .02 * sc))] : [lapel(1), lapel(-1)])
    : top.collar === "band" && !back ? (vk === 1 ? [orient(strip([T(-.17, -.3), T(-.02, -.22), T(.11, -.12), T(.15, -.02)], cw, cw * .8))] : [orient(collarSide(1)), orient(collarSide(-1))]) : null;
  const backCollar = top.collar === "band" || top.collar === "shirt" ? orient(smooth([add(neckRoot(sMinus), mul(up, .08 * sc)), add(mix(neckRoot(sMinus), neckRoot(sPlus), .5), mul(up, .12 * sc)), add(neckRoot(sPlus), mul(up, .08 * sc)), add(neckRoot(sPlus), mul(down, .04 * sc)), add(neckRoot(sMinus), mul(down, .04 * sc))], true, 3)) : null;
  // —— head ——
  const x = exprOf(pose), head = headParts(ch, view, x, Fh, sc, pal); Object.assign(mark, head.mark, { headFrame: Fh });
  const hair = hairParts(ch, view, Fh, sc, pal, pose, nrm(o.light || [.55, .83]));
  // —— headband ——
  let band = null;
  if (hair.band) band = hair.band;
  else if (out.headband) {   // a band tied round the head over the hair, knot at the back, two tails in the wind
    const bw = (out.headband.w || .075) * sc, t = pose.hairT || 0, wind = pose.wind || [0, 0];
    const BAND = { front: [[-.47, .3], [-.32, .15], [0, .1], [.32, .15], [.47, .3]], "3q": [[.4, .3], [.3, .19], [.08, .13], [-.18, .16], [-.38, .26], [-.46, .36]],
      side: [[.36, .2], [.12, .17], [-.18, .22], [-.44, .34]], back: [[-.48, .32], [-.2, .37], [0, .38], [.2, .37], [.48, .32]] }[view];
    const kn = { front: null, "3q": [-.46, .37], side: [-.46, .35], back: [0, .38] }[view] || (len(wind) > .05 ? [.47 * Math.sign(-wind[0] || 1), .36] : null);
    band = [orient(strip(mapP(Fh, BAND), bw))];
    if (kn) { const tail = (ph, l, sp) => { const pts = []; for (let i = 0; i <= 6; i++) { const k = i / 6; pts.push([kn[0] + sp * k * .12 + wind[0] * k * .9 + Math.sin(t * 6 - k * 4 + ph) * .05 * k * (.4 + len(wind) * 3), kn[1] + k * l + wind[1] * k + Math.cos(t * 5 - k * 3 + ph) * .03 * k]); } return orient(strip(mapP(Fh, pts), bw * .9, bw * .55)); };
      band.push(tail(0, .5, -1), tail(1.7, .42, 1), orient(mapP(Fh, ellipse(kn, .055, .05)))); }
  }
  // —— assemble in depth order ——
  const lw = 1;
  const handLayer = s => { const A = arms[s], hf = R.handFrame({ ...rig, L: Object.fromEntries(Object.entries(LL).map(([k, v]) => [k, v * sc])) }, Q, s, F);
    return { name: "hand" + s, kind: "hand", side: s, wrist: hf.wrist, dir: hf.screen, fore: A.uF, roll: hf.roll, len: LL.hand * sc, preset: pose.hands?.[s] || "rest", cam: pose.handCam?.[s] }; };
  const armLayers = s => { const A = arms[s], ls = [];
    ls.push({ name: "arm" + s, z: 0, polys: [A.upper, A.fore], fill: pal.skin, shade: pal.skinShade, form: A.form, rim: true, hidden: !!A.sleeveUp && !!A.sleeveFore });
    if (A.sleeveUp) ls.push({ name: "sleeve" + s, polys: [A.sleeveUp, ...(A.sleeveFore ? [A.sleeveFore] : [])], fill: pal.top, shade: pal.topShade, form: A.formSleeve?.filter(Boolean), rim: true,
      folds: A.sleeveFolds, lines: A.seam && view !== "side" ? [{ pts: smooth(A.seam, false, 4), w: .4 }] : [] });
    ls.push(handLayer(s));
    if (A.cuff) ls.push({ name: "cuff" + s, polys: [A.cuff], fill: pal.trim, shade: pal.trimShade, shadeD: .03, lines: [.2, .4, .6, .8].map(k => ({ pts: [mix(A.cuff[0], A.cuff[3], k), mix(A.cuff[1], A.cuff[2], k)], w: .3 })) });   // ribbing runs along the arm
    return ls; };
  const legLayers = () => { const ls = [];
    const nl = legs.find(l => l.s === near), fl = legs.find(l => l.s === far);
    if (vk > 0 && !nl.skin) ls.push({ name: "legOverlap", lines: overlapEdges(nl.polys, fl.polys).map(pts => ({ pts, w: .5 })) });   // trousers: the near leg's edge where it crosses the far one
    for (const l of legs) { ls.push({ name: "leg" + l.s, polys: l.skin ? l.polys : [], fill: l.skin ? pal.skin : pal.bottom, shade: l.skin ? pal.skinShade : pal.bottomShade, shadeD: .06, rim: true });
      if (l.cuff) ls.push({ name: "legCuff" + l.s, polys: [l.cuff], fill: pal.lining || pal.bottom, shade: pal.liningShade || pal.bottomShade, shadeD: .025 }); }   // the roll shows the turned-up lining
    for (const sh of shoes) ls.push({ name: "shoe" + sh.s, polys: [sh.poly], fill: pal.shoe, shade: pal.shoeShade, shadeD: .04, kind: "shoe", sole: sh.sole, soleFill: pal.sole });
    return ls; };
  const L0 = [];
  if (backCollar && !back) L0.push({ name: "backCollar", polys: [backCollar], fill: top.collar === "shirt" ? pal.topShade : pal.trimShade });
  L0.push({ name: "hairBack", kind: "locks", locks: hair.back, polys: hair.back.map(l => l.poly), fill: pal.hair, shade: pal.hairShade, hiFill: pal.hairHi, rim: back });
  if (band && !hair.band && band.length > 1 && view !== "back") L0.push({ name: "headbandTails", polys: band.slice(1, 3), fill: pal.band, shade: pal.bandShade, shadeD: .03 });
  if (vk > 0) L0.push(...armLayers(far));
  if (bot.kind === "trousers") L0.push({ name: "pelvis", polys: [pelvis, ...legs.flatMap(l => l.polys)], fill: pal.bottom, shade: pal.bottomShade, form: legs.flatMap(l => l.form || []), rim: true,
    folds: [...legs.flatMap(l => l.folds || []), ...(back ? [] : [-1, 1].map(o => foldTri(T(o * .05, 2.3), T(o * .2, 1.95), .03 * sc)))],   // + the pull from the crotch
    lines: back ? [-1, 1].map(o => ({ pts: [T(o * .08, 1.72), T(o * .34, 1.72), T(o * .33, 1.98), T(o * .21, 2.05), T(o * .09, 1.98), T(o * .08, 1.72)], w: .35 })) : [] });
  L0.push(...legLayers());
  L0.push(layers.pop());   // neck
  if (!garment) L0.push({ name: "torso", polys: [bodyPoly], fill: pal.skin, shade: pal.skinShade, shadeD: .06, rim: true });
  if (garment) {
    if (vee) L0.push({ name: "inner", polys: [orient(smooth(contour(() => .005, Math.min(top.hem, 1.6)), true, 3))], fill: pal.inner, shade: pal.innerShade, shadeD: .06, clipTo: vee });
    const seams = [];
    if (!back && vk < 1) for (const s of ["L", "R"]) seams.push({ pts: [add(neckRoot(s), mul(outward(s), .1 * sc)), acro(s)], w: .45 });   // shoulder seam to the acromion (A8 stand-in under clothes)
    if (back) seams.push({ pts: smooth([T(-P.sh - .03, .2), T(0, .3), T(P.sh + .03, .2)], false, 4), w: .45 }, { pts: [T(0, .3), T(0, top.hem - .2)], w: .3 },
      ...[-1, 1].map(o => ({ pts: smooth([T(o * (P.sh - .06), .5), T(o * .3, .75), T(o * .14, top.hem - .25)], false, 4), w: .35 })), ...[-1, 1].map(o => ({ pts: [T(o * .36, .3), T(o * .3, .42)], w: .3 })));
    if (hemBand) L0.push({ name: "hem", polys: [hemBand], fill: pal.trim, shade: pal.trimShade, shadeD: .03, lines: Array.from({ length: 9 }, (_, i) => { const k = (i + .5) / 9; return { pts: [mix(hemBand[0], hemBand[Math.floor(hemBand.length / 2)], 0) && T(lerp(facing(top.hem) + top.loose * .3, behind(top.hem) - top.loose * .3, k), top.hem - bandH * .5), T(lerp(facing(top.hem) + top.loose * .3, behind(top.hem) - top.loose * .3, k), top.hem - .02)], w: .3 }; }) });   // the band under the blouse
    const facingT = vee ? [-1, 1].map(sg => orient([T(cxs + sg * .2, .0), T(cxs + sg * .26, .0), T(cxs + sg * .12, top.hem - bandH - .02), T(cxs + sg * .07, top.hem - bandH - .02)])) : [];   // the open front has thickness
    L0.push({ name: "top", polys: [garment], fill: pal.top, shade: pal.topShade, form: [torsoForm(top.loose + .04)].filter(Boolean), folds: [...topFolds, ...facingT], rim: true, cutout: vee, lines: [...seams,
      ...(vee ? [{ pts: [T(cxs - .2, .0), T(cxs - .06, top.hem - .05)], w: .5 }, { pts: [T(cxs + .2, .0), T(cxs + .07, top.hem - .05)], w: .5 }] : [])] });
    if (collar) L0.push({ name: "collar", polys: collar, fill: top.collar === "band" ? pal.trim : pal.top, shade: top.collar === "band" ? pal.trimShade : pal.topShade, shadeD: .035, rim: true });
  } else {   // bare neckline: clavicles (A8)
    const nb = p.neckBase, cl = s => [add(add(nb, mul(outward(s), .05 * sc)), mul(down, .02 * sc)), add(add(nb, mul(outward(s), .25 * sc)), mul(up, .0 * sc)), mix(acro(s), nb, .12)];
    L0.at(-1).lines = ["L", "R"].map(s => ({ pts: smooth(cl(s), false, 4), w: .5, name: "clavicle" }));
  }
  if (!back) { for (const Lh of head.L) L0.push(Lh); }
  else { for (const Lh of head.L.filter(l => l.name !== "headSkin")) L0.push(Lh); L0.push(head.L.find(l => l.name === "headSkin"));
    const nape = .93, cap = headSkin(ch.head, "back").filter(q => q[1] <= nape);   // from behind, hair covers the skull down to the nape, whatever its length
    L0.push({ name: "hairNape", polys: [orient(mapP(Fh, smooth([...cap, [ch.head.R * .7, nape + .02], [0, nape + .05], [-ch.head.R * .7, nape + .02]], true, 4)))], fill: pal.hair, shade: pal.hairShade, shadeD: .05, rim: true }); }
  if (hair.front.length) L0.push({ name: "hairFront", kind: "locks", locks: hair.front, cap: view === "back" ? null : hair.cap, polys: hair.front.map(l => l.poly), fill: pal.hair, shade: pal.hairShade, hiFill: pal.hairHi, rim: true,
    shadowOn: "headSkin", castD: .045 });
  if (hair.front.length && !back) L0.push(...head.L.filter(l => l.name === "brow"));   // anime convention: the brows read through the fringe
  if (band) L0.push({ name: "headband", polys: hair.band || view === "back" ? band : [band[0], ...band.slice(3)], fill: pal.band, shade: pal.bandShade, shadeD: .03 });
  if (vk > 0) L0.push(...armLayers(near)); else L0.push(...armLayers("L"), ...armLayers("R"));
  for (const Lr of L0) { if (Lr.polys) Lr.polys = Lr.polys.filter(Boolean).map(orient); layers.push(Lr); }
  mark.eyeLine = mark.eyes?.length ? mark.eyes.reduce((a, e) => a + e.c[1], 0) / mark.eyes.length : null;
  return { layers, mark, F, sc, view };
}

// ———————————————— draw ————————————————
const path = (g, P) => { g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) g.lineTo(P[i][0], P[i][1]); g.closePath(); };
const fillPolys = (g, polys, col, d = [0, 0]) => { g.fillStyle = col; for (const P of polys) { g.beginPath(); path(g, d[0] || d[1] ? P.map(q => add(q, d)) : P); g.fill(); } };
/** Runs of A's outline that lie inside any polygon of B (an overlap line inside one silhouette). */
export function overlapEdges(A, B) { const runs = [];
  for (const P of A) { let cur = null; for (let i = 0; i <= P.length; i++) { const q = P[i % P.length], ins = B.some(Q => inside(Q, q)) && !A.some(Q => Q !== P && inside(Q, q));
    if (ins) (cur ||= []).push(q); else if (cur) { if (cur.length > 2) runs.push(cur); cur = null; } } if (cur?.length > 2) runs.push(cur); }
  return runs; }
function rimEdges(g, polys, L, w, col, all) {   // a thin rim of the light's colour on silhouette edges that face the light (nothing of the drawing just outside them)
  g.strokeStyle = col; g.lineWidth = w * 2; g.beginPath(); const bb = all.map(bounds), out = w * 1.5 + 1;
  for (const P of polys) for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], e = sub(b, a), n = nrm([e[1], -e[0]]), m = mix(a, b, .5);
    if (dot(n, L) >= -.35) continue; const q = add(m, mul(n, out));
    if (!all.some((Q, k) => q[0] >= bb[k].x0 && q[0] <= bb[k].x1 && q[1] >= bb[k].y0 && q[1] <= bb[k].y1 && inside(Q, q))) { g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } }
  g.stroke();
}
/** Draw one drawing. o: { x, y, scale, light [x,y] (direction the light travels), rim colour, rimW px, lw px, line colour, hands: true, handStyle "flat" }. */
export function draw(g, ch, pose, o = {}) {
  const B = build(ch, pose, o), pal = ch.pal, lw = o.lw ?? clamp(B.sc * .02, 1.2, 4), Lt = nrm(o.light || [.55, .83]), line = o.line || pal.line, sc = B.sc;
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  const named = {}, allPolys = B.layers.filter(l => !l.hidden && l.polys && l.line !== false).flatMap(l => l.polys);
  for (const Lr of B.layers) {
    named[Lr.name] = Lr;
    if (Lr.kind === "hand") { if (o.hands !== false) drawHandLayer(g, ch, Lr, pose, o, lw, line); continue; }
    if (Lr.hidden) continue;
    if (Lr.shadowOn && named[Lr.shadowOn]) {   // the hair casts a hard shadow on the skin under it
      g.save(); g.beginPath(); for (const P of named[Lr.shadowOn].polys) path(g, P); g.clip(); fillPolys(g, Lr.polys, Lr.castFill || ch.pal.skinShade, mul([Lt[0] * .4, 1], (Lr.castD || .05) * sc)); g.restore(); }
    if (Lr.kind === "locks") {   // layered hair locks: one thick pass for the mass silhouette, then each lock filled, shaded and outlined thin
      if (Lr.shadowOn && named[Lr.shadowOn]) { g.save(); g.beginPath(); for (const P of named[Lr.shadowOn].polys) path(g, P); g.clip(); fillPolys(g, Lr.polys, ch.pal.skinShade, mul([Lt[0] * .4, 1], (Lr.castD || .05) * sc)); g.restore(); }
      g.strokeStyle = line; g.lineWidth = lw * 2; for (const k of Lr.locks) { g.beginPath(); path(g, k.poly); g.stroke(); }
      if (Lr.cap) fillPolys(g, [Lr.cap], Lr.shade);
      for (const k of Lr.locks) {
        fillPolys(g, [k.poly], Lr.fill);
        if (k.shade.length || k.hi.length) { g.save(); g.beginPath(); path(g, k.poly); g.clip(); fillPolys(g, k.shade, Lr.shade); fillPolys(g, k.hi, Lr.hiFill); g.restore(); }
        g.strokeStyle = line; g.lineWidth = lw * (Lr.lockLine ?? .6); g.beginPath(); const E_ = k.edge || k.poly; g.moveTo(E_[0][0], E_[0][1]); for (const q of E_.slice(1)) g.lineTo(q[0], q[1]); g.stroke();
      }
      if (o.rim && Lr.rim) rimEdges(g, Lr.polys, Lt, o.rimW ?? Math.max(1, lw * .7), o.rim, allPolys);
      continue;
    }
    if (Lr.polys?.length) {
      g.save();
      if (Lr.clipTo) { g.beginPath(); path(g, Lr.clipTo); g.clip(); }
      if (Lr.line !== false) { g.strokeStyle = line; g.lineWidth = lw * 2 * (Lr.lwK || 1); for (const P of Lr.polys) { g.beginPath(); path(g, P); g.stroke(); } }
      fillPolys(g, Lr.polys, Lr.fill);
      if (Lr.shade || Lr.folds || Lr.kind === "eye" || Lr.hi || Lr.shadows || Lr.kind === "mouth" || Lr.kind === "shoe") {
        g.save(); g.beginPath(); for (const P of Lr.polys) path(g, P); g.clip();
        if (Lr.form) fillPolys(g, Lr.form, Lr.shade);   // fixed-threshold form shadow (formShade)
        if (Lr.folds?.length) fillPolys(g, Lr.folds.filter(f => f && f.length > 2), Lr.foldFill || Lr.shade);   // cloth folds: flat shade shapes
        else if (Lr.shade) { fillPolys(g, Lr.polys, Lr.shade); fillPolys(g, Lr.polys, Lr.fill, mul(Lt, -(Lr.shadeD || .05) * sc)); }
        if (Lr.shadows && Lr.shade) fillPolys(g, Lr.shadows, Lr.shade);
        if (Lr.kind === "eye") {
          fillPolys(g, [Lr.iris], pal.eye); if (Lr.irisTop) fillPolys(g, [Lr.irisTop], pal.eyeDark); if (Lr.irisLight) { g.globalAlpha = .55; fillPolys(g, [Lr.irisLight], pal.white); g.globalAlpha = 1; fillPolys(g, [Lr.irisLight].map(P => P.map(q => add(q, [0, .012 * sc]))), pal.eye); }
          fillPolys(g, [Lr.pupil], pal.eyeDark); g.strokeStyle = line; g.lineWidth = lw * .7; g.beginPath(); path(g, Lr.iris); g.stroke();
          g.globalAlpha = .28; fillPolys(g, Lr.polys, pal.skinShade, [0, (1 - .78) * .05 * sc * 0 + .05 * sc]); g.globalAlpha = 1;   // lid shadow on the white (top)
          fillPolys(g, Lr.hi, pal.white);
        }
        if (Lr.kind === "mouth") fillPolys(g, [Lr.tongue], Lr.tongueFill);
        if (Lr.kind === "shoe" && Lr.sole?.length > 2) { g.fillStyle = Lr.soleFill; const sb = bounds(Lr.sole); g.fillRect(sb.x0 - 50, sb.y0, sb.x1 - sb.x0 + 100, sb.y1 - sb.y0 + 50); }
        if (Lr.hi?.length) fillPolys(g, Lr.hi, Lr.hiFill);
        if (o.rim && Lr.rim) rimEdges(g, Lr.polys, Lt, o.rimW ?? Math.max(1, lw * .7), o.rim, allPolys);
        g.restore();
        if (Lr.kind === "eye") { g.strokeStyle = line; g.lineWidth = lw * .5; }
      }
      g.restore();
      if (Lr.cutout) {   // the inner shirt shows through the open front: redraw it clipped to the opening
        const inner = named.inner; if (inner) { g.save(); g.beginPath(); path(g, Lr.cutout); g.clip(); fillPolys(g, inner.polys, inner.fill); g.beginPath(); for (const P of inner.polys) path(g, P); g.clip();
          fillPolys(g, inner.polys, inner.shade); fillPolys(g, inner.polys, inner.fill, mul(Lt, -.06 * sc)); g.restore(); }
      }
    }
    if (Lr.lines?.length) for (const l of Lr.lines) { if (!l.pts || l.pts.length < 2) continue; g.strokeStyle = l.col || line; g.lineWidth = lw * 2 * (l.w ?? .6); g.beginPath(); g.moveTo(l.pts[0][0], l.pts[0][1]); for (const q of l.pts.slice(1)) g.lineTo(q[0], q[1]); g.stroke(); }
  }
  g.restore();
  return B;
}
/** Wrist limits for the drawn hand (guide "hands"): flexion toward the palm and extension toward the back of the hand, degrees
 *  from the forearm line. Drawn characters keep the extension small: a backward flick reads as a broken wrist. */
export const WRIST = { flex: 70, ext: 35, extPress: 70 };
/** Everything a drawn hand needs, in one place, so draw() and checkHands() can never disagree:
 *  - a mirrored character (root.face −1) is the mirror image of the unmirrored one, so the hand is computed for face +1 and drawn
 *    through a horizontal mirror about the wrist (handedness and thumb side follow the arm, never the screen);
 *  - an arm reaching forward or out keeps its palm down or in: if the fingers would curl up (the palm turned to the sky, the
 *    "flicked back" hand), the forearm rolls 180° (pronation) instead;
 *  - the wrist bend in the plane of the drawing is clamped to WRIST (extension: toward the back of the hand). */
export function handParams(ch, Lr, pose, o = {}) {
  const view = pose.view || "front", face = pose.root?.face ?? 1, look = { ...HAND_LOOK[ch.family] || HAND_LOOK.anime, ...(ch.spec.handLook || {}) };
  const P0 = Lr.preset === "rest" ? HJ.pose({ ...ANIME_REST, side: Lr.side }) : typeof Lr.preset === "string" ? HJ.preset(Lr.preset, { side: Lr.side, size: pose.handSize?.[Lr.side] }) : { ...Lr.preset, side: Lr.side };
  const P = { ...P0, fingers: look.fingers, palmW: look.palmW, taper: look.taper }, sideK = Lr.side === "L" ? 1 : -1;
  const mirror = o.mirrorHands === false ? 1 : face, u = v => [v[0] * mirror, v[1]];   // unmirrored screen vectors
  const dir = nrm(u(Lr.dir)), fore = Lr.fore ? nrm(u(Lr.fore)) : dir, near = pose.near || "R";
  let roll = 180 + (Lr.roll - 180) * (o.mirrorHands === false ? 1 : face);   // the roll of the unmirrored (face +1) drawing
  let yaw = Lr.cam?.yaw ?? (view === "front" ? -82 * sideK : view === "back" ? 120 * sideK : view === "3q" ? (Lr.side === near ? -20 : 120) : -10);
  const cam = () => ({ yaw, pitch: Lr.cam?.pitch ?? 0, roll });
  const screenOf = (cm) => { const J = HJ.joints(P, cm), w = J.wrist, m = J.middle[0], t = J.middle[3], fl = nrm([m[0] - w[0], -(m[1] - w[1])]);
    const tp = [t[0] - m[0], -(t[1] - m[1])], along = dot(tp, fl), curl = sub(tp, mul(fl, along)); return { fl, curl: len(curl) > 1e-6 ? nrm(curl) : [0, 0] }; };
  let S = screenOf(cam());
  const relaxed = Lr.preset === "rest" || Lr.preset === "relaxed", flips = [];
  if (Lr.cam?.yaw == null && relaxed && dir[1] < .75 && dir[1] > -.35) {   // reaching forward / out: the palm faces down or in, never up
    const dn = sub([0, 1], mul(dir, dot([0, 1], dir)));
    if (len(dn) > .2 && dot(S.curl, nrm(dn)) < -.15) { yaw += 180; flips.push("pronate"); S = screenOf(cam()); } }
  // wrist bend in the drawing plane: + toward the palm side (flexion), − toward the back (extension)
  const bendSign = Math.sign(fore[0] * S.curl[1] - fore[1] * S.curl[0]) || 1, bend = Math.atan2(fore[0] * dir[1] - fore[1] * dir[0], dot(fore, dir)) / D2R * bendSign;
  const extMax = Lr.preset === "press" || Lr.preset === "flat" ? WRIST.extPress : WRIST.ext;
  if (bend < -extMax || bend > WRIST.flex) { const lim = bend < 0 ? -extMax : WRIST.flex, d = (lim - bend) * bendSign; roll -= d; flips.push("wrist clamped"); S = screenOf(cam()); }
  // handedness as drawn: sign of (fingers × thumb)·palm in camera space, times the mirror; a right hand is −1 at face +1
  // the palmar direction is where a finger goes when it flexes (anatomical, independent of left/right)
  const J = HJ.joints(P, cam()), probe = (m, q) => HJ.joints({ ...P, middle: { ...P.middle, mcp: m, pip: q, dip: q * .6 } }, cam()).middle[3];
  const f3 = sub3(J.middle[0], J.wrist), t3 = sub3(J.thumb[1], J.wrist), palmar = sub3(probe(60, 60), probe(0, 0));   // independent of the grip's own curl
  const chir = Math.sign(dot3_(cross3(f3, t3), palmar)) * mirror;
  return { P, cam: cam(), mirror, look, chir, wantChir: (Lr.side === "R" ? -1 : 1) * face, bend, extMax, flips, curl: S.curl, dir };
}
const dot3_ = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Check every drawn hand of a pose: handedness (thumb on the arm's own side after mirroring) and the wrist inside WRIST.
 *  → { ok, hands: [{ side, chir, wantChir, bend, flips }], fails: [] } */
export function checkHands(ch, pose, o = {}) {
  const B = build(ch, pose, { scale: 100, ...o }), hands = [], fails = [];
  for (const Lr of B.layers.filter(l => l.kind === "hand")) {
    const H = handParams(ch, Lr, pose, o); hands.push({ side: Lr.side, chir: H.chir, wantChir: H.wantChir, bend: +H.bend.toFixed(1), flips: H.flips });
    if (H.chir !== H.wantChir) fails.push(`hand ${Lr.side}: drawn as the other hand (thumb on the wrong side)`);
    const b = H.flips.includes("wrist clamped") ? 0 : H.bend; if (b < -H.extMax - .5 || b > WRIST.flex + .5) fails.push(`hand ${Lr.side}: wrist ${b.toFixed(0)}° outside [-${H.extMax}, ${WRIST.flex}]`);
  }
  return { ok: !fails.length, hands, fails };
}
function drawHandLayer(g, ch, Lr, pose, o, lw, line) {
  if (o.drawHand) return o.drawHand(g, Lr);
  const pal = ch.pal, H = handParams(ch, Lr, pose, o), P = H.P;
  const props = typeof pose.handProps?.[Lr.side] === "function" ? pose.handProps[Lr.side](P, ch) : pose.handProps?.[Lr.side] || [];
  const k = o.handSlim ?? H.look.slim ?? 1, a = Math.atan2(Lr.dir[1], Lr.dir[0]);
  g.save(); g.translate(Lr.wrist[0], Lr.wrist[1]); g.rotate(a); g.scale(1, k); g.rotate(-a); g.scale(H.mirror, 1); g.translate(-Lr.wrist[0], -Lr.wrist[1]);
  const res = HJ.drawHand(g, P, { cam: H.cam, scale: Lr.len / .19, x: Lr.wrist[0], y: Lr.wrist[1], at: [0, 0, .003], style: "flat", sleeve: false, outline: line, props, propColors: props.flatMap(q => q.colors || []),
    palette: { skin: [pal.skinShade, pal.skinShade, pal.skin, pal.skin, pal.skin], nail: pal.skin, crease: pal.skinShade } });
  g.restore(); return res;
}
/** A relaxed hanging hand, the 2D-cel way: fingers together in a soft cascade (almost a loose fist), the thumb along the index. */
// robinson-crusoe grasp.js RELAXED (v1.13, after four rejected rounds): a hanging hand is OPEN with a graded curl (index least,
// little finger most), no fingertip hook, fingers close together but not fused, the thumb out of opposition resting beside the
// index. A loose fist read as a claw or a spoon; splayed fingers read as stiff.
const ANIME_REST = { index: { mcp: 18, pip: 20, abd: 1 }, middle: { mcp: 22, pip: 26, abd: 0 }, ring: { mcp: 27, pip: 32, abd: -1 }, pinky: { mcp: 32, pip: 38, abd: -3 }, thumb: { aa: 12, fe: 10, mcp: 14, ip: 10 } };
/** Drawn hand proportions per family: anime/cartoon hands are compact (shorter, tapered fingers, a broader palm), the whole hand about
 *  the chin-to-hairline height and the palm about the eye-to-chin height (owner review of v4: open hands read long and limp). */
export const HAND_LOOK = { anime: { fingers: .74, palmW: 1.14, taper: .8, slim: 1 }, cartoon: { fingers: .7, palmW: 1.2, taper: .85, slim: 1 }, storybook: { fingers: .78, palmW: 1.1, taper: .82, slim: 1 } };

// ———————————————— anatomy checks (research A1-A16) ————————————————
export const RANGES = {
  anime: { A1: [6, 8], A2: [1.25, 1.45], A3: [.85, 1.6], A4: [1.1, 1.35], A5: [0, .03], A6: [15, 180], A7: [10, 25], A9: [.4, .55], A10: [.52, .62], A11: [.75, .95], A12: [.8, 1.2], A13n: [.3, .45], A13m: [.15, .3], A14: [.09, .11], A15: [-.25, .25] },
  cartoon: { A1: [3, 6], A2: [1.0, 1.4], A3: [.6, 2], A4: [1.1, 1.6], A5: [0, .03], A6: [8, 180], A7: [0, 30], A9: [.4, .6], A10: [.45, .65], A11: [.6, 1.1], A12: [.6, 1.6], A13n: [.2, .6], A13m: [.1, .4], A14: [.1, .16], A15: [-.5, .5] },
};
RANGES.storybook = { ...RANGES.cartoon, A1: [4, 7], A12: [1, 6] };   // dot eyes: spacing in eye widths is wide
/** Measure the drawn geometry (front + side, relaxed arms-down pose) against A1-A16. Look-only items (A6 also measured, A8, A16) say so. */
export function checkAnatomy(ch, o = {}) {
  const Rg = { ...RANGES[ch.family] || RANGES.anime, ...(o.ranges || {}) }, sc = 100, checks = [], add_ = (id, label, value, rng, kind = "measured", note = "") =>
    checks.push({ id, label, value: value == null ? null : +value.toFixed(3), lo: rng?.[0], hi: rng?.[1], ok: value != null && rng ? value >= rng[0] - 1e-9 && value <= rng[1] + 1e-9 : kind === "look" ? null : false, kind, note });
  const Bf = build(ch, standPose(ch, "front"), { scale: sc }), M = Bf.mark, skin = M.skin, crown = bounds(skin).y0, chin = bounds(skin).y1, HH = chin - crown;
  const sole = Math.max(M.soleL, M.soleR);
  add_("A1", "heads tall (HH)", (sole - crown) / HH, Rg.A1);
  const shY = (M.F.p.shL[1] + M.F.p.shR[1]) / 2;
  add_("A2", "crown → shoulder joints (HH)", (shY - crown) / HH, Rg.A2);
  add_("A3", "shoulder joint distance (HH)", Math.abs(M.F.p.shL[0] - M.F.p.shR[0]) / HH, Rg.A3);
  // shoulder silhouette, sampled column by column across the right half (body = torso ∪ upper arm; garment = top ∪ sleeve)
  const mid = M.F.p.neckBase[0], body = [M.torso, M.upperArm.L, M.upperArm.R], garm = [M.garment, M.sleeveUp?.L, M.sleeveUp?.R].filter(Boolean);
  const topY = (polys, xx) => { let y = Infinity; for (const P of polys) for (const v of cross(P, xx, 0)) y = Math.min(y, v); return y; };
  const widest = (polys, y0, y1) => { let w = 0; for (let y = y0; y <= y1; y += HH * .01) for (const P of polys) { const c = cross(P, y, 1); if (c.length) w = Math.max(w, Math.abs(c.at(-1) - mid), Math.abs(c[0] - mid)); } return w; };
  const prof = [], dx = HH * .01, xs = []; for (let xx = mid + HH * .12; xx < mid + HH * .95; xx += dx) { const y = topY(body, xx); if (isFinite(y)) { prof.push([xx, y]); xs.push(xx); } }
  let best = null; for (let i = 3; i < prof.length - 3; i++) { const a = sub(prof[i], prof[i - 3]), b = sub(prof[i + 3], prof[i]), t = Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], dot(a, b))) / D2R; if (prof[i][0] > M.F.p.shL[0] - HH * .1 + 0 * mid || true) if (!best || t > best.t) best = { t, i, p: prof[i] }; }
  const jx = Math.max(M.F.p.shL[0], M.F.p.shR[0]);
  const cornerOk = best && best.p[0] >= jx - .05 * HH && best.p[0] <= jx + .3 * HH;
  add_("A6", "acromion corner: turn of the shoulder outline (°)", cornerOk ? best.t : 0, Rg.A6, "measured", cornerOk ? `at joint +${((best.p[0] - jx) / HH).toFixed(2)} HH` : "no corner beside the joint");
  if (best) { const p0 = prof[0], slope = Math.atan2(best.p[1] - p0[1], best.p[0] - p0[0]) / D2R; add_("A7", "trapezius slope (° from horizontal)", slope, Rg.A7); }
  const biac = best ? 2 * (best.p[0] - mid) : null, bidel = widest(garm.length ? garm : body, shY - .05 * HH, shY + .6 * HH), bidelBody = widest(body, shY - .05 * HH, shY + .6 * HH);
  add_("A4", "bideltoid / biacromial (arms down, with garment)", biac ? 2 * bidel / biac : null, Rg.A4);
  if (garm.length) { let d = 0;
    for (const q of prof) if (best && q[0] >= best.p[0] - .25 * HH && q[0] <= best.p[0] + .06 * HH) d = Math.max(d, Math.min(...garm.map(P => polyDist(P, q))));
    if (best) for (const P of garm) for (const q of P) if (len(sub(q, best.p)) < .2 * HH && q[1] < best.p[1] + .15 * HH && !body.some(B => inside(B, q))) d = Math.max(d, Math.min(...body.map(B => polyDist(B, q))));   // both ways: a pad pushed outward counts   // over the trapezius end, acromion and deltoid top
    add_("A5", "garment offset at the shoulder (HH)", d / HH, Rg.A5, "measured", `widest garment − body ${((bidel - bidelBody) / HH).toFixed(3)} HH`); }
  else add_("A5", "garment offset at the shoulder (HH)", 0, Rg.A5, "measured", "no top garment");
  // A8: clavicle strokes, or (under clothes) the shoulder seam, ending at the acromion corner
  const lineSets = Bf.layers.flatMap(l => l.lines || []), clav = lineSets.filter(l => l.name === "clavicle"), seam = Bf.layers.find(l => l.name === "top")?.lines?.slice(0, 2) || [];
  const ends = (clav.length ? clav : seam).map(l => l.pts.at(-1)), near = ends.length >= 2 && best ? Math.min(...ends.map(e => len(sub(e, best.p)))) / HH : null;
  add_("A8", clav.length ? "clavicle strokes end at the acromion (HH off)" : "shoulder seam ends at the acromion (HH off)", near, [0, .15], "look", "also look at the sheet");
  // A9: deltoid insertion = where the outer contour of the upper arm returns to the arm's own radius
  { const S = M.F.p.shL, E = M.F.p.elbowL, u = nrm(sub(E, S)), Lb = len(sub(E, S)), n = perp(u), P = M.upperArm.L, side = dot(sub(M.acromion.L, S), n) >= 0 ? 1 : -1;
    const r = t => { let m = 0; for (const q of P) { const tt = dot(sub(q, S), u) / Lb, rr = dot(sub(q, S), n) * side; if (Math.abs(tt - t) < .025 && rr > m) m = rr; } return m; };
    let pk = 0, pr = 0; for (let t = .05; t < .45; t += .01) { const v = r(t); if (v > pr) { pr = v; pk = t; } }
    const base = r(.85); let ins = null; for (let t = pk; t < .95; t += .01) if (r(t) <= base * 1.1 + .002 * HH) { ins = t; break; }
    add_("A9", "deltoid insertion (fraction of humerus)", ins, Rg.A9); }
  // face
  const eyes = M.eyes || [], eyeY = M.eyeLine;
  add_("A10", "eye line (fraction of HH from the crown)", eyeY != null ? (eyeY - crown) / HH : null, Rg.A10);
  const wAt = cross(skin, eyeY ?? crown + HH * .55, 1); add_("A11", "head width at the eyes / HH", wAt.length >= 2 ? (wAt.at(-1) - wAt[0]) / HH : null, Rg.A11);
  if (eyes.length >= 2) { const gap = Math.abs(eyes[0].inner[0] - eyes[1].inner[0]), ew = (Math.abs(eyes[0].inner[0] - eyes[0].outer[0]) + Math.abs(eyes[1].inner[0] - eyes[1].outer[0])) / 2;
    add_("A12", "eye spacing (inner corners, eye widths)", gap / ew, Rg.A12); }
  if (M.nose && eyeY != null) { const ce = M.chin[1] - eyeY; add_("A13", "nose bottom above the chin (fraction chin→eyes)", (M.chin[1] - M.nose[1]) / ce, Rg.A13n); add_("A13m", "mouth above the chin (fraction chin→eyes)", (M.chin[1] - M.mouth[1]) / ce, Rg.A13m); }
  { const lk = HAND_LOOK[ch.family] || HAND_LOOK.anime, hp = HJ.fk({ ...HJ.preset("flat"), fingers: lk.fingers, palmW: lk.palmW }), tip = hp.middle.pts[3], handPx = Math.hypot(tip[0], tip[1]) * ch.rig.L.hand * sc / .19;
    add_("A14", "hand length / stature (as drawn)", handPx / (sole - crown), Rg.A14); }
  { // elbow vs navel (narrowest waist of the torso outline), wrist vs crotch
    let wy = null, wmin = Infinity; for (let y = shY + .6 * HH; y < shY + 2 * HH; y += HH * .01) { const c = cross(M.torso, y, 1); if (c.length >= 2 && c.at(-1) - c[0] < wmin) { wmin = c.at(-1) - c[0]; wy = y; } }
    const navel = wy + .08 * HH, el = (M.F.p.elbowL[1] + M.F.p.elbowR[1]) / 2, wr = (M.F.p.wristL[1] + M.F.p.wristR[1]) / 2;
    add_("A15", "elbow − navel (HH)", (el - navel) / HH, Rg.A15); add_("A15w", "wrist − crotch (HH)", (wr - M.crotch[1]) / HH, Rg.A15); }
  { const Bs = build(ch, standPose(ch, "side"), { scale: sc }), Ms = Bs.mark, sk = Ms.skin, nose = sk.reduce((a, q) => q[0] > a[0] ? q : a), eyeS = Ms.eyes?.[0];
    const neckFront = Math.max(...cross(Bs.layers.find(l => l.name === "neck").polys[0], Ms.chin[1] + .12 * HH, 1));
    const chinX = Math.max(...cross(sk, Ms.chin[1] - .04 * HH, 1));
    add_("A16", "profile: chin ahead of the neck, eye set back from the nose (HH)", eyeS ? Math.min(chinX - neckFront, nose[0] - eyeS.inner[0]) / HH : null, [.02, 1], "look", "also look at 3/4 and profile"); }
  const hard = checks.filter(c => c.kind === "measured" || c.ok === false);
  return { ok: hard.every(c => c.ok !== false), checks };
}

// ———————————————— the model sheet (design gate) ————————————————
/** Turnaround (front, 3/4, side, back) on one floor with head-height lines, expression close-ups, action poses, palette, checks.
 *  o: { w, h, bg, expressions: [names], actions: [{ pose, prop(g, B) , label }], light, rim, title } */
export function drawSheet(g, ch, o = {}) {
  const W = o.w || g.canvas?.width || 2560, H = o.h || g.canvas?.height || 1440, pal = ch.pal, ink = pal.line, font = o.font || "600 22px sans-serif";
  g.save(); g.fillStyle = o.bg || "#F4EFE6"; g.fillRect(0, 0, W, H);
  const turnW = W * .56, floor = H * .9, scale = (floor - H * .1) / ch.heads, chk = checkAnatomy(ch);
  g.strokeStyle = "rgba(42,30,36,.18)"; g.lineWidth = 1; g.font = "500 16px sans-serif"; g.fillStyle = "rgba(42,30,36,.5)";
  for (let i = 0; i <= Math.ceil(ch.heads); i++) { const y = floor - i * scale; g.beginPath(); g.moveTo(20, y); g.lineTo(turnW, y); g.stroke(); g.fillText(String(i), 24, y - 4); }
  g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(20, floor); g.lineTo(turnW, floor); g.stroke();
  const views = ["front", "3q", "side", "back"], opt = { light: o.light, rim: o.rim, lw: o.lw ?? Math.max(1.5, scale * .02), hands: o.hands };
  views.forEach((v, i) => { const pose = standPose(ch, v, { expr: "neutral" }), x = 40 + turnW * (i + .5) / 4.1;
    draw(g, ch, pose, { ...opt, x, y: floorY(ch, pose, floor, scale), scale }); g.fillStyle = ink; g.font = font; g.fillText({ front: "front", "3q": "3/4", side: "side", back: "back" }[v], x - 24, H - 22); });
  const heads = chk.checks.find(c => c.id === "A1");
  g.font = "700 30px sans-serif"; g.fillStyle = ink; g.fillText(`${o.title || ch.name}  ·  ${heads.value.toFixed(2)} heads (measured)`, 30, 46);
  // expressions: big 3/4 busts
  const ex = o.expressions || ["neutral", "worried", "joy"], ew = (W - turnW - 60) / ex.length, es = Math.min(H * .34 / 2.0, ew / 1.35);
  ex.forEach((e, i) => { const pose = standPose(ch, i === 1 ? "front" : "3q", { expr: e }), cx = turnW + 30 + ew * (i + .5);
    g.save(); g.beginPath(); g.rect(turnW + 30 + ew * i + 6, 70, ew - 12, H * .34); g.clip(); g.fillStyle = "#E9E1D4"; g.fillRect(0, 0, W, H);
    draw(g, ch, pose, { ...opt, lw: Math.max(2, es * .012), x: cx, y: 70 + es * (ch.rig.L.head + ch.rig.L.neck + ch.rig.L.spine2 + ch.rig.L.spine1 + .12), scale: es, hands: false }); g.restore();
    g.fillStyle = ink; g.font = font; g.fillText(typeof e === "string" ? e : e.label || "expr", turnW + 40 + ew * i, 70 + H * .34 + 26); });
  // action poses
  const acts = o.actions || [], aw = (W - turnW - 60) / Math.max(1, acts.length), as = H * .44 / (ch.heads + 1.1), ay = H * .97;
  acts.forEach((a, i) => { const cx = turnW + 30 + aw * (i + .5), pose = a.pose;
    g.save(); g.beginPath(); g.rect(turnW + 30 + aw * i + 6, H * .5, aw - 12, H * .49); g.clip(); g.fillStyle = "#E9E1D4"; g.fillRect(0, 0, W, H);
    const B = draw(g, ch, pose, { ...opt, x: cx, y: floorY(ch, pose, ay, as), scale: as }); if (a.prop) a.prop(g, B, ch);
    g.restore(); g.fillStyle = ink; g.font = font; g.fillText(a.label || `action ${i + 1}`, turnW + 40 + aw * i, H * .5 + 28); });
  // palette + checks
  const sw = ["skin", "skinShade", "hair", "hairShade", "eye", "top", "topShade", "trim", "inner", "bottom", "shoe", "band"].filter(k => pal[k]);
  sw.forEach((k, i) => { g.fillStyle = pal[k]; g.fillRect(turnW - 40 - (sw.length - i) * 34, 22, 30, 30); g.strokeStyle = ink; g.lineWidth = 1; g.strokeRect(turnW - 40 - (sw.length - i) * 34, 22, 30, 30); });
  g.font = "500 13px sans-serif";
  chk.checks.forEach((c, i) => { g.fillStyle = c.ok === false ? "#B0302A" : c.kind === "look" ? "#7A5A20" : "#2E6A3A"; g.fillText(`${c.id} ${c.value ?? "—"} [${c.lo ?? ""}–${c.hi ?? ""}] ${c.ok === false ? "FAIL" : c.kind === "look" ? "LOOK" : "ok"}`, turnW + 36 + (i % 3) * ((W - turnW - 60) / 3), 70 + H * .34 + 50 + Math.floor(i / 3) * 16); });
  g.restore();
  return chk;
}

// 1930s rubber-hose characters: hose limbs that bend in one arc (no elbows), white four-digit gloves with cuffs, big shoes, pie-cut eyes, bean/pear/object bodies with volume-kept squash and stretch, a beat clock, checks and a model sheet.
/**
 * kit/motion/hose_char.js — dependency-free ES module (uses hand.js for finger limits and cel_char.js WRIST for the wrist).
 * For the early sound-era cartoon look (rubber hose, personified objects). Not for anatomical characters: those are cel_char.js.
 * Studied from the era (Fleischer, early Disney and Iwerks shorts, 1928-1933; looked at, never traced):
 *   - limbs are hoses of CONSTANT width with no elbow or knee: a limb shorter than its reach bows in ONE smooth arc (the arc keeps
 *     the limb's length), a limb reaching further stretches and thins a little (volume); it never kinks;
 *   - hands are white gloves: three fat fingers and a thumb, a rolled cuff wider than the wrist with two stitch lines on the back;
 *   - bodies are simple solids of revolution (ball, bean, pear, a cork, a bottle): the silhouette is the same from every side,
 *     so a turnaround only slides the face and the limb sockets round the surface (yaw) and the character stays on model;
 *   - eyes are tall ovals with a black pupil whose highlight is a pie-wedge cut; a "take" pops them 1.3x for two drawings;
 *   - squash and stretch keep the area (sx = 1/sqrt(s), sy = s) about the floor; the breathing/bounce is driven by ONE beat clock.
 *
 *   import * as H from "./hose_char.js";
 *   const pip = H.makeFigure({ parts: [{ name: "body", shape: "cork", w: .8, h: 1, y: .45, fill: "#B9B2A4", shade: "#8D877C" }],
 *     face: { on: "body", v: .42, eyes: { yaw: 16, w: .2, h: .3 }, mouth: { v: .7, w: .42 } },
 *     arms: { on: "body", v: .55, len: .9, w: .07 }, legs: { on: "body", v: 1, x: .45, len: .5, w: .07 }, glove: { size: .32 }, shoe: { len: .42 } });
 *   const pose = { view: "3q", squash: H.bounce(t, { bpm: 150 }).s, arms: { R: { to: [.5, -.3], glove: { pose: "wave", view: "palm" } } }, mouth: "grin" };
 *   H.drawFigure(ctx, pip, pose, { x: 640, y: 600, scale: 300, lw: 5 });   // y = the floor line in px
 *   H.checkFigure(pip, pose) → { ok, fails, hoses: [...], gloves: [...] }   // run on every pose of a shot before rendering
 *   H.drawSheet(ctx, pip, { expressions: [...], actions: [...] })            // the design gate (guide "director" §5)
 * Units: u (scale px per u); y grows DOWN, the floor is y = 0. Views: "front" | "3q" | "side" | "back" (or a yaw in degrees);
 * pose.face = -1 mirrors. Gloves: H.GLOVE_POSES (open, wave, rest, fist, point, count1..3, grip, flat), view "back" | "palm" | "side"
 * (side = seen from the thumb side). Finger angles go through hand.js pose() (clamped to the anatomy), the wrist through
 * cel_char WRIST (flexion/extension in side view) and deviation limits (radial 20, ulnar 30) in back/palm view.
 */
import * as HJ from "./hand.js";
import { WRIST } from "./cel_char.js";

const D2R = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1], len = a => Math.hypot(a[0], a[1]), nrm = a => mul(a, 1 / (len(a) || 1)), perp = a => [-a[1], a[0]];
const rotv = (v, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
const crossZ = (a, b) => a[0] * b[1] - a[1] * b[0];
const sstep = k => (k = clamp(k), k * k * (3 - 2 * k));

// ———————————————— the beat clock ————————————————
/** Beat phase at time t: { beat (float, counted from o.offset), u (0..1 inside the beat), n (whole beats) }. */
export function beatAt(t, o = {}) { const b = (t - (o.offset || 0)) * (o.bpm || 144) / 60; return { beat: b, n: Math.floor(b), u: b - Math.floor(b) }; }
/** Hold a time on drawings: twos at 30 fps = 15 drawings/s. Era rule: acting on twos, beat-locked bounce and fast actions on ones. */
export const onDrawings = (t, perSec = 12) => Math.floor(t * perSec + 1e-6) / perSec;
/** Breathing on the beat (STYLE §5): stretch on the beat, squash on the off-beat, all in phase. → scale s (sy; sx = 1/sqrt(s)). */
export const breathe = (t, o = {}) => 1 + (o.amp ?? .06) * Math.cos(2 * Math.PI * beatAt(t, o).beat);
/** The rubbery bounce, one hop per beat (or per o.every beats): contact squash on the beat, stretch rising and falling, round
 *  at the top. → { y (height above the floor, u, >= 0), s (scale), contact (true near the beat) }. */
export function bounce(t, o = {}) {
  const every = o.every || 1, b = beatAt(t, o).beat / every, u = b - Math.floor(b), H = o.height ?? .25, sq = o.squash ?? .22, st = o.stretch ?? .14;
  const contact = u < .07 || u > .93, w = u < .07 ? 1 - u / .07 : u > .93 ? (u - .93) / .07 : 0;
  const y = contact ? 0 : H * 4 * ((u - .07) / .86) * (1 - (u - .07) / .86);
  const s = contact ? 1 - sq * sstep(w) : 1 + st * Math.abs(1 - 2 * (u - .07) / .86) ** 1.5;
  return { y, s, contact, u };
}
/** Area-kept squash: [sx, sy] for a vertical scale s. */
export const squashXY = s => [1 / Math.sqrt(s), s];

// ———————————————— hose limbs ————————————————
/** A hose from A to B with rest length L (same units): no elbow. Shorter than L → one circular arc of length L bowing to `bend`
 *  (+1 = the left of A→B in screen terms, -1 the right); longer → straight and stretched. → { pts, stretch (c/L), w (width
 *  factor, area kept when stretched), theta (arc angle, rad) }. o.n samples. */
export function hoseArc(A, B, L, bend = 1, o = {}) {
  const n = o.n || 24, c = len(sub(B, A)), out = [];
  if (c >= L * .999 || L <= 0) { for (let i = 0; i <= n; i++) out.push(add(A, mul(sub(B, A), i / n))); return { pts: out, stretch: c / (L || 1), w: clamp(Math.sqrt(L / (c || 1)), .62, 1), theta: 0 }; }
  let lo = 1e-6, hi = 2 * Math.PI - 1e-3;           // L·sin(θ/2)/(θ/2) = c, monotonic in θ
  for (let i = 0; i < 48; i++) { const m = (lo + hi) / 2; (L * Math.sin(m / 2) / (m / 2) > c ? lo = m : hi = m); }
  const th = (lo + hi) / 2, R = L / th, u = c > 1e-9 ? nrm(sub(B, A)) : [1, 0], nb = mul(perp(u), bend >= 0 ? 1 : -1);
  const M = mul(add(A, B), .5), C = sub(M, mul(nb, R * Math.cos(th / 2))), a0 = Math.atan2(A[1] - C[1], A[0] - C[0]), am = Math.atan2(nb[1], nb[0]);
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), sg = Math.abs(wrap(a0 + th / 2 - am)) < Math.abs(wrap(a0 - th / 2 - am)) ? 1 : -1;
  for (let i = 0; i <= n; i++) { const a = a0 + sg * th * i / n; out.push([C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)]); }
  out[n] = B.slice(); return { pts: out, stretch: 1, w: 1, theta: th };
}
/** Hose check: length kept (arc) or stretched in range, no kink (turning angle changes smoothly), constant width.
 *  → { ok, length, turnStep (max change of turning between segments, deg), fails }. */
export function checkHose(h, L, o = {}) {
  const P = h.pts, fails = []; let Ls = 0, prev = null, step = 0;
  for (let i = 1; i < P.length; i++) Ls += len(sub(P[i], P[i - 1]));
  for (let i = 1; i < P.length - 1; i++) { const a = nrm(sub(P[i], P[i - 1])), b = nrm(sub(P[i + 1], P[i])), t = Math.atan2(crossZ(a, b), dot(a, b)) / D2R;
    if (prev != null) step = Math.max(step, Math.abs(t - prev)); prev = t; }
  if (h.stretch <= 1.001 && Math.abs(Ls - L) > L * (o.tol ?? .02)) fails.push(`length ${Ls.toFixed(3)} vs rest ${L}`);
  if (h.stretch > (o.maxStretch ?? 2.2)) fails.push(`stretched ${h.stretch.toFixed(2)}x`);
  if (step > (o.maxStep ?? 4)) fails.push(`kink: turning jumps ${step.toFixed(1)}° between segments (an elbow)`);
  return { ok: !fails.length, length: Ls, turnStep: step, fails };
}

// ———————————————— gloves ————————————————
/** Glove poses as hand.js angles (index, middle, ring drawn; the little finger is folded into the ring, the cartoon convention). */
const F3 = ["index", "middle", "ring"];
const ang = (m, p, abd = 0) => ({ mcp: m, pip: p, abd });
export const GLOVE_POSES = {
  open: { index: ang(2, 4, 10), middle: ang(0, 4, 0), ring: ang(4, 6, -10), thumb: { aa: 40, fe: -5, mcp: 6, ip: 4 } },
  wave: { index: ang(0, 2, 18), middle: ang(0, 2, 2), ring: ang(2, 4, -12), thumb: { aa: 52, fe: -15, mcp: 4, ip: 0 } },
  flat: { index: ang(0, 2, 3), middle: ang(0, 2, 0), ring: ang(0, 3, -3), thumb: { aa: 10, fe: -5, mcp: 6, ip: 4 } },
  rest: { index: ang(16, 20, 4), middle: ang(22, 28, 0), ring: ang(30, 38, -4), thumb: { aa: 22, fe: 4, mcp: 12, ip: 10 } },
  fist: { index: ang(85, 95), middle: ang(88, 98), ring: ang(90, 100), thumb: { aa: 40, fe: 45, mcp: 40, ip: 30 } },
  point: { index: ang(2, 4, 2), middle: ang(86, 96), ring: ang(90, 100), thumb: { aa: 35, fe: 40, mcp: 35, ip: 25 } },
  count1: { index: ang(0, 2, 2), middle: ang(86, 96), ring: ang(90, 100), thumb: { aa: 30, fe: 42, mcp: 40, ip: 30 } },
  count2: { index: ang(0, 2, 10), middle: ang(0, 2, -6), ring: ang(88, 100), thumb: { aa: 30, fe: 42, mcp: 40, ip: 30 } },
  count3: { index: ang(0, 2, 12), middle: ang(0, 2, 0), ring: ang(2, 4, -12), thumb: { aa: 30, fe: 44, mcp: 40, ip: 30 } },
  grip: { index: ang(70, 80), middle: ang(74, 84), ring: ang(78, 88), thumb: { aa: 45, fe: 30, mcp: 30, ip: 20 } },
};
/** Glove pose → clamped angles (hand.js pose(): MCP/PIP/DIP ranges, DIP ≈ 2/3 PIP, abduction narrowing with flexion). */
export function glovePose(p = "open") {
  const spec = typeof p === "string" ? GLOVE_POSES[p] : p; if (!spec) throw new Error(`glove pose ${p}: one of ${Object.keys(GLOVE_POSES).join(", ")}`);
  const P = HJ.pose({ ...spec, pinky: spec.ring }); return { index: P.index, middle: P.middle, ring: P.ring, thumb: P.thumb };
}
export const DEVIATION = { radial: 20, ulnar: 30 };
/** Which way the thumb lies, from first principles (hand.js frame: thumb = fingers × palmar for a RIGHT hand, mirrored for the
 *  left): back view (palmar into the screen), palm view (palmar out), side view (seen from the thumb side: palmar in the plane).
 *  → { thumb: screen unit vector (back/palm) | null, palmar: screen unit vector (side) | null }. face -1 mirrors. */
export function handedness(side, view, dir, face = 1) {
  const s = side === "L" ? -1 : 1, d = nrm(dir);
  // dir is on screen (already mirrored): the mirror image of a right hand is drawn as a left hand, so face -1 flips the result
  if (view === "side") return { thumb: null, palmar: mul(perp(d), -s * face) };   // (d × p)_z = -s: thumb toward the camera
  const pv = view === "palm" ? -1 : 1; return { thumb: mul([d[1], -d[0]], s * pv * face), palmar: null };
}
/** Glove geometry at a wrist (screen px). o: { side, view, pose, size (px, wrist to middle tip), face, fore (the forearm/hose end
 *  direction, for the wrist check), bend (deg, extra wrist bend; clamped) }. → { pieces, thumbTip, tips, dir, bend, clamped }. */
export function gloveShape(wrist, dir0, o = {}) {
  const side = o.side || "R", view = o.view || "back", face = o.face ?? 1, G = o.size || 60, A = glovePose(o.pose || "open");
  const fore = nrm(o.fore || dir0); let d = nrm(dir0);
  // wrist: the glove axis may bend off the forearm within the limits (deviation in back/palm view, flex/ext in side view)
  const hd0 = handedness(side, view, fore, face);
  const signed = v => Math.atan2(crossZ(fore, v), dot(fore, v)) / D2R;   // + = counter-clockwise on screen
  let bend = signed(d) + (o.bend || 0), lim, clamped = false;
  if (view === "side") { const fl = signed(hd0.palmar) > 0 ? 1 : -1; lim = fl > 0 ? [-WRIST.ext, WRIST.flex] : [-WRIST.flex, WRIST.ext]; }
  else { const rd = signed(hd0.thumb) > 0 ? 1 : -1; lim = rd > 0 ? [-DEVIATION.ulnar, DEVIATION.radial] : [-DEVIATION.radial, DEVIATION.ulnar]; }
  if (bend < lim[0] || bend > lim[1]) { bend = clamp(bend, lim[0], lim[1]); clamped = true; }
  d = rotv(fore, bend);
  const hd = handedness(side, view, d, face), n = perp(d), at = (x, y) => add(wrist, add(mul(d, x * G), mul(n, y * G)));   // x along, y across (n)
  const pieces = [], tips = [];
  const ts = hd.thumb ? Math.sign(dot(hd.thumb, n)) || 1 : 0, ps = hd.palmar ? Math.sign(dot(hd.palmar, n)) || 1 : 0;
  const FL = { index: .44, middle: .48, ring: .41 }, FW = .235, palmL = .5;   // fat, short fingers (puffy gloves)
  // palm: a puffy rounded square, a little wider at the knuckles
  const pc = view === "side" ? [[.08, -.17], [.3, -.21], [.5, -.19], [.56, 0], [.5, .19], [.3, .21], [.08, .17]] : [[.06, -.26], [.3, -.31], [.5, -.3], [.56, 0], [.5, .3], [.3, .31], [.06, .26]];
  pieces.push({ kind: "palm", poly: smoothClosed(pc.map(([x, y]) => at(x, y)), 4), pass: 0 });
  // fingers: base on the knuckle line; projected length from the clamped angles (curled fingers foreshorten toward the camera)
  F3.forEach((f, i) => {
    const a = A[f], L = FL[f], seg = [.45, .3, .25].map(k => k * L), across = view === "side" ? (i - 1) * .03 : (ts || 1) * (1 - i) * .19;
    const base = at(palmL - .02, across), spread = (ts || 1) * a.abd * (view === "side" ? 0 : 1);
    if (view === "side") {   // a chain in the drawing plane, curling toward the palmar side; index nearest the camera
      let p = base, th = 0; const pts = [p];
      for (let k = 0; k < 3; k++) { th += [a.mcp, a.pip, a.dip][k] * (ps || 1); p = add(p, mul(rotv(d, th), seg[k] * G)); pts.push(p); }
      pieces.push({ kind: "finger", pts, w: FW * G * (1 - i * .04), pass: 1, z: 3 - i, f }); tips.push(p);
    } else {
      const proj = seg[0] * Math.cos(a.mcp * D2R) + seg[1] * Math.cos((a.mcp + a.pip) * D2R) + seg[2] * Math.cos((a.mcp + a.pip + a.dip) * D2R);
      const u = rotv(d, spread), tip = add(base, mul(u, proj * G));
      if (proj > .12 * L) { pieces.push({ kind: "finger", pts: [base, add(base, mul(u, proj * G * .5)), tip], w: FW * G, pass: 0, f }); tips.push(tip); }
      else if (view === "palm") { const t2 = add(base, mul(u, proj * G - .08 * G)); pieces.push({ kind: "finger", pts: [add(base, mul(d, -.02 * G)), t2], w: FW * G * .95, pass: 1, f, folded: true }); tips.push(t2); }
      else { pieces.push({ kind: "knuckle", c: add(base, mul(d, .04 * G)), r: FW * G * .56, pass: 0, f }); tips.push(add(base, mul(d, .1 * G))); }
    }
  });
  // thumb: from the base of the palm on its side; abduction swings it out, flexion folds it across the palm
  const T = A.thumb, open = clamp((T.aa - T.fe * .9 + 10) / 60, -.6, 1);
  let thumbTip;
  if (view === "side") {
    const tb = at(.2, 0), a1 = -ps * (20 + 30 * (1 - clamp(T.fe / 50))), u1 = rotv(d, a1 * -1), tl = .4 - .12 * clamp(T.fe / 50);
    const mid = add(tb, mul(u1, tl * .55 * G)), tip = add(mid, mul(rotv(u1, ps * (T.ip * .6)), tl * .45 * G));
    pieces.push({ kind: "thumb", pts: [tb, mid, tip], w: .22 * G, pass: 2, z: 5 }); thumbTip = tip;
  } else {
    const tb = at(.2, ts * .22), out = open > 0, aDeg = out ? 15 + 55 * open : -70 * -open, u1 = rotv(d, ts * aDeg), tl = out ? .4 : .32;
    // folded across the palm (fist, count): in palm view it lies over the palm, in back view it shows only at the side
    const ux = out ? u1 : nrm(add(mul(d, .55), mul(n, -ts * .8)));
    const tip = add(tb, mul(ux, tl * G)), mid = add(tb, mul(ux, tl * .55 * G));
    pieces.push({ kind: "thumb", pts: [tb, mid, tip], w: .23 * G, pass: out || view === "back" ? 0 : 1 }); thumbTip = mul(add(add(tb, mid), tip), 1 / 3);   // the thumb's middle: a fist's tip may cross the axis
  }
  // cuff: a rolled band wider than the wrist, flaring toward the arm; two stitch lines on the back
  const cuff = smoothClosed([[-.02, -.23], [.08, -.25], [.1, 0], [.08, .25], [-.02, .23], [-.2, .3], [-.24, 0], [-.2, -.3]].map(([x, y]) => at(x, y)), 4);
  pieces.push({ kind: "cuff", poly: cuff, pass: 3, stitches: view !== "palm" ? [[at(-.06, -.22), at(-.08, 0), at(-.06, .22)], [at(-.13, -.25), at(-.15, 0), at(-.13, .25)]] : [] });
  for (const p of pieces) if (!p.poly) p.poly = p.c ? Array.from({ length: 20 }, (_, i) => add(p.c, [Math.cos(i * Math.PI / 10) * p.r, Math.sin(i * Math.PI / 10) * p.r])) : capsule(p.pts, p.w);
  return { pieces, thumbTip, tips, dir: d, n, bend, lim, clamped, side, view, face, ts, ps, wrist, size: G };
}
/** Read the glove back from its geometry: thumb on the arm's own side (back/palm), fingers curling to the palmar side (side view),
 *  wrist inside its limits. → { ok, fails, side, view, bend }. */
export function checkGlove(gs) {
  const fails = [], want = handedness(gs.side, gs.view, gs.dir, gs.face);
  if (gs.view === "side") { const F = gs.pieces.filter(p => p.kind === "finger"), off = Math.max(...F.map(p => dot(sub(p.pts.at(-1), p.pts[0]), want.palmar) / gs.size));
    if (off < -.05 || (F.some(p => len(sub(p.pts.at(-1), p.pts[0])) < gs.size * .4) && off <= .05)) fails.push(`glove ${gs.side}: fingers curl to the back of the hand`); }
  else if (dot(sub(gs.thumbTip, gs.wrist), want.thumb) <= 0) fails.push(`glove ${gs.side}: thumb on the wrong side (drawn as the other hand)`);
  if (gs.bend < gs.lim[0] - .5 || gs.bend > gs.lim[1] + .5) fails.push(`glove ${gs.side}: wrist ${gs.bend.toFixed(0)}° outside [${gs.lim}]`);
  return { ok: !fails.length, fails, side: gs.side, view: gs.view, bend: +gs.bend.toFixed(1), clamped: gs.clamped };
}

// ———————————————— drawing helpers ————————————————
/** Catmull-Rom through a closed polygon (n samples per span). */
export function smoothClosed(pts, n = 6) {
  const N = pts.length, out = [], g = i => pts[(i % N + N) % N];
  for (let i = 0; i < N; i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } }
  return out;
}
const pathPoly = (g, P) => { g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) g.lineTo(P[i][0], P[i][1]); g.closePath(); };
const pathLine = (g, P) => { g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) g.lineTo(P[i][0], P[i][1]); };
/** Ink + fill with pressure: the line is thicker on the shadow side (down-right by default), as a brush would leave it. */
export function inkFill(g, P, fill, o = {}) {
  const lw = o.lw ?? 4, off = o.off ?? [lw * .45, lw * .55], ink = o.ink || "#121110";
  g.save(); g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = ink; g.fillStyle = ink;
  g.translate(off[0], off[1]); g.beginPath(); pathPoly(g, P); g.lineWidth = lw * 1.5; g.stroke(); g.fill(); g.translate(-off[0], -off[1]);
  g.beginPath(); pathPoly(g, P); g.lineWidth = lw; g.stroke(); if (fill) { g.fillStyle = fill; g.fill(); } g.restore();
}
/** A constant-width hose (pts) with an ink edge a little heavier on the outside of its bend. */
export function drawHose(g, pts, w, col, o = {}) {
  const lw = o.lw ?? 4, ink = o.ink || "#121110";
  g.save(); g.lineJoin = "round"; g.lineCap = o.cap || "round"; g.strokeStyle = ink;
  g.beginPath(); pathLine(g, pts); g.lineWidth = w + lw * 1.6; g.stroke();
  if (col && col !== ink) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pathLine(g, pts); g.stroke(); }
  g.restore();
}
/** Draw a glove from gloveShape(): one white silhouette (all inks, then all fills), finger separation lines, folded fingers and
 *  the cuff in their own passes, a hard grey shadow shape on the side away from the light. pal: { glove, shade, ink }. */
export function drawGlove(g, gs, o = {}) {
  const lw = o.lw ?? 4, ink = o.ink || "#121110", W = o.glove || "#F2EEE4", S = o.shade || "#C9C4B8", L = nrm(o.light || [-.6, -.8]);
  const poly = P => { g.beginPath(); pathPoly(g, P); };
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  for (const ps of [0, 1, 2, 3]) {
    const P = gs.pieces.filter(p => p.pass === ps).sort((a, b) => (a.z || 0) - (b.z || 0)); if (!P.length) continue;
    for (const grp of ps === 0 ? [P] : P.map(p => [p])) {   // pass 0 is one silhouette; later passes overlap with their own line
      g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = lw * 2;
      g.save(); g.translate(lw * .3, lw * .35); for (const p of grp) { poly(p.poly); g.stroke(); g.fill(); } g.restore();   // ink, heavier down-right
      for (const p of grp) { poly(p.poly); g.lineWidth = lw * 1.4; g.stroke(); }
      g.fillStyle = W; for (const p of grp) { poly(p.poly); g.fill(); }
      for (const p of grp) { g.save(); poly(p.poly); g.clip();   // one hard shadow shape per piece, away from the light
        g.beginPath(); pathPoly(g, p.poly.map(q => add(q, mul(L, gs.size * (p.kind === "palm" || p.kind === "cuff" ? .1 : .07))))); g.rect(-1e5, -1e5, 2e5, 2e5); g.fillStyle = S; g.fill("evenodd"); g.restore(); }
      for (const p of grp) if (p.stitches?.length) { g.strokeStyle = ink; g.lineWidth = lw * .6; for (const st of p.stitches) { g.beginPath(); g.moveTo(...st[0]); g.quadraticCurveTo(...st[1], ...st[2]); g.stroke(); } }
    }
    if (ps === 0) {   // separation lines between neighbouring fingers (from the crotch outward) and between knuckle bumps
      g.strokeStyle = ink; g.lineWidth = lw * .75;
      const fs = P.filter(p => p.kind === "finger");
      for (let i = 0; i < fs.length - 1; i++) { const a = fs[i].pts, b = fs[i + 1].pts, m0 = mul(add(a[0], b[0]), .5), m1 = mul(add(a.at(-1), b.at(-1)), .5);
        g.beginPath(); g.moveTo(...add(m0, mul(sub(m1, m0), .02))); g.lineTo(...add(m0, mul(sub(m1, m0), .62))); g.stroke(); }
      const kn = P.filter(p => p.kind === "knuckle");
      for (let i = 0; i < kn.length - 1; i++) { const m = mul(add(kn[i].c, kn[i + 1].c), .5); g.beginPath(); g.moveTo(...add(m, mul(gs.dir, kn[i].r * .55))); g.lineTo(...add(m, mul(gs.dir, -kn[i].r * .5))); g.stroke(); }
    }
  }
  g.restore();
}
/** A capsule polygon (constant width w) along a polyline: fingers and thumbs. */
export function capsule(pts, w, n = 7) {
  const r = w / 2, L = [], R = [];
  for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], nn = perp(nrm(sub(b, a)));
    L.push(add(pts[i], mul(nn, r))); R.push(add(pts[i], mul(nn, -r))); }
  const cap = (c, from, dir) => Array.from({ length: n - 1 }, (_, k) => add(c, rotv(from, dir * 180 * (k + 1) / n)));
  const e = nrm(sub(pts.at(-1), pts.at(-2))), s0 = nrm(sub(pts[1], pts[0]));
  return [...L, ...cap(pts.at(-1), mul(perp(e), r), -1), ...R.reverse(), ...cap(pts[0], mul(perp(s0), -r), -1)];
}

// ———————————————— eyes, mouths, shoes ————————————————
/** A pie-cut eye at c (px): white oval w×h, black pupil with a wedge cut out as its highlight; look [-1..1, -1..1]; open 0..1
 *  (lid in o.lid colour comes down; 0 = a closed-eye arc); o.squeeze: the far eye in a turn (width factor). */
export function pieEye(g, c, w, h, o = {}) {
  const lw = o.lw ?? 3, ink = o.ink || "#121110", open = o.open ?? 1, look = o.look || [0, 0], sq = o.squeeze ?? 1, ww = w * sq;
  g.save(); g.lineCap = "round";
  if (open < .08) { g.strokeStyle = ink; g.lineWidth = lw * 1.2; g.beginPath(); g.ellipse(c[0], c[1] + h * .05, ww * .55, h * .22, 0, .15 * Math.PI, .85 * Math.PI); g.stroke(); g.restore(); return; }
  g.beginPath(); g.ellipse(c[0], c[1], ww / 2, h / 2, 0, 0, 2 * Math.PI); g.fillStyle = o.sclera || "#F2EEE4"; g.fill(); g.lineWidth = lw; g.strokeStyle = ink; g.stroke();
  g.save(); g.beginPath(); g.ellipse(c[0], c[1], ww / 2 - lw * .3, h / 2 - lw * .3, 0, 0, 2 * Math.PI); g.clip();
  const pw = ww * (o.pupil ?? .62), ph = h * (o.pupilH ?? .7), pc = [c[0] + look[0] * (ww - pw) * .5, c[1] + look[1] * (h - ph) * .45 + h * .06];
  g.beginPath(); g.ellipse(pc[0], pc[1], pw / 2, ph / 2, 0, 0, 2 * Math.PI); g.fillStyle = ink; g.fill();
  const a0 = (o.cut ?? -62) * D2R, sp = (o.cutW ?? 42) * D2R;   // the pie wedge, apex just off the pupil centre
  g.beginPath(); g.moveTo(pc[0] + pw * .06, pc[1] - ph * .04); g.ellipse(pc[0], pc[1], pw / 2 + 2, ph / 2 + 2, 0, a0 - sp / 2, a0 + sp / 2); g.closePath(); g.fillStyle = o.sclera || "#F2EEE4"; g.fill();
  if (open < 1) { g.fillStyle = o.lid || "#8D887E"; g.fillRect(c[0] - ww, c[1] - h, ww * 2, h * (1 - open)); g.strokeStyle = ink; g.lineWidth = lw * 1.1;
    g.beginPath(); g.moveTo(c[0] - ww, c[1] - h / 2 + h * (1 - open)); g.lineTo(c[0] + ww, c[1] - h / 2 + h * (1 - open)); g.stroke(); }
  g.restore(); g.restore();
}
/** Mouth shapes centred at c, width w (px): smile, grin (open with tongue), open, o, grit (teeth), frown, sleep, line, whistle. */
export function mouth(g, c, w, shape = "smile", o = {}) {
  const lw = o.lw ?? 3, ink = o.ink || "#121110", x = c[0], y = c[1], h = w * (o.open ?? .55), sq = o.squeeze ?? 1, W = w * sq;
  g.save(); g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = ink; g.lineWidth = lw * 1.15;
  const cheeks = () => { g.lineWidth = lw * .9; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * W * .56, y - W * .08, W * .09, s > 0 ? .5 * Math.PI : -.0 * Math.PI, s > 0 ? Math.PI * 1.1 : .5 * Math.PI); g.stroke(); } };
  if (shape === "smile" || shape === "frown" || shape === "line") { const k = shape === "smile" ? .32 : shape === "frown" ? -.25 : 0;
    g.beginPath(); g.moveTo(x - W / 2, y); g.quadraticCurveTo(x, y + W * k * 1.6, x + W / 2, y); g.stroke(); if (shape === "smile") cheeks(); }
  else if (shape === "sleep") { g.beginPath(); g.ellipse(x, y, W * .12, W * .08, 0, 0, 2 * Math.PI); g.fillStyle = ink; g.fill(); }
  else if (shape === "o" || shape === "whistle") { const r = shape === "o" ? W * .2 : W * .1; g.beginPath(); g.ellipse(x, y, r, r * 1.25, 0, 0, 2 * Math.PI); g.fillStyle = ink; g.fill(); }
  else if (shape === "grit") { g.beginPath(); g.moveTo(x - W / 2, y + h * .1); g.quadraticCurveTo(x, y - h * .25, x + W / 2, y + h * .1); g.quadraticCurveTo(x, y + h * .55, x - W / 2, y + h * .1); g.closePath();
    g.fillStyle = o.teeth || "#F2EEE4"; g.fill(); g.stroke(); g.lineWidth = lw * .6; for (const t of [-.25, 0, .25]) { g.beginPath(); g.moveTo(x + W * t, y - h * .06); g.lineTo(x + W * t, y + h * .3); g.stroke(); }
    g.beginPath(); g.moveTo(x - W * .42, y + h * .1); g.quadraticCurveTo(x, y + h * .05, x + W * .42, y + h * .1); g.stroke(); }
  else {   // grin / open: a black mouth, the tongue a lighter grey bump at the bottom
    const top = shape === "grin" ? y - h * .05 : y - h * .35;
    g.beginPath(); g.moveTo(x - W / 2, top); g.quadraticCurveTo(x, top + (shape === "grin" ? h * .18 : -h * .15), x + W / 2, top);
    g.quadraticCurveTo(x + W * .3, y + h * .9, x, y + h * .9); g.quadraticCurveTo(x - W * .3, y + h * .9, x - W / 2, top); g.closePath(); g.fillStyle = ink; g.fill(); g.stroke();
    g.save(); g.clip(); g.beginPath(); g.ellipse(x + W * .05, y + h * .85, W * .26, h * .32, 0, 0, 2 * Math.PI); g.fillStyle = o.tongue || "#8D887E"; g.fill(); g.restore();
    if (shape === "grin") cheeks(); }
  g.restore();
}
/** A big cartoon shoe on the floor at heel point p (px): o.dir ±1 (toe direction on screen), o.view "side" | "front" | "back",
 *  len (px). Bulbous toe, heel, a light sole edge and a highlight crescent. */
export function shoe(g, p, L, o = {}) {
  const dir = o.dir ?? 1, lw = o.lw ?? 4, fill = o.fill || "#4A4741", hi = o.hi || "#8D887E", view = o.view || "side", h = L * (o.h ?? .48);
  let P;
  if (view === "side") P = [[-.12, 0], [-.14, -.55], [.05, -.75], [.35, -.82], [.62, -.95], [.9, -.8], [1.02, -.4], [.95, 0]].map(([x, y]) => [p[0] + dir * x * L, p[1] + y * h]);
  else { const k = view === "front" ? .62 : .5; P = [[-.5, 0], [-.55, -.5], [-.3, -.92], [0, -1.02], [.3, -.92], [.55, -.5], [.5, 0]].map(([x, y]) => [p[0] + (x * k + dir * .08) * L, p[1] + y * h * (view === "front" ? 1.05 : .9)]); }
  P = smoothClosed(P, 5); inkFill(g, P, fill, { lw });
  g.save(); g.beginPath(); pathPoly(g, P); g.clip(); g.strokeStyle = hi; g.lineCap = "round"; g.lineWidth = lw * 1.1;
  g.beginPath(); if (view === "side") { g.moveTo(p[0] + dir * .48 * L, p[1] - h * .78); g.quadraticCurveTo(p[0] + dir * .74 * L, p[1] - h * .86, p[0] + dir * .86 * L, p[1] - h * .62); }
  else { g.moveTo(p[0] - .16 * L, p[1] - h * .8); g.quadraticCurveTo(p[0] - .02 * L, p[1] - h * .98, p[0] + .14 * L, p[1] - h * .84); } g.stroke();
  g.fillStyle = o.sole || "#121110"; g.fillRect(p[0] - L * 2, p[1] - lw * 1.4, L * 4, lw * 1.4); g.restore();
}

// ———————————————— bodies of revolution ————————————————
/** Profiles r(v) for v 0 (top) .. 1 (bottom), as a fraction of the half width. Any function works. */
export const SHAPES = {
  ball: v => Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2)),
  bean: v => Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2)) ** .85 * (.84 + .16 * v),
  pear: v => Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2)) ** .8 * (.5 + .5 * sstep(v * 1.25)),
  cork: v => { const e = .09, r = lerp(1, .76, v) * (1 + .05 * Math.sin(Math.PI * v)), c = v < e ? 1 - (1 - v / e) ** 2 : v > 1 - e ? 1 - (1 - (1 - v) / e) ** 2 : 1; return r * (.78 + .22 * Math.sqrt(clamp(c))); },
  can: v => v < .04 ? .92 + v * 2 : v > .96 ? .92 + (1 - v) * 2 : 1,
};
/** A profile from a table [[v, r], ...] (v 0..1 top to bottom, r of the half width): smoothstep between rows, round caps at both ends. */
export const profileOf = T => v => {
  if (v <= T[1][0]) return T[1][1] * Math.sqrt(clamp(1 - ((T[1][0] - v) / T[1][0]) ** 2));
  const m = T.length - 2; if (v >= T[m][0]) return T[m][1] * Math.sqrt(clamp(1 - ((v - T[m][0]) / (1 - T[m][0])) ** 2));
  for (let i = 1; i < m; i++) if (v <= T[i + 1][0]) {   // Catmull-Rom through the rows: no flat steps at the knots
    const t = (v - T[i][0]) / (T[i + 1][0] - T[i][0]), p0 = T[Math.max(1, i - 1)][1], p1 = T[i][1], p2 = T[i + 1][1], p3 = T[Math.min(m, i + 2)][1];
    return .5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t); }
  return T[m][1];
};
const prof = s => typeof s === "function" ? s : Array.isArray(s) ? profileOf(s) : SHAPES[s] || SHAPES.bean;
export const YAW = { front: 0, "3q": 35, side: 90, back: 180 };
const yawOf = v => typeof v === "number" ? v : YAW[v] ?? 0;

/** A figure spec → a normalised figure (defaults filled). See the header for the fields. */
export function makeFigure(spec = {}) {
  const parts = (spec.parts || [{ name: "body", shape: "bean", w: .8, h: 1, y: .5 }]).map(p => ({ shape: "bean", fill: "#121110", shade: "#121110", ...p, r: prof(p.shape) }));
  return { spec, parts, face: spec.face || null, arms: spec.arms ? { yaw: 90, color: "#121110", ...spec.arms } : null, legs: spec.legs ? { color: "#121110", x: .45, ...spec.legs } : null,
    glove: { size: .3, ...spec.glove }, shoe: { len: .4, fill: "#4A4741", ...spec.shoe }, extras: spec.extras || [], pal: { ink: "#121110", glove: "#F2EEE4", gloveShade: "#C9C4B8", sclera: "#F2EEE4", ...spec.pal } };
}
/** Surface point of part p at (yaw a, v) for a view yaw Y: → { p: [x, y] (u, before squash), depth (cos), k (foreshortening) }. */
export function surface(p, a, v, Y) { const r = p.r(v) * p.w / 2, ph = (a - Y) * D2R, top = -(p.y + p.h);
  return { p: [r * Math.sin(ph), top + v * p.h], depth: Math.cos(ph), k: Math.max(0, Math.cos(ph)) }; }
const partPoly = (p, n = 40) => { const R = [], Lf = []; for (let i = 0; i <= n; i++) { const v = i / n, r = p.r(v) * p.w / 2, y = -(p.y + p.h) + v * p.h; R.push([r, y]); Lf.unshift([-r, y]); } return [...R, ...Lf]; };

/** Build a pose (no drawing): every hose, glove, shoe and feature in px. → { items, hoses, gloves, xf } */
export function buildFigure(fig, pose = {}, at = {}) {
  const sc = at.scale || 200, X0 = at.x || 0, Y0 = at.y || 0, Y = yawOf(pose.view ?? "front"), face = pose.face ?? 1;
  const s = pose.squash ?? 1, [sx, sy] = squashXY(s), lean = pose.lean || 0, lift = pose.lift || 0;
  const xf = q => { const y = q[1] * sy - lift, x = q[0] * sx + lean * -q[1] * sy; return [X0 + face * x * sc, Y0 + y * sc]; };   // floor-pivoted squash, lean, then mirror
  const P = Object.fromEntries(fig.parts.map(p => [p.name, p])), items = [], hoses = [], gloves = [], roots = {};
  for (const p of fig.parts) items.push({ kind: "part", part: p, poly: partPoly(p).map(xf), z: p.z || 0, ax: xf([0, -(p.y + p.h)]), bx: xf([0, -p.y]) });
  const limb = (spec, sideKey, sgn) => {
    const host = P[spec.on || "body"], ya = (sgn * (spec.yaw ?? 90)), S = surface(host, ya, spec.v ?? .55, Y), root = xf(S.p);
    return { host, S, root, z: S.depth < -.2 ? -1 : S.depth > .2 ? 1 : 0 };
  };
  if (fig.arms) for (const [side, sgn] of [["R", -1], ["L", 1]]) {
    const A = pose.arms?.[side] || {}, Lm = limb(fig.arms, side, sgn), L = (A.len ?? fig.arms.len) * sc, wq = fig.arms.w * sc;
    roots[side] = Lm.root; if (A.hidden) continue;   // a limb drawn by the shot itself (a gag): keep its root, skip the drawing
    const to = A.to || [sgn * .14 * fig.arms.len, fig.arms.len * .9], T = [Lm.root[0] + face * to[0] * sc, Lm.root[1] + to[1] * sc];
    const h = hoseArc(Lm.root, T, L, (A.bend ?? sgn) * face); hoses.push({ side, kind: "arm", h, L });
    const n = h.pts.length, end = nrm(sub(h.pts[n - 1], h.pts[n - 3])), gl = A.glove || {};
    const gs = gloveShape(T, gl.dir ? [gl.dir[0] * face, gl.dir[1]] : end, { side, view: gl.view || "back", pose: gl.pose || "rest", size: fig.glove.size * sc * (A.gloveScale || 1), face, fore: end, bend: gl.bend || 0 });
    gloves.push(gs);
    const z = A.z ?? (Lm.z || (side === "R" ? (Y > 0 && Y < 180 ? -1 : 1) : (Y > 0 && Y < 180 ? 1 : -1)));
    items.push({ kind: "arm", side, pts: h.pts, w: wq * h.w, z: z * 10, glove: gs });
  }
  if (fig.legs) for (const [side, sgn] of [["R", -1], ["L", 1]]) {
    const Lg = pose.legs?.[side] || {}, host = P[fig.legs.on || "body"], vx = fig.legs.x * sgn, ph = (Y) * D2R;
    const rx = host.r(fig.legs.v ?? 1) * host.w / 2 * vx * Math.cos(ph), base = [rx, -(host.y + host.h) + (fig.legs.v ?? 1) * host.h], root = xf(base);
    const fx = rx * 1.25 + Math.sin(ph) * sgn * .12 * host.w, foot = Lg.to ? [X0 + face * (Lg.to[0] + rx) * sc, Y0 + Lg.to[1] * sc] : [X0 + face * fx * sc, Y0 - (fig.shoe.lift || 0)];
    const L = (Lg.len ?? fig.legs.len) * sc, h = hoseArc(root, foot, L, (Lg.bend ?? -sgn) * face); hoses.push({ side, kind: "leg", h, L });
    const sview = Y % 180 === 0 ? (Y === 0 ? "front" : "back") : Math.abs(Math.sin(ph)) > .5 ? "side" : "front", dir = (Lg.dir ?? (Math.sin(ph) >= 0 ? 1 : -1)) * face;
    const zl = Math.sin(ph) * sgn > .3 ? 1 : Math.sin(ph) * sgn < -.3 ? -1 : 0;
    items.push({ kind: "leg", side, pts: h.pts, w: fig.legs.w * sc * h.w, z: zl * 2 - 3, shoe: { p: foot, L: fig.shoe.len * sc, dir: sview === "side" ? dir : sgn * face * .6, view: sview } });
  }
  if (fig.face) { const fc = fig.face, host = P[fc.on || "body"]; items.push({ kind: "face", host, fc, z: 5 }); }
  for (const e of fig.extras) { const host = P[e.on || "body"], S = surface(host, e.yaw ?? 0, e.v ?? .5, Y); items.push({ kind: "extra", e, S, at: xf(S.p), z: e.z ?? (S.depth > 0 ? 6 : -2) }); }
  return { items, hoses, gloves, roots, xf, sc, Y, face, s, sx, sy };
}
/** Draw a figure. at: { x, y (floor, px), scale (px per u), lw (ink px), light }. pose: view, face, squash, lean, lift, arms, legs,
 *  eyes { look, open, take }, mouth (shape name) or { shape, open }, brows ([raise, tilt] or null), extras' own fields. */
export function drawFigure(g, fig, pose = {}, at = {}) {
  const B = buildFigure(fig, pose, at), lw = at.lw ?? Math.max(2, B.sc * .016), pal = fig.pal, ink = pal.ink, Lt = nrm(at.light || [-.6, -.8]);
  const sorted = [...B.items.filter(i => i.kind !== "face" && i.kind !== "extra" && i.kind !== "part"), ...B.items.filter(i => i.kind === "part"), ...B.items.filter(i => i.kind === "extra" || i.kind === "face")]
    .map((it, k) => ({ it, k, z: it.kind === "part" ? 0 : it.z })).sort((a, b) => a.z - b.z || a.k - b.k).map(o => o.it);
  for (const it of sorted) {
    if (it.kind === "part") { const p = it.part; inkFill(g, it.poly, p.fill, { lw, ink });
      if (p.shade && p.shade !== p.fill) { g.save(); g.beginPath(); pathPoly(g, it.poly); g.clip();   // one hard form shadow away from the light
        const sh = it.poly.map(q => add(q, mul(Lt, -B.sc * p.w * (p.shadeK ?? .22)))); g.beginPath(); pathPoly(g, sh); g.rect(-1e5, -1e5, 2e5, 2e5); g.fillStyle = p.shade; g.fill("evenodd"); g.restore(); }
      if (p.draw) { g.save(); g.beginPath(); pathPoly(g, it.poly); g.clip(); p.draw(g, { part: p, B, pose, lw, poly: it.poly, surf: (a, v) => B.xf(surface(p, a, v, B.Y).p), depth: a => Math.cos((a - B.Y) * D2R) }); g.restore(); }
      g.save(); g.lineJoin = "round"; g.beginPath(); pathPoly(g, it.poly); g.strokeStyle = ink; g.lineWidth = lw; g.stroke(); g.restore(); }
    else if (it.kind === "arm") { drawHose(g, it.pts, it.w, fig.arms.color, { lw, ink }); drawGlove(g, it.glove, { lw, ink, glove: pal.glove, shade: pal.gloveShade, light: Lt }); }
    else if (it.kind === "leg") { drawHose(g, it.pts, it.w, fig.legs.color, { lw, ink }); shoe(g, it.shoe.p, it.shoe.L, { dir: it.shoe.dir, view: it.shoe.view, lw, fill: fig.shoe.fill, hi: fig.shoe.hi, sole: fig.shoe.sole }); }
    else if (it.kind === "extra") { if (!it.e.hideBack || it.S.depth > -.1) { g.save(); it.e.draw(g, { at: it.at, S: it.S, B, pose, lw, sc: B.sc, face: B.face, xf: B.xf, Y: B.Y, surf: (a, v, part) => B.xf(surface(fig.parts.find(q => q.name === (part || it.e.on || "body")), a, v, B.Y).p),
      surfK: (a, v, k = .8, part) => { const P = fig.parts.find(q => q.name === (part || it.e.on || "body")), S = surface(P, a, v, a - (a - B.Y) * k); return { p: B.xf(S.p), depth: S.depth, k: S.k }; },   // the face cheat
      surfC: (a, v, part) => B.xf(surface(fig.parts.find(q => q.name === (part || it.e.on || "body")), B.Y + clamp(((a - B.Y + 540) % 360) - 180, -90, 90), v, B.Y).p),   // clamped to the visible half
      depth: a => Math.cos((a - B.Y) * D2R) }); g.restore(); } }
    else if (it.kind === "face") drawFace(g, fig, it, B, pose, lw);
  }
  return B;
}
function drawFace(g, fig, it, B, pose, lw) {
  const fc = it.fc, host = it.host, E = fc.eyes || {}, ex = pose.eyes || {}, take = ex.take ? 1.3 : 1, ink = fig.pal.ink;
  const cheat = fc.cheat ?? .8, Yf = a => a - (a - B.Y) * cheat;   // features slide a little slower than the turn (a cartoonist's cheat): a profile keeps one readable eye
  for (const sgn of [-1, 1]) { const a = sgn * (E.yaw ?? 16), S = surface(host, a, fc.v ?? .4, Yf(a)); if (S.depth < .12) continue;
    const c = B.xf(S.p), w = (E.w ?? .2) * host.w * B.sc * take * B.sx, h = (E.h ?? .3) * host.w * B.sc * take * B.sy;
    pieEye(g, c, w, h, { lw: lw * .8, ink, squeeze: Math.max(.25, S.k), look: [(ex.look?.[0] ?? 0) * B.face + Math.sin((a - B.Y) * D2R) * .5 * B.face, ex.look?.[1] ?? 0], open: ex.open ?? 1, lid: host.fill, sclera: fig.pal.sclera, pupil: E.pupil, cut: B.face > 0 ? -62 : -118 });
    if (pose.brows !== null && E.brows !== false) { const [raise, tilt] = pose.brows || [0, 0], bc = [c[0], c[1] - h * (.72 + raise * .25)];
      g.save(); g.strokeStyle = E.brow || ink; g.lineCap = "round"; g.lineWidth = lw * 1.3; g.beginPath(); const bw = w * .6 * Math.max(.3, S.k), tl = tilt * sgn * B.face * h * .2;
      g.moveTo(bc[0] - bw, bc[1] + tl); g.quadraticCurveTo(bc[0], bc[1] - h * .14, bc[0] + bw, bc[1] - tl); g.stroke(); g.restore(); } }
  if (fc.nose) { const S = surface(host, 0, fc.nose.v, Yf(0)); if (S.depth > -.2) { const c = B.xf(S.p); g.beginPath(); g.ellipse(c[0], c[1], fc.nose.w * host.w * B.sc * Math.max(.4, S.k), fc.nose.h * host.w * B.sc, 0, 0, 7); g.fillStyle = ink; g.fill(); } }
  const M = fc.mouth; if (M) { const S = surface(host, 0, M.v ?? .7, Yf(0)); if (S.depth > .05) { const m = typeof pose.mouth === "object" ? pose.mouth : { shape: pose.mouth || M.shape || "smile" };
    mouth(g, B.xf(S.p), (M.w ?? .4) * host.w * B.sc * B.sx, m.shape, { lw: lw * .9, ink: M.ink || ink, squeeze: Math.max(.35, S.k), open: m.open, tongue: M.tongue }); } }
}
/** Every hose and glove of a pose, checked. */
export function checkFigure(fig, pose = {}, o = {}) {
  const B = buildFigure(fig, pose, { scale: 200 }), hoses = B.hoses.map(h => ({ side: h.side, kind: h.kind, ...checkHose(h.h, h.L, o) })), gloves = B.gloves.map(checkGlove);
  const fails = [...hoses.flatMap(h => h.fails.map(f => `${h.kind} ${h.side}: ${f}`)), ...gloves.flatMap(g => g.fails)];
  return { ok: !fails.length, fails, hoses, gloves };
}
/** Measured proportions of the figure as drawn at rest: height (u), heads (height / face part's height), glove and shoe vs body. */
export function measure(fig) {
  const B = buildFigure(fig, { view: "front" }, { scale: 100 }), ys = B.items.filter(i => i.kind === "part").flatMap(i => i.poly.map(p => p[1]));
  const top = Math.min(...ys, ...fig.extras.filter(e => e.top != null).map(e => -e.top * 100)), H = -top / 100, head = fig.parts.find(p => p.name === (fig.face?.on || "body"));
  return { height: +H.toFixed(3), heads: +(H / head.h).toFixed(2), glove: +(fig.glove.size / head.w).toFixed(2), shoe: +(fig.shoe.len / head.w).toFixed(2), arm: +((fig.arms?.len || 0) / H).toFixed(2) };
}
/** The model sheet (guide "director" §5): turnaround on one floor line with head-height guides, expression close-ups, action poses,
 *  the measured numbers and every check printed. o: { w, h, title, font, expressions: [{ label, pose }], actions: [{ label, pose, prop(g, B) }], bg, ink } */
export function drawSheet(g, fig, o = {}) {
  const W = o.w || 1920, Hh = o.h || 1080, ink = o.ink || "#121110", font = o.font || "Georgia, serif", m = measure(fig);
  g.fillStyle = o.bg || "#E9E4D8"; g.fillRect(0, 0, W, Hh);
  const row1 = Hh * .52, sc = Math.min(Hh * .36 / m.height, W / 10 / (fig.parts[0].w)), lw = Math.max(3, sc * .014);
  g.fillStyle = ink; g.font = `bold ${Math.round(Hh * .03)}px ${font}`; g.fillText(o.title || "MODEL SHEET", W * .03, Hh * .055);
  g.font = `${Math.round(Hh * .017)}px ${font}`; g.fillText(`height ${m.height} u · ${m.heads} heads · glove ${m.glove} · shoe ${m.shoe} · arm ${m.arm} of height`, W * .03, Hh * .085);
  g.strokeStyle = "rgba(18,17,16,.35)"; g.lineWidth = 1; const head = fig.parts.find(p => p.name === (fig.face?.on || "body")).h * sc;
  for (let k = 0; k <= Math.ceil(m.height / (head / sc)) + .5; k++) { g.beginPath(); g.moveTo(W * .03, row1 - k * head); g.lineTo(W * .62, row1 - k * head); g.stroke(); }
  g.lineWidth = 2; g.strokeStyle = ink; g.beginPath(); g.moveTo(W * .03, row1); g.lineTo(W * .62, row1); g.stroke();
  const all = [];
  ["front", "3q", "side", "back"].forEach((v, i) => { const P = { view: v, ...(o.turn || {}) }; drawFigure(g, fig, P, { x: W * (.1 + i * .145), y: row1, scale: sc, lw }); all.push(checkFigure(fig, P));
    g.fillStyle = ink; g.font = `${Math.round(Hh * .02)}px ${font}`; g.fillText(v.toUpperCase(), W * (.08 + i * .145), row1 + Hh * .035); });
  (o.expressions || []).forEach((e, i) => { const cx = W * (.71 + i * .1), cy = Hh * .36, s2 = sc * .95;
    g.save(); g.beginPath(); g.rect(cx - W * .048, Hh * .1, W * .096, Hh * .34); g.clip(); drawFigure(g, fig, { view: "front", ...e.pose }, { x: cx, y: cy + s2 * .55, scale: s2, lw }); g.restore();
    g.strokeStyle = ink; g.lineWidth = 2; g.strokeRect(cx - W * .048, Hh * .1, W * .096, Hh * .34); g.fillStyle = ink; g.font = `${Math.round(Hh * .018)}px ${font}`; g.fillText(e.label, cx - W * .044, Hh * .47); });
  (o.actions || []).forEach((a, i) => { const cx = W * (.2 + i * .3), fy = Hh * (a.y ?? .93), s2 = sc * (a.scale ?? .8); if (a.under) a.under(g, { x: cx, y: fy, scale: s2 });
    const B = drawFigure(g, fig, a.pose, { x: cx, y: fy, scale: s2, lw }); if (a.prop) a.prop(g, B); all.push(checkFigure(fig, a.pose));
    g.fillStyle = ink; g.font = `${Math.round(Hh * .018)}px ${font}`; g.fillText(a.label, cx - W * .1, Hh * .975); });
  const fails = all.flatMap(c => c.fails); g.fillStyle = fails.length ? "#8A2A20" : ink; g.font = `${Math.round(Hh * .016)}px ${font}`;
  g.fillText(fails.length ? `CHECKS: ${fails.slice(0, 3).join("; ")}` : `checks: ${all.length} poses · hoses keep length, no kinks · gloves handed, wrists in range`, W * .66, Hh * .55);
  return { measure: m, checks: all, ok: !fails.length };
}

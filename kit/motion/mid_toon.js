// 1950s midcentury limited animation (UPA-style modernist cartoon): off-register flat fills, dry-brush and sponge texture, angular shape-language figures from a spec with real elbows and knees, flat four-finger hands with a check, key-pose holds on twos, smear drawings and speed lines, and a seeded motif method (starbursts, boomerangs, atoms) for set dressing.
/**
 * kit/motion/mid_toon.js — ES module for a 2D canvas (uses hand.js for finger limits and hose_char.js for handedness).
 * Studied from the era's design principles (1950s modernist studio shorts and print ads; looked at, never traced):
 *   - flatness is the point: a character is a few strong graphic shapes (a trapezoid coat, a slab head, a wedge nose, two thin
 *     legs). Volume comes from overlap and ONE darker same-hue shadow shape with a designed straight cut, never a gradient;
 *   - stylised but correct: limbs are straight tapered segments with a visible angle, and elbows and knees still bend only their
 *     anatomical way (checkFigure); hands are flat angular shapes, four digits (three fingers and a thumb) or five, thumb on the
 *     correct side for the hand, side and view (hose_char.handedness), finger angles inside hand.js LIMITS (checkHand);
 *   - limited animation: strong key poses HELD; a move is one anticipation drawing, a few in-betweens and an overshoot, on twos;
 *     only the parts whose pose changes move (keyed); fast moves get a smear drawing (the shape stretched along the motion) and
 *     speed lines for 2-3 drawings, never a blur;
 *   - printed: every fill is pulled a few px off its ink (shape), big fills get dry-brush scumble or sponge dabs clipped inside;
 *   - sets are designs, not places: a colour field, thin rectangles, and floating motifs filling the gaps around the subject.
 *     The motif is a METHOD: scatter() places seeded points with a minimum gap around keep-out boxes (the subject, labels, the
 *     subtitle band), coverage() measures that the frame is filled, and the film draws its own shapes at those points.
 *
 *   import * as MT from "./mid_toon.js";
 *   const fig = MT.makeFigure({ head: { w: .2, h: .21, nose: { len: .09 } }, torso: { top: .16, bot: .3, h: .36 }, pal: {...} });
 *   const k = MT.keyed(t, [{ t: 0, pose: {} }, { t: 1.2, pose: { armR: { sh: 40, el: 90 } } }]);   // held poses on twos
 *   MT.drawFigure(g, fig, { ...k.pose, ...MT.walkCycle(t) }, { x: 640, y: 900, scale: 520, reg: [4, -3] });
 *   MT.checkFigure(fig, pose) → { ok, fails, hands }   // run on every key pose before rendering
 *   MT.drawHead(g, fig, face, { x, y, scale })          // the same head as a native close-up at the emotional beat
 * Units: figure units, height ≈ 1 (head top to sole), y grows DOWN, the floor is y = 0; at.scale = px per unit; face +1 = right.
 * Pose angles in degrees: arm.sh from straight down, + toward the facing direction; arm.el elbow flexion 0..150 (the forearm
 * swings forward/up); leg.hip from down, + forward; leg.knee 0..150 (the shin swings back).
 */
import * as HJ from "./hand.js";
import { handedness } from "./hose_char.js";

const D2R = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1], len = a => Math.hypot(a[0], a[1]), nrm = a => mul(a, 1 / (len(a) || 1)), perp = a => [-a[1], a[0]];
const dirOf = deg => [Math.sin(deg * D2R), Math.cos(deg * D2R)];   // 0 = straight down, + = forward (+x)

// ———————————————— seeds and time ————————————————
/** Deterministic hash in [0, 1). */
export const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 74.7) * 43758.5453; return s - Math.floor(s); };
/** Time held on drawings: twos at 24 fps = 12 drawings a second (STYLE §5). */
export const onTwos = (t, per = 12) => Math.floor(t * per + 1e-6) / per;
/** Back-ease overshoot used for snaps (lands past 1 and settles). */
export const snapSettle = v => { if (v <= 0) return 0; if (v >= 1) return 1; const c = 1.70158, u = v - 1; return 1 + (c + 1) * u ** 3 + c * u ** 2; };
/** A held character blinks every 2-4 s for 3 frames (seeded so two characters never blink together). */
export function blink(t, seed = 1, o = {}) {
  const lo = o.min ?? 2, hi = o.max ?? 4, dur = (o.frames ?? 3) / (o.fps ?? 30); let at = hash(seed) * lo, i = 0;
  while (at <= t) { if (t < at + dur) return true; at += lo + hash(seed, ++i) * (hi - lo); }
  return false;
}

// ———————————————— limited animation: key poses ————————————————
const isObj = v => v && typeof v === "object" && !Array.isArray(v);
function mixPose(a = {}, b = {}, c) {
  const out = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k], y = b[k];
    if (isObj(x) || isObj(y)) out[k] = mixPose(isObj(x) ? x : {}, isObj(y) ? y : {}, c);
    else if (typeof x === "number" || typeof y === "number") { const a0 = x ?? 0, b0 = y ?? 0; out[k] = a0 === b0 ? a0 : a0 + (b0 - a0) * c; }   // a missing number is its rest value 0
    else if (Array.isArray(x) || Array.isArray(y)) { const A = x || y.map(() => 0), Bv = y || x.map(() => 0); out[k] = A.map((v, i) => v === Bv[i] ? v : v + (Bv[i] - v) * c); }
    else out[k] = y ?? x;
  }
  return out;
}
/** Pose-to-pose on twos. keys: [{ t, pose, n? (move drawings, default o.drawings 3) }] sorted by t. A move into key i starts at
 *  keys[i].t: drawing 0 is the anticipation (-o.ant past the old pose), drawings 1..n-1 ease in, drawing n overshoots by o.over,
 *  then the pose HOLDS exactly (a field equal in both keys never moves; a number or array missing from one key counts as 0, its
 *  rest value, so it eases in and out like the rest). → { pose, moving, d (drawing in the move), i, speed }. */
export function keyed(t, keys, o = {}) {
  const per = o.per ?? 12, ant = o.ant ?? .15, over = o.over ?? .1, tq = onTwos(t, per);
  let i = 0; while (i + 1 < keys.length && keys[i + 1].t <= tq + 1e-9) i++;
  if (i === 0 || tq < keys[0].t) return { pose: mixPose(keys[0].pose, keys[0].pose, 1), moving: false, d: -1, i: 0, speed: 0 };
  const n = keys[i].n ?? o.drawings ?? 3, d = Math.round((tq - keys[i].t) * per);
  if (d > n) return { pose: mixPose(keys[i].pose, keys[i].pose, 1), moving: false, d, i, speed: 0 };
  const c = d === 0 ? -ant : d < n ? 1 - (1 - d / n) ** 2 : 1 + over;
  const prevC = d === 0 ? 0 : d === 1 ? -ant : d < n ? 1 - (1 - (d - 1) / n) ** 2 : 1;
  return { pose: mixPose(keys[i - 1].pose, keys[i].pose, c), moving: d < n, d, i, speed: Math.abs(c - prevC) };
}
/** The 8-drawing scissor walk on twos: legs as straight segments with a knee on the passing drawings, opposite arm swing, a
 *  body bob (units). Returns pose fields to merge: { legL, legR, armL, armR, plant: true } (plant drops the body onto the lowest sole, so the bob
 *  comes from the legs). o: { stride (deg), swing (deg), per }. */
export function walkCycle(t, o = {}) {
  const per = o.per ?? 12, ph = Math.floor(t * per + 1e-6) % 8, a = Math.sin(ph / 8 * 2 * Math.PI), s = o.stride ?? 26, sw = o.swing ?? 22;
  const pass = Math.abs(Math.cos(ph / 8 * 2 * Math.PI));   // 1 at contact, 0 at passing
  const leg = k => ({ hip: k * a * s, knee: k * a < 0 ? 8 + (1 - pass) * 34 : 4 + (1 - pass) * 6 });
  return { legL: leg(1), legR: leg(-1), armL: { sh: -a * sw, el: 18 }, armR: { sh: a * sw, el: 18 }, plant: true, ph };
}
/** Smear drawing: a matrix [a, b, c, d, e, f] for ctx.transform() that stretches a shape by (1 + s) along the unit motion `dir`
 *  about `anchor` (put the anchor on the LEADING edge so the drawing trails behind), thinning across to keep the area. */
export function smearMatrix(dir, s, anchor = [0, 0]) {
  const u = nrm(dir), v = perp(u), k = 1 + s, q = 1 / Math.sqrt(k);
  // M = k·u uᵀ + q·v vᵀ, then translate so the anchor stays put
  const a = k * u[0] * u[0] + q * v[0] * v[0], b = k * u[0] * u[1] + q * v[0] * v[1], d = k * u[1] * u[1] + q * v[1] * v[1];
  return [a, b, b, d, anchor[0] - (a * anchor[0] + b * anchor[1]), anchor[1] - (b * anchor[0] + d * anchor[1])];
}
/** Speed lines behind a moving shape: n parallel strokes starting at the trailing side of pts (screen px), length L·(1-k)
 *  where k (0..1) is how far the speed-line life has run (3 drawings is the norm). → the segments (also drawn when g given). */
export function speedLines(g, pts, dir, k = 0, o = {}) {
  const u = nrm(dir), v = perp(u), n = o.n ?? 4, L = (o.len ?? 120) * (1 - clamp(k)), proj = pts.map(p => dot(p, v));
  const v0 = Math.min(...proj), v1 = Math.max(...proj), back = Math.min(...pts.map(p => dot(p, u))), segs = [];
  for (let i = 0; i < n; i++) {
    const w = lerp(v0, v1, (i + .5) / n), start = add(mul(u, back - (o.gap ?? 10) - hash(i, o.seed || 1) * 14), mul(v, w));
    segs.push([start, add(start, mul(u, -L * (.6 + .4 * hash(i + 9, o.seed || 1))))]);
  }
  if (g && L > 0) { g.save(); g.strokeStyle = o.col || "#1E1B18"; g.lineWidth = o.lw ?? 3; g.lineCap = "butt";
    for (const [a, b] of segs) { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } g.restore(); }
  return segs;
}

// ———————————————— print: fills, ink, texture ————————————————
/** One printed shape: the fill pulled o.reg = [dx, dy] px off its ink outline (one fixed offset per shot), then the ink.
 *  path(g) adds the sub-path. fill/ink may be null (some shapes have no outline). */
export function shape(g, path, fill, ink, o = {}) {
  const reg = o.reg || [4, -3];
  if (fill) { g.save(); g.translate(reg[0], reg[1]); g.beginPath(); path(g); g.fillStyle = fill; g.fill(o.rule || "nonzero"); g.restore(); }
  if (ink) { g.save(); g.beginPath(); path(g); g.strokeStyle = ink; g.lineWidth = o.lw ?? 4; g.lineJoin = o.join || "miter"; g.lineCap = "butt"; g.stroke(); g.restore(); }
}
export const polyPath = P => g => { g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) g.lineTo(P[i][0], P[i][1]); g.closePath(); };
/** Dry-brush scumble: short semi-transparent strokes in a lighter/darker tone, clipped inside the shape, seeded (stable). */
export function scumble(g, path, col, seed, box, o = {}) {
  const [bx, by, bw, bh] = box, n = o.n ?? Math.round(bw * bh / 9000), ang = (o.angle ?? -16) * D2R;
  g.save(); g.beginPath(); path(g); g.clip(); g.strokeStyle = col; g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const a = bx + hash(seed, i) * bw, b = by + hash(seed + 1, i) * bh, l = (o.len ?? 34) * (.5 + hash(seed + 2, i) * 1.4);
    g.globalAlpha = (o.alpha ?? .16) * (.5 + hash(seed + 3, i)); g.lineWidth = (o.w ?? 6) * (.5 + hash(seed + 4, i));
    g.beginPath(); g.moveTo(a, b); g.lineTo(a + Math.cos(ang) * l, b + Math.sin(ang) * l); g.stroke();
  }
  g.restore();
}
/** Sponge texture: clusters of small irregular dabs, clipped inside the shape (walls, coats, clouds). */
export function sponge(g, path, col, seed, box, o = {}) {
  const [bx, by, bw, bh] = box, n = o.n ?? Math.round(bw * bh / 14000), r = o.r ?? 3;
  g.save(); g.beginPath(); path(g); g.clip(); g.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const cx = bx + hash(seed, i) * bw, cy = by + hash(seed + 1, i) * bh, m = 4 + Math.floor(hash(seed + 2, i) * 6);
    for (let j = 0; j < m; j++) { const a = hash(i, j + seed) * 6.283, d = hash(j, i + seed) * r * 4;
      g.globalAlpha = (o.alpha ?? .22) * (.4 + hash(seed + 5, i * 7 + j)); g.beginPath();
      g.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * (.4 + hash(j + 3, i)), r * (.3 + hash(j + 7, i) * .6), a, 0, 6.283); g.fill(); }
  }
  g.restore();
}
/** Paper ground drawn once: value grain at two scales and fibres. make(w, h) → a canvas. Draw it with 'multiply', nudged by a
 *  whole pixel offset every second frame so it lives without swimming. */
export function paper(make, w, h, o = {}) {
  const c = make(w, h), p = c.getContext("2d"), s = make(Math.ceil(w / 7), Math.ceil(h / 7)), sc = s.getContext("2d");
  const sd = sc.createImageData(s.width, s.height);
  for (let i = 0; i < sd.data.length; i += 4) { const v = 255 - hash(i * .37, 3) * (o.coarse ?? 22); sd.data[i] = sd.data[i + 1] = sd.data[i + 2] = v; sd.data[i + 3] = 255; }
  sc.putImageData(sd, 0, 0); p.imageSmoothingEnabled = true; p.drawImage(s, 0, 0, w, h);
  const id = p.getImageData(0, 0, w, h), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (hash(i * .0137, 11) - .5) * (o.fine ?? 26); d[i] = Math.min(255, d[i] + n); d[i + 1] = Math.min(255, d[i + 1] + n); d[i + 2] = Math.min(255, d[i + 2] + n * 1.1); }
  p.putImageData(id, 0, 0); p.strokeStyle = "rgba(60,45,30,0.07)"; p.lineWidth = o.fibre ?? 1.2;
  for (let i = 0; i < (o.fibres ?? 260); i++) { const a = hash(i, 500) * w, b = hash(i, 900) * h, l = 20 + hash(i, 77) * 60, r = hash(i, 13) * 6.28;
    p.beginPath(); p.moveTo(a, b); p.quadraticCurveTo(a + Math.cos(r) * l * .5 + 8, b + Math.sin(r) * l * .5, a + Math.cos(r) * l, b + Math.sin(r) * l); p.stroke(); }
  return c;
}
/** Colour-card wipe: a flat panel of the next shot's ground slides in on a hard inked edge (p 0..1, dir -1 from the right). */
export function cardWipe(g, p, col, dir, W, H, o = {}) {
  const w = W * clamp(p), ex = dir < 0 ? W - w : w; g.save(); g.fillStyle = col;
  if (dir < 0) g.fillRect(ex, 0, w + 10, H); else g.fillRect(-10, 0, w + 10, H);
  g.strokeStyle = o.ink || "#1E1B18"; g.lineWidth = o.lw ?? 6; g.beginPath(); g.moveTo(ex, 0); g.lineTo(ex, H); g.stroke(); g.restore();
}
/** Hand-cut lettering: letters pop in one by one with a rise and a snap, on an uneven baseline, each tilted a little.
 *  o: { size, font, weight, t, t0, st (stagger s), track, seed, jit, out, align, solid | fill+ink, reg }. → total width. */
export function word(g, str, X, Y, o = {}) {
  const size = o.size || 60, t = o.t ?? 1e9, t0 = o.t0 ?? -1e9, st = o.st ?? .035, track = o.track ?? .06, seed = o.seed || 1, jit = o.jit ?? 1, out = o.out ?? 1e9;
  g.font = `${o.weight || ""} ${size}px ${o.font || "serif"}`; g.textBaseline = "alphabetic";
  const ch = [...str], ws = ch.map(c => g.measureText(c).width + size * track), total = ws.reduce((a, b) => a + b, 0) - size * track;
  let cx = o.align === "left" ? X : o.align === "right" ? X - total : X - total / 2;
  ch.forEach((c, i) => {
    const ti = t0 + i * st, p = clamp((t - ti) / .2), q = clamp((t - out - i * .02) / .12);
    if (p <= 0 || q >= 1 || c === " ") { cx += ws[i]; return; }
    const dy = (1 - snapSettle(p)) * size * .55 + q ** 3 * size * .8, by = (hash(seed, i) - .5) * 8 * jit, rot = (hash(seed + 1, i) - .5) * .07 * jit;
    const ox = -ws[i] / 2 + size * track / 2;
    g.save(); g.translate(cx + ws[i] / 2, Y + by + dy); g.rotate(rot);
    if (o.fill) { g.fillStyle = o.fill; g.fillText(c, ox + (o.reg ? o.reg[0] : 0), o.reg ? o.reg[1] : 0); }
    if (o.ink) { g.lineWidth = o.lw || 2; g.strokeStyle = o.ink; g.lineJoin = "round"; g.strokeText(c, ox, 0); }
    if (o.solid) { g.fillStyle = o.solid; g.fillText(c, ox, 0); }
    g.restore(); cx += ws[i];
  });
  return total;
}
/** Flat cast shadow on the ground: a hard ellipse-ish slab in the ground's dark tone, pushed away from the key light. */
export function castShadow(g, x, y, w, col, o = {}) {
  g.save(); g.fillStyle = col; g.beginPath(); g.ellipse(x + (o.dx ?? w * .25), y + (o.dy ?? 0), w * .5 * (o.k ?? 1.4), w * (o.flat ?? .09), 0, 0, 6.283); g.fill(); g.restore();
}

// ———————————————— set dressing: the motif method ————————————————
/** Seeded dart throwing: up to n points in box [x, y, w, h], at least o.minD apart, outside every keep-out box [x, y, w, h].
 *  Deterministic for a seed. → [{ x, y, r (0..1 size draw), rot (rad), k (which motif, 0..1) }]. */
export function scatter(seed, box, n, o = {}) {
  const [bx, by, bw, bh] = box, minD = o.minD ?? Math.sqrt(bw * bh / n) * .7, keep = o.keep || [], pts = [], tries = o.tries ?? n * 30;
  for (let i = 0; i < tries && pts.length < n; i++) {
    const x = bx + hash(seed, i * 2) * bw, y = by + hash(seed, i * 2 + 1) * bh;
    if (keep.some(([kx, ky, kw, kh]) => x > kx && x < kx + kw && y > ky && y < ky + kh)) continue;
    if (pts.some(p => Math.hypot(p.x - x, p.y - y) < minD)) continue;
    pts.push({ x, y, r: hash(seed + 7, i), rot: hash(seed + 9, i) * 6.283, k: hash(seed + 11, i) });
  }
  return pts;
}
/** How filled a frame is with design: the fraction of a cols x rows grid over box (minus keep-out cells) holding a motif or a
 *  shape centre. A sparse set measures under ~0.5; a filled midcentury set 0.6-0.9 (the subject's own cells are kept out). */
export function coverage(pts, box, cols = 8, rows = 5, keep = []) {
  const [bx, by, bw, bh] = box; let hit = 0, all = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x0 = bx + c * bw / cols, y0 = by + r * bh / rows, cx = x0 + bw / cols / 2, cy = y0 + bh / rows / 2;
    if (keep.some(([kx, ky, kw, kh]) => cx > kx && cx < kx + kw && cy > ky && cy < ky + kh)) continue;
    all++; if (pts.some(p => p.x >= x0 && p.x < x0 + bw / cols && p.y >= y0 && p.y < y0 + bh / rows)) hit++;
  }
  return all ? hit / all : 1;
}
/** Starburst: n rays alternating long/short from an open centre (o: { n, inner, short, lw }). */
export function starburst(g, X, Y, r, col, rot = 0, o = {}) {
  const n = o.n ?? 8; g.save(); g.translate(X, Y); g.rotate(rot); g.strokeStyle = col; g.lineWidth = o.lw ?? 3; g.lineCap = "butt";
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, l = i % 2 ? r * (o.short ?? .55) : r; g.beginPath();
    g.moveTo(Math.cos(a) * r * (o.inner ?? .18), Math.sin(a) * r * (o.inner ?? .18)); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.stroke(); }
  g.restore();
}
/** Boomerang: a crescent of span 2·s with a pointed tip at each end (o: { bend 0..1, thick 0..1, reg }). */
export function boomerang(g, X, Y, s, col, rot = 0, o = {}) {
  const b = o.bend ?? .9, th = o.thick ?? .55;
  g.save(); g.translate(X, Y); g.rotate(rot); g.beginPath(); g.moveTo(-s, s * .25);
  g.quadraticCurveTo(0, -s * b, s, s * .25); g.quadraticCurveTo(0, -s * b * (1 - th), -s, s * .25); g.fillStyle = col; g.fill(); g.restore();
}
/** Atom: o.n elliptical orbits around a dot (o: { n, lw, dot }). */
export function atom(g, X, Y, r, col, rot = 0, o = {}) {
  g.save(); g.translate(X, Y); g.rotate(rot); g.strokeStyle = col; g.lineWidth = o.lw ?? 3;
  for (let i = 0; i < (o.n ?? 3); i++) { g.beginPath(); g.ellipse(0, 0, r, r * .34, i * Math.PI / (o.n ?? 3), 0, 6.283); g.stroke(); }
  g.fillStyle = o.dot || col; g.beginPath(); g.arc(0, 0, r * .16, 0, 6.283); g.fill(); g.restore();
}

// ———————————————— hands: flat, angular, still correct ————————————————
export const HAND_POSES = {
  open: { mcp: [4, 4, 6], pip: [4, 6, 8], abd: 1 }, rest: { mcp: [16, 22, 28], pip: [24, 30, 36], abd: .5 },
  point: { mcp: [0, 80, 84], pip: [2, 96, 100], abd: .2 }, fist: { mcp: [84, 86, 88], pip: [100, 100, 100], abd: 0 },
  grip: { mcp: [58, 62, 66], pip: [74, 78, 82], abd: .1 }, flat: { mcp: [0, 0, 0], pip: [0, 0, 0], abd: 0 },
};
/** A flat hand at the wrist (screen px), fingers toward dir. o: { side "R"|"L", view "back"|"palm"|"side", pose (HAND_POSES name
 *  or { mcp: [3], pip: [3], abd }), size (px wrist→fingertip), face, fingers (3 → three fingers + thumb, 4 → five digits) }.
 *  Flexion foreshortens a finger in back/palm view and curls it in side view. → { pieces: [{ kind, poly }], thumbTip, tips, dir, side, view, face, angles }. */
export function handShape(wrist, dir0, o = {}) {
  const side = o.side || "R", view = o.view || "back", face = o.face ?? 1, S = o.size || 60, nf = o.fingers ?? 3;
  const P = typeof o.pose === "object" ? o.pose : HAND_POSES[o.pose || "rest"], d = nrm(dir0);
  const hd = handedness(side, view === "side" ? "back" : view, d, face), tside = hd.thumb;   // side view: thumb toward the viewer, drawn on the forward edge
  const palmL = S * .46, palmW = S * .42, fl = S * .54, pieces = [], tips = [], angles = [];
  const base = add(wrist, mul(d, palmL));
  const palm = [add(wrist, mul(tside, palmW * .36)), add(base, mul(tside, palmW * .5)), add(base, mul(tside, -palmW * .5)), add(wrist, mul(tside, -palmW * .34))];
  pieces.push({ kind: "palm", poly: palm });
  for (let i = 0; i < nf; i++) {
    const j = Math.min(2, Math.round(i * 2 / Math.max(1, nf - 1))), mcp = P.mcp[j], pip = P.pip[j];
    angles.push({ mcp, pip });
    const off = lerp(.34, -.36, nf > 1 ? i / (nf - 1) : .5), root = add(base, mul(tside, palmW * off));
    const spread = (off * 22 * (P.abd ?? .5)) * D2R, fd = nrm(add(mul(d, Math.cos(spread)), mul(tside, Math.sin(spread))));
    const L = fl * (i === 0 ? .9 : i === nf - 1 ? .8 : 1) * (nf === 3 ? 1.05 : 1), w = palmW / nf * 1.02;   // middle longest, little finger shortest
    let mid, tip;
    if (view === "side") {   // curl in the picture plane: toward the palm side (perp to d on the palmar side)
      const palmar = mul(perp(d), side === "R" ? -face : face), a1 = mcp * D2R, a2 = (mcp + pip) * D2R;
      const d1 = add(mul(fd, Math.cos(a1)), mul(palmar, Math.sin(a1))), d2 = add(mul(fd, Math.cos(a2)), mul(palmar, Math.sin(a2)));
      mid = add(root, mul(d1, L * .55)); tip = add(mid, mul(d2, L * .45));
    } else {                 // seen from the back/palm: flexion foreshortens
      const f1 = Math.cos(mcp * D2R), f2 = Math.cos((mcp + pip) * D2R);
      mid = add(root, mul(fd, L * .55 * f1)); tip = add(mid, mul(fd, L * .45 * Math.max(-.6, f2)));
    }
    // a blunt, slightly tapered digit: flat sides, the tip a cut corner (angular, never a claw point)
    const u2 = nrm(sub(tip, mid)), n1 = mul(perp(nrm(sub(mid, root))), w / 2), n2 = mul(perp(u2), w * .42), c = mul(u2, w * .28);
    pieces.push({ kind: "finger", poly: [sub(root, mul(nrm(sub(mid, root)), w * .3)), add(root, n1), add(mid, n1), add(sub(tip, c), n2), add(tip, mul(n2, .3)), sub(tip, mul(n2, .6)), sub(sub(tip, c), n2), sub(mid, n1), sub(root, n1)], tip });
    tips.push(tip);
  }
  const troot = add(wrist, add(mul(d, palmL * .42), mul(tside, palmW * .3)));   // off the side of the palm, overlapped by it
  const tflex = clamp((P.mcp[0] ?? 0) / 90), tdir = nrm(add(mul(tside, lerp(.6, .15, tflex)), mul(d, lerp(.8, .98, tflex))));
  const tlen = S * .4, ttip = add(troot, mul(tdir, tlen)), tw = palmW * .24, tn = mul(perp(tdir), tw);
  pieces.push({ kind: "thumb", poly: [add(troot, tn), add(ttip, mul(tn, .5)), ttip, sub(ttip, mul(tn, .5)), sub(troot, tn)], tip: ttip });
  return { pieces, thumbTip: ttip, tips, dir: d, side, view, face, angles, size: S, wrist };
}
/** Hand check: digit count (o.fingers + thumb), thumb on the correct side for side/view/face (hose_char.handedness), finger
 *  angles inside hand.js LIMITS (mcp, pip), thumb shorter than the fingers, hand size vs the head (o.head px: 0.45-0.95). */
export function checkHand(hs, o = {}) {
  const fails = [], nf = hs.pieces.filter(p => p.kind === "finger").length, nt = hs.pieces.filter(p => p.kind === "thumb").length;
  if (nt !== 1) fails.push(`${nt} thumbs`);
  if (nf < 3 || nf > 4) fails.push(`${nf} fingers (3 or 4 with a thumb)`);
  if (hs.view !== "side") {
    const want = handedness(hs.side, hs.view, hs.dir, hs.face).thumb, got = dot(sub(hs.thumbTip, hs.wrist), want);
    if (got <= 0) fails.push(`thumb on the wrong side for a ${hs.side} hand, ${hs.view} view`);
  }
  for (const [i, a] of hs.angles.entries()) {
    if (a.mcp < HJ.LIMITS.mcp[0] || a.mcp > HJ.LIMITS.mcp[1]) fails.push(`finger ${i} mcp ${a.mcp} outside ${HJ.LIMITS.mcp}`);
    if (a.pip < HJ.LIMITS.pip[0] || a.pip > HJ.LIMITS.pip[1]) fails.push(`finger ${i} pip ${a.pip} outside ${HJ.LIMITS.pip}`);
  }
  const tl = len(sub(hs.thumbTip, hs.wrist)), fmax = Math.max(...hs.pieces.filter(p => p.kind === "finger").map(p => len(sub(p.tip, hs.wrist))));
  if (hs.angles.every(a => a.mcp < 30) && tl >= fmax) fails.push("thumb reaches past the fingers");
  if (o.head) { const k = hs.size / o.head; if (k < .45 || k > .95) fails.push(`hand ${k.toFixed(2)} of the head (0.45-0.95)`); }
  return { ok: !fails.length, fails };
}
/** Draw a handShape: one fill silhouette (off-register), ink on every piece; o.shade adds the palm's hard shadow on the little-finger edge. */
export function drawHand(g, hs, o = {}) {
  const ink = o.ink || "#1E1B18", lw = o.lw ?? 3, reg = o.reg || [3, -2], order = ["thumb", "finger", "palm"];
  const P = [...hs.pieces].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
  if (o.under) P.reverse();
  for (const p of P) {   // piece by piece, back to front: each fill (off-register) covers the ink of what it overlaps
    g.save(); g.translate(reg[0], reg[1]); g.fillStyle = o.fill || "#E3A99A"; g.beginPath(); polyPath(p.poly)(g); g.fill(); g.restore();
    if (o.shade && p.kind === "palm") shadePalm(g, hs, o.shade, reg);
    g.save(); g.strokeStyle = ink; g.lineWidth = lw; g.lineJoin = "miter"; g.beginPath(); polyPath(p.poly)(g); g.stroke(); g.restore();
  }
}
function shadePalm(g, hs, col, reg) {   // one hard shadow shape on the little-finger edge of the palm (away from the thumb), a straight cut
  const palm = hs.pieces.find(p => p.kind === "palm").poly, ts = nrm(sub(sub(hs.thumbTip, hs.wrist), mul(hs.dir, dot(sub(hs.thumbTip, hs.wrist), hs.dir))));
  g.save(); g.translate(reg[0], reg[1]); g.beginPath(); polyPath(palm)(g); g.clip(); g.fillStyle = col;
  const c0 = add(hs.wrist, mul(ts, -hs.size * .06)), c1 = add(c0, mul(hs.dir, hs.size)), far = mul(ts, -hs.size);
  g.beginPath(); polyPath([sub(c0, mul(hs.dir, hs.size)), add(c1, mul(ts, -hs.size * .04)), add(c1, far), add(sub(c0, mul(hs.dir, hs.size)), far)])(g); g.fill(); g.restore();
}

// ———————————————— figures from a spec ————————————————
const DEF = {
  head: { w: .2, h: .2, shape: "slab", cut: .3, nose: { len: .08, w: .05, at: .55 }, eye: { at: [.62, .42], r: .016 }, neck: .025 },
  torso: { top: .16, bot: .28, h: .36, shape: "trap", cut: .62 },
  arm: { upper: .19, fore: .18, w: .045, hand: .11 }, leg: { thigh: .19, shin: .19, w: .028, foot: .08 },
  pal: { skin: "#E3A99A", skinD: "#C98C7E", coat: "#2C2825", coatD: "#1E1B18", leg: "#1E1B18", ink: "#1E1B18", shirt: "#F7F0DF" },
};
const merge = (a, b) => { const o = { ...a }; for (const k in b || {}) o[k] = isObj(a?.[k]) && isObj(b[k]) ? merge(a[k], b[k]) : b[k]; return o; };
/** A figure design from a spec (film-local: the kit holds no characters). Missing fields take neutral defaults. */
export function makeFigure(spec = {}) {
  const f = merge(DEF, spec); f.hipY = -(f.leg.thigh + f.leg.shin); f.shY = f.hipY - f.torso.h + .04;
  f.headY = f.shY - f.head.neck; f.height = -(f.headY - f.head.h); return f;
}
function limb(A, a1, L1, a2, L2) { const B = add(A, mul(dirOf(a1), L1)); return [A, B, add(B, mul(dirOf(a2), L2))]; }
/** Joints and part polygons in figure units (feet at y = 0, facing +x). pose: { bob, lean, armL/armR { sh, el, hand, view, wrist },
 *  legL/legR { hip, knee }, head { tilt }, face { brow, lid, mouth, look } }. → { arms: {L, R}, legs: {L, R}, torso, head, … }. */
export function buildFigure(fig, pose = {}) {
  const lean = (pose.lean || 0) * D2R, bob = pose.bob || 0, rot = p => [p[0] * Math.cos(lean) - (p[1] - fig.hipY) * Math.sin(lean),
    fig.hipY + p[0] * Math.sin(lean) + (p[1] - fig.hipY) * Math.cos(lean) + bob];
  const legs = {}, arms = {};
  for (const s of ["L", "R"]) {
    const lg = pose["leg" + s] || {}, hip = [s === "L" ? -.02 : .02, fig.hipY + bob], hipA = lg.hip ?? 0;
    legs[s] = limb(hip, hipA, fig.leg.thigh, hipA - (lg.knee ?? 0), fig.leg.shin);
    const ar = pose["arm" + s] || {}, sh = rot([s === "L" ? -fig.torso.top * .3 : fig.torso.top * .3, fig.shY + .02]), shA = ar.sh ?? 0;
    arms[s] = limb(sh, shA, fig.arm.upper, shA + (ar.el ?? 0), fig.arm.fore);
  }
  const t = fig.torso, y0 = fig.shY, y1 = fig.shY + t.h;
  const torso = (t.shape === "tri" ? [[-t.top * .15, y0], [t.top * .15, y0], [t.bot / 2, y1], [-t.bot / 2, y1]]
    : t.shape === "rect" ? [[-t.top / 2, y0], [t.top / 2, y0], [t.top / 2, y1], [-t.top / 2, y1]]
    : [[-t.top / 2, y0], [t.top / 2, y0], [t.bot / 2, y1], [-t.bot / 2, y1]]).map(rot);
  let neck = rot([0, fig.shY]), head = rot([0, fig.headY]), torsoP = torso;
  if (pose.plant) {   // drop the whole body until the lowest sole touches the floor: the walk's bob comes from the legs
    const dy = -Math.max(legs.L[2][1], legs.R[2][1]), sh = p => [p[0], p[1] + dy];
    for (const s of ["L", "R"]) { legs[s] = legs[s].map(sh); arms[s] = arms[s].map(sh); }
    torsoP = torso.map(sh); neck = sh(neck); head = sh(head);
  }
  return { legs, arms, torso: torsoP, neck, head, lean, bob };
}
/** Anatomy check of a pose: elbows and knees bend only their way and in range, limb lengths kept, the planted foot on the floor
 *  (o.air skips), the head between 0.18 and 0.4 of the height (midcentury big heads), hands pass checkHand. */
export function checkFigure(fig, pose = {}, o = {}) {
  const fails = [], B = buildFigure(fig, pose);
  for (const s of ["L", "R"]) {
    const el = pose["arm" + s]?.el ?? 0, kn = pose["leg" + s]?.knee ?? 0;
    if (el < -2 || el > 150) fails.push(`${s} elbow ${el.toFixed(0)}° (0..150: no hyperextension)`);
    if (kn < -2 || kn > 150) fails.push(`${s} knee ${kn.toFixed(0)}° (0..150: no hyperextension)`);
    const [a, b, c] = B.arms[s], [p, q, r] = B.legs[s];
    if (Math.abs(len(sub(b, a)) - fig.arm.upper) > 1e-6 || Math.abs(len(sub(c, b)) - fig.arm.fore) > 1e-6) fails.push(`${s} arm length changed`);
    if (Math.abs(len(sub(q, p)) - fig.leg.thigh) > 1e-6 || Math.abs(len(sub(r, q)) - fig.leg.shin) > 1e-6) fails.push(`${s} leg length changed`);
  }
  if (!o.air) { const low = Math.max(B.legs.L[2][1], B.legs.R[2][1]); if (Math.abs(low) > (o.floorTol ?? .02)) fails.push(`lowest foot ${low.toFixed(3)} off the floor`); }
  const hk = fig.head.h / fig.height; if (hk < .18 || hk > .4) fails.push(`head ${hk.toFixed(2)} of the height`);
  const hands = ["L", "R"].map(s => { const [, b, c] = B.arms[s], ar = pose["arm" + s] || {};
    return checkHand(handShape(c, rotv2(nrm(sub(c, b)), ar.wrist || 0), { side: s, view: ar.view || "side", pose: ar.hand || "rest", size: fig.arm.hand, fingers: fig.fingers ?? 3 }), { head: fig.head.h }); });
  hands.forEach((h, i) => h.fails.forEach(f => fails.push(`${"LR"[i]} hand: ${f}`)));
  return { ok: !fails.length, fails, hands };
}
const rotv2 = (v, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
/** Head outline in head units (origin at the neck, up = -y, width w, height h, facing +x): slab = a rectangle with the back-top
 *  corner cut (cut 0..0.5), egg = a tapered oval, bean = a rounded slab. */
export function headPoly(hd) {
  const w = hd.w, h = hd.h, c = hd.cut ?? .3;
  if (hd.shape === "egg") { const P = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, k = Math.sin(a) < 0 ? 1 : .82;
    P.push([Math.cos(a) * w / 2 * k, -h / 2 + Math.sin(a) * h / 2]); } return P; }
  return [[-w / 2, -h * (1 - c)], [-w / 2 + w * c * .6, -h], [w / 2, -h], [w / 2, -h * .12], [w * .36, 0], [-w / 2, 0]];
}
/** The head with its face, drawn in head units at the current transform (call drawHead for screen placement). face: { brow (-1..1:
 *  down/up), lid (0 open .. 1 shut), mouth "flat"|"smile"|"frown"|"o"|"wobble", look [dx, dy] (head units), view "side"|"front", wet }. */
export function headArt(g, fig, face = {}, o = {}) {
  const hd = fig.head, pal = fig.pal, ink = pal.ink, reg = o.reg || [4, -3], lw = o.lw ?? .012, front = face.view === "front";
  const P = headPoly(hd), w = hd.w, h = hd.h;
  shape(g, polyPath(P), pal.skin, null, { reg });
  g.save(); g.beginPath(); polyPath(P)(g); g.clip();   // one hard shadow shape: the back of the head, cut on a designed slant
  g.fillStyle = pal.skinD; g.beginPath(); g.moveTo(-w / 2 - .1, -h - .1); g.lineTo(-w * .5 + w * .26, -h - .1); g.lineTo(-w * .5 + w * .12, .1); g.lineTo(-w / 2 - .1, .1); g.fill(); g.restore();
  shape(g, polyPath(P), null, ink, { lw });
  const n = hd.nose, ex = (front ? 0 : hd.eye.at[0] - .5) * w, ey = -hd.eye.at[1] * h, lk = face.look || [0, 0];
  if (front) {   // a vertical wedge nose, two eyes either side
    shape(g, polyPath([[0, -h * .52], [n.w * .6, -h * .3], [-n.w * .1, -h * .3]]), pal.skinD, ink, { reg, lw });
  } else {       // the profile nose: a long wedge out over the face edge
    const nx = w / 2 - .004, ny = -h * n.at;
    shape(g, polyPath([[nx - n.w * .3, ny - n.w * .9], [nx + n.len, ny + n.w * .15], [nx - n.w * .3, ny + n.w * .55]]), pal.skin, ink, { reg, lw });
  }
  const eyes = front ? [-w * .2, w * .2] : [ex], r = hd.eye.r, lid = clamp(face.lid ?? 0);
  for (const e of eyes) {
    g.fillStyle = pal.shirt; g.strokeStyle = ink; g.lineWidth = lw * .8;
    g.beginPath(); g.ellipse(e, ey, r * 1.7, r * 2.1, 0, 0, 6.283); g.fill(); g.stroke();
    g.fillStyle = ink; g.beginPath(); g.ellipse(e + r * .5 + lk[0], ey + r * .2 + lk[1], r * .8, r * 1.05, 0, 0, 6.283); g.fill();
    if (lid > 0) { g.fillStyle = pal.skinD; g.beginPath(); g.rect(e - r * 1.9, ey - r * 2.3, r * 3.8, r * 4.4 * lid); g.fill();
      g.beginPath(); g.moveTo(e - r * 1.9, ey - r * 2.3 + r * 4.4 * lid); g.lineTo(e + r * 1.9, ey - r * 2.3 + r * 4.4 * lid); g.lineWidth = lw * 1.1; g.stroke(); }
    const b = face.brow ?? 0; g.lineWidth = lw * 1.2; g.beginPath(); g.moveTo(e - r * 2, ey - r * 3.2 - b * r * 1.5);
    g.lineTo(e + r * 2.2, ey - r * 3.4 - b * r * 2.6); g.stroke();
  }
  const mx = front ? 0 : w * .28, my = -h * .2, mw = w * .2, m = face.mouth || "flat";
  g.strokeStyle = ink; g.lineWidth = lw * 1.1; g.beginPath();
  if (m === "smile") { g.moveTo(mx - mw / 2, my - h * .02); g.quadraticCurveTo(mx, my + h * .06, mx + mw / 2, my - h * .03); }
  else if (m === "frown") { g.moveTo(mx - mw / 2, my + h * .03); g.quadraticCurveTo(mx, my - h * .04, mx + mw / 2, my + h * .03); }
  else if (m === "wobble") { g.moveTo(mx - mw / 2, my); for (let i = 1; i <= 4; i++) g.lineTo(mx - mw / 2 + mw * i / 4, my + (i % 2 ? h * .018 : -h * .006)); }
  else if (m === "o") { g.ellipse(mx, my, mw * .18, mw * .24, 0, 0, 6.283); }
  else { g.moveTo(mx - mw / 2, my); g.lineTo(mx + mw / 2, my - h * .008); }
  g.stroke();
  if (hd.deco) hd.deco(g, face, hd);   // the film's hat, hair or ear, drawn in head units
}
/** The head alone as a native close-up (the emotional beat): at { x, y (the neck point, px), scale (px per unit), face, reg }. */
export function drawHead(g, fig, face = {}, at = {}) {
  g.save(); g.translate(at.x || 0, at.y || 0); g.scale((at.scale || 500) * (at.face || 1), at.scale || 500); g.rotate((face.tilt || 0) * D2R);
  headArt(g, fig, face, { reg: (at.reg || [4, -3]).map(v => v / (at.scale || 500)), lw: (at.lw ?? 4) / (at.scale || 500) }); g.restore();
}
/** Draw a figure. at: { x, y (floor, px), scale (px per unit), face (+1 right, -1 left), reg [dx, dy] px, lw px, hold(g, side, wrist,
 *  dir) to draw a held prop under the hand }. Order: far arm, far leg, torso, near leg, head, near arm (the near side is R facing right).
 *  → the built joints in screen px ({ hands: { L, R } } wrists and handShapes) for props and smears. */
export function drawFigure(g, fig, pose = {}, at = {}) {
  const sc = at.scale || 500, fc = at.face || 1, B = buildFigure(fig, pose), pal = fig.pal, ink = pal.ink;
  const toS = p => [(at.x || 0) + p[0] * sc * fc, (at.y || 0) + p[1] * sc], reg = at.reg || [4, -3], lw = at.lw ?? 4;
  const seg = (A, Bp, w0, w1) => { const d = nrm(sub(Bp, A)), n0 = mul(perp(d), w0 / 2), n1 = mul(perp(d), w1 / 2); return [add(A, n0), add(Bp, n1), sub(Bp, n1), sub(A, n0)]; };
  const out = { hands: {} };
  const drawLeg = (s, far) => {
    const [a, b, c] = B.legs[s].map(toS), w = fig.leg.w * sc, col = far ? pal.coatD : pal.leg;
    for (const P of [seg(a, b, w, w * .9), seg(b, c, w * .9, w * .75)]) shape(g, polyPath(P), col, null, { reg: [0, 0] });
    g.fillStyle = col; g.beginPath(); g.arc(b[0], b[1], w * .45, 0, 6.283); g.fill();   // the knee: a crisp angle, no gap
    const fd = fc, foot = [[c[0] - fd * w * .4, c[1] - w * .9], [c[0] + fd * fig.leg.foot * sc, c[1] - w * .2], [c[0] + fd * fig.leg.foot * sc, c[1] + w * .15], [c[0] - fd * w * .5, c[1] + w * .15]];
    shape(g, polyPath(foot), col, null, { reg: [0, 0] });
  };
  const drawArm = (s, far) => {
    const ar = pose["arm" + s] || {}, [a, b, c] = B.arms[s].map(toS), w = fig.arm.w * sc, col = far ? pal.coatD : pal.coat;
    for (const P of [seg(a, b, w, w * .92), seg(b, c, w * .92, w * .8)]) shape(g, polyPath(P), col, far ? null : ink, { reg, lw: lw * .8 });
    g.fillStyle = col; g.beginPath(); g.arc(b[0] + reg[0], b[1] + reg[1], w * .46, 0, 6.283); g.fill();   // the elbow: angle kept, no notch
    const dir = rotv2(nrm(sub(c, b)), (ar.wrist || 0) * fc), hs = handShape(c, dir, { side: s, view: ar.view || "side", pose: ar.hand || "rest", size: fig.arm.hand * sc, face: fc, fingers: fig.fingers ?? 3 });
    if (at.hold) at.hold(g, s, c, dir, hs);
    drawHand(g, hs, { fill: far ? pal.skinD : pal.skin, shade: far ? null : pal.skinD, ink, lw: lw * .7, reg });
    out.hands[s] = hs;
  };
  drawArm("L", true); drawLeg("L", true);
  const T = B.torso.map(toS), tb = bbox(T);
  shape(g, polyPath(T), pal.coat, null, { reg });
  g.save(); g.beginPath(); polyPath(T.map(p => add(p, reg)))(g); g.clip();   // one designed shadow cut down the back of the coat
  const k = fig.torso.cut, back = fc > 0 ? tb[0] : tb[0] + tb[2], cutX = lerp(back, fc > 0 ? tb[0] + tb[2] : tb[0], 1 - k);
  g.fillStyle = pal.coatD; g.beginPath(); g.moveTo(back - fc * 20, tb[1] - 20); g.lineTo(cutX - fc * tb[2] * .06, tb[1] - 20); g.lineTo(cutX + fc * tb[2] * .08, tb[1] + tb[3] + 20); g.lineTo(back - fc * 20, tb[1] + tb[3] + 20); g.fill();
  if (pal.coatTex) sponge(g, polyPath(T), pal.coatTex, 17, tb, { n: Math.max(3, Math.round(tb[2] * tb[3] / 5000)), r: Math.max(1.5, sc * .006) });
  g.restore();
  shape(g, polyPath(T), null, ink, { lw: lw * .8 });
  if (fig.torsoDeco) fig.torsoDeco(g, T, { sc, fc, reg, B: { ...B, toS } });
  drawLeg("R", false);
  const hp = toS(B.head), tilt = (pose.head?.tilt || 0) + (B.lean / D2R);
  g.save(); g.translate(hp[0], hp[1]); g.scale(sc * fc, sc); g.rotate(tilt * D2R);
  headArt(g, fig, pose.face || {}, { reg: reg.map((v, i) => v / sc * (i === 0 ? fc : 1)), lw: lw / sc }); g.restore();
  drawArm("R", false);
  out.head = hp; out.torso = T; out.B = B; return out;
}
const bbox = P => { const xs = P.map(p => p[0]), ys = P.map(p => p[1]); const x0 = Math.min(...xs), y0 = Math.min(...ys); return [x0, y0, Math.max(...xs) - x0, Math.max(...ys) - y0]; };
/** The design gate: a model sheet with the key poses side by side (each passing checkFigure) and the close-up head expressions. */
export function drawSheet(g, fig, o = {}) {
  const poses = o.poses || [{}], W = o.w || 1280, H = o.h || 720, sc = o.scale || H * .55;
  g.fillStyle = o.bg || "#EFE4CC"; g.fillRect(0, 0, W, H);
  poses.forEach((p, i) => { const x = (i + .5) * W / (poses.length + 1); castShadow(g, x, H * .86, fig.torso.bot * sc, o.shadow || "#C9BC9C"); drawFigure(g, fig, p, { x, y: H * .86, scale: sc }); });
  (o.faces || [{}]).forEach((f, i) => drawHead(g, fig, f, { x: W - W / (poses.length + 1) / 2, y: H * .3 + i * H * .25, scale: H * .7 }));
}

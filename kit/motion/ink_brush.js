// Ink-wash brush marks for a 2D canvas: pressured strokes that bleed and dry, dry-brush bristles, blooms, boneless mountains, mist, a seal, a paper check.
/**
 * kit/motion/ink_brush.js — dependency-free ES module (ink wash, sumi-e, any "brush and water on paper" look).
 * Geometry and plans are pure functions that return data (testable in node); the draw functions are thin wrappers on a
 * CanvasRenderingContext2D. Every mark is a closed-form function of (seed, prog, age): no state between frames, so
 * --frames and --resume renders match.
 *
 *   import * as I from "./ink_brush.js";
 *   I.paper(g, W, H, { tx, ty, s });                              // paper + fibre, fixed to the painting (pass the camera)
 *   I.mountain(g, I.ridge(7, -600, 600, { base: 0, peaks: [[-200, 260, 180], [150, 190, 140]] }), { value: 2, fall: 260 });
 *   I.mist(g, -40, 90, { x0: -900, x1: 900, seed: 3 });            // mountain bases always dissolve into mist
 *   I.stroke(g, path, { w: 40, value: 1, wet: .8, dry: .3, prog, age, seed: 5 });   // a wet stroke that bleeds, then dries
 *   I.stroke(g, path, { w: 300, value: 0, wet: .2, dry: .9, bristles: 40 });         // the decisive dry-brush slash
 *   I.bloom(g, x, y, r, { age, value: 0 });                       // a drop: spreads fast, slows, keeps a darker drying ring
 *   I.seal(g, x, y, 40, { press });                               // vermilion seal, knocked-out abstract lines, paste specks
 *   I.paperFraction(g.getImageData(0, 0, W, H).data)              // >= .40 of every story frame stays paper or mist
 *
 * Method (guide "draw" §12 ink-wash): a VALUE PLAN of five inks (darker = nearer; only the subject and the decisive stroke
 * hold value 0); STROKE = a pressure profile (blunt hidden-tip landing, belly, lift-off to a point) + a wet body (bleed halo,
 * pooled rim) + bristles that run out of ink along the arc (dry brush, white streaks); MOUNTAINS boneless far (wash only),
 * near ones with a found-and-lost contour, dry texture strokes down the flanks and moss dots; MIST owns every base;
 * NEGATIVE SPACE measured; the SEAL is the one strong colour.
 */

// ———————————————— numbers ————————————————
export const PAPER = [241, 235, 221], MIST = [230, 224, 210], VERMILION = [181, 50, 42], INDIGO = [75, 90, 107];
/** Five inks, value 0 (wet black, nearest) … 4 (pale wash, farthest): STYLE ink-wash §3. */
export const VALUES = [[27, 26, 25], [70, 67, 63], [110, 106, 100], [150, 146, 138], [189, 184, 173]];
export const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
/** The ink for a value (0..4, fractional mixes between neighbours). */
export function tone(v) { const i = Math.max(0, Math.min(3.999, v)), a = VALUES[Math.floor(i)], b = VALUES[Math.floor(i) + 1], k = i - Math.floor(i); return a.map((x, j) => x + (b[j] - x) * k); }
/** A value plan: planes [{name, depth}] (0 = nearest … 1 = farthest) → {name: value}, darker nearer, value 0 kept for `subject`. */
export function valuePlan(planes, subject) {
  return Object.fromEntries(planes.map(p => [p.name, p.name === subject ? 0 : 1 + Math.round(Math.max(0, Math.min(1, p.depth)) * 3)]));
}

const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, k) => a + (b - a) * k;
export const hash = (i, s = 0) => { let h = Math.imul((i | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((s | 0) + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 13; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
/** Smooth value noise in [-1, 1]. */
export const vnoise = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i, s), hash(i + 1, s), u) * 2 - 1; };
/** Wet spread over age (s): fast at first, slows, stops near 1 (ink keeps creeping ~1 s after a stroke lands). */
export const spread = (age, tau = .35) => age <= 0 ? 0 : 1 - Math.exp(-age / tau);

// ———————————————— stroke geometry (pure) ————————————————
/** Resample a polyline at even arc length; returns points [x, y, u] with u = arc fraction 0..1. */
export function resample(P, step = 3) {
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const T = L.at(-1) || 1, n = Math.max(2, Math.ceil(T / step) + 1), out = []; let j = 0;
  for (let k = 0; k < n; k++) { const s = T * k / (n - 1); while (j < L.length - 2 && L[j + 1] < s) j++;
    const f = (s - L[j]) / ((L[j + 1] - L[j]) || 1); out.push([lerp(P[j][0], P[j + 1 < P.length ? j + 1 : j][0], f), lerp(P[j][1], P[j + 1 < P.length ? j + 1 : j][1], f), s / T]); }
  out.length = n; out.total = T; return out;
}
/** Brush pressure 0..1 along u. start: "hidden" (blunt rounded landing, the tip folded back) | "point"; end: "point" (lift off)
 *  | "blunt" | "split" (dry end spreads); belly: where it is fullest; wobble: hand pressure variation. */
export function pressure(u, o = {}) {
  const st = o.start || "hidden", en = o.end || "point", b = o.belly ?? .3, land = o.land ?? .08, lift = o.lift ?? .28;
  let p = st === "hidden" ? .62 + .38 * Math.sin(Math.PI / 2 * clamp(u / land)) : Math.sin(Math.PI / 2 * clamp(u / (land * 1.6)));
  p *= 1 + .12 * Math.exp(-(((u - b) / .22) ** 2));
  const k = clamp((u - (1 - lift)) / lift);
  p *= en === "point" ? 1 - .94 * k ** 1.6 : en === "blunt" ? 1 - .35 * k : 1 + .15 * k;
  return p * (1 + (o.wobble ?? .08) * vnoise(u * 9, o.seed || 0));
}
/** The stroke's envelope: centre line C (resampled), widths W, left/right edges. o.w = full width, o.prog = drawn part 0..1. */
export function outline(P, o = {}) {
  const C = resample(P, o.step || Math.max(1.5, (o.w || 10) / 8)), n = Math.max(2, Math.round((C.length - 1) * clamp(o.prog ?? 1)) + 1);
  const L = [], R = [], W = [];
  for (let i = 0; i < n; i++) {
    const a = C[Math.min(i + 1, C.length - 1)], z = C[Math.max(i - 1, 0)], dx = a[0] - z[0], dy = a[1] - z[1], d = Math.hypot(dx, dy) || 1;
    const w = (o.w || 10) * (o.width ? o.width(C[i][2]) : pressure(C[i][2], o)) * (1 + (o.grow || 0)), nx = -dy / d, ny = dx / d, e = .5 + .06 * vnoise(i * .35, (o.seed || 0) + 9);
    W.push(w); L.push([C[i][0] + nx * w * e, C[i][1] + ny * w * e]); R.push([C[i][0] - nx * w * (1 - e), C[i][1] - ny * w * (1 - e)]);
  }
  return { C: C.slice(0, n), W, L, R, total: C.total };
}
/** Dry-brush bristles: bristles gather in clumps (a dry brush splits into a few bundles with white between), each carries its
 *  own ink load that runs out along the arc (o.dry 0 wet … 1 bone dry), and the paper tooth (noise at the fibre scale, shared by
 *  a clump) breaks them into streaks. Returns [{o, a, lw, runs: [[[x, y], …], …]}] (runs = inked pieces). o.clumps to override. */
export function bristles(P, o = {}) {
  const { C, W } = outline(P, { ...o, wobble: 0 }), nb = o.bristles || 16, dry = clamp(o.dry ?? .5), seed = o.seed || 0, out = [];
  const wref = Math.max(...W) || (o.w || 10), tooth = Math.max(4, wref * .35), T = C.total || 1, nc = o.clumps || Math.max(2, Math.round(nb / (3 + 4 * (1 - dry))));
  const cw = .96 / nc, cen = Array.from({ length: nc }, (_, k) => ((k + .5) / nc - .5) * .96 + (hash(k, seed + 8) - .5) * cw * .5);
  for (let b = 0; b < nb; b++) {
    const k = b % nc, off = clamp(cen[k] + (hash(b, seed) - .5) * cw * (.85 + .3 * (1 - dry)), -.49, .49), edge = Math.abs(off) * 2;
    const load = 1 - dry * .3 * edge - dry * .15 * hash(b, seed + 1), run_out = .45 + .9 * hash(k, seed + 2) * (.8 + .4 * hash(b, seed + 5));   // edge bristles hold less ink
    const runs = []; let run = null;
    for (let i = 0; i < C.length; i++) {
      const u = C[i][2], a = C[Math.min(i + 1, C.length - 1)], z = C[Math.max(i - 1, 0)], dx = a[0] - z[0], dy = a[1] - z[1], d = Math.hypot(dx, dy) || 1;
      const ink = load - dry * u ** 1.3 * run_out;                                      // runs out toward the tail
      const t = .5 + .5 * (.55 * vnoise(u * T / tooth, seed * 13 + k * 7) + .45 * vnoise(u * T / tooth * 2.3, seed * 17 + b * 5));   // paper tooth, mostly per clump
      const on = ink > .18 + .8 * dry * t * (.35 + .65 * u);   // fast dry strokes show white streaks even near the head
      if (on) { const x = C[i][0] - dy / d * off * W[i], y = C[i][1] + dx / d * off * W[i]; (run ||= []).push([x, y]); }
      else if (run) { if (run.length > 1) runs.push(run); run = null; }
    }
    if (run && run.length > 1) runs.push(run);
    out.push({ o: off, a: (.7 + .3 * hash(b, seed + 3)) * (1 - .35 * edge), lw: wref * cw / Math.max(1, nb / nc) * (.7 + .8 * hash(b, seed + 4)), runs });
  }
  return out;
}
/** Fraction of the stroke's arc that is inked, averaged over bristles (1 wet … ~0 bone dry): a check, and a "how dry" readout. */
export const inkCover = br => { let on = 0, all = 0; for (const b of br) { all += 1; on += b.runs.reduce((s, r) => s + r.length, 0); } return on / Math.max(1, all); };

/** A wet bloom's edge: an irregular ring that grows with age (closed form) and settles; n points. */
export function bloomEdge(x, y, r, age = 1, seed = 0, n = 72, squash = 1) {
  const R = r * (.18 + .82 * spread(age, .3)), out = [];
  for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2, j = 1 + .22 * vnoise(i / n * 7 + seed * 3.1, seed) + .08 * vnoise(i / n * 23, seed + 5);
    out.push([x + Math.cos(an) * R * j, y + Math.sin(an) * R * j * squash]); }
  return out;
}
/** A mountain contour from peaks [[x, height, halfWidth, lean?, shape?]] over a base y (y down): returns points left → right.
 *  shape < 1 concave spire (karst, stone peaks), 1 tent, > 1 dome (earth hills); small ridges and a broken crest come from noise. */
export function ridge(seed, x0, x1, o = {}) {
  const base = o.base ?? 0, step = o.step ?? 6, pk = o.peaks || [[(x0 + x1) / 2, 200, (x1 - x0) / 3]], P = [];
  for (let x = x0; x <= x1 + .01; x += step) {
    let h = 0;
    for (const [cx, ph, hw, lean = 0, sh = 1.2] of pk) { let u = (x - cx) / hw; u = u < 0 ? u * (1 + lean) : u * (1 - lean); h = Math.max(h, ph * Math.max(0, 1 - Math.abs(u) ** sh) ** (1 / sh)); }
    const r = clamp(h / 40), q = o.rough ?? 1;   // shoulders and small ridges along the crest, never a clean cone
    h += r * q * (h * .1 * vnoise(x / 53, seed) + h * .05 * vnoise(x / 19, seed + 1) + h * .012 * vnoise(x / 9, seed + 3) + 8 * vnoise(x / 110, seed + 2));
    P.push([x, base - Math.max(0, h)]);
  }
  return P;
}
/** Seal geometry for a square of half-size s: a pressed edge, abstract knocked-out marks (never characters), paste specks. */
export function sealMarks(seed = 0, s = 40) {
  const edge = [], C = [[-s, -s], [s, -s], [s, s], [-s, s]];
  for (let e = 0; e < 4; e++) for (let i = 0; i < 10; i++) { const [ax, ay] = C[e], [bx, by] = C[(e + 1) % 4], u = i / 10, j = (hash(e * 10 + i, seed) - .5) * s * .06;
    edge.push([lerp(ax, bx, u) + (ay === by ? 0 : j), lerp(ay, by, u) + (ax === bx ? 0 : j)]); }
  const k = s / 40, cuts = [
    [[-28, -26], [-6, -26], [-6, -4], [16, -4], [16, 18], [30, 18]].map(([x, y]) => [x * k, y * k]),
    [[-28, 24], [-14, 30], [0, 24]].map(([x, y]) => [x * k, y * k]),
    [[22, -28], [22, -14]].map(([x, y]) => [x * k, y * k])];
  const specks = Array.from({ length: 60 }, (_, i) => [(hash(i, seed + 1) - .5) * 2 * s, (hash(i, seed + 2) - .5) * 2 * s, (.6 + 1.6 * hash(i, seed + 3)) * k]);
  return { edge, cuts, specks, frame: s - 6 * k, lw: 6 * k };
}
/** Fraction of pixels that are paper or mist (within tol of either, or lighter): RGBA bytes in. Negative-space check (>= .40). */
export function paperFraction(data, o = {}) {
  const tol = o.tol ?? 22, step = o.step ?? 4, refs = o.refs || [PAPER, MIST]; let n = 0, k = 0;
  for (let i = 0; i < data.length; i += 4 * step) { n++; const r = data[i], g = data[i + 1], b = data[i + 2];
    if (refs.some(c => Math.abs(r - c[0]) + Math.abs(g - c[1]) + Math.abs(b - c[2]) <= tol * 3 / 1.5) || (r + g + b) / 3 >= (PAPER[0] + PAPER[1] + PAPER[2]) / 3 - 4) k++; }
  return k / Math.max(1, n);
}
/** Share of the frame at value-0 darkness (wet black): the subject and decisive stroke only, normally < .12. */
export function darkFraction(data, o = {}) { const lim = o.lim ?? 60, step = o.step ?? 4; let n = 0, k = 0; for (let i = 0; i < data.length; i += 4 * step) { n++; if ((data[i] + data[i + 1] + data[i + 2]) / 3 < lim) k++; } return k / Math.max(1, n); }

// ———————————————— drawing (canvas 2D) ————————————————
const mk = (w, h) => { const c = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(w, h) : document.createElement("canvas"); c.width = w; c.height = h; return c; };
const scratch = [];
/** A scratch layer covering the screen rect r = [rx, ry, rw, rh] of g, drawn in g's user transform. Grows, never shrinks. */
function layer(g, i, r) {
  let c = scratch[i];
  if (!c || c.width < r[2] || c.height < r[3]) c = scratch[i] = mk(Math.max(r[2], c?.width || 0), Math.max(r[3], c?.height || 0));
  const x = c.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.filter = "none"; x.clearRect(0, 0, r[2] + 2, r[3] + 2);
  const m = g.getTransform(); x.setTransform(m.a, m.b, m.c, m.d, m.e - r[0], m.f - r[1]); return [c, x];
}
/** The screen rect of a user-space box [x0, y0, x1, y1] under g's transform, padded and clipped to the canvas (null = off screen). */
function screenRect(g, box, pad) {
  const W = g.canvas.width, H = g.canvas.height; if (!box) return [0, 0, W, H];
  const m = g.getTransform(), xs = [], ys = [];
  for (const [x, y] of [[box[0], box[1]], [box[2], box[1]], [box[0], box[3]], [box[2], box[3]]]) { xs.push(m.a * x + m.c * y + m.e); ys.push(m.b * x + m.d * y + m.f); }
  const x0 = Math.max(0, Math.floor(Math.min(...xs) - pad)), y0 = Math.max(0, Math.floor(Math.min(...ys) - pad)), x1 = Math.min(W, Math.ceil(Math.max(...xs) + pad)), y1 = Math.min(H, Math.ceil(Math.max(...ys) + pad));
  return x1 - x0 < 1 || y1 - y0 < 1 ? null : [x0, y0, x1 - x0, y1 - y0];
}
/** Bounding box [x0, y0, x1, y1] of point lists. */
export const bbox = (...lists) => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const L of lists) for (const [x, y] of L) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > d) d = y; } return [a, b, c, d]; };
const cache = new Map();
/** Paint once, move many: draw(ctx) into a w x h offscreen canvas kept under `key` (a static plane: far peaks, banks, a mount).
 *  Deterministic, so frames stay pure functions of t. Draw it each frame with drawImage under the camera transform. */
export function cached(key, w, h, draw) { if (!cache.has(key)) { const c = mk(w, h); draw(c.getContext("2d"), c); cache.set(key, c); } return cache.get(key); }
const pxScale = g => { const m = g.getTransform(); return Math.hypot(m.a, m.b) || 1; };
const poly = (x, P, close = true) => { x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); if (close) x.closePath(); };

/** The wet primitive: draw(ctx) fills shapes (any colour, alpha = density) into a scratch layer in g's transform; the layer lands
 *  on g as ink of `value` with a bleed halo into the fibres, a soft body edge and a darker pooled rim where it dried.
 *  o: value | color, alpha, bleed (px on screen), pool (0..1 rim strength), soft (body blur px), mode ("multiply" default). */
export function wash(g, draw, o = {}) {
  const a = o.alpha ?? .85, bleed = o.bleed ?? 6, pool = o.pool ?? .35, soft = o.soft ?? .8, rim = o.rim ?? Math.max(2, bleed * .6);
  const r = screenRect(g, o.box, 3 * Math.max(bleed, rim, soft) + 4); if (!r) return;   // o.box: user-space bounds; only that rect is processed
  const [c, x] = layer(g, 0, r), rw = r[2], rh = r[3]; x.fillStyle = "#000"; x.strokeStyle = "#000"; draw(x);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.filter = "none"; x.globalCompositeOperation = "source-in"; x.fillStyle = rgba(o.color || tone(o.value ?? 2)); x.fillRect(0, 0, rw, rh);
  if ((o.grain ?? .35) > 0) {   // granulation: pigment settles unevenly in the paper (a fixed tile: it stays with the paper, o.cam)
    const pat = x.createPattern(grainTile(), "repeat"), cm = o.cam || {}; pat.setTransform(new DOMMatrix([cm.s ?? 1, 0, 0, cm.s ?? 1, (cm.tx ?? 0) - r[0], (cm.ty ?? 0) - r[1]]));
    x.globalCompositeOperation = "destination-out"; x.globalAlpha = o.grain ?? .35; x.fillStyle = pat; x.fillRect(0, 0, rw, rh); x.globalAlpha = 1; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = o.mode || "multiply";
  const put = (src, al, f) => { g.filter = f; g.globalAlpha = al; g.drawImage(src, 0, 0, rw, rh, r[0], r[1], rw, rh); };
  if (bleed > 0) put(c, a * .32, `blur(${bleed}px)`);
  put(c, a * (1 - pool * .45), soft > 0 ? `blur(${soft}px)` : "none");
  if (pool > 0) {   // the rim: the layer minus its blurred self = only the edges, where the pigment pooled as it dried
    const [q, y] = layer(g, 1, r); y.setTransform(1, 0, 0, 1, 0, 0); y.drawImage(c, 0, 0, rw, rh, 0, 0, rw, rh);
    y.globalCompositeOperation = "destination-out"; y.filter = `blur(${rim}px)`; y.drawImage(c, 0, 0, rw, rh, 0, 0, rw, rh);
    put(q, clamp(a * pool * 2.6), "none");
  }
  g.restore();
}
/** Fill a stroke's body (its pressured envelope) into ctx: use inside wash(). */
export function body(x, P, o = {}) { const { L, R } = outline(P, o); if (L.length < 2) return; poly(x, L.concat(R.slice().reverse())); x.fill(); }
/** Dry bristle streaks straight onto g (dry ink does not bleed). o: as bristles() + value/color, alpha. */
export function dryBrush(g, P, o = {}) {
  const br = bristles(P, o), sc = pxScale(g), runs = br.flatMap(b => b.runs); if (!runs.length) return br;
  wash(g, x => { x.lineCap = "butt"; x.lineJoin = "round";   // the paper tooth (grain) bites the streak edges: rough, never vector-clean
    for (const b of br) { x.globalAlpha = b.a; x.lineWidth = Math.max(.7 / sc, b.lw); for (const r of b.runs) { poly(x, r, false); x.stroke(); } } },
    { box: bbox(...runs), cam: o.cam, value: o.value ?? 0, color: o.color, alpha: o.alpha ?? .95, bleed: 0, pool: 0, soft: .35, grain: o.tooth ?? .3 });
  return br;
}
/** One brush stroke: o.w width, value, wet (0..1 how much water), dry (0..1 how much the bristles run dry), prog (drawn part),
 *  age (s since it landed: the wet edge keeps creeping), seed, bristles, start/end/belly (pressure), alpha. */
export function stroke(g, P, o = {}) {
  const wet = o.wet ?? .6, dry = o.dry ?? .3, sc = pxScale(g);
  if (dry > .6 && !o.end) o = { ...o, end: "split" };   // a dry brush fans out as it lifts, it does not come to a point
  const grow = (o.creep ?? .12) * wet * spread(o.age ?? 1);
  const ol = outline(P, { ...o, grow, w: (o.w || 10) * (1 - .45 * dry) });
  if (wet > .05) wash(g, x => { const { L, R, C } = ol; if (L.length < 2) return; poly(x, L.concat(R.slice().reverse())); x.fill();
      const a0 = C[0], a1 = C.at(-1), gr = x.createLinearGradient(a0[0], a0[1], a1[0], a1[1]);   // the brush empties: dark head, paler tail
      gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, `rgba(0,0,0,${(o.load ?? .45) * (.6 + .4 * dry)})`);
      x.globalCompositeOperation = "destination-out"; x.fillStyle = gr; x.fill(); x.globalCompositeOperation = "source-over"; },
    { box: bbox(ol.L, ol.R), cam: o.cam, value: o.value, color: o.color, alpha: (o.alpha ?? .9) * (.35 + .65 * wet) * (1 - .75 * dry * dry), bleed: (o.bleed ?? (2 + 10 * wet)) * (.4 + .6 * spread(o.age ?? 1, .25)), pool: o.pool ?? .25 + .35 * wet, soft: .6 });
  if (dry > .05 || wet <= .05) dryBrush(g, P, { ...o, dry, alpha: (o.alpha ?? .9) * (.55 + .45 * dry), bristles: o.bristles || Math.max(6, Math.min(40, Math.round((o.w || 10) * sc / 3))) });
}
/** A wet bloom (a drop landing, a storm cell): spreads with age, a lighter lifted centre, a darker drying ring. */
export function bloom(g, x, y, r, o = {}) {
  const E = bloomEdge(x, y, r, o.age ?? 1, o.seed || 0, 72, o.squash ?? 1);
  wash(g, c => { poly(c, E); c.fill();
      if (o.core) { c.globalAlpha = o.core; poly(c, bloomEdge(x, y - r * .08, r * .45, o.age ?? 1, (o.seed || 0) + 17, 48, o.squash ?? 1)); c.fill(); }   // a dark wet core (storm)
      else { c.globalCompositeOperation = "destination-out"; c.globalAlpha = .45; c.filter = `blur(${r * .25 * pxScale(g)}px)`;   // the centre lifts as the water pushes pigment out
        poly(c, bloomEdge(x, y, r * .62, o.age ?? 1, (o.seed || 0) + 17, 48, o.squash ?? 1)); c.fill(); } },
    { box: bbox(E), cam: o.cam, value: o.value ?? 0, color: o.color, alpha: o.alpha ?? .8, bleed: o.bleed ?? 10, pool: o.pool ?? .6, soft: 1.2, grain: o.grain });
}
/** A mountain from a ridge(): a wash under the crest fading down into mist over `fall`, a found-and-lost contour, dry texture
 *  strokes down the flanks, moss dots. o: value (2-4), fall, contour (0 = boneless), cun (0..1), dots, alpha, seed, base. */
export function mountain(g, R, o = {}) {
  const v = o.value ?? 2, fall = o.fall ?? 200, seed = o.seed || 0, a = o.alpha ?? .85, base = Math.max(...R.map(p => p[1]));
  wash(g, x => {   // a body wash that thins to nothing at the foot (the mist owns the base), then density stacked under the crest
    const top = Math.min(...R.map(p => p[1])), foot = base + fall * .3;
    const gr = x.createLinearGradient(0, top, 0, foot); gr.addColorStop(0, "rgba(0,0,0,.42)"); gr.addColorStop(.6, "rgba(0,0,0,.2)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = gr; poly(x, R.concat([[R.at(-1)[0], foot], [R[0][0], foot]])); x.fill();
    x.fillStyle = "#000";
    for (const [k, al] of [[.55, .16], [.32, .18], [.14, .22]]) {   // bands hanging from the crest, each as deep as the local height allows
      x.globalAlpha = al; poly(x, R.concat(R.slice().reverse().map(([px, py]) => [px, py + Math.min(fall * k * 1.6, (base - py) * k * 1.4)]))); x.fill(); }
    x.globalAlpha = 1;
  }, { box: [R[0][0], Math.min(...R.map(p => p[1])), R.at(-1)[0], base + fall * .3], cam: o.cam, value: v, alpha: a, bleed: o.bleed ?? 8, pool: o.pool ?? .2, soft: 1.5 });
  const cw = o.contour ?? (v >= 4 ? 0 : 5 - v);
  if (cw > 0) {   // the contour: pressured pieces, lost where noise says (light, mist), found again
    let piece = [];
    const flush = () => { if (piece.length > 4) stroke(g, piece, { w: cw, value: Math.max(0, v - 1.2), wet: .35, dry: .55, alpha: a, seed: seed + piece.length, start: "hidden", end: "point", bristles: 5 }); piece = []; };
    R.forEach((p, i) => { if (vnoise(i * .045, seed + 31) > -.35 && (base - p[1]) > fall * .05) piece.push(p); else flush(); if (piece.length > 70) { flush(); piece.push(p); } }); flush();
  }
  const ncun = Math.round((o.cun ?? (v <= 2 ? .8 : v === 3 ? .4 : 0)) * R.length / 4);
  for (let k = 0; k < ncun; k++) {   // texture strokes start on the crest and follow the slope down: hemp-fibre strokes, dry
    const i = 2 + Math.floor(hash(k, seed + 41) * (R.length - 4)), p = R[i], h = base - p[1]; if (h < fall * .15) continue;
    const sl = (R[i + 1][1] - R[i - 1][1]) / (R[i + 1][0] - R[i - 1][0]), dir = Math.sign(sl) || 1, len = h * (.25 + .45 * hash(k, seed + 42));
    for (let j = 0, nj = 1 + Math.floor(hash(k, seed + 44) * 3); j < nj; j++) {   // a group of 1-3 parallel strokes, shorter each time
      const ox = -dir * j * (4 + 3 * hash(j, seed + k)), oy = j * 5, l = len * (1 - .25 * j);
      const q = [[p[0] + ox, p[1] + 3 + oy], [p[0] + ox + dir * l * .22, p[1] + oy + l * .55], [p[0] + ox + dir * l * .28 + vnoise(k + j, seed) * 5, p[1] + oy + l]];
      stroke(g, q, { w: 2.5 + 3.5 * hash(k + j, seed + 43), value: Math.max(0, v - .6), wet: 0, dry: .7, alpha: a * .7, seed: seed + 50 + k * 3 + j, bristles: 4, start: "hidden", end: "point" });
    }
  }
  const nd = o.dots ?? (v <= 2 ? 10 : 0);
  g.save(); g.fillStyle = rgba(tone(Math.max(0, v - 1.5)));
  for (let k = 0; k < nd; k++) { const i = Math.floor(hash(k, seed + 61) * R.length), p = R[i]; if (base - p[1] < fall * .2) continue;
    const r = 1.2 + 2.2 * hash(k, seed + 62); g.globalAlpha = a * (.6 + .4 * hash(k, seed + 63)); g.beginPath(); g.ellipse(p[0] + (hash(k, seed + 64) - .5) * 8, p[1] + 2 + hash(k, seed + 65) * 6, r * 1.3, r * .8, -.4, 0, 7); g.fill(); }
  g.restore();
}
/** A mist band: paper-coloured, soft, with a slow lumpy upper edge; bases of the planes behind dissolve into it. o: x0, x1, alpha,
 *  seed, drift (world units already applied by the caller), color. y = centre, h = half height. */
export function mist(g, y, h, o = {}) {
  const x0 = o.x0 ?? -2000, x1 = o.x1 ?? 2000, seed = o.seed || 0, P = [], n = 60;
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); P.push([x, y - h * (1 + .45 * vnoise(x / 260 + (o.drift || 0) / 260, seed))]); }
  for (let i = n; i >= 0; i--) { const x = lerp(x0, x1, i / n); P.push([x, y + h * (1 + .35 * vnoise(x / 310 + (o.drift || 0) / 310, seed + 3))]); }
  g.save(); const sc = pxScale(g); g.filter = `blur(${Math.max(4, h * sc * .45)}px)`; g.globalAlpha = o.alpha ?? .9; g.fillStyle = rgba(o.color || MIST); poly(g, P); g.fill(); g.restore();
}
let fibre = null, grainT = null;
function grainTile() {   // low + mid frequency blotches: where the pigment thins
  if (grainT) return grainT; const n = 64, s = mk(n, n), x = s.getContext("2d"), im = x.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const v = Math.max(0, Math.min(1, (hash(i, 77) + hash(i >> 1, 78)) - .7)); im.data[i * 4 + 3] = v * 255; }
  x.putImageData(im, 0, 0); const c = mk(384, 384), y = c.getContext("2d"); y.filter = "blur(3px)";
  for (const dx of [-384, 0, 384]) for (const dy of [-384, 0, 384]) y.drawImage(s, dx, dy, 384, 384);
  return (grainT = c);
}
function fibreTile() {
  if (fibre) return fibre; const c = mk(512, 512), p = c.getContext("2d");
  for (let i = 0; i < 2600; i++) { const x = hash(i, 1) * 512, y = hash(i, 2) * 512, l = 6 + hash(i, 3) * 38, a = (hash(i, 4) - .5) * .35, dark = hash(i, 5) < .55;
    p.strokeStyle = dark ? `rgba(120,100,70,${.025 + .04 * hash(i, 6)})` : `rgba(255,252,240,${.08 + .1 * hash(i, 6)})`; p.lineWidth = .4 + hash(i, 7) * .9;
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { p.beginPath(); p.moveTo(x + ox, y + oy); p.quadraticCurveTo(x + ox + l * .5, y + oy + a * 8, x + ox + l, y + oy + a * l * .3); p.stroke(); } }
  for (let i = 0; i < 9000; i++) { p.fillStyle = `rgba(110,90,60,${.04 * hash(i, 9)})`; p.fillRect(hash(i, 10) * 512, hash(i, 11) * 512, 1, 1); }
  return (fibre = c);
}
/** Paper: the colour, then the fibre fixed to the painting (cam = {tx, ty, s}: the painting's screen transform). o.over = true
 *  lays the fibre over finished ink at low alpha (the ink sits IN the paper). o.alpha, o.edge (warm edge yellowing 0..1). */
export function paper(g, W, H, cam = {}, o = {}) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = "none"; g.globalCompositeOperation = "source-over";
  if (!o.over) { g.globalAlpha = 1; g.fillStyle = rgba(o.color || PAPER); g.fillRect(0, 0, W, H); }
  const pat = g.createPattern(fibreTile(), "repeat"); pat.setTransform(new DOMMatrix([cam.s ?? 1, 0, 0, cam.s ?? 1, cam.tx ?? 0, cam.ty ?? 0]));
  g.globalAlpha = o.alpha ?? (o.over ? .25 : .8); g.fillStyle = pat; g.fillRect(0, 0, W, H);
  if (!o.over && (o.edge ?? .25) > 0) { const r = g.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, W * .72); r.addColorStop(0, "rgba(214,196,160,0)"); r.addColorStop(1, `rgba(206,186,146,${o.edge ?? .25})`); g.globalAlpha = 1; g.fillStyle = r; g.fillRect(0, 0, W, H); }
  g.restore();
}
/** The seal: vermilion paste pressed once. o.press 0..1 (a 4-frame press: slight overscale settling), seed, alpha, rot. */
export function seal(g, x, y, s, o = {}) {
  const m = sealMarks(o.seed || 0, s), k = clamp(o.press ?? 1), sc = lerp(1.08, 1, 1 - (1 - k) ** 3);
  wash(g, c => {
    c.translate(x, y); c.rotate(o.rot ?? -.03); c.scale(sc, sc); poly(c, m.edge); c.fill();
    c.globalCompositeOperation = "destination-out"; c.lineCap = "square"; c.lineJoin = "miter"; c.lineWidth = m.lw;
    for (const q of m.cuts) { poly(c, q, false); c.stroke(); }
    c.lineWidth = m.lw * .45; c.strokeRect(-m.frame, -m.frame, m.frame * 2, m.frame * 2);
    for (const [sx, sy, r] of m.specks) { c.globalAlpha = .6; c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill(); }
  }, { box: [x - s * 1.5, y - s * 1.5, x + s * 1.5, y + s * 1.5], color: VERMILION, alpha: (o.alpha ?? .92) * clamp(k * 3), bleed: 1.5, pool: .15, soft: .4, mode: "multiply" });
}

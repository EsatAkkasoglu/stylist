// 1-bit dither machine for code films: anchored ordered (Bayer), R2 stipple and halftone thresholds that stay put when the
// camera pans, error diffusion baked once per still plate, a value plan, a value check, hard light and cast shadows. Pure
// functions on typed arrays (no DOM at import), so parallel render workers and --resume frames match bit for bit.
/**
 * kit/motion/dither.js (one-bit-dither, any 1-bit / 2-colour screen or print look). Usage in a page:
 *
 *   import * as D from "./dither.js";
 *   // draw the scene in greyscale into canvas G (W x H) and a mode mask into canvas M (red = D.modeColour(mode))
 *   const w = W / ds, h = H / ds;
 *   const L = D.sampleDots(g.getImageData(0, 0, W, H).data, W, H, ds), Mo = D.sampleModes(m.getImageData(0, 0, W, H).data, W, H, ds);
 *   const bits = D.quantise(L, Mo, w, h, { mode: D.MODE.bayer, ax, ay, plan: D.PLAN5 });   // ax, ay = world origin in dots
 *   D.paint(bits, imageData.data, W, H, ds, D.PAL.glass);  out.putImageData(imageData, 0, 0);
 *
 * Stability rules (STYLE.md §2 "no crawling"): ordered patterns are anchored to the world (ax, ay = where the world origin
 * lands, in whole dots, so a pan moves the pattern with the set); camera moves snap to whole dots (`snap`); error diffusion
 * is NEVER run per frame on moving pictures (one changed pixel re-routes the error of everything after it, so the grain
 * boils): bake it once with `diffuse` for a still plate (a photo, a sky) and draw the baked bits like a sprite.
 */
export const MODE = { def: 0, bayer: 1, noise: 2, diffuse: 3, halftone: 4, hard: 5 };
export const modeColour = k => `rgb(${k * 40},0,0)`;   // paint mode k into the mask canvas with this colour
export const PAL = {   // STYLE.md §3: exactly two colours a frame; the night tint replaces "on", never a third colour
  glass: [[0x0B, 0x0B, 0x0C], [0xE9, 0xE6, 0xDC]], paper: [[0x16, 0x15, 0x14], [0xEF, 0xEB, 0xE1]], night: [[0x0B, 0x0B, 0x0C], [0x9B, 0xB7, 0xC7]] };
/** Value plan: the tones a 1-bit frame is designed in (solid off, 1/4, 1/2, 3/4, solid on). Snapping greys to it before the
 *  threshold turns gradients into a few clean, readable patterns instead of a field of mid-grey mush. */
export const PLAN5 = [0, 0.25, 0.5, 0.75, 1];

const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;

/** Bayer n x n threshold matrix (n a power of 2), values in (0, 1), row-major. */
export function bayer(n = 8) {
  let m = [0];
  for (let s = 1; s < n; s *= 2) { const k = new Array(4 * s * s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const v = 4 * m[y * s + x];
      k[y * 2 * s + x] = v; k[y * 2 * s + x + s] = v + 2; k[(y + s) * 2 * s + x] = v + 3; k[(y + s) * 2 * s + x + s] = v + 1; }
    m = k; }
  return Float32Array.from(m, v => (v + 0.5) / (n * n));
}
const B8 = bayer(8);
/** R2 low-discrepancy threshold (an even, blue-noise-like stipple without a texture file). */
export const r2 = (x, y) => { const a = x * 0.7548776662466927 + y * 0.5698402909980532; return a - Math.floor(a); };
// ponytail: R2 stands in for a void-and-cluster blue-noise tile; load a CC0 tile into `quantise({ noise })` if R2's faint diagonal shows

/** Snap a value to the nearest tone of a plan. */
export function posterise(v, plan = PLAN5) { let b = plan[0]; for (const p of plan) if (Math.abs(p - v) < Math.abs(b - v)) b = p; return b; }

/** Threshold for dot (x, y) in anchored dot coords. halftone: round dots on a 45 degree grid of `cell` dots. */
export function threshold(mode, x, y, o = {}) {
  if (mode === MODE.noise) return o.noise ? o.noise[((y & 63) << 6) | (x & 63)] : r2(x, y);
  if (mode === MODE.halftone) { const k = 2 * Math.PI * Math.SQRT1_2 / (o.cell || 4); return 0.5 + 0.25 * (Math.cos((x + y) * k) + Math.cos((x - y) * k)); }
  if (mode === MODE.hard) return 0.5;
  return B8[((y & 7) << 3) | (x & 7)];
}

/** Grey dots -> bits. L: luma 0..1 (w*h, one value per dot), M: mode per dot (0 = o.mode) or null.
 *  o: { mode = bayer, ax = 0, ay = 0 (pattern anchor in dots: where the world origin is), plan (value plan applied to
 *  bayer / noise dots, null = none), cell (halftone, dots), hx, hy (halftone anchor, dots), diffused: bits from `diffuse`
 *  used where M == diffuse (same w*h) }. Returns Uint8Array of 0/1. */
export function quantise(L, M, w, h, o = {}) {
  const out = new Uint8Array(w * h), dm = o.mode ?? MODE.bayer, ax = o.ax | 0, ay = o.ay | 0, plan = o.plan;
  const hx = o.hx ?? ax, hy = o.hy ?? ay;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; let md = M ? M[i] : 0; if (!md) md = dm;
    if (md === MODE.diffuse) { out[i] = o.diffused ? o.diffused[i] : L[i] > 0.5 ? 1 : 0; continue; }
    let v = L[i]; if (plan && (md === MODE.bayer || md === MODE.noise)) v = posterise(v, plan);
    const X = md === MODE.halftone ? x - hx : x - ax, Y = md === MODE.halftone ? y - hy : y - ay;
    out[i] = v > threshold(md, X, Y, o) ? 1 : 0;   // negative X, Y are fine: Bayer masks with &, R2 and halftone are periodic
  }
  return out;
}

/** Floyd-Steinberg error diffusion, serpentine. Run it ONCE for a still picture and keep the bits (see header).
 *  mask (optional, 1 = this material): error flows only between masked dots, so a twinkling star or a moving comet
 *  next to a diffused hand can never make the hand's grain boil. Unmasked dots come back 0. */
export function diffuse(L, w, h, mask) {
  const e = Float32Array.from(L), out = new Uint8Array(w * h), ok = j => !mask || mask[j];
  for (let y = 0; y < h; y++) { const r = y & 1, d = r ? -1 : 1;
    for (let k = 0; k < w; k++) { const x = r ? w - 1 - k : k, i = y * w + x; if (!ok(i)) continue;
      const o = e[i] > 0.5 ? 1 : 0, er = e[i] - o; out[i] = o;
      if (x + d >= 0 && x + d < w && ok(i + d)) e[i + d] += er * 7 / 16;
      if (y + 1 < h) { if (x - d >= 0 && x - d < w && ok(i + w - d)) e[i + w - d] += er * 3 / 16; if (ok(i + w)) e[i + w] += er * 5 / 16; if (x + d >= 0 && x + d < w && ok(i + w + d)) e[i + w + d] += er / 16; } } }
  return out;
}

/** Value check on a finished 1-bit frame: share of dots in solid black, solid white (all 8 neighbours equal) and in
 *  pattern. A readable frame is designed in big solid shapes with pattern for light: aim solid (black + white) >= 0.5. */
export function valueStats(bits, w, h) {
  let b = 0, wh = 0, n = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, v = bits[i]; n++;
    if (bits[i - 1] === v && bits[i + 1] === v && bits[i - w] === v && bits[i + w] === v && bits[i - w - 1] === v && bits[i - w + 1] === v && bits[i + w - 1] === v && bits[i + w + 1] === v) v ? wh++ : b++; }
  return { black: b / n, white: wh / n, pattern: 1 - (b + wh) / n };
}

/** Luma per dot from RGBA (the dot's top-left device pixel: integer dot sizes only, never resampled). */
export function sampleDots(rgba, W, H, ds) {
  const w = Math.ceil(W / ds), h = Math.ceil(H / ds), L = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = ((y * ds) * W + x * ds) * 4; L[y * w + x] = (rgba[p] * 0.299 + rgba[p + 1] * 0.587 + rgba[p + 2] * 0.114) / 255; }
  return L;
}
/** Mode per dot from a mask painted with modeColour (red channel / 40). */
export function sampleModes(rgba, W, H, ds) {
  const w = Math.ceil(W / ds), h = Math.ceil(H / ds), M = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) M[y * w + x] = Math.round(rgba[((y * ds) * W + x * ds) * 4] / 40);
  return M;
}
/** Bits -> device pixels, each dot an exact ds x ds square in one of the two palette colours. wipe: { x (px), pal } paints
 *  the part left of x with another palette (a mode/palette change as a vertical wipe, STYLE.md §5). */
export function paint(bits, rgba, W, H, ds, pal, wipe) {
  const w = Math.ceil(W / ds);
  for (let y = 0; y < H; y++) { const r = ((y / ds) | 0) * w; for (let x = 0; x < W; x++) {
    const on = bits[r + ((x / ds) | 0)], P = wipe && x < wipe.x ? wipe.pal : pal, c = P[on], p = (y * W + x) * 4;
    rgba[p] = c[0]; rgba[p + 1] = c[1]; rgba[p + 2] = c[2]; rgba[p + 3] = 255; } }
}

/** Whole-dot snap (camera offsets, line positions): sub-dot motion makes every edge flicker between two dots. */
export const snap = (x, ds = 2) => Math.round(x / ds) * ds;
/** Line weight that survives 1 bit: at least one dot, whole dots, never a hairline that dithers into a dotted line. */
export const lineW = (px, ds = 2) => Math.max(ds, Math.round(px / ds) * ds);

/** Cast shadow of a shape on a wall behind it from a point light (lx, ly) in front: the shadow is the shape scaled by k
 *  about the light's position (k = (light-to-wall) / (light-to-shape), > 1: the nearer the light, the bigger the shadow).
 *  Returns a canvas transform [a, b, c, d, e, f]: ctx.transform(...m) then draw the silhouette in the shadow tone. */
export const wallShadow = (lx, ly, k) => [k, 0, 0, k, lx * (1 - k), ly * (1 - k)];
/** Cast shadow on the floor of a figure standing on it (screen y down, feet on y = floorY) from a point light at (lx, ly)
 *  above the floor. A point at height hp above the floor lands s = hL / (hL - hp) times as far from the light's x
 *  (hL = the light's height), and `depth` lays it back along the floor: > 0 the light is in front (the shadow falls behind
 *  the figure, up the screen), < 0 the light is behind (the shadow comes toward the camera). The feet stay put (contact). */
export function floorShadow(pts, lx, ly, floorY, depth = 0.35) {
  const hL = Math.max(1, floorY - ly);
  return pts.map(([x, y]) => { const hp = clamp(floorY - y, 0, hL * 0.92), s = hL / (hL - hp);
    return [lx + (x - lx) * s, floorY - depth * hp * s]; });
}

/** The same floor shadow as one canvas transform (an affine fit, exact at the feet), to draw a whole silhouette path:
 *  ctx.transform(...floorShadowM(feetX, floorY, lx, ly, depth)) then fill the figure's path in the shadow tone. */
export function floorShadowM(fx, floorY, lx, ly, depth = 0.35) {
  const sh = (fx - lx) / Math.max(1, floorY - ly);   // x' = x + sh (floorY - y), y' = floorY - depth (floorY - y)
  return [1, 0, -sh, depth, sh * floorY, floorY * (1 - depth)];
}

/** Hard light on a volume (canvas): fill `path` with tones[0] (the shadow side), then each further tone inside a circle of
 *  radius radii[i] round (cx, cy) - the light's hot spot on a head, a ball, a shoulder. Radii shrink, tones brighten:
 *  a terminator arc plus one or two half-tone bands, which a value plan turns into solid, 1/2, 3/4 patterns. */
export function bands(ctx, path, cx, cy, radii, tones) {
  ctx.save(); ctx.clip(path); ctx.fillStyle = tones[0]; ctx.fill(path);
  radii.forEach((r, i) => { ctx.fillStyle = tones[i + 1]; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.fill(); });
  ctx.restore();
}

/** Hard light on a 2D shape (canvas): fill `path` with `dark`, then the part of it that is still inside after shifting the
 *  shape by -(dx, dy) gets `lit`. A shift of 2-4 px is a rim light; a shift near half the shape's width is a hard
 *  terminator (the lit half of a cylinder or a face) - one rule for both, so a figure reads in two tones. */
export function lightSide(ctx, path, dark, lit, dx, dy) {
  ctx.save(); ctx.clip(path); ctx.fillStyle = lit; ctx.fill(path); ctx.translate(-dx, -dy); ctx.fillStyle = dark; ctx.fill(path); ctx.restore();
}

/** Integer nearest-neighbour upscale of a 1-bit (or any pixel) canvas: k must be a whole number, smoothing off. */
export function scaleUp(ctx, src, k, x = 0, y = 0) {
  if (k !== Math.round(k) || k < 1) throw new Error(`scaleUp: k must be a whole number (got ${k})`);
  const s = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(src, x, y, src.width * k, src.height * k); ctx.imageSmoothingEnabled = s;
}

/** Twinkle: single dots toggle off for a beat, deterministic per (star i, time). rate ~ share of stars off at once. */
export const twinkleOff = (i, t, rate = 0.07, hz = 0.9) => { let h = Math.imul((i | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((Math.floor(t * hz + (i % 10)) | 0) + 0x632be5ab, 0xc2b2ae35);
  h ^= h >>> 13; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 16; return (h >>> 0) / 4294967296 < rate; };

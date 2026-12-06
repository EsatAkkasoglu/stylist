// 16-bit pixel art machine for code films: an indexed low-res frame, hue-shifted ramps, light and shadow as palette steps,
// selective outlines, projected cast shadows, autotile masks, a sprite figure method with walk and breath, genre UI windows.
// Pure functions on typed arrays (no DOM at import), so parallel render workers and --resume frames match bit for bit.
/**
 * kit/motion/pixel.js (pixel-rpg and any low-res pixel look). Usage in a page:
 *
 *   import * as P from "./pixel.js";               // copy pixel.js + dither.js into the film's web/
 *   const pal = P.palette(["#1a1c2c", ...]);        // every colour the film may use (<= 32 a scene)
 *   const DOWN = P.lut(pal, P.chains(RAMPS)), UP = P.lut(pal, P.chains(RAMPS), +1);   // ramps dark -> light
 *   // draw the scene into a 320x180 canvas with palette colours only (fillRect, drawImage of sprites), then:
 *   const buf = P.index(g.getImageData(0, 0, 320, 180).data, 320, 180, pal);
 *   P.shadeRegion(buf, 320, 180, DOWN, P.ellipse(cx, cy, rx, ry), { band: 2 });            // a shadow, dithered rim
 *   P.shadeMask(buf, 320, 180, DOWN, P.projectShadow(spr, sw, sh, x, y, 320, 180));        // a figure's cast shadow
 *   P.paint(buf, 320, 180, pal, out.data, 1280, 720, 4, 0, 0);   // integer upscale, nearest neighbour
 *
 * Method (guide "draw" §12 pixel-rpg): light and shadow are palette steps through ramps, never alpha; outlines are
 * selective (`selout`); dither only in the band where a light or shadow ends, on big static areas; whole pixels only.
 */
import { bayer } from "./dither.js";

const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const B4 = bayer(4);

// ---------- colour ----------
export const hex2rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const rgb2hex = ([r, g, b]) => "#" + [r, g, b].map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const luma = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
function rgb2hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1)), h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hsl2rgb([h, s, l]) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, k = Math.floor(((h % 360) + 360) % 360 / 60);
  const [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][k];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
const towards = (h, target, deg) => { let d = ((target - h + 540) % 360) - 180; return h + Math.sign(d) * Math.min(Math.abs(d), deg); };

/** A hue-shifted ramp of n colours, dark -> light, around a mid colour. Darker steps turn toward blue-violet (o.cool, 250°)
 *  and gain a little saturation; lighter steps turn toward warm yellow (o.warm, 55°) and lose some. Flat lightness ramps
 *  (the same hue, only darker) read as muddy; this is the hand-painted 16-bit habit. */
export function hueRamp(mid, n = 4, o = {}) {
  const [h, s, l] = rgb2hsl(hex2rgb(mid)), shift = o.shift ?? 12, step = o.step ?? 0.13, m = o.mid ?? Math.floor((n - 1) / 2), out = [];
  for (let i = 0; i < n; i++) {
    const k = i - m, hh = k < 0 ? towards(h, o.cool ?? 250, -k * shift) : towards(h, o.warm ?? 55, k * shift);
    const ss = clamp(s + (k < 0 ? -k * 0.06 : -k * 0.08), 0, 1), ll = clamp(l + k * step, 0.04, 0.97);
    out.push(rgb2hex(hsl2rgb([hh, ss, ll])));
  }
  return out;
}
/** Night as a palette swap: a table computed once, not a filter. Hue toward blue, darker, less saturated; colours listed in
 *  `keep` (lit windows, lamps, gold UI) stay as they are. */
export function nightShift(hex, o = {}) {
  if (o.keep && o.keep.includes(hex.toLowerCase())) return hex;
  const [h, s, l] = rgb2hsl(hex2rgb(hex));
  return rgb2hex(hsl2rgb([towards(h, o.hue ?? 235, o.turn ?? 40), s * (o.sat ?? 0.7), l * (o.dark ?? 0.55) + 0.03]));
}

// ---------- palette and the indexed frame (index 0 = transparent / empty) ----------
/** cols: hex list. Returns { rgb: [[r,g,b]] (rgb[0] unused), hex: [...], n, idx: Map(packed rgb -> index) }. */
export function palette(cols) {
  const hex = [null, ...cols.map(c => c.toLowerCase())], rgb = hex.map(c => c ? hex2rgb(c) : [0, 0, 0]), idx = new Map();
  for (let i = hex.length - 1; i >= 1; i--) idx.set((rgb[i][0] << 16) | (rgb[i][1] << 8) | rgb[i][2], i);   // first listed wins
  return { hex, rgb, n: hex.length, idx };
}
/** Nearest palette entry by squared RGB distance (fallback for a colour outside the palette). */
export function nearest(pal, r, g, b) {
  let bi = 1, bd = Infinity;
  for (let i = 1; i < pal.n; i++) { const c = pal.rgb[i], d = (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2; if (d < bd) { bd = d; bi = i; } }
  return bi;
}
/** RGBA (w*h*4) -> indices. Alpha < 128 = 0. Exact palette colours map directly; anything else snaps to the nearest. */
export function index(rgba, w, h, pal, out = new Uint8Array(w * h)) {
  const cache = new Map();
  for (let i = 0, n = w * h; i < n; i++) {
    const a = rgba[i * 4 + 3]; if (a < 128) { out[i] = 0; continue; }
    const k = (rgba[i * 4] << 16) | (rgba[i * 4 + 1] << 8) | rgba[i * 4 + 2];
    let v = pal.idx.get(k); if (v === undefined) { v = cache.get(k); if (v === undefined) { v = nearest(pal, rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]); cache.set(k, v); } }
    out[i] = v;
  }
  return out;
}
/** Indices -> RGBA at an integer scale s, offset (ox, oy) in output pixels. Index 0 is left untouched. */
export function paint(buf, w, h, pal, out, W, H, s = 1, ox = 0, oy = 0) {
  s = Math.max(1, s | 0);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = buf[y * w + x]; if (!v) continue; const c = pal.rgb[v];
    for (let j = 0; j < s; j++) { const Y = oy + y * s + j; if (Y < 0 || Y >= H) continue;
      for (let i = 0; i < s; i++) { const X = ox + x * s + i; if (X < 0 || X >= W) continue; const o = (Y * W + X) * 4; out[o] = c[0]; out[o + 1] = c[1]; out[o + 2] = c[2]; out[o + 3] = 255; } }
  }
  return out;
}
/** Ramps as lists of hex, dark -> light, into neighbour pairs for `lut`. */
export const chains = ramps => ramps.flatMap(r => r.slice(1).map((c, i) => [r[i + 1], r[i]]));
/** A step table: lut[i] = the index one step darker (dir -1, default) or lighter (+1) along its ramp; pairs are
 *  [lighter, darker] hex (from `chains`) or any explicit [from, to] map with dir 0 (e.g. "warm lamp light":
 *  [["#566c86", "#a7703f"], ...]). Colours with no entry map to themselves, so a step never leaves the palette. */
export function lut(pal, pairs, dir = -1) {
  const t = new Uint8Array(pal.n).map((_, i) => i), id = h => pal.idx.get(parseInt(h.slice(1), 16));
  for (const [a, b] of pairs) { const [from, to] = dir > 0 ? [b, a] : [a, b], fi = id(from), ti = id(to); if (fi && ti && t[fi] === fi) t[fi] = ti; }
  return t;
}
/** Apply a step table n times. */
export const lutPow = (t, n) => { let o = t; for (let k = 1; k < n; k++) o = o.map(v => t[v]); return o; };

// ---------- light and shadow as palette steps ----------
/** Coverage functions: f(x, y) -> 1 inside, 0 outside, a fraction in the rim band of width `band` px. */
export const ellipse = (cx, cy, rx, ry, band = 2) => (x, y) => {
  const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = Math.sqrt(dx * dx + dy * dy), r = Math.min(rx, ry);
  return clamp((1 - d) * r / Math.max(band, 1e-6));
};
/** A convex polygon [[x, y], ...] (clockwise or not) with a rim band. */
export const polygon = (pts, band = 2) => (x, y) => {
  let inside = Infinity; const px = x + 0.5, py = y + 0.5, n = pts.length;
  let sgn = 0; for (let i = 0; i < n; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n]; sgn += (bx - ax) * (by + ay); }
  const s = sgn > 0 ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], ex = bx - ax, ey = by - ay, L = Math.hypot(ex, ey) || 1;
    inside = Math.min(inside, s * ((px - ax) * ey - (py - ay) * ex) / L);
  }
  return clamp(inside / Math.max(band, 1e-6));
};
/** Step every pixel under coverage c(x, y) through table t. Full coverage steps; in the rim band (0 < c < 1) an ordered
 *  4x4 Bayer anchored to (ax, ay) decides, so a light pool or a shadow ends in a short dither, not a hard ring.
 *  o.band 0 = hard edge. o.only(i) -> bool limits it to some indices (e.g. ground, not the sky). */
export function shadeRegion(buf, w, h, t, c, o = {}) {
  const x0 = Math.max(0, o.x0 | 0), y0 = Math.max(0, o.y0 | 0), x1 = Math.min(w, o.x1 ?? w), y1 = Math.min(h, o.y1 ?? h), ax = o.ax | 0, ay = o.ay | 0, hard = o.band === 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = y * w + x, v = buf[i]; if (!v || (o.only && !o.only(v))) continue;
    const k = c(x, y); if (k <= 0) continue;
    if (k >= 1 || (!hard && k > B4[(((y + ay) & 3) << 2) | ((x + ax) & 3)])) buf[i] = t[v];
    else if (hard && k >= 0.5) buf[i] = t[v];
  }
  return buf;
}
/** Step every pixel where mask[i] is set (a mask from `projectShadow`). */
export function shadeMask(buf, w, h, t, mask, only) {
  for (let i = 0; i < w * h; i++) if (mask[i] && buf[i] && (!only || only(buf[i]))) buf[i] = t[buf[i]];
  return buf;
}
/** A figure's shadow on the ground: each opaque sprite pixel at height hgt above its feet row lands at
 *  (x + hgt * sx, feet + hgt * sy). Top-down 3/4 with a top-left sun: sx 0.5, sy 0.3 (down-right, short); side view:
 *  sx 0.6, sy -0.25 (it lies back on the floor). Returns a w*h mask (OR it into `into` to merge casters, so overlaps
 *  never double-darken). spr: indices (0 = clear) sw x sh drawn at (x, y); feet = the sprite row of the soles (default last). */
export function projectShadow(spr, sw, sh, x, y, w, h, o = {}, into = new Uint8Array(w * h)) {
  const sx = o.sx ?? 0.5, sy = o.sy ?? 0.3, feet = o.feet ?? sh - 1, flip = o.flip;
  for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) {
    if (!spr[j * sw + (flip ? sw - 1 - i : i)]) continue;
    const hgt = feet - j; if (hgt < 0) continue;
    const X = Math.round(x + i + hgt * sx), Y = Math.round(y + feet + hgt * sy);
    if (X >= 0 && X < w && Y >= 0 && Y < h) { into[Y * w + X] = 1; if (sy > 0 && Y + 1 < h && hgt * sy % 1 > 0.5) into[(Y + 1) * w + X] = 1; }
  }
  return into;
}
/** Contact shadow under the feet: two steps in the core, one in the rim. Returns { core, rim } coverage fns. */
export const contact = (cx, cy, rx, ry = Math.max(1, rx * 0.35)) => ({ core: ellipse(cx, cy, rx * 0.7, ry * 0.7, 0.01), rim: ellipse(cx, cy, rx, ry, 0.01) });

// ---------- sprites (indices; any index space: the caller's palette or its own role table) ----------
/** Selective outline. Every clear pixel 4-touching the sprite becomes a darker step of the colour it touches (`down`
 *  applied twice), but on the lit side (the clear pixel lies toward the light, o.light = [-1, -1] = top-left) only one
 *  step, so the silhouette reads light-to-dark like the fill. o.never: index that must not appear (pure black).
 *  Returns a new Uint8Array. */
export function selout(b, w, h, down, o = {}) {
  const [lx, ly] = o.light || [-1, -1], out = b.slice(), d2 = i => down[down[i]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (b[y * w + x]) continue;
    let src = 0, lit = false;
    for (const [a, c] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {   // the neighbour below/right first: the shadow side wins ties
      const xx = x + a, yy = y + c; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
      const v = b[yy * w + xx]; if (!v) continue;
      if (!src) { src = v; lit = a * lx + c * ly < 0; }   // the sprite pixel lies away from the light => this edge faces it
    }
    if (src) { let v = lit ? down[src] : d2(src); if (o.never && v === o.never) v = down[src] === o.never ? src : down[src]; out[y * w + x] = v; }
  }
  return out;
}
/** Shaded ellipse into a sprite: ramp [dark, mid, light, highlight?], light from the top left. The rim facing away from
 *  the light gets the dark step, the centre the mid, a crescent toward the light the light step. dither (0..0.15): an
 *  ordered dither band where two steps meet; only for big static shapes (a portrait, a close-up boulder), never 16 px sprites. */
export function blob(b, w, h, cx, cy, rx, ry, ramp, keep, dither = 0) {
  rx = Math.max(0.6, rx); ry = Math.max(0.6, ry);
  for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, e = dx * dx + dy * dy;
    if (e > 1 || (keep && !keep(x, y))) continue;
    const v = dx * 0.55 + dy * 0.8 + (dither ? (B4[((y & 3) << 2) | (x & 3)] - 0.5) * 2 * dither : 0);   // dither: a band of +-dither around each step
    let c = v > 0.38 ? ramp[0] : v < -0.5 ? (ramp[2] ?? ramp[1]) : ramp[1];
    if (ramp[3] !== undefined && v < -0.78 && e < 0.75) c = ramp[3];
    b[y * w + x] = c;
  }
}
export const flipX = (b, w, h) => { const o = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[y * w + x] = b[y * w + w - 1 - x]; return o; };

/** Walk and idle timing. 4-frame walk at `fps` drawing rate (8 = STYLE §5): 0 contact, 1 pass (body up 1 px), 2 contact
 *  (other foot), 3 pass. Breath: chest and head up 1 px for half of every `period` frames; the feet never move. */
export const walkFrame = (f, fps = 30, rate = 8) => Math.floor(f * rate / fps) % 4;
export const walkLift = k => (k & 1) ? 1 : 0;
export const breath = (f, period = 48, phase = 0) => Math.floor((f + phase) / (period / 2)) % 2;

/** The figure method: a 2-2.5 head chibi on a 16x24 grid (or ~32x32 with spec.big: true), drawn from a spec, never a stored character.
 *  spec: { skin: [d, m, l], hair: [d, m, l], top: [d, m, l], bottom: [d, m], shoe: d, eye, style: 'short'|'long'|'bun'|'hood'|'cap'|'bald',
 *          apron?: [d, m] }   (indices in the caller's space; `down` table for the outline)
 *  pose: { dir: 'down'|'up'|'left'|'right', walk: -1|0..3, breath: 0|1, arm: 'swing'|'up' (cheer, front views) }
 *  Proportions (16x24): head 10-11 px (top 0-10), torso 7 (11-17), legs 5 (18-22), soles on row 23; eyes 2 px tall at
 *  row 6-7 with a 1 px gap of skin between them and the hair; 1 px catch light when there is room (big). Light top-left.
 *  Returns { b, w, h, feet } with a selective outline already applied. */
export function figure(spec, pose = {}, down) {
  const big = !!spec.big, w = big ? 32 : 18, h = big ? 34 : 26, b = new Uint8Array(w * h), S = big ? 1.4 : 1;
  const dir = pose.dir || "down", wk = pose.walk ?? -1, lift = wk >= 0 ? walkLift(wk) : 0, br = pose.breath ? 1 : 0;
  const cx = (w / 2) | 0, sole = h - 2, R = (x, y, ww, hh, c) => { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) { const X = Math.round(x + i), Y = Math.round(y + j); if (X >= 0 && Y >= 0 && X < w && Y < h) b[Y * w + X] = c; } };
  const side = dir === "left" || dir === "right", back = dir === "up";
  // legs: contact frames spread the feet, pass frames bring them together and lift the body 1 px
  const legH = Math.round(5 * S), legW = Math.round(2 * S), hipY = sole - legH + 1 - lift;
  if (side) {
    const spread = wk === 0 || wk === 2 ? Math.round(2 * S) : wk > 0 ? 1 : 0, s = wk === 2 || wk === 3 ? -1 : 1, ua = wk === 1 ? 1 : 0, ub = wk === 3 ? 1 : 0;   // pass: the swinging foot is up 1 px
    R(cx - 1 - spread * s, hipY, legW, sole - hipY + 1 - ua, spec.bottom[0]); R(cx - 1 + spread * s, hipY, legW, sole - hipY + 1 - ub, spec.bottom[1]);
    R(cx - 1 - spread * s, sole - ua, legW + 1, 1, spec.shoe); R(cx - 1 + spread * s, sole - ub, legW + 1, 1, spec.shoe);
  } else {
    const l = wk === 0 ? 1 : 0, r = wk === 2 ? 1 : 0, gx = Math.round(2 * S);
    R(cx - gx - legW + 1, hipY, legW, sole - hipY + 1 - l, spec.bottom[1]); R(cx + gx - 1, hipY, legW, sole - hipY + 1 - r, spec.bottom[0]);
    R(cx - gx - legW + 1, sole - l, legW, 1, spec.shoe); R(cx + gx - 1, sole - r, legW, 1, spec.shoe);
  }
  // torso: a trapezoid, darker on the right (away from the light); breath lifts the shoulders, not the hips
  const tTop = hipY - Math.round(7 * S) - br, tw = Math.round(4 * S);
  for (let y = tTop; y <= hipY; y++) { const k = (y - tTop) / Math.max(1, hipY - tTop), hw = Math.round(tw - 1 + k * 1.2);
    for (let x = cx - hw; x <= cx + hw - 1; x++) b[y * w + x] = x >= cx + hw - 2 ? spec.top[0] : x <= cx - hw + (side ? 0 : 1) && y < hipY - 1 ? spec.top[2] : spec.top[1]; }
  if (spec.apron && !back) R(cx - tw + 2, tTop + 3, tw * 2 - 4, hipY - tTop - 2, spec.apron[1]);
  // arms: swing opposite to the legs on side views; a 1 px skin hand
  const armY = tTop + 1, sw = wk === 0 ? 1 : wk === 2 ? -1 : 0, arm = pose.arm || "swing";
  if (side) { const ax = cx + (dir === "right" ? -1 : 0) + sw * Math.round(2 * S); R(ax, armY, legW, Math.round(5 * S), spec.top[0]); R(ax, armY + Math.round(5 * S), legW, 1, spec.skin[1]); }
  else {
    const up = arm === "up" ? -Math.round(6 * S) : 0, la = wk === 1 ? 1 : 0, ra = wk === 3 ? 1 : 0;   // pass: one arm swings forward (reads 1 px lower)
    R(cx - tw - 1, armY + up + la, legW, Math.round(5 * S), spec.top[1]); R(cx + tw - 1, armY + up + ra, legW, Math.round(5 * S), spec.top[0]);
    R(cx - tw - 1, armY + up + la + (up ? -1 : Math.round(5 * S)), legW, 1, spec.skin[1]); R(cx + tw - 1, armY + up + ra + (up ? -1 : Math.round(5 * S)), legW, 1, spec.skin[1]);
  }
  // head: an ellipse a little wider than tall, shaded top-left; face window on front/side views
  const hr = 5 * S, hcx = cx + (side ? (dir === "right" ? 0.5 : -0.5) : 0) , hcy = tTop - hr + 1;
  blob(b, w, h, hcx, hcy, hr + 0.4, hr, spec.skin);
  const hair = spec.hair, st = spec.style || "short", fwd = dir === "right" ? 1 : dir === "left" ? -1 : 0;
  // hair is a cap over the skull, not a helmet: on front views it stops at the brow (hcy - 0.5) except two side locks; on
  // side views it covers the back half of the head; the face window stays skin so the eyes read
  const capKeep = (x, y) => back || (side ? (x - hcx) * fwd < -0.5 || y < hcy - 0.5 : y < hcy - 0.5 + (Math.abs(x + 0.5 - hcx) > hr - 1.2 ? 3 : 0));
  if (st !== "bald") {
    const hood = st === "hood", long = st === "long" || hood;
    blob(b, w, h, hcx, hcy - 0.6, hr + (hood ? 1.2 : 0.7), hr + (hood ? 0.8 : 0.4), hair, capKeep);
    if (long) for (let y = Math.round(hcy); y < Math.round(hcy + hr + 3); y++) for (const sx of side ? [-fwd] : [-1, 1]) {   // locks / hood drape to the shoulders
      const x0 = Math.round(hcx + sx * (hr + 0.2)) - (sx < 0 ? 1 : 0); R(x0, y, 2, 1, sx > 0 ? hair[0] : hair[1]); }
    if (st === "bun") blob(b, w, h, hcx - fwd * (hr - 1), hcy - hr - 0.5, 2.2 * S, 2 * S, hair);
    if (st === "cap") R(hcx - hr + (fwd < 0 ? -2 : 0), Math.round(hcy - 1), Math.round(hr * 2 + (side ? 2 : 1)), 1, hair[0]);
  }
  if (!back) {
    const ey = Math.round(hcy + 0.3 * S), e = spec.eye, eh = big ? 3 : 2;
    const eyes = side ? [Math.round(hcx + fwd * 2.5 * S - (fwd < 0 ? 1 : 0))] : [Math.round(hcx - 2.5 * S), Math.round(hcx + 1.5 * S)];
    for (const ex of eyes) { R(ex, ey, big ? 2 : 1, eh, e); if (big) b[ey * w + ex] = spec.skin[2] ?? spec.skin[1]; }
  }
  const o = selout(b, w, h, down, { never: pose.never });
  return { b: o, w, h, feet: sole };
}

// ---------- tiles ----------
/** Deterministic variation for tile (x, y): 0..1. Pick a tile variant with Math.floor(hash2(x, y) * n). */
export const hash2 = (x, y, seed = 0) => { let n = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/** Autotile neighbour mask (N 1, E 2, S 4, W 8) of grid cell (x, y): which sides touch the same terrain. 16 cases cover
 *  every edge/corner/end; draw the edge pixels of a terrain only on the sides whose bit is 0. */
export function mask4(grid, w, h, x, y, same = (a, b) => a === b) {
  const v = grid[y * w + x], at = (i, j) => i >= 0 && j >= 0 && i < w && j < h ? same(grid[j * w + i], v) : true;
  return (at(x, y - 1) ? 1 : 0) | (at(x + 1, y) ? 2 : 0) | (at(x, y + 1) ? 4 : 0) | (at(x - 1, y) ? 8 : 0);
}
/** A jagged, hand-placed-looking terrain edge: offset in whole px (0..amp) along coordinate t, steps of 2-4 px. */
export const jag = (t, seed = 0, amp = 2) => Math.floor(hash2(Math.floor(t / (2 + Math.floor(hash2(seed, 7) * 3))), seed) * (amp + 1));

// ---------- genre UI (original design: banded window, 2 px light border, rounded corners) on an indexed buffer ----------
/** Draw a menu window into buf (indices). k = open amount 0..1 (opens from a horizontal line, STYLE §4: 6 frames).
 *  c = { ink, bord, bord2, bands: [top .. bottom] } indices. Returns the inner rect when fully open, else null. */
export function windowBox(buf, W, H, x, y, w, h, k, c) {
  if (k <= 0) return null;
  const hh = Math.max(4, Math.round(h * Math.min(1, k))), yy = y + Math.floor((h - hh) / 2);
  const R = (a, b, ww, hh2, v) => { for (let j = b; j < b + hh2; j++) for (let i = a; i < a + ww; i++) if (i >= 0 && j >= 0 && i < W && j < H) buf[j * W + i] = v; };
  R(x + 2, yy - 1, w - 4, hh + 2, c.ink); R(x - 1, yy + 2, w + 2, hh - 4, c.ink); R(x, yy + 1, w, hh - 2, c.ink);
  R(x + 2, yy, w - 4, hh, c.bord); R(x, yy + 2, w, hh - 4, c.bord); R(x + 1, yy + 1, w - 2, hh - 2, c.bord);
  R(x + 2, yy + 1, w - 4, hh - 2, c.bord2); R(x + 1, yy + 2, w - 2, hh - 4, c.bord2);
  const n = c.bands.length, ih = hh - 4;
  for (let i = 0; i < n; i++) { const a = yy + 2 + Math.floor(ih * i / n), b = yy + 2 + Math.floor(ih * (i + 1) / n); R(x + 2, a, w - 4, b - a, c.bands[i]); }
  for (let i = 1; i < n; i++) { const a = yy + 2 + Math.floor(ih * i / n); for (let xx = x + 2 + (i & 1); xx < x + w - 2; xx += 2) R(xx, a, 1, 1, c.bands[i - 1]); }   // dithered seam
  return k >= 1 ? { x: x + 3, y: yy + 3, w: w - 6, h: hh - 6 } : null;
}
/** Blit a 0/1 text mask (from the page's thresholded font raster) into buf with colour v, optional 1 px drop shadow s. */
export function blitMask(buf, W, H, m, mw, mh, x, y, v, s) {
  for (let pass = s ? 0 : 1; pass < 2; pass++) { const d = pass ? 0 : 1, c = pass ? v : s;
    for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) if (m[j * mw + i]) { const X = x + i + d, Y = y + j + d; if (X >= 0 && Y >= 0 && X < W && Y < H) buf[Y * W + X] = c; } }
}
/** RGBA alpha -> 0/1 mask (threshold, so fonts never anti-alias into extra colours). */
export const alphaMask = (rgba, w, h, cut = 120) => { const m = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) m[i] = rgba[i * 4 + 3] >= cut ? 1 : 0; return m; };
/** Characters typed by time t (30 cps, STYLE §4) after t0 (+ the 0.2 s window open). */
export const typed = (s, t, t0, cps = 30, open = 0.2) => s.slice(0, clamp(Math.floor((t - t0 - open) * cps), 0, s.length));
/** Window open amount: opens over `d` s at t0, closes over d at t1. */
export const openK = (t, t0, t1, d = 0.2) => t1 !== undefined && t >= t1 ? 1 - clamp((t - t1) / d) : clamp((t - t0) / d);
/** Damage number offset at frame age f: rise 8 px over 10 frames, bounce once, hold (STYLE §4). */
export const popY = f => f < 10 ? -Math.floor(f * 0.8) || 0 : f < 13 ? -8 + Math.floor(f - 10) : f < 16 ? -5 - Math.floor(f - 13) : -7;

// ---------- transitions and effects on an indexed buffer ----------
export const mosaicSize = k => [1, 2, 4, 8, 16, 16][clamp(Math.floor(k * 5.99), 0, 5)];
/** Mosaic in place: every b x b block takes its centre pixel (STYLE §2: 1, 2, 4, 8, 16). */
export function mosaic(buf, w, h, b) {
  b = Math.floor(b); if (b <= 1) return buf; const src = buf.slice();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const sx = Math.min(w - 1, x - x % b + (b >> 1)), sy = Math.min(h - 1, y - y % b + (b >> 1)); buf[y * w + x] = src[sy * w + sx]; }
  return buf;
}
/** Palette cycling: the colour shown for slot k of a cycle list at tick n (rotate entries, never the pixels). */
export const cycle = (list, k, n) => list[((k + n) % list.length + list.length) % list.length];

// ---------- checks ----------
/** Distinct non-zero indices in use. */
export const colourCount = buf => { const s = new Set(); for (const v of buf) if (v) s.add(v); return s.size; };
/** Orphan pixels: a pixel whose 8 neighbours are all a different colour (pixel noise; sprites should have none on flat
 *  areas, a catch light or a star is a deliberate exception). */
export function orphans(buf, w, h) {
  let n = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const v = buf[y * w + x]; if (!v) continue; let same = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ((i || j) && buf[(y + j) * w + x + i] === v) same++;
    if (!same) n++; }
  return n;
}
/** True when the RGBA frame is made of uniform s x s blocks from (ox, oy): one pixel size, nothing scaled by another factor. */
export function blocksUniform(rgba, W, H, s, ox = 0, oy = 0) {
  for (let y = oy; y + s <= H; y += s) for (let x = ox; x + s <= W; x += s) { const o = (y * W + x) * 4;
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const p = ((y + j) * W + x + i) * 4;
      if (rgba[p] !== rgba[o] || rgba[p + 1] !== rgba[o + 1] || rgba[p + 2] !== rgba[o + 2]) return false; } }
  return true;
}

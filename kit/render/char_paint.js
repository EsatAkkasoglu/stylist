// Style painter for 3D-posed characters: posed geometry (kit blender/pose_dump.py) -> fields (zone, light, depth, bone) -> a style (cel, pixel).
/**
 * kit/render/char_paint.js — dependency-free ES module (Node or browser), deterministic: same input, same pixels. For 3D and
 * pixel-from-3D character styles only; 2D character styles (cel, cartoon, storybook) draw with kit motion/cel_char.js.
 * The 3D body is the ground truth for volume, weights, foreshortening and the back view; this module only decides how it is
 * drawn. Adapted from the owner's robinson-crusoe painter (char/painter.js, CONTRACT §4, §10, §13-16) and hd2d-roman (px.js):
 *   - light = half-Lambert on a FIXED camera-space key, per vertex, from (1-k)·N + k·V (V = volume normal: skull sphere, torso
 *     capsule, limb segment; k per zone). Faces k = 1: one clean shadow shape, never the realistic mesh's blotches.
 *   - tones from FIXED global thresholds (never normalised per frame or per tile), so a shadow edge does not crawl.
 *   - tone islands under a minimum area merge into their surroundings; a 3x3 mode filter cleans band edges.
 *   - lines: silhouette, occlusion (a neighbour nearer by > dz), garment/zone boundaries, and finger separation (same mesh,
 *     different finger bone, depth step): the hand reads as fingers, not a mitten, and not a spoon.
 *   - optional cast shadows from the same key (shadow map): under the bangs, under the chin, arm on body.
 *   const posed = CP.load(JSON.parse(fs.readFileSync("stand.posed.json")));
 *   const F = CP.raster(posed, { az: 30, el: 5, ppm: 600, ss: 3, vol: { skin: .3, hair: .6 } });   // ppm = output px per metre
 *   const img = CP.paint(F, CP.CEL({ palette, line: "#2A1E24" }));   CP.face(F, img, posed, { expr: "joy" }, style);
 *   const out = CP.downsample(img, F.W, F.H, F.ss);  fs.writeFileSync("a.png", CP.png(out.data, out.w, out.h));
 * Views: az 0 = camera in front (face), 90 = the character's left profile, 180 = back; el = camera elevation (degrees).
 * Coordinates: glTF (Y up, the character faces +Z, its left is +X), metres.
 */
const zlib = typeof process !== "undefined" && process.versions?.node ? (await import("node:zlib")).default : null;   // png() only; the rest runs in a browser

const D2R = Math.PI / 180;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nrm = a => mul(a, 1 / (Math.hypot(...a) || 1));
export const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));

function dec(s, T) { const b = Buffer.from(s, "base64"); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }
/** posed.json (pose_dump.py) -> typed arrays */
export function load(J) {
  return { ...J, meshes: J.meshes.map(m => ({ part: m.part, color: m.color, pos: dec(m.pos, Float32Array), nrm: dec(m.nrm, Float32Array),
    vol: dec(m.vol, Float32Array), bone: dec(m.bone, Uint8Array), tri: dec(m.tri, Uint32Array) })) };
}

/** orthographic camera: r = screen right, u = screen up, c = toward the camera */
export function camera(az = 0, el = 0) {
  const c = [Math.sin(az * D2R) * Math.cos(el * D2R), Math.sin(el * D2R), Math.cos(az * D2R) * Math.cos(el * D2R)];
  const r = nrm(crs([0, 1, 0], c)), u = crs(c, r); return { r, u, c };
}
// fixed camera-space key light (crusoe CONTRACT §4): upper left, toward the camera
export const KEY = [-.45, .6, .66];

/**
 * Rasterise posed geometry into fields at (ppm·ss) px per metre. o: { az, el, ppm, ss, vol: {part: k}, volBone: {bone: k} (overrides,
 *   e.g. head: 1 = a sphere-lit face), key, pad (m), frame:
 * {x0, y0, W, H} (reuse another view's frame), shadow: true (cast-shadow flag per pixel) }
 * Returns { W, H, ss, ppm, parts, zone Int16 (-1 empty), L Float32, depth Float32 (m, smaller = nearer), bone Uint8, mesh Int16,
 *   lit Uint8 (0 = in a cast shadow), proj(p) -> [x, y, depth] in field pixels, cam, x0, y0 }
 */
export function raster(P, o = {}) {
  const ss = o.ss || 3, S = (o.ppm || 400) * ss, cam = camera(o.az || 0, o.el || 0), volK = o.vol || {};
  const K = nrm(add(add(mul(cam.r, (o.key || KEY)[0]), mul(cam.u, (o.key || KEY)[1])), mul(cam.c, (o.key || KEY)[2])));
  const parts = [...new Set(P.meshes.map(m => m.part))];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const m of P.meshes) for (const ti of m.tri) {   // frame from the drawn triangles only (a cropped mesh keeps its vertices)
    const i = 3 * ti, p = [m.pos[i], m.pos[i + 1], m.pos[i + 2]], x = dot(p, cam.r), y = -dot(p, cam.u);
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const pad = o.pad ?? .03;
  let fr = o.frame || { x0: x0 - pad, y0: y0 - pad, W: Math.ceil((x1 - x0 + 2 * pad) * S), H: Math.ceil((y1 - y0 + 2 * pad) * S) };
  const { W, H } = fr, N = W * H;
  const F = { W, H, ss, ppm: o.ppm || 400, S, parts, bones: P.bones || [], cam, key: K, x0: fr.x0, y0: fr.y0, frame: fr,
    zone: new Int16Array(N).fill(-1), L: new Float32Array(N), depth: new Float32Array(N).fill(Infinity), bone: new Uint8Array(N),
    mesh: new Int16Array(N).fill(-1), lit: new Uint8Array(N).fill(1) };
  F.proj = p => [(dot(p, cam.r) - fr.x0) * S, (-dot(p, cam.u) - fr.y0) * S, -dot(p, cam.c)];
  P.meshes.forEach((m, mi) => {
    const n = m.pos.length / 3, X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n), Lv = new Float32Array(n);
    const k = volK[m.part] ?? 0;
    for (let i = 0; i < n; i++) {
      const p = [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], q = F.proj(p); X[i] = q[0]; Y[i] = q[1]; Z[i] = q[2];
      let N0 = [m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]]; const V = [m.vol[3 * i], m.vol[3 * i + 1], m.vol[3 * i + 2]];
      if (dot(N0, V) < -.2) N0 = mul(N0, -1);   // a shell wound inward (cards, open garments): the volume normal says which side is out
      const kk = (o.volBone && o.volBone[P.bones[m.bone[i]]]) ?? k;
      Lv[i] = .5 + .5 * dot(nrm(add(mul(N0, 1 - kk), mul(V, kk))), K);
    }
    const zi = parts.indexOf(m.part);
    for (let t = 0; t < m.tri.length; t += 3) {
      const a = m.tri[t], b = m.tri[t + 1], c = m.tri[t + 2];
      const area = (X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a]); if (Math.abs(area) < 1e-9) continue;
      const gx = Math.max(0, Math.floor(Math.min(X[a], X[b], X[c]))), gx1 = Math.min(W - 1, Math.ceil(Math.max(X[a], X[b], X[c])));
      const gy = Math.max(0, Math.floor(Math.min(Y[a], Y[b], Y[c]))), gy1 = Math.min(H - 1, Math.ceil(Math.max(Y[a], Y[b], Y[c])));
      for (let y = gy; y <= gy1; y++) for (let x = gx; x <= gx1; x++) {
        const px = x + .5, py = y + .5;
        const w0 = ((X[b] - px) * (Y[c] - py) - (X[c] - px) * (Y[b] - py)) / area, w1 = ((X[c] - px) * (Y[a] - py) - (X[a] - px) * (Y[c] - py)) / area, w2 = 1 - w0 - w1;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const z = w0 * Z[a] + w1 * Z[b] + w2 * Z[c], j = y * W + x; if (z >= F.depth[j]) continue;
        const l = w0 * Lv[a] + w1 * Lv[b] + w2 * Lv[c];
        F.depth[j] = z; F.zone[j] = zi; F.mesh[j] = mi; F.L[j] = l;
        F.bone[j] = m.bone[w0 >= w1 && w0 >= w2 ? a : w1 >= w2 ? b : c];
      }
    }
  });
  if (o.shadow) castShadows(P, F, o);
  return F;
}

/** a shadow map from the key light: pixels whose surface point is behind another surface (seen from the light) get lit = 0 */
function castShadows(P, F, o) {
  const Kd = F.key, up = Math.abs(Kd[1]) < .9 ? [0, 1, 0] : [1, 0, 0], r = nrm(crs(up, Kd)), u = crs(Kd, r);
  const res = (o.shadowPpm || 500), bias0 = o.shadowBias ?? .012;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const m of P.meshes) for (let i = 0; i < m.pos.length; i += 3) { const p = [m.pos[i], m.pos[i + 1], m.pos[i + 2]];
    const x = dot(p, r), y = dot(p, u); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const W = Math.ceil((x1 - x0) * res) + 2, H = Math.ceil((y1 - y0) * res) + 2, D = new Float32Array(W * H).fill(-Infinity);
  for (const m of P.meshes) {
    if ((o.noCast || []).includes(m.part)) continue;
    const n = m.pos.length / 3, X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n);
    for (let i = 0; i < n; i++) { const p = [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]]; X[i] = (dot(p, r) - x0) * res; Y[i] = (dot(p, u) - y0) * res; Z[i] = dot(p, Kd); }
    for (let t = 0; t < m.tri.length; t += 3) {
      const a = m.tri[t], b = m.tri[t + 1], c = m.tri[t + 2], area = (X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a]); if (Math.abs(area) < 1e-9) continue;
      for (let y = Math.max(0, Math.floor(Math.min(Y[a], Y[b], Y[c]))); y <= Math.min(H - 1, Math.ceil(Math.max(Y[a], Y[b], Y[c]))); y++)
        for (let x = Math.max(0, Math.floor(Math.min(X[a], X[b], X[c]))); x <= Math.min(W - 1, Math.ceil(Math.max(X[a], X[b], X[c]))); x++) {
          const w0 = ((X[b] - x - .5) * (Y[c] - y - .5) - (X[c] - x - .5) * (Y[b] - y - .5)) / area, w1 = ((X[c] - x - .5) * (Y[a] - y - .5) - (X[a] - x - .5) * (Y[c] - y - .5)) / area, w2 = 1 - w0 - w1;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue; const z = w0 * Z[a] + w1 * Z[b] + w2 * Z[c], j = y * W + x; if (z > D[j]) D[j] = z; }
    }
  }
  const { cam } = F;
  for (let y = 0; y < F.H; y++) for (let x = 0; x < F.W; x++) {
    const j = y * F.W + x; if (F.zone[j] < 0) continue;
    const wx = (x + .5) / F.S + F.x0, wy = -((y + .5) / F.S + F.y0), d = -F.depth[j];
    const p = add(add(mul(cam.r, wx), mul(cam.u, wy)), mul(cam.c, d));
    const sx = Math.floor((dot(p, r) - x0) * res), sy = Math.floor((dot(p, u) - y0) * res); let occ = false;
    const bias = (o.shadowBiasPart || {})[F.parts[F.zone[j]]] ?? bias0;   // skin on skin needs a bigger step (lips, nose: no blotches)
    for (let dy = -1; dy <= 1 && !occ; dy++) for (let dx = -1; dx <= 1; dx++) {   // 3x3 min: soft acne guard
      const X = sx + dx, Y = sy + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; if (D[Y * W + X] > dot(p, Kd) + bias) { occ = dx === 0 && dy === 0 ? true : occ; }
    }
    if (occ) F.lit[j] = 0;
  }
}

/**
 * Cel style (80s cel anime: one base + one hard shadow tone, thin brown line). palette: { part: [base, shade, hi?] } hex.
 * th: shadow threshold on the light (fixed, global), hiTh: highlight threshold (only parts with a 3rd colour),
 * line: colour, lw: outline width (output px), lwIn: inner line width, dz: occlusion depth step (m), dzFinger (m),
 * noLine: [["skin", "skin"], ...] zone pairs drawn without a line, minIsland: smallest tone island (output px²), dzPart: {part: dz}
 * (e.g. hair: .008 draws a line where one clump lies over another), shadowTh: {part: th}.
 */
export const CEL = (o = {}) => ({ kind: "cel", th: .5, hiTh: .9, line: "#2A1E24", lw: 2.2, lwIn: 1.5, minLine: 3, dz: .035, dzFinger: .006, minIsland: 18,
  noLine: [], shadowTh: {}, dzPart: {}, ...o });

/** fields -> RGBA (field resolution). Tone per pixel: 0 shade, 1 base, 2 highlight. */
export function paint(F, st) {
  const { W, H, ss } = F, N = W * H, tone = new Int8Array(N).fill(-1);
  for (let j = 0; j < N; j++) {
    const z = F.zone[j]; if (z < 0) continue; const part = F.parts[z], th = st.shadowTh[part] ?? st.th, pal = st.palette[part] || [];
    let t = F.L[j] < th || !F.lit[j] ? 0 : 1; if (t === 1 && pal[2] && F.L[j] > (st.hiTh[part] ?? st.hiTh)) t = 2; tone[j] = t;
  }
  modeFilter(F, tone, 2); mergeIslands(F, tone, (st.minIsland || 0) * ss * ss);
  F.tone = tone;
  const img = new Uint8ClampedArray(N * 4), cache = {};
  const col = (part, t) => cache[part + t] ||= hex((st.palette[part] || [])[t] || (st.palette[part] || [])[1] || (st.palette[part] || [])[0] || "#FF00FF");
  for (let j = 0; j < N; j++) { const z = F.zone[j]; if (z < 0) continue; const c = col(F.parts[z], tone[j]); img.set(c, 4 * j); img[4 * j + 3] = 255; }
  const L = lines(F, st);
  const lc = hex(st.line);
  for (let j = 0; j < N; j++) if (L[j]) { img.set(lc, 4 * j); img[4 * j + 3] = 255; }
  return img;
}

function modeFilter(F, tone, passes) {
  const { W, H } = F; const r = Math.max(1, F.ss >> 1);
  for (let p = 0; p < passes; p++) {
    const src = tone.slice();
    for (let y = r; y < H - r; y++) for (let x = r; x < W - r; x++) {
      const j = y * W + x, z = F.zone[j]; if (z < 0) continue; const cnt = [0, 0, 0]; let n = 0;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const k = j + dy * W + dx; if (F.zone[k] === z && F.mesh[k] === F.mesh[j]) { cnt[src[k]]++; n++; } }
      const best = cnt.indexOf(Math.max(...cnt)); if (best !== src[j] && cnt[best] > n * .6) tone[j] = best;
    }
  }
}

function mergeIslands(F, tone, minA) {
  if (!minA) return; const { W, H } = F, seen = new Int32Array(W * H).fill(-1), st = [];
  for (let s = 0; s < W * H; s++) {
    if (F.zone[s] < 0 || seen[s] >= 0) continue; const z = F.zone[s], t = tone[s], comp = []; st.push(s); seen[s] = s;
    while (st.length) { const j = st.pop(); comp.push(j); const x = j % W;
      for (const k of [j - 1, j + 1, j - W, j + W]) { if (k < 0 || k >= W * H || (k === j - 1 && x === 0) || (k === j + 1 && x === W - 1)) continue;
        if (seen[k] < 0 && F.zone[k] === z && tone[k] === t) { seen[k] = s; st.push(k); } } }
    if (comp.length >= minA) continue;
    const cnt = {}; for (const j of comp) for (const k of [j - 1, j + 1, j - W, j + W]) if (k >= 0 && k < W * H && F.zone[k] === z && tone[k] !== t) cnt[tone[k]] = (cnt[tone[k]] || 0) + 1;
    const best = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]; if (best) for (const j of comp) tone[j] = +best[0];
  }
}

const FINGER = /^(thumb|index|middle|ring|pinky)_0\d_[lr]$/;
/** line mask: silhouette (wide), occlusion, zone boundaries, finger separation (narrow) */
export function lines(F, st) {
  const { W, H, ss } = F, N = W * H, outer = new Uint8Array(N), inner = new Uint8Array(N);
  const noLine = new Set((st.noLine || []).map(([a, b]) => a + "|" + b).concat((st.noLine || []).map(([a, b]) => b + "|" + a)));
  const bones = F.bones || [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const j = y * W + x, z = F.zone[j];
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const X = x + dx, Y = y + dy; if (X >= W || Y >= H) continue; const k = Y * W + X, z2 = F.zone[k];
      if ((z < 0) !== (z2 < 0)) { outer[j] = outer[k] = 1; continue; }
      if (z < 0) continue;
      const far = F.depth[j] > F.depth[k] ? j : k, dd = Math.abs(F.depth[j] - F.depth[k]);
      if (dd > (st.dzPart[F.parts[F.zone[far]]] ?? st.dz)) { inner[far] = 1; continue; }
      if (z !== z2) { if (!noLine.has(F.parts[z] + "|" + F.parts[z2])) inner[far] = 1; continue; }
      if (F.mesh[j] !== F.mesh[k]) { if (dd > (st.dzPart[F.parts[z]] ?? st.dz) * .25) inner[far] = 1; continue; }
      const bj = bones[F.bone[j]] || "", bk = bones[F.bone[k]] || "";
      if (bj !== bk && FINGER.test(bj) && FINGER.test(bk) && bj.split("_")[0] !== bk.split("_")[0] && dd > st.dzFinger) inner[far] = 1;
    }
  }
  dropSpecks(inner, W, H, (st.minLine ?? 3) * ss);   // a contour shorter than minLine output px is noise (a tiny depth step), not a line
  const out = new Uint8Array(N);
  dilate(outer, out, W, H, st.lw * ss / 2); dilate(inner, out, W, H, st.lwIn * ss / 2);
  return out;
}
function dropSpecks(M, W, H, minN) {
  const seen = new Uint8Array(W * H), st = [];
  for (let s = 0; s < W * H; s++) {
    if (!M[s] || seen[s]) continue; const comp = []; st.push(s); seen[s] = 1;
    while (st.length) { const j = st.pop(); comp.push(j); const x = j % W, y = (j - x) / W;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy, k = Y * W + X;
        if (X >= 0 && Y >= 0 && X < W && Y < H && M[k] && !seen[k]) { seen[k] = 1; st.push(k); } } }
    if (comp.length < minN) for (const j of comp) M[j] = 0;
  }
}
function dilate(src, dst, W, H, r) {
  const R = Math.max(0, r - .5), ri = Math.ceil(R), off = [];
  for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) if (dx * dx + dy * dy <= R * R + .25) off.push([dx, dy]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (src[y * W + x]) for (const [dx, dy] of off) {
    const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H) dst[Y * W + X] = 1; }
}

/** box filter ss x ss -> output resolution (anti-aliased lines and edges) */
export function downsample(img, W, H, ss) {
  const w = Math.floor(W / ss), h = Math.floor(H / ss), out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let dy = 0; dy < ss; dy++) for (let dx = 0; dx < ss; dx++) { const j = 4 * ((y * ss + dy) * W + x * ss + dx), al = img[j + 3]; r += img[j] * al; g += img[j + 1] * al; b += img[j + 2] * al; a += al; }
    const o = 4 * (y * w + x); if (a) { out[o] = r / a; out[o + 1] = g / a; out[o + 2] = b / a; out[o + 3] = a / (ss * ss); }
  }
  return { data: out, w, h };
}

// ———————————————— drawing on the field image (faces, props, marks) ————————————————
/** fill polygon pts ([x, y] field px) with colour; mask(j) -> bool limits where it paints (e.g. only on the face skin) */
export function fillPoly(img, W, H, pts, color, mask = null) {
  const c = typeof color === "string" ? hex(color) : color; if (pts.length < 3) return;
  const y0 = Math.max(0, Math.floor(Math.min(...pts.map(p => p[1])))), y1 = Math.min(H - 1, Math.ceil(Math.max(...pts.map(p => p[1]))));
  for (let y = y0; y <= y1; y++) {
    const yc = y + .5, xs = [];
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] <= yc) !== (b[1] <= yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); }
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil(xs[i] - .5)); x <= Math.min(W - 1, Math.floor(xs[i + 1] - .5)); x++) {
      const j = y * W + x; if (mask && !mask(j)) continue; img.set(c, 4 * j); img[4 * j + 3] = 255; }
  }
}
/** stroke an open polyline with width w (field px), round joins; widths may be an array (taper) */
export function strokePoly(img, W, H, pts, color, w, mask = null) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], wa = (Array.isArray(w) ? w[i] : w) / 2, wb = (Array.isArray(w) ? w[i + 1] : w) / 2;
    const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, n = [-d[1] / l, d[0] / l];
    fillPoly(img, W, H, [[a[0] + n[0] * wa, a[1] + n[1] * wa], [b[0] + n[0] * wb, b[1] + n[1] * wb], [b[0] - n[0] * wb, b[1] - n[1] * wb], [a[0] - n[0] * wa, a[1] - n[1] * wa]], color, mask);
    fillPoly(img, W, H, ellipse([b[0], b[1]], wb, wb), color, mask);
  }
  const w0 = (Array.isArray(w) ? w[0] : w) / 2; fillPoly(img, W, H, ellipse(pts[0], w0, w0), color, mask);
}
export const ellipse = (c, rx, ry, rot = 0, n = 24) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
  return [c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) + y * Math.cos(rot)]; });

// ———————————————— anime face on the 3D head ————————————————
/**
 * Draws eyes, brows, nose and mouth as flat cel shapes wrapped on the head (a sphere through the eye surface), projected with the
 * view, painted only on the head's own skin pixels (so bangs, the headband and hands cover them) and hidden when turned away.
 * posed.landmarks: eyeL, eyeR, mouth (posed), headY (up axis of the head bone). f: { expr: "neutral" | "worried" | "joy" | {..},
 * look: [x, y] }. sizes in metres on the face (eye width default 0.42 of the eye spacing ... see FACE).
 */
export const FACE = { eyeW: .018, eyeH: .032, eyeOut: .012, curve: 1.6, iris: .78, browUp: .012, mouthDown: .05, noseDown: .026, sep: 1.05 };
export const EXPR = {
  neutral: { open: 1, brow: [0, 0], mouth: "line", smile: 0 },
  worried: { open: 1.05, brow: [.002, 1.1], mouth: "small", smile: -.8, look: [-.15, .05] },
  joy: { open: 0, brow: [.004, -.1], mouth: "open", smile: 1, blush: true },
};
export function face(F, img, P, f = {}, st = {}) {
  const lm = P.landmarks, E = { ...EXPR.neutral, ...(typeof f.expr === "object" ? f.expr : EXPR[f.expr || "neutral"]) }, G = { ...FACE, ...(st.face || {}) };
  const line = st.line || "#2A1E24", pal = st.eyes || { white: "#FFFDF6", iris: "#4B2F6E", irisDark: "#22163A", hi: "#FFFFFF", mouth: "#7A2F3A", tongue: "#D9727A", blush: "#E98C8C", skinShade: "#C98F8A" };
  const HC = P.head.c, eL = lm.eyeL, eR = lm.eyeR, left = nrm(sub(eL, eR)), up0 = nrm(lm.headY), fwd = nrm(crs(left, up0)), up = crs(fwd, left);
  const mid = mul(add(eL, eR), .5), surf = add(mid, mul(fwd, G.eyeOut)), R = Math.hypot(...sub(surf, HC));
  const skinZ = F.parts.indexOf(st.skinPart || "skin"), headB = (F.bones || []).indexOf("head");
  const onFace = (j) => F.zone[j] === skinZ && (headB < 0 || F.bone[j] === headB || (F.bones[F.bone[j]] || "").startsWith("neck"));
  // anime convention: brows read through the fringe (drawn over the head's own hair, never over a hand or a prop)
  const hairZ = new Set((st.browOver || ["hair"]).map(p => F.parts.indexOf(p)));
  const onBrow = (j) => onFace(j) || (hairZ.has(F.zone[j]) && F.bone[j] === headB);
  // a point on the face given (u along the character's left, v up) metres from the eye-line centre: on a gently curved shell
  // (radius curve·R, flatter than the skull, like a drawn face), so 3/4 views foreshorten and the far eye turns away
  const Rf = R * G.curve, bend = (u, v) => Math.sqrt(Math.max(1e-6, Rf * Rf - u * u - v * v));
  const at = (u, v) => add(add(add(surf, mul(left, u)), mul(up, v)), mul(fwd, bend(u, v) - Rf));
  const nAt = (u, v) => nrm(add(add(mul(fwd, bend(u, v)), mul(left, u)), mul(up, v)));
  // visible: turned toward the camera and painted only on the head's own skin (bangs, hands and the far cheek cover it)
  const vis = (u, v) => { if (dot(nAt(u, v), F.cam.c) < .1) return false;
    const q = F.proj(at(u, v)), x = Math.floor(q[0]), y = Math.floor(q[1]); if (x < 0 || y < 0 || x >= F.W || y >= F.H) return false; return onFace(y * F.W + x); };
  const pr = pts => pts.map(([u, v]) => F.proj(at(u, v)));
  const S = F.S, lw = (st.lwFace || 1.6) * F.ss;
  const eyeSep = Math.hypot(...sub(eL, eR)) * .5 * G.sep;
  for (const sd of [1, -1]) {   // 1 = the character's left eye
    const cx = sd * eyeSep, w = G.eyeW, h = G.eyeH * (E.open < .2 ? 1 : E.open), look = f.look || E.look || [0, 0];
    if (!vis(cx, 0)) continue;
    const U = (x, y) => [cx + sd * x * w, y];   // x: -1 inner corner .. 1 outer corner
    if (E.open < .2) {   // happy closed arc
      strokePoly(img, F.W, F.H, pr(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return U(-0.85 + 1.8 * t, h * (-.1 + .4 * Math.sin(Math.PI * t))); })), line, lw * 1.8, onFace);
    } else {
      // 80s cel eye: a tall almond, the upper lid a heavy arc peaking a little inside the centre, the outer corner higher
      const top = Array.from({ length: 13 }, (_, i) => { const t = i / 12, x = -1 + 2 * t; return U(x, h * (-.05 + .15 * t + .58 * Math.sin(Math.PI * Math.pow(t, .85)))); });
      const bot = Array.from({ length: 11 }, (_, i) => { const t = 1 - i / 10, x = -1 + 2 * t; return U(x, h * (-.05 + .15 * t - .5 * Math.sin(Math.PI * Math.pow(t, 1.1)))); });
      fillPoly(img, F.W, F.H, pr([...top, ...bot]), pal.white, onFace);
      const ic = U(.05 + look[0] * .25, h * .04 + look[1] * h * .3), irisPts = ellipse(ic, w * G.iris * .55, h * .5);
      const shape = pr([...top, ...bot]); const inEye = poly => (j) => onFace(j) && pip(shape, (j % F.W) + .5, Math.floor(j / F.W) + .5);
      fillPoly(img, F.W, F.H, pr(irisPts), pal.iris, inEye());
      fillPoly(img, F.W, F.H, pr(ellipse([ic[0], ic[1] + h * .12], w * G.iris * .5, h * .3)), pal.irisDark, inEye());
      fillPoly(img, F.W, F.H, pr(ellipse([ic[0], ic[1] - h * .02], w * .16, h * .2)), "#140C22", inEye());
      fillPoly(img, F.W, F.H, pr(ellipse([ic[0] + sd * w * .18, ic[1] + h * .2], w * .15, h * .13)), pal.hi, inEye());
      fillPoly(img, F.W, F.H, pr(ellipse([ic[0] - sd * w * .14, ic[1] - h * .22], w * .06, h * .06)), pal.hi, inEye());
      const wl = top.map((_, i) => lw * (.9 + 1.9 * Math.sin(Math.PI * Math.min(1, (i + 1) / 12))));
      strokePoly(img, F.W, F.H, pr(top), line, wl, onFace);
      strokePoly(img, F.W, F.H, pr([U(.96, h * .12), U(1.18, h * .22)]), line, lw * 1.4, onFace);   // outer lash flick
      strokePoly(img, F.W, F.H, pr(bot.slice(2, 7)), line, lw * .7, onFace);
    }
    const [br, tilt] = E.brow, by = G.browUp + br;
    strokePoly(img, F.W, F.H, pr(Array.from({ length: 7 }, (_, i) => { const t = i / 6; return U(-0.85 + 1.9 * t, h * .6 + by + .004 * Math.sin(Math.PI * t) + tilt * .012 * (1 - t) - .002 * t); })), line, Array.from({ length: 7 }, (_, i) => lw * (1.1 - .5 * i / 6)), onBrow);
    if (E.blush) for (let k = 0; k < 3; k++) strokePoly(img, F.W, F.H, pr([U(.05 + k * .3, -h * .8), U(-.1 + k * .3, -h * 1.15)]), pal.blush, lw * .9, onFace);
  }
  if (vis(0, -G.noseDown)) {   // nose: a small shadow tick on the far side from the key
    const s = dot(F.key, left) > 0 ? -1 : 1;
    strokePoly(img, F.W, F.H, pr([[s * .002, -G.noseDown + .006], [s * .005, -G.noseDown], [0, -G.noseDown - .002]]), st.noseCol || "#B07870", lw * .9, onFace);
  }
  const my = -G.mouthDown, sm = E.smile * .004;
  if (vis(0, my)) {
    if (E.mouth === "open") {
      const o = Array.from({ length: 12 }, (_, i) => { const t = i / 11, a = Math.PI * t; return [-.012 * Math.cos(a), my + .002 - .012 * Math.sin(a)]; });
      fillPoly(img, F.W, F.H, pr([[-.013, my + .003], ...o, [.013, my + .003]]), pal.mouth, onFace);
      fillPoly(img, F.W, F.H, pr(ellipse([0, my - .007], .006, .0035)), pal.tongue, onFace);
      strokePoly(img, F.W, F.H, pr([[-.013, my + .003], ...o, [.013, my + .003], [-.013, my + .003]]), line, lw * .9, onFace);
    } else if (E.mouth === "small") strokePoly(img, F.W, F.H, pr([[-.006, my + sm], [-.002, my + .001], [.002, my + .001], [.006, my + sm]]), line, lw * .9, onFace);
    else strokePoly(img, F.W, F.H, pr([[-.008, my + sm], [0, my], [.008, my + sm]]), line, lw * .9, onFace);
  }
}
function pip(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j];
  if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }

// ———————————————— PNG (zlib from Node) ————————————————
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = b => { let c = ~0; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (~c) >>> 0; };
/** RGBA -> PNG bytes (Buffer; Node only) */
export function png(rgba, w, h) {
  if (!zlib) throw new Error("png() needs Node (node:zlib); in a browser draw the RGBA into an ImageData");
  const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", hd), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

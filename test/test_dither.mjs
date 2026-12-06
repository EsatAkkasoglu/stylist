// Kit JS: dither.js (anchored 1-bit thresholds, baked error diffusion, value plan, cast shadows).  node test/test_dither.mjs
import assert from "node:assert/strict";
import * as D from "../kit/motion/dither.js";

const w = 96, h = 64;
const scene = (ox = 0, oy = 0, obj = null) => { const L = new Float32Array(w * h);   // a lit wall gradient with a dark block; world shifted by (ox, oy) dots
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x - ox, Y = y - oy;
    L[y * w + x] = 0.15 + 0.7 * ((X & 127) / 127) * (0.6 + 0.4 * Math.sin(Y * 0.07)) * (X >= 30 && X < 50 && Y >= 20 && Y < 40 ? 0.2 : 1); }
  if (obj) for (let y = obj[1]; y < obj[1] + 6; y++) for (let x = obj[0]; x < obj[0] + 6; x++) L[y * w + x] = 0.95;
  return L; };

// 1. Bayer matrix: a permutation of n*n levels, mean 0.5
const b = D.bayer(8); assert.equal(new Set(b).size, 64); assert.ok(Math.abs(b.reduce((a, v) => a + v) / 64 - 0.5) < 1e-6);
assert.deepEqual(Array.from(D.bayer(2)).map(v => v * 4 - 0.5), [0, 2, 3, 1]);

// 2. two values only, every mode
for (const mode of [D.MODE.bayer, D.MODE.noise, D.MODE.halftone, D.MODE.hard]) {
  const bits = D.quantise(scene(), null, w, h, { mode, cell: 4 }); assert.ok(bits.every(v => v === 0 || v === 1), `mode ${mode}: 1 bit`); }

// 3. no crawl: a whole-dot pan with the anchor moved by the same dots gives the same bitmap, shifted (ordered, stipple, halftone)
for (const mode of [D.MODE.bayer, D.MODE.noise, D.MODE.halftone]) {
  const A = D.quantise(scene(0, 0), null, w, h, { mode, cell: 4, plan: D.PLAN5 }), dx = 7, dy = 3;
  const B = D.quantise(scene(dx, dy), null, w, h, { mode, cell: 4, ax: dx, ay: dy, plan: D.PLAN5 });
  let same = 0, n = 0; for (let y = dy; y < h; y++) for (let x = dx; x < w; x++) { n++; same += A[(y - dy) * w + x - dx] === B[y * w + x]; }
  assert.equal(same, n, `mode ${mode}: anchored pan is identical`);
  const C = D.quantise(scene(dx, dy), null, w, h, { mode, cell: 4, plan: D.PLAN5 });   // screen-anchored = the dots crawl
  let same2 = 0; for (let y = dy; y < h; y++) for (let x = dx; x < w; x++) same2 += A[(y - dy) * w + x - dx] === C[y * w + x];
  if (mode !== D.MODE.hard) assert.ok(same2 < n, `mode ${mode}: the unanchored pattern does move against the set`);
}

// 4. locality: a moving object only flips dots under it (ordered); error diffusion re-routes far away (why it is baked once)
{ const A = D.quantise(scene(0, 0, [60, 10]), null, w, h), B = D.quantise(scene(0, 0, [62, 10]), null, w, h);
  for (let i = 0; i < w * h; i++) if (A[i] !== B[i]) { const x = i % w, y = (i / w) | 0; assert.ok(x >= 60 && x < 68 && y >= 10 && y < 16, `ordered flip outside the object at ${x},${y}`); }
  const F = D.diffuse(scene(0, 0, [60, 10]), w, h), G = D.diffuse(scene(0, 0, [62, 10]), w, h);
  let far = 0; for (let i = 0; i < w * h; i++) if (F[i] !== G[i] && ((i / w) | 0) > 20) far++;
  assert.ok(far > 20, `error diffusion boils far from a moving object (${far} dots), so never run it per frame`); }

// 4b. mask: a changing neighbour outside the mask never changes the masked dots
{ const mask = new Uint8Array(w * h).map((_, i) => (i % w) < 40 ? 1 : 0), A = scene(0, 0, [60, 10]), B = scene(0, 0, [62, 10]);
  const F = D.diffuse(A, w, h, mask), G = D.diffuse(B, w, h, mask); assert.deepEqual(F, G, "masked diffusion is local to its material"); }
// 4c. halftone keeps its phase on both sides of the anchor (no seam through the anchor dot)
{ const L = new Float32Array(w * h).fill(0.5), hx = 37, hy = 29, bits = D.quantise(L, null, w, h, { mode: D.MODE.halftone, cell: 6, hx, hy });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const mx = 2 * hx - x; if (mx >= 0 && mx < w) assert.equal(bits[y * w + x], bits[y * w + mx], `halftone mirror at ${x},${y}`); } }
// 5. error diffusion keeps the mean tone
{ const L = scene(), bits = D.diffuse(L, w, h), m0 = L.reduce((a, v) => a + v) / L.length, m1 = bits.reduce((a, v) => a + v) / bits.length;
  assert.ok(Math.abs(m0 - m1) < 0.02, `mean ${m0} vs ${m1}`); }

// 6. value plan and value check: a plan-snapped gradient has more solid area than a raw one; a flat field is all solid
assert.equal(D.posterise(0.6), 0.5); assert.equal(D.posterise(0.9), 1); assert.equal(D.posterise(0.1), 0);
{ const dim = new Float32Array(w * h).map((_, i) => 0.06 + 0.06 * ((i % w) / w));   // a dim wall: raw Bayer sprinkles stray dots, the plan keeps it solid
  const raw = D.valueStats(D.quantise(dim, null, w, h), w, h), planned = D.valueStats(D.quantise(dim, null, w, h, { plan: D.PLAN5 }), w, h);
  assert.ok(raw.pattern > 0.5 && planned.black === 1, `plan: near-black is solid (raw pattern ${raw.pattern}, planned black ${planned.black})`);
  const flat = D.valueStats(new Uint8Array(w * h), w, h); assert.equal(flat.black, 1); assert.equal(flat.pattern, 0);
  const half = D.valueStats(D.quantise(new Float32Array(w * h).fill(0.5), null, w, h), w, h); assert.ok(half.pattern > 0.99, "50 % grey is all pattern"); }

// 7. sampling and paint: dot grid, exact two palette colours, ds x ds squares
{ const W = 8, H = 4, ds = 2, rgba = new Uint8ClampedArray(W * H * 4); for (let i = 0; i < W * H; i++) { const x = i % W; rgba[i * 4] = rgba[i * 4 + 1] = rgba[i * 4 + 2] = x < 4 ? 0 : 255; }
  const L = D.sampleDots(rgba, W, H, ds); assert.deepEqual(Array.from(L), [0, 0, 1, 1, 0, 0, 1, 1]);
  const out = new Uint8ClampedArray(W * H * 4); D.paint(D.quantise(L, null, 4, 2, { mode: D.MODE.hard }), out, W, H, ds, D.PAL.glass);
  const cols = new Set(); for (let i = 0; i < W * H; i++) cols.add(out.slice(i * 4, i * 4 + 3).join()); assert.equal(cols.size, 2);
  assert.equal(out[0], 0x0B); assert.equal(out[(W - 1) * 4], 0xE9);
  const M = D.sampleModes(Uint8ClampedArray.from({ length: W * H * 4 }, (_, i) => i % 4 ? 0 : 5 * 40), W, H, ds); assert.ok(M.every(v => v === D.MODE.hard)); }

// 8. snapping and line weight
assert.equal(D.snap(5.1, 2), 6); assert.equal(D.snap(-3.2, 3), -3); assert.equal(D.lineW(0.6, 2), 2); assert.equal(D.lineW(5, 2), 6);

// 9. cast shadows: the wall shadow is a homothety about the light; the floor shadow keeps the feet and grows with height
{ const [a, , , d, e, f] = D.wallShadow(100, 50, 1.5), map = ([x, y]) => [a * x + e, d * y + f];
  assert.deepEqual(map([100, 50]), [100, 50], "light position fixed"); assert.deepEqual(map([120, 50]), [130, 50], "1.5x farther from the light");
  const sh = D.floorShadow([[200, 400], [200, 300], [200, 250]], 100, 100, 400, 0.3);
  assert.deepEqual(sh[0], [200, 400], "feet stay in contact");
  assert.ok(sh[1][0] > 200 && sh[2][0] > sh[1][0], "higher points land farther from the light");
  assert.ok(sh[1][1] < 400 && sh[2][1] < sh[1][1], "light in front: the shadow lies back up the floor");
  assert.ok(D.floorShadow([[200, 300]], 100, 100, 400, -0.3)[0][1] > 400, "light behind: the shadow comes toward the camera");
  const [A, B, C, Dd, E, F] = D.floorShadowM(200, 400, 100, 100, 0.3), aff = ([x, y]) => [A * x + C * y + E, B * x + Dd * y + F];
  assert.deepEqual(aff([200, 400]), [200, 400], "matrix: feet in contact");
  const ex = D.floorShadow([[200, 370]], 100, 100, 400, 0.3)[0], ap = aff([200, 370]); assert.ok(Math.hypot(ap[0] - ex[0], ap[1] - ex[1]) < 3, "matrix fits the exact shadow near the feet"); }

// 10. twinkle: deterministic, a few off at once
{ let off = 0; for (let i = 0; i < 1000; i++) off += D.twinkleOff(i, 3.3); assert.ok(off > 30 && off < 120, `${off}`); assert.equal(D.twinkleOff(5, 1.1), D.twinkleOff(5, 1.1)); }

console.log("dither.js ok");

// Kit JS: pixel.js (indexed frame, hue-shifted ramps, palette-step light and shadow, sel-out, figure method, autotile, UI).
// node test/test_pixel.mjs
import assert from "node:assert/strict";
import * as P from "../kit/motion/pixel.js";

const RAMPS = [["#1a1c2c", "#333c57", "#566c86", "#94b0c2", "#f4f4f4"], ["#5d275d", "#b13e53", "#ef7d57", "#ffcd75"],
  ["#6b4a2b", "#a7703f", "#d9a066"], ["#8a4f3e", "#c98a5e", "#f2c49b"], ["#257179", "#38b764", "#a7f070"]];
const pal = P.palette(RAMPS.flat()), DOWN = P.lut(pal, P.chains(RAMPS)), UP = P.lut(pal, P.chains(RAMPS), +1);
const I = h => pal.idx.get(parseInt(h.slice(1), 16)), inPal = buf => buf.every(v => v >= 0 && v < pal.n);

// 1. hue-shifted ramp: luma rises dark -> light, the dark end turns cool (bluer), the light end warm (yellower)
{ const r = P.hueRamp("#38b764", 5), L = r.map(h => P.luma(P.hex2rgb(h)));
  for (let i = 1; i < L.length; i++) assert.ok(L[i] > L[i - 1], `ramp luma rises at ${i}: ${r}`);
  const [d, m, l] = [r[0], r[2], r[4]].map(P.hex2rgb);
  assert.ok(d[2] / (d[1] + 1) > m[2] / (m[1] + 1), "dark step leans blue"); assert.ok(l[0] / (l[2] + 1) > m[0] / (m[2] + 1), "light step leans warm");
  const n = P.nightShift("#38b764"), k = P.hex2rgb(n); assert.ok(P.luma(k) < P.luma(P.hex2rgb("#38b764")), "night is darker");
  assert.equal(P.nightShift("#ffcd75", { keep: ["#ffcd75"] }), "#ffcd75", "lit windows keep their colour"); }

// 2. step tables stay in the palette, walk each ramp, and the ends clamp
assert.equal(DOWN[I("#94b0c2")], I("#566c86")); assert.equal(UP[I("#566c86")], I("#94b0c2"));
assert.equal(DOWN[I("#1a1c2c")], I("#1a1c2c"), "darkest clamps"); assert.equal(UP[I("#f4f4f4")], I("#f4f4f4"), "lightest clamps");
assert.equal(P.lutPow(DOWN, 2)[I("#f4f4f4")], I("#566c86"));

// 3. index/paint round trip at an integer scale: exact colours, uniform 4x4 blocks
const w = 40, h = 24, buf = new Uint8Array(w * h);
for (let i = 0; i < w * h; i++) buf[i] = 1 + (((i % w) >> 2) + ((i / w) >> 2)) % (pal.n - 1);
{ const out = new Uint8ClampedArray(w * 4 * h * 4 * 4); P.paint(buf, w, h, pal, out, w * 4, h * 4, 4);
  assert.ok(P.blocksUniform(out, w * 4, h * 4, 4), "one pixel size"); const back = P.index(
    Uint8ClampedArray.from({ length: w * h * 4 }, (_, k) => out[((((k >> 2) / w | 0) * 4) * w * 4 + ((k >> 2) % w) * 4) * 4 + (k & 3)]), w, h, pal);
  assert.deepEqual(back, buf, "index(paint(buf)) == buf");
  out[(1 * w * 4 + 1) * 4] ^= 8; assert.ok(!P.blocksUniform(out, w * 4, h * 4, 4), "a stray sub-pixel is caught"); }
{ const off = P.index(new Uint8ClampedArray([250, 250, 250, 255, 0, 0, 0, 0]), 2, 1, pal); assert.deepEqual([...off], [I("#f4f4f4"), 0], "nearest + clear"); }

// 4. shadow as palette steps: full inside, untouched outside, dither only in the rim band, never leaves the palette
{ const g = new Uint8Array(64 * 64).fill(I("#94b0c2")), c = P.ellipse(32, 32, 20, 12, 3);
  P.shadeRegion(g, 64, 64, DOWN, c, { band: 3 }); assert.ok(inPal(g));
  let mixed = 0;
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const k = c(x, y), v = g[y * 64 + x];
    if (k >= 1) assert.equal(v, I("#566c86"), "core is one step down"); else if (k <= 0) assert.equal(v, I("#94b0c2"), "outside untouched"); else mixed++; }
  assert.ok(mixed > 20, "a rim band exists");
  const hard = new Uint8Array(64 * 64).fill(I("#94b0c2")); P.shadeRegion(hard, 64, 64, DOWN, c, { band: 0 });
  assert.equal(P.colourCount(hard), 2); }

// 5. cast shadow: falls down-right of the feet for a top-left sun, nothing above the feet row
{ const sw = 6, sh = 12, spr = new Uint8Array(sw * sh).fill(1), W = 64, H = 48, m = P.projectShadow(spr, sw, sh, 10, 20, W, H);
  let n = 0, minY = H, maxX = 0; for (let i = 0; i < W * H; i++) if (m[i]) { n++; minY = Math.min(minY, (i / W) | 0); maxX = Math.max(maxX, i % W); }
  assert.ok(n > sw * 3, "a shadow shape"); assert.ok(minY >= 20 + sh - 1, "shadow lies on the ground, not up the wall"); assert.ok(maxX > 10 + sw, "it falls to the right");
  const side = P.projectShadow(spr, sw, sh, 10, 20, W, H, { sx: 0.6, sy: -0.25 }); let up = 0; for (let i = 0; i < W * H; i++) if (side[i] && ((i / W) | 0) < 31) up++;
  assert.ok(up > 0, "side view: the shadow lies back"); }

// 6. sel-out: outline is a darker step of what it touches, lighter on the lit side, never pure black when told
{ const sw = 12, sh = 12, s = new Uint8Array(sw * sh); for (let y = 3; y < 9; y++) for (let x = 3; x < 9; x++) s[y * sw + x] = I("#94b0c2");
  const o = P.selout(s, sw, sh, DOWN, { never: I("#1a1c2c") });
  assert.equal(o[2 * sw + 5], I("#566c86"), "top edge (lit): one step"); assert.equal(o[9 * sw + 5], I("#333c57"), "bottom edge (shade): two steps");
  assert.equal(o[5 * sw + 2], I("#566c86"), "left edge lit"); assert.equal(o[5 * sw + 9], I("#333c57"), "right edge shade");
  const dark = new Uint8Array(sw * sh); dark[5 * sw + 5] = I("#333c57"); assert.ok(!P.selout(dark, sw, sh, DOWN, { never: I("#1a1c2c") }).includes(I("#1a1c2c"))); }

// 7. the figure method: 4 directions x 4 walk frames all differ, pass frames lift the body, breath moves the head not the feet
{ const spec = { skin: [I("#8a4f3e"), I("#c98a5e"), I("#f2c49b")], hair: [I("#5d275d"), I("#b13e53"), I("#ef7d57")], top: [I("#257179"), I("#38b764"), I("#a7f070")],
    bottom: [I("#6b4a2b"), I("#a7703f")], shoe: I("#333c57"), eye: I("#1a1c2c"), style: "short" };
  const key = f => f.b.join(","), seen = new Set();
  for (const dir of ["down", "up", "left", "right"]) for (let k = 0; k < 4; k++) { const f = P.figure(spec, { dir, walk: k }, DOWN); assert.ok(inPal(f.b)); seen.add(key(f)); }
  assert.equal(seen.size, 16, "16 distinct walk drawings");
  const bigSeen = new Set(); for (const dir of ["down", "up", "left", "right"]) for (let k = 0; k < 4; k++) { const f = P.figure({ ...spec, big: true }, { dir, walk: k }, DOWN); assert.ok(inPal(f.b)); bigSeen.add(key(f)); }
  assert.equal(bigSeen.size, 16, "32 px figure: 16 distinct walk drawings");
  const top = f => { for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.b[y * f.w + x]) return y; };
  const c0 = P.figure(spec, { dir: "right", walk: 0 }, DOWN), p1 = P.figure(spec, { dir: "right", walk: 1 }, DOWN);
  assert.equal(top(c0) - top(p1), 1, "passing frame is 1 px higher");
  const s0 = P.figure(spec, { breath: 0 }, DOWN), s1 = P.figure(spec, { breath: 1 }, DOWN), last = f => f.b.slice((f.feet) * f.w, (f.feet + 1) * f.w).join();
  assert.equal(top(s0) - top(s1), 1, "breath lifts the head 1 px"); assert.equal(last(s0), last(s1), "feet stay planted");
  const fr = P.figure(spec, { dir: "down" }, DOWN); let eyes = 0; for (const v of fr.b) if (v === I("#1a1c2c")) eyes++; assert.ok(eyes >= 4, "two 2 px eyes show on the front view");
  assert.deepEqual([P.walkFrame(0), P.walkFrame(4), P.walkFrame(8), P.walkFrame(12), P.walkFrame(15)], [0, 1, 2, 3, 0], "4 frames at 8 fps"); }

// 8. autotile masks and variation
{ const g = [0, 1, 0, 1, 1, 1, 0, 1, 0]; assert.equal(P.mask4(g, 3, 3, 1, 1), 15, "plus: all four sides join");
  assert.equal(P.mask4(g, 3, 3, 1, 0), 4 | 1, "top arm: south + the off-grid north"); assert.equal(P.mask4([1, 0, 0, 0], 2, 2, 0, 0), 1 | 8, "a lone tile joins only off-grid");
  const v = new Set(); for (let i = 0; i < 64; i++) v.add(Math.floor(P.hash2(i, 3) * 4)); assert.equal(v.size, 4, "variants spread");
  assert.equal(P.hash2(5, 9, 2), P.hash2(5, 9, 2), "deterministic"); }

// 9. UI and effects: window opens from a line, typing, damage bounce, mosaic blocks, orphans
{ const W = 80, H = 40, b = new Uint8Array(W * H), c = { ink: I("#1a1c2c"), bord: I("#f4f4f4"), bord2: I("#94b0c2"), bands: [I("#566c86"), I("#333c57")] };
  assert.equal(P.windowBox(b, W, H, 4, 4, 60, 30, 0.5, c), null); assert.ok(P.windowBox(b, W, H, 4, 4, 60, 30, 1, c));
  assert.equal(P.typed("Hello", 1.0, 0.7), "Hel"); assert.equal(P.typed("Hello", 9, 0), "Hello");
  assert.deepEqual([0, 5, 10, 12, 14, 20].map(P.popY), [0, -4, -8, -6, -6, -7]);
  const m = new Uint8Array(16 * 16).map((_, i) => 1 + (i % 3)); P.mosaic(m, 16, 16, 4);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) assert.equal(m[y * 16 + x], m[(y - y % 4) * 16 + x - x % 4]);
  const o = new Uint8Array(9).fill(1); o[4] = 2; assert.equal(P.orphans(o, 3, 3), 1); }

console.log("pixel.js ok");

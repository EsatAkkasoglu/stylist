// Kit JS: hand.js (anatomy limits, DIP coupling, fist convergence, presets, contact).  node test/test_hand.mjs
import assert from "node:assert/strict";
import * as H from "../kit/motion/hand.js";

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], ang = (a, b) => Math.acos(Math.min(1, Math.max(-1, dot(a, b)))) * 180 / Math.PI;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
let seed = 12345; const rnd = (lo, hi) => (seed = (seed * 1664525 + 1013904223) >>> 0, lo + (hi - lo) * seed / 2 ** 32);   // LCG, reproducible fuzz

// 1. limits: 300 wild requests → angles measured on the posed bones stay inside LIMITS (0.5° read-back tolerance)
const L = H.LIMITS, inR = (v, [lo, hi], what) => assert.ok(v >= lo - 0.5 && v <= hi + 0.5, `${what} ${v.toFixed(1)} outside ${lo}..${hi}`);
for (let n = 0; n < 300; n++) {
  const spec = { thumb: { aa: rnd(-90, 150), fe: rnd(-90, 150), roll: rnd(-60, 60), mcp: rnd(-90, 150), ip: rnd(-90, 150) } };
  for (const f of ["index", "middle", "ring", "pinky"]) spec[f] = { mcp: rnd(-90, 180), pip: rnd(-90, 180), dip: n % 2 ? rnd(-90, 180) : undefined, abd: rnd(-60, 60), rot: rnd(-60, 60) };
  const P = H.pose(spec), K = H.fk(P);
  for (const f of ["index", "middle", "ring", "pinky"]) {
    const F = K[f].F; inR(ang(F[0].y, F[1].y), L.pip, `${f} PIP`); inR(ang(F[1].y, F[2].y), L.dip, `${f} DIP`);
    inR(P[f].mcp, L.mcp, `${f} MCP`); inR(P[f].abd, H.abdLimit(f, P[f].mcp), `${f} abd`); inR(P[f].rot, L.rot[f], `${f} rot`);
  }
  const T = K.thumb.F; inR(ang(T[0].y, T[1].y), L.tmcp, "thumb MCP"); inR(ang(T[1].y, T[2].y), L.ip, "thumb IP");
  for (const k of ["aa", "fe", "roll"]) inR(P.thumb[k], L[k], `thumb ${k}`);
  { const bad = H.validate(P, null).fails.filter(s => /outside|bent on a straight/.test(s)); assert.ok(!bad.length, "validator agrees with the clamp: " + bad.join(" | ")); }
}
// 2. DIP coupling: default DIP = k·PIP; a straight PIP never carries a bent DIP; abduction narrows with flexion
assert.ok(Math.abs(H.pose({ index: { pip: 60 } }).index.dip - 40) < 1e-9, "DIP = 2/3 PIP by default");
assert.ok(H.pose({ index: { pip: 0, dip: 80 } }).index.dip <= 20, "no bent DIP on a straight PIP");
assert.ok(H.pose({ middle: { pip: 90, dip: 0 } }).middle.dip >= 0.57 * 90 - 12 - 1e-9, "DIP follows PIP");
assert.ok(H.pose({ index: { mcp: 85, abd: 20 } }).index.abd < H.pose({ index: { mcp: 0, abd: 20 } }).index.abd, "abduction narrows with flexion");
// 3. fist converges: fingertips closer together than the knuckles (oblique axes)
const fist = H.joints(H.preset("fist")), span = j => dist(fist.index[j], fist.pinky[j]);
assert.ok(span(3) < span(0), `fist converges: tips ${(span(3) * 1000).toFixed(0)} mm vs knuckles ${(span(0) * 1000).toFixed(0)} mm`);
const flat = H.joints(H.preset("flat")); assert.ok(dist(flat.index[3], flat.pinky[3]) > dist(flat.index[0], flat.pinky[0]), "flat hand fans out");
// 4. every preset passes the validator with its default object; load digits touch, nothing penetrates
for (const name of H.PRESETS) { const P = H.preset(name), v = H.validate(P); assert.ok(v.ok, `${name}: ${v.fails.join(" | ")}`); }
for (const [name, size] of [["cylinder", 0.03], ["cylinder", 0.045], ["tripod", 0.012], ["pulpPinch", 0.03], ["cup", 0.07]]) {
  const v = H.validate(H.preset(name, { size })); assert.ok(v.ok, `${name} ${size}: ${v.fails.join(" | ")}`);
}
// 5. close-on is deterministic and stops on the skin offset, not inside
assert.deepEqual(JSON.stringify(H.preset("cylinder")), JSON.stringify(H.preset("cylinder")), "same input → same pose");
assert.deepEqual(JSON.stringify(H.preset("tripod", { side: "L" })), JSON.stringify(H.preset("tripod", { side: "L" })));
const ball = { type: "sphere", c: [0, 0.14, 0.05], r: 0.03 }, P = H.closeOn(H.pose({ index: { mcp: 0, pip: 0 } }), ball, "index", [["mcp", 90], ["pip", 110]]);
const K = H.fk(P).index; let m = Infinity; for (let j = 0; j < 3; j++) for (let i = 0; i <= 8; i++) { const t = i / 8, p = K.pts[j].map((v, k) => v + (K.pts[j + 1][k] - v) * t);
  m = Math.min(m, H.sdf(ball, p) - (K.r[j] + (K.r[j + 1] - K.r[j]) * t)); }
assert.ok(m > -0.0005 && m < 0.0015, `index stops on the ball at ${(m * 1000).toFixed(2)} mm`);
assert.ok(H.validate(H.preset("press", { side: "L" })).ok, "left hand presets validate too");
console.log("test_hand: ok");

// Kit JS: ink_brush.js (ink-wash strokes: pressure, bristles, blooms, ridges, seal, value plan, paper check).  node test/test_ink_brush.mjs
import assert from "node:assert/strict";
import * as I from "../kit/motion/ink_brush.js";

const line = [[0, 0], [100, 10], [220, 0], [400, 30]];

// 1. pressure: a hidden-tip landing is blunt (not zero), the belly is fullest, a lifted end tapers to a point; "blunt" keeps width
const p = u => I.pressure(u, { wobble: 0 });
assert.ok(p(0) > .5 && p(0) < p(.3), "hidden tip lands blunt, then swells");
assert.ok(p(1) < .1 && p(.85) < p(.5), "lifts off to a point");
assert.ok(I.pressure(1, { end: "blunt", wobble: 0 }) > .5, "blunt end keeps width");
assert.ok(I.pressure(0, { start: "point", wobble: 0 }) < .05, "pointed start");

// 2. outline: even arc resampling, prog draws part of it, widths follow pressure, deterministic
const R = I.resample(line, 5); assert.ok(Math.abs(R.at(-1)[2] - 1) < 1e-9 && R[0][2] === 0);
for (let i = 1; i < R.length; i++) assert.ok(Math.abs(Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]) - R.total / (R.length - 1)) < .6, "even steps");
const o = I.outline(line, { w: 40, seed: 3 }), half = I.outline(line, { w: 40, seed: 3, prog: .5 });
assert.ok(half.C.length < o.C.length * .6 && half.C.length > o.C.length * .4, "prog draws half");
assert.ok(Math.max(...o.W) <= 40 * 1.25 && o.W.at(-1) < 8, "width envelope");
assert.deepEqual(I.outline(line, { w: 40, seed: 3 }).L, o.L, "deterministic");

// 3. dry brush: drier = less ink on the paper, and the tail runs out before the head; every bristle stays inside the envelope
const cover = d => I.inkCover(I.bristles(line, { w: 40, dry: d, seed: 5, bristles: 20 }));
assert.ok(cover(0) > cover(.5) && cover(.5) > cover(.95), `dryness orders coverage ${cover(0)} ${cover(.5)} ${cover(.95)}`);
const br = I.bristles(line, { w: 40, dry: .8, seed: 5, bristles: 20 });
const at = (lo, hi) => br.reduce((s, b) => s + b.runs.flat().filter(q => q[0] >= lo && q[0] < hi).length, 0);
assert.ok(at(0, 100) > at(300, 400), "dry tail breaks up first");
assert.ok(br.every(b => Math.abs(b.o) <= .5), "bristles inside the stroke");

// 4. bloom: grows with age, settles (closed form, no state)
const rad = a => Math.max(...I.bloomEdge(0, 0, 100, a, 2).map(([x, y]) => Math.hypot(x, y)));
assert.ok(rad(.05) < rad(.3) && rad(.3) < rad(2) && rad(4) - rad(2) < 2 && rad(4) < 140, "bloom spreads then stops");
assert.ok(I.spread(0) === 0 && I.spread(10) > .99);

// 5. ridge: above the base, peaks where asked, deterministic per seed
const rg = I.ridge(7, -300, 300, { base: 0, peaks: [[-100, 200, 120], [150, 120, 90]] });
assert.ok(rg.every(q => q[1] <= 0.001), "ridge above base");
const top = rg.reduce((m, q) => q[1] < m[1] ? q : m); assert.ok(Math.abs(top[0] + 100) < 40 && top[1] < -170, "highest peak where placed");
assert.deepEqual(I.ridge(7, -300, 300, { peaks: [[0, 100, 100]] }), I.ridge(7, -300, 300, { peaks: [[0, 100, 100]] }));

// 6. value plan: darker nearer, value 0 only for the subject; tones run black → pale
const vp = I.valuePlan([{ name: "far", depth: 1 }, { name: "mid", depth: .5 }, { name: "near", depth: 0 }, { name: "boat", depth: 0 }], "boat");
assert.ok(vp.boat === 0 && vp.near < vp.mid && vp.mid < vp.far && vp.far === 4);
for (let v = 0; v < 4; v++) assert.ok(I.tone(v)[0] < I.tone(v + 1)[0], "inks lighten with value");

// 7. paper check on synthetic pixels: 60 % paper + 40 % ink reads .6; dark share counted
const px = new Uint8ClampedArray(100 * 4); for (let i = 0; i < 100; i++) { const c = i < 60 ? I.PAPER : I.VALUES[0]; px.set([...c, 255], i * 4); }
assert.ok(Math.abs(I.paperFraction(px, { step: 1 }) - .6) < 1e-9 && Math.abs(I.darkFraction(px, { step: 1 }) - .4) < 1e-9);

// 8. seal: a closed edge round the square, abstract cut lines (no glyphs), specks inside
const s = I.sealMarks(1, 40); assert.equal(s.edge.length, 40); assert.ok(s.cuts.length >= 2 && s.specks.every(([x, y]) => Math.abs(x) <= 40 && Math.abs(y) <= 40));
console.log("ink_brush ok");

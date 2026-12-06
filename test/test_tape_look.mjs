// Kit JS: tape_look.js (camcorder operator, zoom rocker, AF hunt, auto-exposure, OSD text, tape uniforms).  node test/test_tape_look.mjs
import assert from "node:assert/strict";
import * as V from "../kit/motion/tape_look.js";

// 1. operator: deterministic, never rests, breathing-scale amplitude, pans overshoot then settle, "still" calms it
assert.deepEqual(V.operator(3.3, { seed: 2 }), V.operator(3.3, { seed: 2 }), "deterministic");
for (let t = 0; t < 10; t += 1 / 30) { const a = V.operator(t), b = V.operator(t + 1 / 30); assert.ok(a.x !== b.x || a.y !== b.y, `handheld rests at ${t}`); }
const amp = Math.max(...Array.from({ length: 300 }, (_, i) => Math.hypot(V.operator(i / 30).x, V.operator(i / 30).y)));
assert.ok(amp > 2 && amp < 25, `relaxed operator drifts a few px at 480 lines (${amp})`);
const pan = t => V.operator(t, { pans: [{ t: 1, dx: 100, dur: 0.4 }], amp: 0 }).x;
assert.ok(Math.max(...Array.from({ length: 30 }, (_, i) => pan(1 + i / 30))) > 104, "pan overshoots");
assert.ok(Math.abs(pan(2) - 100) < 1, "pan settles");
const still = V.operator(5, { still: [4, 6] }), free = V.operator(5);
assert.ok(Math.hypot(still.x, still.y) < Math.hypot(free.x, free.y) * 0.1 + 1e-9, "camera set down: still");

// 2. rocker: stair steps (flat runs between jumps), monotone, lands on `to`
const mv = [{ t: 1, from: 1, to: 2, steps: 3, dur: 0.6 }], Z = Array.from({ length: 40 }, (_, i) => V.rocker(1 + i / 30, mv));
assert.equal(V.rocker(0.5, mv), 1); assert.equal(V.rocker(3, mv), 2);
for (let i = 1; i < Z.length; i++) assert.ok(Z[i] >= Z[i - 1] - 1e-12, "monotone");
const flats = Z.slice(1).filter((z, i) => Math.abs(z - Z[i]) < 1e-9).length;
assert.ok(flats >= 20, `holds between steps (${flats} flat frames)`);

// 3. AF hunt: 0 outside, two lobes (out, back past, lands), bounded
assert.equal(V.afHunt(0.9, [1]), 0); assert.equal(V.afHunt(1.9, [1]), 0);
const af = Array.from({ length: 24 }, (_, i) => V.afHunt(1 + i / 30, [1]));
assert.ok(Math.max(...af) > 0.6 && Math.max(...af) <= 1, "hunts");
const dip = af.findIndex((b, i) => i > 2 && b < 0.1), lobe2 = Math.max(...af.slice(dip));
assert.ok(dip > 0 && lobe2 > 0.05 && lobe2 < Math.max(...af), "passes focus, smaller second lobe");

// 4. exposure: jump then the iris pulls back (overshoot allowed, small), settles
assert.equal(V.exposure(0.9, [[1, 1.5]]), 0);
assert.ok(Math.abs(V.exposure(1, [[1, 1.5]]) - 1.5) < 1e-9 && Math.abs(V.exposure(4, [[1, 1.5]])) < 0.01, "lag settles");
assert.ok(Math.min(...Array.from({ length: 90 }, (_, i) => V.exposure(1 + i / 30, [[1, 1.5]]))) > -0.3, "small overshoot");

// 5. stamp and clock
assert.deepEqual(V.stampText({ y: 1994, mo: 7, d: 9, h: 16, mi: 12 }), ["JUL 9 1994", "4:12PM"]);
assert.deepEqual(V.stampText({ y: 1994, mo: 12, d: 31, h: 0, mi: 5 }), ["DEC 31 1994", "12:05AM"]);
const base = { y: 1994, mo: 7, d: 9, h: 16, mi: 12 };
assert.deepEqual(V.stampText(V.clock(base, 5, [[4.8, 19]])), ["JUL 9 1994", "4:31PM"], "clock jumps on the cut");

// 6. uniforms: deterministic, dropouts rare, the face wins (clamps), tape-stop darkens toward the end
assert.deepEqual(V.fx(3, 90), V.fx(3, 90));
const drops = Array.from({ length: 1000 }, (_, f) => V.dropouts(f).length).reduce((a, b) => a + b, 0);
assert.ok(drops > 100 && drops < 350, `dropouts occasional (${drops} in 1000 frames)`);
const u = V.fx(1, 30, { af: 5, chroma: 9, ev: -7, rollAmp: 9, lines: 1000 });
assert.ok(u.af === 1 && u.chroma === 1.6 && u.ev === -2 && u.rollAmp === 1.2 && u.lines === 480, "clamped");
assert.ok(V.fx(1.5, 45, { rolls: [[1, 2]] }).rollAmp === 1 && V.fx(2.5, 75, { rolls: [[1, 2]] }).rollAmp === 0, "roll only inside its window");
assert.ok(V.fx(1.9, 57, { stop: [1, 2] }).dark < V.fx(1.1, 33, { stop: [1, 2] }).dark, "tape-stop darkens");
assert.equal(V.tapeStopTime(1.5, 1, 2), 1 - 1 / 30);
for (const n of V.UNIFORMS) assert.ok(V.FRAG.includes(n), `shader declares ${n}`);

// 7. OSD on a recording mock: REC blinks at 1 Hz, deck OSD has no red
const mock = () => { const calls = []; return { calls, save() {}, restore() {}, setTransform() {}, beginPath() {}, arc() { calls.push("arc"); }, fill() {}, moveTo() {}, lineTo() {}, strokeRect() {}, fillRect() {}, fillText(s) { calls.push(s); },
  set fillStyle(c) { calls.push(c); }, set font(_) {}, set textAlign(_) {}, set textBaseline(_) {}, set strokeStyle(_) {}, set lineWidth(_) {}, set globalAlpha(_) {} }; };
const on = mock(), off = mock(), deck = mock();
V.drawOSD(on, 720, 540, "REC", 0.2); V.drawOSD(off, 720, 540, "REC", 0.7); V.drawOSD(deck, 720, 540, "PLAY", 0.2);
assert.ok(on.calls.includes("#e0302a") && !off.calls.includes("#e0302a"), "REC dot blinks");
assert.ok(!deck.calls.includes("#e0302a") && deck.calls.includes("PLAY"), "deck OSD");
console.log("tape_look: ok");

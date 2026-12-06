// Kit JS: mid_toon.js (midcentury limited animation: key-pose holds, smears, flat hands, angular figures, motif scatter).
// node test/test_mid_toon.mjs
import assert from "node:assert/strict";
import * as MT from "../kit/motion/mid_toon.js";

// 1. key poses HOLD exactly; a move = 1 anticipation drawing, in-betweens, 1 overshoot, then the new hold; untouched parts never move
{ const keys = [{ t: 0, pose: { armR: { sh: 0, el: 10 }, head: { tilt: 0 } } }, { t: 1, pose: { armR: { sh: 60, el: 90 }, head: { tilt: 0 } } }];
  const a = MT.keyed(.5, keys), b = MT.keyed(.9, keys);
  assert.deepEqual(a.pose, b.pose, "a held pose is identical drawing to drawing"); assert.equal(a.moving, false);
  const ant = MT.keyed(1.0, keys); assert.ok(ant.pose.armR.sh < 0, "drawing 0 anticipates the other way");
  const over = MT.keyed(1 + 3 / 12, keys); assert.ok(over.pose.armR.sh > 60, "the move overshoots");
  const held = MT.keyed(1.6, keys); assert.equal(held.pose.armR.sh, 60); assert.equal(held.moving, false);
  for (const t of [1, 1.1, 1.2, 1.3]) assert.equal(MT.keyed(t, keys).pose.head.tilt, 0, "a part that does not change never moves");
  // on twos: the drawing changes at most 12 times a second
  const seen = new Set(); for (let f = 0; f < 30; f++) seen.add(JSON.stringify(MT.keyed(1 + f / 30, keys).pose)); assert.ok(seen.size <= 12);
  assert.ok(MT.keyed(1 + 1 / 12, keys).speed > .2, "in-between drawings report their speed (for a smear)"); }
// a field that appears (or disappears) in one key still eases with anticipation and overshoot (missing = rest value 0)
{ const keys = [{ t: 0, pose: {} }, { t: 1, pose: { head: { tilt: -20 }, face: { look: [0, -8] } } }, { t: 2, pose: {} }];
  assert.ok(MT.keyed(1.0, keys).pose.head.tilt > 0, "anticipation on a new field"); assert.ok(MT.keyed(1 + 1 / 12, keys).pose.head.tilt > -20, "it eases in");
  assert.ok(MT.keyed(1 + 3 / 12, keys).pose.head.tilt < -20, "and overshoots"); assert.equal(MT.keyed(1.6, keys).pose.face.look[1], -8);
  assert.ok(MT.keyed(2 + 1 / 12, keys).pose.head.tilt < 0 && MT.keyed(2 + 1 / 12, keys).pose.head.tilt > -20, "a dropped field eases back, no pop");
  assert.equal(MT.keyed(2.6, keys).pose.head?.tilt ?? 0, 0, "then holds at rest"); }

// 2. smear: stretches along the motion about the leading anchor, thinner across (area kept); speed lines trail behind
{ const [a, b, c, d, e, f] = MT.smearMatrix([1, 0], 1, [100, 50]), T = p => [a * p[0] + c * p[1] + e, b * p[0] + d * p[1] + f];
  assert.deepEqual(T([100, 50]).map(v => Math.round(v * 1e6) / 1e6), [100, 50], "the anchor stays put");
  assert.ok(Math.abs(T([0, 50])[0] - -100) < 1e-9, "stretched x2 along the motion");
  assert.ok(Math.abs(Math.abs(a * d - b * c) - Math.SQRT2) < 1e-9, "area grows by sqrt(1+s) only (thinned across)");
  const segs = MT.speedLines(null, [[0, 0], [100, 0], [100, 80], [0, 80]], [1, 0], 0, { n: 4 });
  assert.equal(segs.length, 4); assert.ok(segs.every(([s, e2]) => s[0] < 0 && e2[0] < s[0]), "lines start behind the trailing edge and run back");
  assert.equal(MT.speedLines(null, [[0, 0], [10, 10]], [1, 0], 1)[0][0][0], MT.speedLines(null, [[0, 0], [10, 10]], [1, 0], 1)[0][1][0], "a spent line has no length"); }

// 3. hands: thumb on the correct side for every side/view/mirror, angles in hand.js limits; a wrong thumb or a bad angle is caught
for (const side of ["R", "L"]) for (const view of ["back", "palm", "side"]) for (const pose of Object.keys(MT.HAND_POSES)) for (const face of [1, -1])
  for (const dir of [[0, 1], [1, 0], [-.6, -.8]]) for (const fingers of [3, 4]) {
    const hs = MT.handShape([0, 0], dir, { side, view, pose, face, size: 60, fingers }), r = MT.checkHand(hs, { head: 100 });
    assert.ok(r.ok, `${side} ${view} ${pose} ${face} ${dir} ${fingers}: ${r.fails}`);
    assert.equal(hs.pieces.filter(p => p.kind === "finger").length, fingers);
  }
{ const hs = MT.handShape([0, 0], [0, 1], { side: "R", view: "back", pose: "open" }); hs.side = "L";
  assert.ok(MT.checkHand(hs).fails.some(f => /wrong side/.test(f)), "a left hand drawn with a right thumb is caught");
  const bad = MT.handShape([0, 0], [0, 1], { pose: { mcp: [100, 20, 20], pip: [0, 0, 0] } });
  assert.ok(MT.checkHand(bad).fails.some(f => /mcp/.test(f)), "a finger bent past its knuckle limit is caught");
  assert.ok(MT.checkHand(MT.handShape([0, 0], [0, 1], { size: 200 }), { head: 100 }).fails.some(f => /of the head/.test(f)), "a giant hand is caught");
  const open = MT.handShape([0, 0], [0, 1], { view: "back", pose: "open" }), fist = MT.handShape([0, 0], [0, 1], { view: "back", pose: "fist" });
  assert.ok(Math.max(...fist.tips.map(p => p[1])) < Math.max(...open.tips.map(p => p[1])), "a fist is shorter than an open hand seen from the back"); }

// 4. figures: real elbows and knees (no hyperextension), lengths kept, feet planted, a walk on twos that stays on model
const fig = MT.makeFigure({ head: { w: .2, h: .22 }, torso: { top: .14, bot: .3, h: .38 } });
{ const r = MT.checkFigure(fig, {}); assert.ok(r.ok, r.fails.join("; ")); assert.ok(Math.abs(fig.height - 1) < .15, `height ~1 (${fig.height})`);
  assert.ok(MT.checkFigure(fig, { armR: { sh: 30, el: -40 } }).fails.some(f => /elbow/.test(f)), "a hyperextended elbow is caught");
  assert.ok(MT.checkFigure(fig, { legL: { hip: 0, knee: -30 } }).fails.some(f => /knee/.test(f)), "a backward knee is caught");
  assert.ok(MT.checkFigure(fig, { legL: { hip: 40 }, legR: { hip: 40 } }).fails.some(f => /floor/.test(f)), "both feet in the air is caught");
  const B = MT.buildFigure(fig, { armR: { sh: 20, el: 90 } }), [s, e, w] = B.arms.R;
  assert.ok(w[0] > e[0] && w[1] < e[1], "elbow flexion swings the forearm forward and up");
  for (let f = 0; f < 16; f++) { const p = MT.walkCycle(f / 12); assert.ok(MT.checkFigure(fig, p, { floorTol: .03 }).ok, `walk drawing ${f}: ${MT.checkFigure(fig, p, { floorTol: .03 }).fails}`); }
  assert.notDeepEqual(MT.walkCycle(0), MT.walkCycle(2 / 12)); assert.deepEqual(MT.walkCycle(0), MT.walkCycle(8 / 12), "8 drawings a cycle"); }

// 5. motif method: deterministic, gaps kept, keep-out boxes respected, coverage tells a filled set from a sparse one
{ const box = [0, 0, 1920, 1080], keep = [[700, 300, 500, 700], [0, 920, 1920, 160]];
  const A = MT.scatter(4, box, 30, { keep, minD: 120 }), B2 = MT.scatter(4, box, 30, { keep, minD: 120 });
  assert.deepEqual(A, B2, "same seed, same set"); assert.ok(A.length >= 20, `placed ${A.length}`);
  for (const p of A) assert.ok(!keep.some(([x, y, w, h]) => p.x > x && p.x < x + w && p.y > y && p.y < y + h), "outside the keep-outs");
  for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) assert.ok(Math.hypot(A[i].x - A[j].x, A[i].y - A[j].y) >= 120);
  assert.ok(MT.coverage(A, box, 8, 5, keep) > .6, "a scattered set fills the frame");
  assert.ok(MT.coverage(A.slice(0, 4), box, 8, 5, keep) < .3, "four motifs read as sparse"); }

// 6. blink: about every 2-4 s, 3 frames
{ let n = 0, on = 0; for (let f = 0; f < 30 * 60; f++) { const b = MT.blink(f / 30, 7); on += b; if (b && !MT.blink((f - 1) / 30, 7)) n++; }
  assert.ok(n >= 15 && n <= 30, `${n} blinks a minute`); assert.ok(on / n >= 2.5 && on / n <= 3.5, "3 frames each"); }

// 7. drawing runs on any 2D context (a recording stub) and returns the hands for props
{ const calls = []; const g = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === "measureText" ? () => ({ width: 10 }) : (...a) => calls.push(k), set: (o, k, v) => (o[k] = v, true) });
  const out = MT.drawFigure(g, fig, { armR: { sh: 40, el: 80, hand: "point", view: "back" }, face: { mouth: "smile", brow: 1 } }, { x: 500, y: 900, scale: 600 });
  assert.ok(out.hands.R && out.hands.L && calls.includes("fill") && calls.includes("stroke"));
  MT.drawHead(g, fig, { mouth: "wobble", lid: .6, view: "front" }, { x: 300, y: 600, scale: 900 });
  MT.word(g, "TIMETABLE", 100, 100, { t: 1, t0: 0 }); MT.starburst(g, 0, 0, 30, "#000"); MT.boomerang(g, 0, 0, 30, "#000"); MT.atom(g, 0, 0, 30, "#000"); }

console.log("ok: mid_toon (key-pose holds, smear, hands, figures, motif scatter, blink, drawing)");

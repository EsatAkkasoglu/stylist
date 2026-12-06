// Kit JS: hose_char.js (1930s rubber-hose characters: hose arcs, gloves, beat clock, checks).  node test/test_hose_char.mjs
import assert from "node:assert/strict";
import * as H from "../kit/motion/hose_char.js";
import * as F from "../kit/motion/film_gate.js";

// 1. a hose shorter than its reach bows in ONE arc that keeps its length; no kink anywhere; a long reach stretches and thins
for (const c of [.2, .5, .8, .99]) for (const bend of [1, -1]) {
  const h = H.hoseArc([0, 0], [c, .1], 1, bend), r = H.checkHose(h, 1);
  assert.ok(r.ok, `chord ${c}: ${r.fails}`); assert.ok(Math.abs(r.length - 1) < .01, `length kept at chord ${c}`);
  assert.deepEqual(h.pts.at(-1), [c, .1], "ends on the target");
}
{ const up = H.hoseArc([0, 0], [.5, 0], 1, 1), dn = H.hoseArc([0, 0], [.5, 0], 1, -1), mid = k => k.pts[12][1];
  assert.ok(Math.sign(mid(up)) === -Math.sign(mid(dn)) && Math.abs(mid(up)) > .2, "bend picks the side the hose bows to"); }
{ const h = H.hoseArc([0, 0], [1.6, 0], 1); assert.equal(h.theta, 0); assert.ok(h.w < 1 && h.w >= .62, "stretched hose thins (area kept)");
  assert.ok(!H.checkHose(H.hoseArc([0, 0], [3, 0], 1), 1).ok, "over-stretch fails"); }
{ const bent = { pts: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], stretch: 1 };   // an elbow: a 90° corner
  assert.ok(H.checkHose(bent, 4).fails.some(f => /kink/.test(f)), "an elbow is caught as a kink"); }

// 2. gloves: handedness from first principles, for every pose, view and mirror; wrists clamped to their limits
assert.deepEqual(H.handedness("R", "back", [0, -1]).thumb.map(v => Math.round(v) || 0), [-1, 0], "right hand from the back, fingers up: thumb left");
assert.deepEqual(H.handedness("R", "palm", [0, -1]).thumb.map(v => Math.round(v) || 0), [1, 0], "right palm, fingers up: thumb right");
assert.deepEqual(H.handedness("R", "back", [0, -1], -1).thumb.map(v => Math.round(v) || 0), [1, 0], "a mirrored right hand reads as a left hand");
for (const side of ["R", "L"]) for (const view of ["back", "palm", "side"]) for (const pose of Object.keys(H.GLOVE_POSES)) for (const face of [1, -1])
  for (const dir of [[0, 1], [1, 0], [-.6, -.8]]) {
    const gs = H.gloveShape([100, 100], dir, { side, view, pose, face, size: 80 }), r = H.checkGlove(gs);
    assert.ok(r.ok, `${side} ${view} ${pose} face ${face} dir ${dir}: ${r.fails}`);
    assert.equal(gs.pieces.filter(p => p.kind === "finger" || p.kind === "knuckle").length, 3, "three fingers and a thumb");
    assert.equal(gs.pieces.filter(p => p.kind === "thumb").length, 1);
  }
{ const gs = H.gloveShape([0, 0], [1, 0], { side: "R", view: "back", fore: [0, 1], size: 80 });   // asks for a 90° wrist
  assert.ok(gs.clamped && H.checkGlove(gs).ok && Math.abs(gs.bend) <= H.DEVIATION.ulnar, "a wrist beyond its range is clamped, not drawn broken"); }
{ const A = H.glovePose({ index: { mcp: 150, pip: 200 }, middle: { mcp: 0, pip: 0 }, ring: { mcp: 0, pip: 0 }, thumb: { aa: 99 } });
  assert.ok(A.index.mcp <= 90 && A.index.pip <= 110 && A.thumb.aa <= 55, "finger angles go through hand.js limits"); }
{ const cnt = n => H.gloveShape([0, 0], [0, -1], { view: "palm", pose: "count" + n, size: 80 }).pieces.filter(p => p.kind === "finger" && !p.folded).length;
  assert.deepEqual([cnt(1), cnt(2), cnt(3)], [1, 2, 3], "count1..3 show one, two, three fingers"); }

// 3. squash keeps the area; the bounce squashes on the beat and stretches in the air; breathing peaks on the beat
for (const s of [.7, 1, 1.3]) { const [sx, sy] = H.squashXY(s); assert.ok(Math.abs(sx * sx * sy - 1) < 1e-9, "sx²·sy = 1 (a solid of revolution keeps its volume)"); }
{ const o = { bpm: 150 }, on = H.bounce(0, o), air = H.bounce(.2, o), q = H.bounce(.1, o);
  assert.ok(on.contact && on.s < 1 && on.y === 0, "contact squash on the beat"); assert.ok(!air.contact && air.y > 0, "airborne mid-beat");
  assert.ok(q.s > 1, "stretch while rising"); assert.ok(Math.abs(H.breathe(.4, o) - 1.06) < 1e-9, "breathing stretches on the beat"); }
assert.equal(H.onDrawings(.07, 12), 0); assert.equal(H.onDrawings(.09, 12), 1 / 12);

// 4. figures: a solid of revolution keeps its silhouette in every view; features turn with the yaw; every pose checked
const fig = H.makeFigure({ parts: [{ name: "body", shape: "cork", w: .8, h: 1, y: .4 }], face: { on: "body", v: .4, eyes: {}, mouth: { v: .7 } },
  arms: { on: "body", v: .55, len: .6, w: .06 }, legs: { on: "body", v: 1, x: .45, len: .4, w: .06 } });
const sil = v => H.buildFigure(fig, { view: v }, { scale: 100 }).items.find(i => i.kind === "part").poly;
assert.deepEqual(sil("front"), sil("back"), "same silhouette front and back");
{ const fx = v => H.surface(fig.parts[0], 0, .7, H.YAW[v]).p[0]; assert.ok(fx("front") === 0 && fx("3q") < 0 && fx("side") < fx("3q"), "the face slides round the body with the turn"); }
for (const view of ["front", "3q", "side", "back"]) for (const face of [1, -1]) {
  const r = H.checkFigure(fig, { view, face, squash: .8, arms: { R: { to: [-.3, .2], glove: { pose: "wave", view: "palm" } }, L: { to: [.4, -.5], glove: { pose: "point", view: "side" } } } });
  assert.ok(r.ok, `${view} face ${face}: ${r.fails}`); assert.equal(r.hoses.length, 4); assert.equal(r.gloves.length, 2);
}
{ const m = H.measure(fig); assert.ok(Math.abs(m.height - 1.4) < .02 && m.heads > 1.3 && m.heads < 1.5, `measured ${JSON.stringify(m)}`); }
{ const P = H.profileOf([[0, 0], [.2, .6], [.6, 1], [1, 0]]); assert.ok(P(0) === 0 && Math.abs(P(.6) - 1) < 1e-9 && P(.4) > .6 && P(.4) < 1 && P(1) === 0, "profile tables interpolate with round caps"); }

// 5. drawing runs on a 2D context (recorded) without throwing, for the sheet too
const rec = new Proxy({}, { get: (t, k) => k in t ? t[k] : () => ({}), set: (t, k, v) => (t[k] = v, true) });   // a recording 2D context: every call is a no-op
H.drawFigure(rec, fig, { view: "3q", mouth: "grin", eyes: { take: 1 } }, { x: 300, y: 500, scale: 200 });
assert.ok(H.drawSheet(rec, fig, { expressions: [{ label: "x", pose: { mouth: "o" } }], actions: [{ label: "y", pose: { view: "side" } }] }).ok, "sheet checks pass");
// 6. film_gate: weave is a slow wander within ~2 px at 1080, flicker within ±3 % (smoothed), both deterministic; the slip rolls and settles
{ let mx = 0, step = 0, prev = F.weave(0); for (let f = 0; f < 600; f++) { const w = F.weave(f); mx = Math.max(mx, Math.abs(w[0]), Math.abs(w[1])); step = Math.max(step, Math.hypot(w[0] - prev[0], w[1] - prev[1])); prev = w; }
  assert.ok(mx <= 2.3 && step < .6, `weave ${mx.toFixed(2)} px, step ${step.toFixed(2)}`); assert.deepEqual(F.weave(77), F.weave(77));
  for (let f = 0; f < 300; f++) { const v = F.flicker(f); assert.ok(v > .96 && v < 1.04); }
  assert.ok(F.weave(15, { slip: [10, 20] })[1] > 100 && Math.abs(F.weave(20, { slip: [10, 20] })[1]) < 3, "frame-line slip rolls then settles"); }
console.log("hose_char + film_gate ok");

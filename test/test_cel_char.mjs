// Kit JS: cel_char.js (2D layered-parts characters: views, rig2d skeleton, anatomy checks A1-A16, drawing).  node test/test_cel_char.mjs
import assert from "node:assert/strict";
import * as C from "../kit/motion/cel_char.js";
import * as R from "../kit/motion/rig2d.js";

const VIEWS = ["front", "3q", "side", "back"];
// 1. every family passes its own anatomy ranges, measured on the drawn outlines (not echoed from the spec)
for (const family of ["anime", "cartoon", "storybook"]) {
  const ch = C.makeChar({ family, outfit: { headband: {} } }), r = C.checkAnatomy(ch);
  assert.ok(r.ok, `${family}: ${r.checks.filter(c => c.ok === false).map(c => `${c.id} ${c.value}`).join(", ")}`);
  for (const id of ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A9", "A10", "A11", "A13", "A14", "A15"]) assert.ok(r.checks.some(c => c.id === id && c.kind === "measured"), `${family}: ${id} measured`);
  for (const id of ["A8", "A16"]) assert.equal(r.checks.find(c => c.id === id).kind, "look", `${family}: ${id} is a look check`);
}
{ const r = C.checkAnatomy(C.makeChar({})), v = id => r.checks.find(c => c.id === id).value;
  assert.ok(Math.abs(v("A1") - 7) < .1, "anime default is 7 heads"); assert.ok(Math.abs(v("A10") - .59) < .02, "eye line ~0.59 HH");
  assert.ok(v("A6") > 15, "an acromion corner turns the shoulder outline"); }
// 2. the checks catch what the owner rejected: a balloon shoulder (padded garment) and a realistic eye line
{ const r = C.checkAnatomy(C.makeChar({ face: { eyeY: .38 }, outfit: { top: { pad: .1 } } })), bad = new Set(r.checks.filter(c => c.ok === false).map(c => c.id));
  assert.ok(!r.ok && bad.has("A5") && bad.has("A10"), `balloon shoulder + high eyes must fail: ${[...bad]}`); }
{ const r = C.checkAnatomy(C.makeChar({ body: { sh: .2 } }));
  assert.ok(r.checks.find(c => c.id === "A3").ok === false, "narrow shoulders fail A3"); }
// 3. one construction per view: distinct head outlines and eye counts; parts stay in depth order (head after neck, hair front after the face)
const ch = C.makeChar({ hair: { bangs: 7 }, outfit: { headband: {} } });
const heads = VIEWS.map(v => C.build(ch, C.standPose(ch, v), { scale: 100 }));
for (let i = 0; i < 4; i++) for (let j = i + 1; j < 3; j++) assert.notDeepEqual(heads[i].mark.skin.slice(0, 5), heads[j].mark.skin.slice(0, 5), `${VIEWS[i]} vs ${VIEWS[j]} head`);
assert.deepEqual(heads.map(b => (b.mark.eyes || []).length), [2, 2, 1, 0], "eyes per view");
for (const b of heads.slice(0, 3)) { const n = b.layers.map(l => l.name); assert.ok(n.indexOf("neck") < n.indexOf("headSkin") && n.indexOf("headSkin") < n.indexOf("hairFront"), `${b.view} depth order`); }
// 4. parts hang on rig2d: posing an arm moves its sleeve with the elbow, the hand layer sits on the wrist, bone lengths hold
{ const P = C.standPose(ch, "front"); P.a.armR = -120; P.a.foreR = -40;
  const B = C.build(ch, P, { scale: 100, x: 500, y: 500 }), el = B.F.p.elbowR, sl = B.layers.find(l => l.name === "sleeveR");
  assert.ok(sl.polys[0].some(q => Math.hypot(q[0] - el[0], q[1] - el[1]) < 14), "sleeve follows the elbow");
  const hl = B.layers.find(l => l.name === "handR"); assert.ok(Math.hypot(hl.wrist[0] - B.F.p.wristR[0], hl.wrist[1] - B.F.p.wristR[1]) < 1e-6, "hand on the wrist");
  const v = R.validate(ch.rig, [C.standPose(ch, "side"), { ...C.standPose(ch, "side"), a: { ...C.standPose(ch, "side").a, armR: 20, foreR: 30 } }], { maxJump: 40 });
  assert.ok(v.ok, v.fails.join(" | ")); }
// 5. expressions and lip shapes change the face only
{ const a = C.build(ch, { ...C.standPose(ch, "3q"), expr: "joy" }, { scale: 100 }), b = C.build(ch, { ...C.standPose(ch, "3q"), expr: "neutral" }, { scale: 100 });
  assert.ok(a.layers.some(l => l.name === "lidClosed") && !b.layers.some(l => l.name === "lidClosed"), "joy closes the eyes in happy arcs");
  assert.ok(C.build(ch, { ...C.standPose(ch, "front"), mouth: "a" }, { scale: 100 }).layers.some(l => l.name === "mouth"), "lip flap A opens the mouth");
  assert.deepEqual(a.mark.torso, b.mark.torso, "the body does not change with the face"); }
// 6. draw runs on a recording 2D context (no browser), deterministic
const rec = () => { const log = []; return new Proxy({ log, canvas: { width: 1280, height: 720 } }, { get: (t, k) => k in t ? t[k] : (...a) => { log.push(k); }, set: (t, k, v) => (t[k] = v, true) }); };
{ const g1 = rec(), g2 = rec(), P = { ...C.standPose(ch, "3q"), hairT: .5, wind: [-.1, 0] };
  C.draw(g1, ch, P, { x: 640, y: 400, scale: 80, hands: false, rim: "#3FE0E8" }); C.draw(g2, ch, P, { x: 640, y: 400, scale: 80, hands: false, rim: "#3FE0E8" });
  assert.ok(g1.log.length > 300, "draws many paths"); assert.deepEqual(g1.log, g2.log, "same input, same calls"); }
{ const g = rec(); const chk = C.drawSheet(g, ch, { w: 2560, h: 1440, expressions: ["neutral", "worried", "joy"], actions: [], hands: false }); assert.ok(chk.ok, "sheet prints passing checks"); }
console.log("ok: cel_char (3 families pass A1-A16, balloon shoulder + high eyes fail, 4 views, rig2d skinning, expressions, deterministic draw)");

// 7. hair is layered locks on one 3D skull: every view has many locks, each with its own outline; the back view shows locks
//    (not one helmet mass) and the side view keeps the face clear of the side locks
{ const k = C.makeChar({ hair: { len: 1.15, sideLen: 1.0 }, outfit: { headband: { style: "alice" } } });
  for (const v of VIEWS) { const B = C.build(k, C.standPose(k, v), { scale: 100 }), front = B.layers.find(l => l.name === "hairFront");
    assert.ok(front.kind === "locks" && front.locks.length >= 12, `${v}: layered locks (${front.locks.length})`);
    assert.ok(front.locks.some(l => l.shade.length), `${v}: locks carry their own shadow shapes`); }
  const S = C.build(k, C.standPose(k, "side"), { scale: 100 }), eye = S.mark.eyes[0].c, locks = S.layers.find(l => l.name === "hairFront").locks;
  assert.ok(!locks.some(l => C.inside(l.poly, eye)), "profile: no lock covers the eye");
  assert.ok(S.layers.some(l => l.name === "headband"), "alice band drawn"); }
// 8. form shadows follow the fixed threshold: the shadow sits on the side away from the light and flips with it
{ const P = C.standPose(ch, "front"), arm = (light) => C.build(ch, P, { scale: 100, light }).layers.find(l => l.name === "armL");
  const cx = poly => poly.reduce((s, q) => s + q[0], 0) / poly.length;
  const a = arm([.6, .8]), b = arm([-.6, .8]);
  assert.ok(a.form?.length && b.form?.length, "arm has form shadows");
  const cArm = cx(a.polys[0]); assert.ok(cx(a.form[0].slice(0, 13)) > cArm - 1 && cx(b.form[0].slice(0, 13)) < cArm + 1, "terminator moves to the side away from the light"); }
// 9. elbow corrective: a bent elbow widens the flexed side (never a pinched hinge)
{ const w = fore => { const P = C.standPose(ch, "front"); P.a.foreL = fore; const B = C.build(ch, P, { scale: 100 }), A = B.layers.find(l => l.name === "armL"); return C.area(A.polys[0]) + C.area(A.polys[1]); };
  assert.ok(Math.abs(w(110)) > Math.abs(w(5)), "bent arm keeps (adds) volume at the elbow"); }
// 10. proportions: a heads change scales torso, legs and arms together (A15 elbow at the navel, wrist at the crotch)
{ const r = C.checkAnatomy(C.makeChar({ heads: 6.4 })); assert.ok(r.checks.filter(c => c.id.startsWith("A15")).every(c => c.ok), "A15 holds at 6.4 heads"); }
// 11. overlapping action: brows lead, the mouth follows; on twos; settles on the target with an overshoot on the way
{ const at = t => C.exprChange("neutral", "worried", t), W = C.EXPR.worried;
  assert.ok(at(.09).brow[1] > .1 && at(.09).mouth.open < .02, "brows move before the mouth");
  assert.deepEqual(at(.09), at(.12), "held on twos");
  assert.ok(Math.max(...[.2, .25, .3, .35].map(t => at(t).brow[1])) > W.brow[1], "Back ease overshoots");
  assert.ok(Math.abs(at(2).brow[1] - W.brow[1]) < 1e-9, "settles on the target"); }
console.log("ok: cel_char v2 (layered 3D-placed hair locks, fixed-threshold form shadows, elbow corrective, proportional heads, staggered expressions)");
// 12. hands: handedness survives mirroring (root.face −1), a forward reach keeps the palm down, the wrist stays in WRIST
{ const k = C.makeChar({ hair: { len: 1.1 } });
  for (const face of [1, -1]) for (const v of VIEWS) { const P = C.standPose(k, v, { face }); Object.assign(P.a, { armR: 12, foreR: 40, armL: 16, foreL: 46 }); P.hands = { L: "rest", R: "rest" };
    const r = C.checkHands(k, P); assert.ok(r.ok, `face ${face} ${v}: ${r.fails.join("; ")}`);
    if (face < 0) assert.ok(!C.checkHands(k, P, { mirrorHands: false }).ok, `face −1 ${v}: an unmirrored hand is caught as the wrong hand`);
    const B = C.build(k, P, { scale: 100 });
    for (const Lr of B.layers.filter(l => l.kind === "hand")) { const H = C.handParams(k, Lr, P);
      if (H.dir[1] < .75 && H.dir[1] > -.35) assert.ok(H.curl[1] > -.15, `face ${face} ${v} ${Lr.side}: fingers curl down/in, never up (${H.curl.map(x => x.toFixed(2))})`); } }
  const P = C.standPose(k, "front"); Object.assign(P.a, { armR: -60, foreR: -10, handR: 80 }); P.hands = { R: "rest" };
  const r = C.checkHands(k, P); assert.ok(r.ok, r.fails.join("; ")); }
console.log("ok: cel_char hands (handedness under mirroring, palm down on a reach, wrist range)");

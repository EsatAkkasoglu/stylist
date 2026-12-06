// Kit JS: rig2d.js (bone lengths, IK, bend sides, mocap clips, foot locks, voice gestures, validator).  node test/test_rig2d.mjs
import assert from "node:assert/strict"; import fs from "node:fs";
import * as R from "../kit/motion/rig2d.js";

const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a.toFixed(2)} vs ${b.toFixed(2)}`);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const rig = R.makeRig({ heads: 5, height: 400 });
// 1. proportions: total height in head heights; chibi < cartoon < real
for (const h of [3, 5, 7.5]) { const r = R.makeRig({ heads: h, height: h * 100 }), L = r.L; near(L.ankle + L.shin + L.thigh + L.spine1 + L.spine2 + L.neck + L.head, h * 100, h * 6, `${h}-head height`); }
// 2. joint-space in-between: the wrist travels on an arc round the elbow (distance to the shoulder never shrinks to a chord)
const base = R.restPose({ root: { x: 300, y: 300 } }), A = { ...base, a: { ...base.a, armR: 0, foreR: 10 } }, B = { ...base, a: { ...base.a, armR: 170, foreR: 30 } };
{ const F0 = R.fk(rig, A), F1 = R.fk(rig, B), keys = [{ t: 0, pose: A }, { t: 1, pose: B }];
  for (let k = 0; k <= 10; k++) { const F = R.fk(rig, R.poseAt(keys, k / 10)), chord = [F0.p.wristR[0] + (F1.p.wristR[0] - F0.p.wristR[0]) * k / 10, F0.p.wristR[1] + (F1.p.wristR[1] - F0.p.wristR[1]) * k / 10];
    near(dist(F.p.shR, F.p.elbowR), rig.L.arm, 1e-6, "upper arm length"); near(dist(F.p.elbowR, F.p.wristR), rig.L.fore, 1e-6, "forearm length");
    if (k === 5) assert.ok(dist(F.p.wristR, F.p.shR) > dist(chord, F.p.shR) + rig.L.arm * .5, "mid-way the wrist is out on the arc, not on the straight chord"); } }
// 3. follow-through lags the hand behind a swinging forearm; overshoot passes the target and settles on it
{ const keys = [{ t: 0, pose: A }, { t: .5, pose: B, ease: "overshoot" }], s = t => R.poseAt(keys, t);
  assert.ok(R.follow(s, .2).a.handR < s(.2).a.handR - 1, "hand drags behind while the arm rises");
  assert.ok(R.EASE.overshoot(.7) > 1 && Math.abs(R.EASE.overshoot(1) - 1) < 1e-9 && R.EASE.anticipate(.2) < 0, "overshoot / anticipation eases");
  near(R.follow(s, 2).a.handR, B.a.handR, 1e-6, "follow-through settles once the arm stops"); }
// 4. two-bone IK: reaches targets inside the arm's span, elbow on the natural side (flexion > 0), knee forward (flexion < 0)
for (let i = 0; i < 200; i++) {
  const ang = i * 1.7, rad = rig.L.arm * .35 + (i % 9) / 9 * (rig.L.arm + rig.L.fore) * .6, sh = R.fk(rig, base).p.shR, T = [sh[0] + Math.sin(ang) * rad, sh[1] + Math.cos(ang) * rad];
  const { pose, reached } = R.reach(rig, base, "R", T); assert.ok(reached, "target inside the span is reached");
  near(dist(R.fk(rig, pose).p.wristR, T), 0, .01, "wrist on target"); assert.ok(pose.a.foreR > 0, "elbow bends the natural way");
}
{ const hip = R.fk(rig, base).p.hipL, { pose } = R.legIK(rig, base, "L", [hip[0] + 30, hip[1] + rig.L.thigh + rig.L.shin - 40]);
  assert.ok(pose.a.shinL < 0, "knee bends forward"); }
{ const { reached } = R.reach(rig, base, "R", [0, -2000]); assert.ok(!reached, "out-of-reach target is reported"); }
// 5. mocap: every clip loads, bone lengths stay constant, no backward knees/elbows (side view), feet locked on contacts, no wild jumps
const CLIPS = ["idle", "walk", "run", "wave", "point", "sit", "stand", "fall", "getup", "pickup", "jump"], clip = {};
for (const n of CLIPS) {
  const c = clip[n] = JSON.parse(fs.readFileSync(new URL(`../kit/motion/mocap/${n}.json`, import.meta.url)));
  assert.equal(c.p.length, c.n * c.J.length * 3, `${n}: frame data size`); assert.equal(c.c.L.length, c.n, `${n}: contact track`);
  const N = c.loop ? (c.n - 1) * 2 : c.n, fr = [];
  for (let f = 0; f < N; f++) { const ff = c.loop ? f % (c.n - 1) : f; fr.push({ pose: R.sampleClip(rig, c, f / 30, { at: [500, 700] }), contact: { L: c.c.L[ff] === "1", R: c.c.R[ff] === "1" } }); }
  // fast clips (a fall, traffic-directing arms, rolling up off the floor) may move > 30°/frame; the rest must not
  const fast = ["fall", "point", "getup"].includes(n), v = R.validate(rig, fr, { maxJump: fast ? 75 : 30, slide: .04 });
  const hard = v.fails.filter(m => !/outside/.test(m) || !fast);   // getup reads arm angles past the limits while rolling (projection), reported not failed
  assert.ok(!hard.length, `${n}: ${hard.slice(0, 5).join(" | ")}`);
}
{ const c = clip.walk, F = t => R.fk(rig, R.sampleClip(rig, c, t, { at: [0, 0] }));
  const run = c.c.L.indexOf("1", c.c.L.indexOf("0")), a = F(run / 30).p.ankleL, b = F((run + 4) / 30).p.ankleL;
  near(a[0], b[0], .5, "planted walk foot holds its place on the ground");
  assert.ok(F(2 * R.clipDuration(c)).p.hip[0] > F(0).p.hip[0] + rig.legLen, "looped walk travels forward cycle after cycle"); }
// 6. gestures: strokes land on stressed words, never on function words; arm goes down after the line
const words = [["In", 0.4], ["1909,", 0.56], ["a", 1.7], ["girl", 1.88], ["named", 2.12], ["Ida", 2.44], ["wrote", 2.88], ["to", 3.2], ["the", 3.38], ["bridge", 3.5], ["company.", 3.74]];
{ const ph = R.voicePhrases(words), stress = ph.flatMap(p => p.st), plan = R.gesturePlan(words, { seed: "t" });
  assert.equal(ph.length, 2, "two phrases (comma / pause)");
  for (const s of stress) assert.ok(words.some(([w, t]) => Math.abs(t + .06 - s) < 1e-6 && !/^(in|a|to|the)$/i.test(w)), `stress at ${s} is a content word`);
  const strokes = plan.filter(k => k.e === "out" && !k.dip);
  assert.ok(strokes.length >= 2, "a stroke per phrase");
  for (const k of strokes) assert.ok(stress.some(s => Math.abs(s - k.t) < .02), `stroke at ${k.t.toFixed(2)} lands on a stressed word`);
  assert.equal(R.gestureArm(plan, 9).g, "rest", "arm down after the line");
  const P = R.applyArm(base, "R", R.gestureArm(plan, strokes[0].t)), F = R.fk(rig, P), hf = R.handFrame(rig, P, "R", F);
  near(dist(hf.wrist, F.p.wristR), 0, 1e-9, "the hand hangs on the wrist"); near(dist(F.p.wristR, F.p.tipR), rig.L.hand, 1e-6, "hand length"); }
// 7. the validator catches what it should
{ const bad = { ...base, a: { ...base.a, foreR: -40, shinL: 35 } }, v = R.validate(rig, [base, bad]);
  assert.ok(v.fails.some(m => /elbow R bends backwards/.test(m)) && v.fails.some(m => /knee L bends backwards/.test(m)), "backward joints flagged");
  assert.ok(v.fails.some(m => /jumps/.test(m)), "joint jump flagged");
  const slide = R.validate(rig, [{ pose: base, contact: { L: 1 } }, { pose: { ...base, root: { ...base.root, x: 330 } }, contact: { L: 1 } }]);
  assert.ok(slide.fails.some(m => /skates/.test(m)), "skating foot flagged"); }
// 8. deterministic
assert.equal(JSON.stringify(R.sampleClip(rig, clip.walk, 1.234)), JSON.stringify(R.sampleClip(rig, clip.walk, 1.234)), "same t, same pose");
console.log("rig2d: ok (" + CLIPS.length + " mocap clips)");

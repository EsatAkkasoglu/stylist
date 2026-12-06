// toon_character.js: pure helpers always; a real GLB headless when one exists (STYLIST_TEST_GLB, default the human_build demo).
//   node test/test_toon.mjs
import assert from "node:assert/strict";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import * as THREE from "three";
import { loadCharacter, sampleMocap, blendJoints, stepTime, EXPRESSIONS, STYLES } from "../kit/three/toon_character.js";

const run = JSON.parse(fs.readFileSync(new URL("../kit/motion/mocap/run.json", import.meta.url)));
const wave = JSON.parse(fs.readFileSync(new URL("../kit/motion/mocap/wave.json", import.meta.url)));
assert.equal(stepTime(0.0, 24, 2), 0); assert.equal(stepTime(1 / 24, 24, 2), 0); assert.equal(stepTime(2 / 24, 24, 2), 2 / 24, "on twos");
const a = sampleMocap(run, 0.3, { inPlace: true }); assert.deepEqual(a.hips.filter((_, i) => i !== 1), [0, 0], "in place");
assert.deepEqual(sampleMocap(run, 0.3), sampleMocap(run, 0.3), "deterministic");
assert.ok(sampleMocap(run, 2).hips[0] > sampleMocap(run, 1).hips[0], "looping run travels forward");
const m = blendJoints(sampleMocap(run, 0.1), sampleMocap(wave, 0.1), 0.5); assert.ok(Math.abs(m.head[1] - (sampleMocap(run, 0.1).head[1] + sampleMocap(wave, 0.1).head[1]) / 2) < 1e-9);
for (const k of ["cel", "flat", "painterly", "pixel"]) assert.ok(STYLES[k], k);
for (const k of ["neutral", "happy", "determined", "surprised"]) assert.ok(EXPRESSIONS[k], k);

const glb = process.env.STYLIST_TEST_GLB || path.join(os.homedir(), "stylist-lab", "char-r1", "deliver", "courier.glb");
if (fs.existsSync(glb)) {
  const buf = fs.readFileSync(glb), side = glb.replace(/\.glb$/, ".json");
  const info = fs.existsSync(side) ? JSON.parse(fs.readFileSync(side)) : undefined;
  const ch = await loadCharacter(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), { info, style: "cel" });
  for (const b of ["pelvis", "head", "hand_l", "index_03_l", "thumb_03_r"]) assert.ok(ch.bones[b], `bone ${b}`);
  assert.ok(ch.hulls.length === ch.meshes.length && ch.meshes.every(x => x.material.isShaderMaterial), "toon material + outline hull per mesh");
  ch.rest(); const g0 = Math.min(ch.world("foot_l").y, ch.world("ball_l").y);
  ch.mocap(run, 0.25, { inPlace: true, ground: true });
  const W = n => ch.world(n);
  assert.ok(Math.abs(Math.min(W("foot_l").y, W("foot_r").y, W("ball_l").y, W("ball_r").y) - g0) < 0.005, "grounded");
  const hipH = W("thigh_l").y; assert.ok(hipH > 0.5 && hipH < 1.2, `hips at ${hipH}`);
  const tgt = new THREE.Vector3(0.25, 1.1, 0.35); ch.reach("l", tgt, { pole: new THREE.Vector3(1, -0.3, -0.5) });
  assert.ok(W("hand_l").distanceTo(tgt) < 0.005, "arm IK reaches");
  const p = new THREE.Vector3(0.1, 0.42, 0.1); ch.reachFoot("l", p); assert.ok(W("foot_l").distanceTo(p) < 0.005, "leg IK reaches");
  if (ch.hands.includes("fist_L")) {
    const q0 = ch.bones.index_02_l.quaternion.clone(), r0 = ch.bones.index_02_r.quaternion.clone();
    ch.setHand("l", "fist"); assert.ok(ch.bones.index_02_l.quaternion.angleTo(q0) > 0.5, "fist bends the fingers");
    assert.ok(ch.bones.index_02_r.quaternion.angleTo(r0) < 1e-3, "only that hand");
  }
  ch.setExpression("surprised"); ch.update(new THREE.PerspectiveCamera());
  console.log("ok: toon_character (helpers + GLB headless)", path.basename(glb));
} else console.log("ok: toon_character helpers (no GLB: set STYLIST_TEST_GLB to test loading)");

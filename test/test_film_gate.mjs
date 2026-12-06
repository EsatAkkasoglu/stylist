// Kit JS: film_gate.js silent-era parts (hand-cranked time, orthochromatic print + tints, iris, double take, intertitles).
// node test/test_film_gate.mjs   (weave/flicker/slip are covered in test_hose_char.mjs)
import assert from "node:assert/strict";
import * as F from "../kit/motion/film_gate.js";

// 1. crank: drawing time never runs ahead or backwards; ~rate drawings a second (±jitter); uneven holds of 1-2 output frames
{ let prev = -1, holds = [], run = 1; const seen = new Set();
  for (let f = 0; f < 600; f++) { const t = f / 30, s = F.crank(t); assert.ok(s <= t + 1e-9 && s >= prev - 1e-9, `crank monotone, <= t (f ${f})`);
    assert.ok(t - s < 1 / (16 * .9), "a drawing is never held longer than one slow crank interval");
    if (f && Math.abs(s - prev) < 1e-9) run++; else if (f) { holds.push(run); run = 1; } prev = s; seen.add(s.toFixed(6)); }
  const perS = seen.size / 20; assert.ok(perS > 16 * .9 && perS < 16 * 1.1, `${perS} drawings/s at rate 16`);
  assert.ok(holds.includes(1) && holds.includes(2) && Math.max(...holds) <= 3, "uneven 1-2 frame holds, the period stutter");
  const fast = new Set(); for (let f = 0; f < 60; f++) fast.add(F.crank(10 + f / 30, { fast: [[10, 12, 22]] }).toFixed(6));
  assert.ok(fast.size / 2 > 20, "an undercranked window exposes more drawings"); assert.equal(F.crank(3.21), F.crank(3.21), "deterministic"); }

// 2. orthochromatic: red prints dark, blue pale, greys keep their order; whites crush to white; tint keeps black black
{ const red = F.orthoGrey(200, 40, 40), grey = F.orthoGrey(128, 128, 128), blue = F.orthoGrey(140, 180, 230);
  assert.ok(red < .25 && blue > .7 && red < grey && grey < blue, `ortho red ${red.toFixed(2)} grey ${grey.toFixed(2)} blue ${blue.toFixed(2)}`);
  for (let v = 1; v < 256; v++) assert.ok(F.orthoGrey(v, v, v) >= F.orthoGrey(v - 1, v - 1, v - 1), "grey ramp stays monotone");
  assert.equal(F.orthoGrey(240, 240, 240), 1, "near-white clips: crushed highlights"); assert.match(F.ortho("#C0302A"), /^#([0-9a-f]{2})\1\1$/);
  // orthoPass on a fake context: a red, a blue, a black and a white pixel, day tint
  const px = [200, 40, 40, 255, 140, 180, 230, 255, 0, 0, 0, 255, 255, 255, 255, 255], im = { data: Uint8ClampedArray.from(px) };
  F.orthoPass({ getImageData: () => im, putImageData: () => {} }, 0, 0, 4, 1, { tint: F.TINTS.day });
  const d = im.data; assert.ok(d[0] < d[4], "red darker than blue after the pass"); assert.deepEqual([...d.slice(8, 11)], [0, 0, 0], "black stays black");
  assert.ok(d[12] > d[14] && d[14] < 255, "white takes the amber dye"); }

// 3. iris: open 0 is shut, open 1 just clears the farthest corner; radius grows with open
{ const W = 1408, H = 1056; assert.equal(F.iris(null, W, H, 300, 400, 0), 0);
  const r1 = F.iris(null, W, H, 300, 400, 1); assert.ok(r1 >= Math.hypot(W - 300, H - 400), "fully open clears the far corner");
  assert.ok(F.iris(null, W, H, 300, 400, .3) < F.iris(null, W, H, 300, 400, .6)); }

// 4. double take: look, back (deadpan), snap back with brows up, then the reaction HOLDS
{ const seq = [0, 1, 2, 3, 4, 8, 20].map(i => F.take(5 + i / 16 * (1 + .07 * Math.sin(i)), 5)); assert.equal(F.take(4.9, 5).look, 0);   // drifted drawings still count right
  assert.deepEqual(seq.map(s => s.look), [1, 0, 0, 1, 1, 1, 1]); assert.equal(seq[3].brow, 1); assert.ok(seq[3].squash < 0, "one stretched drawing on the snap");
  assert.deepEqual(seq[5], seq[6], "the reaction is held, not wobbling"); }

// 5. intertitles: a shout shakes about 2 px (at 1080), narration and tender stay put; lines centre as a block
{ let mx = 0, moved = 0; for (let f = 0; f < 60; f++) { const s = F.intertitle(null, 1408, 1056, { mood: "shout", text: "NO!", t: f / 30 }).shake; mx = Math.max(mx, Math.abs(s[0]), Math.abs(s[1])); moved += s[0] !== 0; }
  assert.ok(mx <= 2 && mx > .5 && moved > 30, `shout shake ${mx.toFixed(2)} px`);
  for (const mood of ["narration", "tender"]) assert.deepEqual(F.intertitle(null, 1408, 1056, { mood, t: 1.3, text: "x" }).shake, [0, 0]);
  const L = F.intertitle(null, 1408, 1056, { text: ["a", "b"], baseline: 0 }).lines; assert.ok(Math.abs((L[0][1] + L[1][1]) / 2 - 528) < 1e-9 && L[0][0] === 704); }
console.log("film_gate silent-era ok");

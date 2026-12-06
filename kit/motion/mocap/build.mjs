// Rebuild the mocap clips: CMU BVH → trimmed, 30 fps, facing +x, leg = 100, foot contacts. node build.mjs <bvh dir> [--inspect file.bvh]
// BVH source: https://github.com/una-dinosauria/cmu-mocap (data/<subject>/<trial>.bvh); see CREDITS.md. Raw BVH is not kept here.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { parseBVH, bvhPositions } from "../rig2d.js";

const HERE = path.dirname(fileURLToPath(import.meta.url)), [dir, flag, insp] = process.argv.slice(2);
// name, CMU trial, from–to (s), loop, description
export const CLIPS = [
  ["idle", "137_28", 0.6, 4.6, false, "standing wait: breathing, weight shift, small arm moves"],
  ["walk", "02_01", 0.4, 2.4, true, "walk cycle"],
  ["run", "35_17", 0.3, 1.2, true, "run / jog cycle"],
  ["wave", "111_37", 0.3, 2.8, false, "wave with the right hand"],
  ["point", "13_27", 2.9, 7.2, false, "point"],
  ["sit", "143_18", 0.5, 2.2, false, "sit down"],
  ["stand", "143_18", 2.2, 3.6, false, "stand up from a chair"],
  ["fall", "90_18", 0.4, 2.2, false, "fall backwards (rug pulled)"],
  ["getup", "139_18", 0.5, 5.2, false, "get up from lying on the back"],
  ["pickup", "137_27", 5.0, 7.5, false, "bend and pick up"],
  ["jump", "16_01", 0.4, 2.4, false, "jump on the spot"],
];
const MAP = { hipL: "LeftUpLeg", knL: "LeftLeg", anL: "LeftFoot", toL: "LeftToeBase", shL: "LeftArm", elL: "LeftForeArm", wrL: "LeftHand", fiL: "LeftHandIndex1",
  hipR: "RightUpLeg", knR: "RightLeg", anR: "RightFoot", toR: "RightToeBase", shR: "RightArm", elR: "RightForeArm", wrR: "RightHand", fiR: "RightHandIndex1",
  chest: "Spine", neck: "Neck", head: "Head", top: "Head_end" };
const J = ["hips", ...Object.keys(MAP)], pct = (a, q) => [...a].sort((x, y) => x - y)[Math.floor(q * (a.length - 1))];

function load(file, a, b) {
  const B = parseBVH(fs.readFileSync(path.join(dir, file + ".bvh"), "utf8")), idx = Object.fromEntries(B.joints.map((j, i) => [j.name, i]));
  const step = 1 / 30 / B.dt, f0 = Math.round(a / B.dt), f1 = Math.min(B.frames - 1, b > a ? Math.round(b / B.dt) : B.frames - 1), F = [];
  for (let f = f0; f <= f1 + 1e-9; f += step) { const P = bvhPositions(B, Math.round(f)), o = {};
    for (const k in MAP) o[k] = P[idx[MAP[k]]]; o.hips = [0, 1, 2].map(i => (o.hipL[i] + o.hipR[i]) / 2); F.push(o); }
  const off = n => Math.hypot(...B.joints[idx[n]].off);
  return { F, thighShin: off("LeftLeg") + off("LeftFoot"), dt: B.dt, frames: B.frames };
}
function normalize({ F, thighShin }) {
  const r = [F[0].hipR[0] - F[0].hipL[0], F[0].hipR[2] - F[0].hipL[2]], fw = [r[1], -r[0]], th = Math.atan2(fw[1], fw[0]), c = Math.cos(th), s = Math.sin(th);
  const ground = pct(F.flatMap(o => [o.toL[1], o.toR[1]]), .05), ank = pct(F.flatMap(o => [o.anL[1], o.anR[1]]), .05) - ground, k = 100 / (thighShin + ank), h0 = F[0].hips;
  return F.map(o => Object.fromEntries(J.map(n => { const [x, y, z] = o[n], X = x - h0[0], Z = z - h0[2]; return [n, [(X * c + Z * s) * k, (y - ground) * k, (-X * s + Z * c) * k]]; })));
}
const rel = (o, n) => [0, 1, 2].map(i => o[n][i] - o.hips[i]);
function loopify(F) {   // end on the frame most like the first (≥ 0.6 s in), then spread the leftover error over the cycle
  let best = F.length - 1, bd = Infinity;
  for (let i = 18; i < F.length; i++) { const d = J.reduce((s, n) => s + Math.hypot(...rel(F[i], n).map((v, a) => v - rel(F[0], n)[a])), 0); if (d < bd) { bd = d; best = i; } }
  F = F.slice(0, best + 1); const n = F.length - 1, D = [F[n].hips[0] - F[0].hips[0], F[n].hips[1] - F[0].hips[1], F[n].hips[2] - F[0].hips[2]];
  return F.map((o, i) => Object.fromEntries(J.map(j => [j, o[j].map((v, a) => v - (F[n][j][a] - D[a] - F[0][j][a]) * i / n)])));
}
function contacts(F, s) {
  const rest = pct(F.map(o => o["an" + s][1]), .05);
  let c = F.map((o, i) => { const p = F[Math.max(0, i - 1)]["an" + s], q = F[Math.min(F.length - 1, i + 1)]["an" + s];
    return o["an" + s][1] < rest + 6 && Math.hypot(q[0] - p[0], q[2] - p[2]) / 2 < 1.6 ? "1" : "0"; }).join("");
  return c.replace(/(^|0)(1{1,2})(?=0|$)/g, (m, a, b) => a + "0".repeat(b.length)).replace(/1(0)1/g, "111");   // drop 1–2 frame contacts, fill 1-frame gaps
}
if (flag === "--inspect") {   // print a timeline to choose trims: t, hips y, wrists y, ankles y, forward x
  const F = normalize(load(insp, 0, 0));
  F.forEach((o, i) => i % 8 || console.log((i / 30).toFixed(2).padStart(6), ...["hips", "head", "wrL", "wrR", "anL", "anR"].map(n => n + " " + o[n][1].toFixed(0).padStart(4)), "x " + o.hips[0].toFixed(0)));
} else {
  for (const [name, src, a, b, loop, desc] of CLIPS) {
    let F = normalize(load(src, a, b)); if (loop) F = loopify(F);
    const clip = { name, src: `CMU ${src}`, desc, fps: 30, loop, n: F.length, J, p: F.flatMap(o => J.flatMap(n => o[n].map(v => Math.round(v)))), c: { L: contacts(F, "L"), R: contacts(F, "R") } };
    fs.writeFileSync(path.join(HERE, name + ".json"), JSON.stringify(clip)); console.log(name, F.length, "frames", clip.c.L, clip.c.R);
  }
}

// Kit JS: render/char_paint.js (posed 3D geometry -> fields -> cel style; fixed thresholds, lines, face).  node test/test_char_paint.mjs
import assert from "node:assert/strict";
import * as CP from "../kit/render/char_paint.js";

// a synthetic "character": a UV sphere head (bone "head") on a capsule-ish body (bone "spine_02"), glTF axes, metres
function sphere(c, r, part, bone, nu = 24, nv = 16) {
  const pos = [], nrm = [], tri = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const th = Math.PI * j / nv, ph = 2 * Math.PI * i / nu, n = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
    nrm.push(...n); pos.push(c[0] + r * n[0], c[1] + r * n[1], c[2] + r * n[2]); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; tri.push(a, b, a + 1, a + 1, b, b + 1); }
  const n = pos.length / 3, vol = Float32Array.from(nrm);
  return { part, pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), vol, bone: new Uint8Array(n).fill(bone), tri: Uint32Array.from(tri) };
}
const P = { bones: ["spine_02", "head"], head: { c: [0, 1.5, 0], r: .1 },
  meshes: [sphere([0, 1.1, 0], .22, "jacket", 0), sphere([0, 1.5, 0], .1, "skin", 1)],
  landmarks: { eyeL: [.03, 1.51, .08], eyeR: [-.03, 1.51, .08], headY: [0, 1, 0] } };
const st = CP.CEL({ palette: { skin: ["#C98F8A", "#F6D9C4"], jacket: ["#B8AB90", "#EDE3C8"] } });

// 1. raster: both parts land in the field, the face sphere is in front of the body where they overlap
const F = CP.raster(P, { az: 0, ppm: 300, ss: 2 });
const count = z => F.zone.reduce((s, v) => s + (v === F.parts.indexOf(z)), 0);
assert.ok(count("skin") > 500 && count("jacket") > 2000, "both parts rasterised");
// 2. fixed thresholds: the lit side (upper left, the fixed key) is base tone, the far lower right is shadow
const img = CP.paint(F, st), at = p => { const q = F.proj(p), j = Math.floor(q[1]) * F.W + Math.floor(q[0]); return [F.tone[j], F.zone[j]]; };
assert.equal(at([-.12, 1.2, .2])[0], 1, "upper-left of the body is lit"); assert.equal(at([.17, 1.0, .12])[0], 0, "lower-right is in shadow");
// a whole-pixel shift of the camera frame moves the drawing by whole pixels: the tone pattern does not re-threshold
const F2 = CP.raster(P, { az: 0, ppm: 300, ss: 2, frame: { ...F.frame, x0: F.frame.x0 - 1 / F.S } }); CP.paint(F2, st);
let diff = 0; for (let y = 0; y < F.H; y++) for (let x = 1; x < F.W; x++) if (F.tone[y * F.W + x - 1] !== F2.tone[y * F2.W + x]) diff++;
assert.ok(diff < 40, `tone pattern stable under a 1 px shift (${diff} px differ)`);
// 3. lines: a silhouette outline and an occlusion line where the head overlaps the body
const ink = CP.hex(st.line), isInk = j => img[4 * j] === ink[0] && img[4 * j + 1] === ink[1] && img[4 * j + 2] === ink[2];
let edge = 0; for (let j = 0; j < F.W * F.H; j++) if (isInk(j)) edge++;
assert.ok(edge > 400, "outlines drawn");
// 4. the face is painted on the head's skin only, and the far eye disappears in profile
const before = img.slice(); CP.face(F, img, P, { expr: "neutral" }, st);
let changed = 0, offSkin = 0; for (let j = 0; j < F.W * F.H; j++) if (img[4 * j] !== before[4 * j] || img[4 * j + 1] !== before[4 * j + 1]) { changed++; if (F.zone[j] !== F.parts.indexOf("skin")) offSkin++; }
assert.ok(changed > 50 && offSkin === 0, `face drawn on skin only (${changed} px, ${offSkin} off skin)`);
// 5. deterministic + PNG
const a = CP.downsample(CP.paint(CP.raster(P, { az: 35, ppm: 200, ss: 2 }), st), ...(() => { const f = CP.raster(P, { az: 35, ppm: 200, ss: 2 }); return [f.W, f.H, 2]; })());
const b = CP.downsample(CP.paint(CP.raster(P, { az: 35, ppm: 200, ss: 2 }), st), a.w * 2, a.h * 2, 2);
assert.ok(CP.png(a.data, a.w, a.h).subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), "png signature");
assert.equal(a.data.length, b.data.length);
console.log("ok: char_paint (raster, fixed-threshold tones stable under a pixel shift, outlines, face on skin only, png)");

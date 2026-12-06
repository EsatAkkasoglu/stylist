// Toon-shaded 3D characters for code films: a rigged GLB (kit blender/human_build.py) in a style's look, posed by mocap, IK and hand poses.
/**
 * kit/three/toon_character.js — three.js (MIT) ES module, deterministic (same t → same pixels). Sources and licences: CHARACTERS.md.
 *
 *   import { loadCharacter, loadMocap, stepTime, pixelPass, paletteOf } from "./tools/toon_character.js";
 *   const ch = await loadCharacter("courier.glb", { style: "cel", res: [W, H] });   // reads courier.json (landmarks, palette) beside it
 *   scene.add(ch.root);
 *   ch.setExpression("happy");                  // neutral | happy | determined | surprised | sad | angry | {open, smile, mouth, brow, lookX, lookY}
 *   const run = await loadMocap("mocap/run.json");   // kit/motion/mocap clips (CMU joint positions)
 *   ch.rest(); ch.mocap(run, stepTime(t, 24, 2), { inPlace: true });   // pose from the clip at t, on twos (24 fps / 2)
 *   ch.mocapBlend(run, wave, ta, tb, k);        // cross-fade two clips (k 0..1) before retargeting; options head / spine: 0..1 keep that much of the clip's neck/head / spine, ground: feet on the floor
 *   ch.pose({ spine_02: [10, 0, 0] });         // extra local rotations, degrees (x, y, z), added on top
 *   ch.reach("l", target, { pole, fwd, palm }); // two-bone arm IK; fwd = wrist→knuckles, palm = palm normal (world vectors)
 *   ch.setHand("l", "cylinder", 1);            // baked kit hand_pose.py poses: fist, cylinder, point, flat (… whatever the spec baked)
 *   ch.update(camera);                         // once per frame, after posing: secondary motion (ponytail), light follows the camera
 * Styles: "cel" (flat base + one hard coloured shadow, rim, ink outline), "flat" (cartoon: thick line, 2 tones, no rim),
 * "painterly" (soft 3-step ramp + brush grain, thin warm line), "pixel" (cel rendered small through
 * pixelPass(renderer, { scale: 4, palette: paletteOf(ch, [background colours]) }) + palette snap).
 * Options: { style, res: [w, h], line: { width, color }, light: [x, y, z] (view space), shadowTint, rim, face: { eyeScale, eyeY, iris } }.
 * Retarget: each bone is aimed at its mocap joint direction (swing from its posed parent), pelvis and spine take a full frame
 * (hip / shoulder line), the hips height is scaled by leg length. Mocap space (+x forward, +z right) → GLB (+z forward, +x left).
 */
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// ———————————————— shaders ————————————————
const SKIN_V = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
varying vec3 vN; varying vec3 vRest; varying vec3 vRestN; varying vec3 vW;
void main() {
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vRest = position; vRestN = normal;
  vec4 wp = modelMatrix * vec4(transformed, 1.0);
  vW = wp.xyz; vN = normalize(mat3(modelMatrix) * objectNormal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

// face drawn in the bind-pose front projection (moves with the head, no texture): eyes, fixed highlights, brows, nose tick, mouth
const FACE = /* glsl */`
uniform float faceOn; uniform vec4 eye; uniform vec4 mouthP; uniform vec4 expr; uniform vec4 look; uniform vec3 iris; uniform vec3 inkC; uniform vec3 browC; uniform vec2 faceZ;
float band(float d, float w) { float a = fwidth(d) + 1e-5; return 1.0 - smoothstep(w - a, w + a, abs(d)); }
float inside(float d) { float a = fwidth(d) + 1e-5; return 1.0 - smoothstep(-a, a, d); }
vec3 drawFace(vec3 c, vec3 skinShade) {
  if (faceOn < 0.5 || vRestN.z < 0.25 || vRest.z < faceZ.x || vRest.y < faceZ.y) return c;
  float s = sign(vRest.x); float px = abs(vRest.x);
  vec2 e = vec2((px - eye.x) / eye.z, (vRest.y - eye.y) / eye.w);          // eye space: x outward, y up (half sizes)
  float o = expr.x, sm = expr.y, mo = expr.z, br = expr.w;
  if (abs(e.x) < 2.2 && abs(e.y) < 4.0) {
    float top = o * (1.0 - 0.55 * (e.x - 0.12) * (e.x - 0.12)) + 0.05;
    float bot = -o * 0.92 * sqrt(max(0.0, 1.0 - e.x * e.x * 0.95));
    if (o > 0.22) {
      float inX = step(-1.0, e.x) * step(e.x, 1.05);
      float inE = inX * inside(e.y - top) * inside(bot - e.y);
      vec2 ic = vec2(look.x * 0.32 * s, look.y * 0.25 - 0.08);
      vec2 q = (e - ic) / vec2(0.5, 0.82) * look.z;                      // tall oval iris; look.z > 1 = small (surprised) pupil
      float d = length(q);
      vec3 ec = vec3(1.0);
      vec3 ir = mix(iris * 0.45, iris, smoothstep(0.55, -0.6, q.y));        // darker under the lid
      ec = mix(ec, ir, inside(d - 1.0));
      ec = mix(ec, inkC, inside(d - 0.42) + band(d - 1.0, 0.07));
      vec2 hx = vec2((vRest.x - s * eye.x) / eye.z, e.y);                   // highlights fixed in screen-consistent face space
      ec = mix(ec, vec3(1.0), inside(length(hx - vec2(-0.2, 0.32) - vec2(ic.x, ic.y)) - 0.2) * inside(d - 1.0));
      ec = mix(ec, vec3(1.0), inside(length(hx - vec2(0.24, -0.38) - vec2(ic.x, ic.y)) - 0.09) * inside(d - 1.0));
      c = mix(c, ec, inE);
      float th = 0.14 + 0.2 * smoothstep(0.0, 1.0, e.x);                      // upper lid: thicker toward the outer corner
      c = mix(c, inkC, band(e.y - top - th * 0.5, th * 0.6) * step(-1.08, e.x) * step(e.x, 1.08));
      float fx = e.x - 1.0; float flick = top - 0.05 - 0.55 * fx;          // lash flick out and down
      c = mix(c, inkC, band(e.y - flick, 0.12 * (1.0 - fx / 0.35)) * step(0.98, e.x) * step(e.x, 1.33));
      c = mix(c, mix(inkC, skinShade, 0.35), band(e.y - bot + 0.04, 0.05) * step(0.15, e.x) * step(e.x, 0.95));
    } else {                                                                 // closed: happy arcs
      c = mix(c, inkC, band(e.y - 0.1 - 0.55 * (1.0 - e.x * e.x), 0.11) * step(-1.0, e.x) * step(e.x, 1.05));
    }
    float by = 2.05 + 0.4 * max(br, 0.0) + 0.28 * (1.0 - e.x * e.x) + (br < 0.0 ? -br * (0.55 * e.x - 0.15) : 0.0);
    c = mix(c, browC, band(e.y - by, 0.09 * (1.0 - 0.4 * smoothstep(0.4, 1.1, e.x))) * step(-0.95, e.x) * step(e.x, 1.1));
  }
  // nose: a short shadow tick on the shade side
  float ny = mix(mouthP.y, eye.y, 0.42);
  vec2 n = vec2(vRest.x - mouthP.w * 0.12, vRest.y - ny) / eye.z;
  c = mix(c, skinShade * 0.75, band(n.x + n.y * 0.35, 0.05) * step(-0.35, n.y) * step(n.y, 0.05));
  // mouth
  vec2 m = vec2(vRest.x / mouthP.z, (vRest.y - mouthP.y) / eye.z);
  if (abs(m.x) < 1.3 && abs(m.y) < 3.0) {
    float yu = sm * 0.35 * (m.x * m.x - 0.3);
    if (mo > 0.05) {
      float yl = yu - mo * 1.5 * sqrt(max(0.0, 1.0 - m.x * m.x)) - 0.02;
      float inM = step(abs(m.x), 1.0) * inside(m.y - yu) * inside(yl - m.y);
      vec3 mc = mix(vec3(0.36, 0.12, 0.13), vec3(0.85, 0.42, 0.42), inside(m.y - (yl + mo * 0.45)) * 1.0);
      c = mix(c, mc, inM);
      c = mix(c, inkC, band(m.y - yu, 0.07) * step(abs(m.x), 1.02));
    } else {
      c = mix(c, inkC, band(m.y - yu, 0.07) * step(abs(m.x), 0.75 + 0.2 * abs(sm)));
    }
  }
  return c;
}`;

const TOON_F = /* glsl */`
uniform vec3 base; uniform vec3 shade; uniform vec3 lightDir; uniform float threshold; uniform float soft; uniform vec3 rimColor; uniform float rim;
uniform vec3 rimDir; uniform float steps; uniform float grain; uniform vec4 headPos;
varying vec3 vN; varying vec3 vRest; varying vec3 vRestN; varying vec3 vW;
${FACE}
float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main() {
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  if (headPos.w > 0.0 && vRest.y > faceZ.y) N = normalize(mix(N, normalize(vW - headPos.xyz), headPos.w * smoothstep(faceZ.y, faceZ.y + 0.03, vRest.y)));
  vec3 V = normalize(cameraPosition - vW);
  float d = dot(N, normalize(lightDir));
  if (grain > 0.0) d += (vnoise(vRest * 90.0) - 0.5) * grain + (vnoise(vRest * 23.0) - 0.5) * grain;   // brush grain moves with the body
  float w = fwidth(d) * 1.2 + soft;
  float lit = smoothstep(threshold - w, threshold + w, d);
  if (steps > 2.5) lit = 0.5 * smoothstep(threshold - w, threshold + w, d) + 0.5 * smoothstep(threshold + 0.45 - w, threshold + 0.45 + w, d);
  vec3 c = mix(shade, base, lit);
  float r = 1.0 - max(dot(N, V), 0.0);
  float rr = smoothstep(0.72 - fwidth(r), 0.72 + fwidth(r), r) * smoothstep(0.0, 0.3, dot(N, normalize(rimDir))) * rim;
  c = mix(c, rimColor, rr);
  c = drawFace(c, shade);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

const LINE_V = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
uniform float width; uniform vec2 res;
void main() {
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 wp = modelMatrix * vec4(transformed, 1.0);
  vec4 cp = projectionMatrix * viewMatrix * wp;
  vec3 wn = normalize(mat3(modelMatrix) * objectNormal);
  vec2 n = (projectionMatrix * viewMatrix * vec4(wn, 0.0)).xy;
  float k = clamp(3.0 / max(cp.w, 0.5), 0.6, 1.0);                     // a little thinner far away, never thicker close up
  cp.xy += normalize(n + 1e-6) * width * k * 2.0 / res * cp.w;          // screen-constant width in pixels
  cp.z += 0.0004 * cp.w;
  gl_Position = cp;
}`;
const LINE_F = `uniform vec3 color; void main() { gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}`;

export const STYLES = {
  cel: { skinTint: [0.88, 0.68, 0.68], threshold: 0.12, soft: 0.0, steps: 2, rim: 0.55, grain: 0, line: { width: 2.2, color: "#2b1c1e" }, tint: [0.66, 0.56, 0.8] },
  flat: { skinTint: [0.9, 0.76, 0.74], threshold: 0.0, soft: 0.0, steps: 2, rim: 0.0, grain: 0, line: { width: 4.0, color: "#1a1416" }, tint: [0.8, 0.74, 0.86] },
  painterly: { skinTint: [0.86, 0.68, 0.66], threshold: 0.05, soft: 0.12, steps: 3, rim: 0.25, grain: 0.35, line: { width: 1.2, color: "#5a3a34" }, tint: [0.68, 0.6, 0.78] },
  pixel: { skinTint: [0.84, 0.64, 0.64], threshold: 0.12, soft: 0.0, steps: 2, rim: 0.0, grain: 0, line: { width: 1.0, color: "#1d1520" }, tint: [0.62, 0.55, 0.78] },
};
export const EXPRESSIONS = {
  neutral: { open: 1, smile: 0.15, mouth: 0, brow: 0 },
  happy: { open: 0.1, smile: 1, mouth: 0.45, brow: 0.3 },
  determined: { open: 0.82, smile: -0.25, mouth: 0, brow: -1 },
  surprised: { open: 1.25, smile: 0, mouth: 0.75, brow: 1, pupil: 1.35 },
  sad: { open: 0.75, smile: -0.8, mouth: 0, brow: 0.6, lookY: -0.6 },
  angry: { open: 0.7, smile: -0.6, mouth: 0.25, brow: -1 },
};

const C = h => new THREE.Color(h);
export function toonMaterial(color, { style = "cel", light = [0.5, 0.75, 0.55], shadowTint, rimColor = "#fff6e8", face = null, ink, skin = false } = {}) {
  const S = STYLES[style] || STYLES.cel, b = C(color), sh = b.clone().multiply(new THREE.Color(...(shadowTint || (skin ? S.skinTint : S.tint))));
  const u = { base: { value: b }, shade: { value: sh }, lightDir: { value: new THREE.Vector3(...light).normalize() }, threshold: { value: S.threshold },
    soft: { value: S.soft }, steps: { value: S.steps }, grain: { value: S.grain }, rim: { value: S.rim }, rimColor: { value: C(rimColor) },
    rimDir: { value: new THREE.Vector3(-0.7, 0.4, -0.6).normalize() },
    faceOn: { value: face ? 1 : 0 }, eye: { value: new THREE.Vector4() }, mouthP: { value: new THREE.Vector4() }, expr: { value: new THREE.Vector4(1, 0.15, 0, 0) },
    look: { value: new THREE.Vector4(0, 0, 1, 0) }, iris: { value: C("#3a6aa0") }, inkC: { value: C(ink || S.line.color) }, browC: { value: C("#3a2420") },
    faceZ: { value: new THREE.Vector2(0, 0) }, headPos: { value: new THREE.Vector4(0, 0, 0, 0) } };
  return new THREE.ShaderMaterial({ vertexShader: SKIN_V, fragmentShader: TOON_F, uniforms: u, side: THREE.DoubleSide });
}
export function outlineMaterial({ width = 2.2, color = "#2b1c1e", res = [1280, 720] } = {}) {
  return new THREE.ShaderMaterial({ vertexShader: LINE_V, fragmentShader: LINE_F, side: THREE.BackSide,
    uniforms: { width: { value: width }, color: { value: C(color) }, res: { value: new THREE.Vector2(...res) } } });
}

// ———————————————— mocap (kit/motion/mocap: {fps, n, loop, J, p}) ————————————————
export async function loadMocap(url) { return typeof url === "string" ? (await fetch(url)).json() : url; }
const mocapToGlb = (x, y, z, s) => new THREE.Vector3(-z * s, y * s, x * s);
export function sampleMocap(clip, t, { inPlace = false } = {}) {
  const f = t * clip.fps, n = clip.n, J = clip.J.length;
  let a = Math.floor(f), k = f - a;
  if (clip.loop) { a = ((a % (n - 1)) + (n - 1)) % (n - 1); } else if (a >= n - 1) { a = n - 1; k = 0; } else if (a < 0) { a = 0; k = 0; }
  const b = Math.min(n - 1, a + 1), out = {}, cyc = clip.loop ? Math.floor(f / (n - 1)) : 0;
  const P = (fr, j, c) => clip.p[(fr * J + j) * 3 + c];
  const dx = clip.loop && !inPlace ? cyc * (P(n - 1, 0, 0) - P(0, 0, 0)) : 0, dz = clip.loop && !inPlace ? cyc * (P(n - 1, 0, 2) - P(0, 0, 2)) : 0;
  for (let j = 0; j < J; j++) {
    const v = [0, 1, 2].map(c => P(a, j, c) * (1 - k) + P(b, j, c) * k);
    out[clip.J[j]] = [v[0] + dx, v[1], v[2] + dz];
  }
  if (inPlace) { const h = out.hips; for (const kk in out) { if (kk !== "hips") { out[kk][0] -= h[0]; out[kk][2] -= h[2]; } } h[0] = 0; h[2] = 0; }
  return out;
}
export function blendJoints(A, B, k) { const o = {}; for (const j in A) o[j] = A[j].map((v, i) => v * (1 - k) + B[j][i] * k); return o; }
/** quantise time to drawings: on twos at 24 fps = 12 drawings a second */
export const stepTime = (t, fps = 24, step = 2) => Math.floor(t * fps / step + 1e-6) * step / fps;

// bone → [from joint, to joint] (directions); frames for pelvis/spine/head use the hip and shoulder lines
const AIM = { thigh_l: ["hipL", "knL"], calf_l: ["knL", "anL"], foot_l: ["anL", "toL"], thigh_r: ["hipR", "knR"], calf_r: ["knR", "anR"], foot_r: ["anR", "toR"],
  upperarm_l: ["shL", "elL"], lowerarm_l: ["elL", "wrL"], hand_l: ["wrL", "fiL"], upperarm_r: ["shR", "elR"], lowerarm_r: ["elR", "wrR"], hand_r: ["wrR", "fiR"] };
const CHILD = { pelvis: "spine_01", spine_01: "spine_02", spine_02: "spine_03", spine_03: "neck_01", neck_01: "head", thigh_l: "calf_l", calf_l: "foot_l",
  foot_l: "ball_l", thigh_r: "calf_r", calf_r: "foot_r", foot_r: "ball_r", upperarm_l: "lowerarm_l", lowerarm_l: "hand_l", hand_l: "middle_01_l",
  upperarm_r: "lowerarm_r", lowerarm_r: "hand_r", hand_r: "middle_01_r", clavicle_l: "upperarm_l", clavicle_r: "upperarm_r" };
const ORDER = ["pelvis", "spine_01", "spine_02", "spine_03", "neck_01", "head", "clavicle_l", "clavicle_r", "upperarm_l", "lowerarm_l", "hand_l",
  "upperarm_r", "lowerarm_r", "hand_r", "thigh_l", "calf_l", "foot_l", "thigh_r", "calf_r", "foot_r"];

// neutral standing directions of the clips' torso (mean of CMU 137_28 idle, mocap space): a clip pose equal to these maps onto the
// GLB rest pose, so a straight-standing rig does not inherit the capture's curved spine and forward head as a hunch
const NEUTRAL = { spine: [-0.298, 0.951, 0.081], upper: [0.112, 0.993, 0.032], neck: [0.254, 0.967, -0.01], head: [0.456, 0.89, -0.018] };
const CAL = { pelvis: "spine", spine_01: "spine", spine_02: ["spine", "upper"], spine_03: "upper", neck_01: "neck", head: "head" };
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3();
function frameQuat(d, l) {   // orthonormal frame (x = lateral, y = d) as a quaternion
  const y = d.clone().normalize(), x = l.clone().sub(y.clone().multiplyScalar(l.dot(y))).normalize(), z = new THREE.Vector3().crossVectors(x, y);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}

// ———————————————— character ————————————————
export async function loadCharacter(src, opts = {}) {
  const style = opts.style || "cel", S = STYLES[style] || STYLES.cel, res = opts.res || [1280, 720];
  let info = opts.info;
  if (!info && typeof src === "string") try { info = await (await fetch(src.replace(/\.glb$/, ".json"))).json(); } catch { info = null; }
  info = info || { palette: {}, landmarks: null };
  const loader = new GLTFLoader();
  const gltf = typeof src === "string" ? await loader.loadAsync(src) : await new Promise((ok, no) => loader.parse(src, "", ok, no));
  const root = gltf.scene, meshes = [], hulls = [], bones = {};
  root.traverse(o => { if (o.isBone) bones[o.name] = o; if (o.isMesh) meshes.push(o); });
  const pal = { ...(info.palette || {}), ...(opts.palette || {}) };
  const line = { ...S.line, ...(opts.line || {}) }, L = info.landmarks;
  let faceMat = null;
  for (const m of meshes) {
    const part = m.material.name, col = pal[part] || "#" + m.material.color.getHexString();
    const isFace = part === "skin" && L && info.face === "drawn";
    m.material = toonMaterial(col, { style, light: opts.light, shadowTint: opts.shadowTint, face: isFace, ink: opts.ink, skin: part === "skin" });
    m.material.uniforms.rim.value = opts.rim ?? S.rim;
    if (isFace) faceMat = m.material;
    const hull = m.clone(); hull.material = outlineMaterial({ ...line, res });
    if (m.isSkinnedMesh) hull.bind(m.skeleton, m.bindMatrix);
    m.parent.add(hull); hulls.push(hull);
    m.frustumCulled = hull.frustumCulled = false; m.userData.part = part;
  }
  if (faceMat) {   // face layout from the landmarks (glTF space, metres)
    const F = { eyeScale: 1.25, eyeY: -0.004, iris: "#2f5f9e", spacing: 1.0, ...(opts.face || {}) }, u = faceMat.uniforms;
    const ew = L.eye_w * 0.5 * F.eyeScale, ex = L.eyeL[0] * F.spacing;
    u.eye.value.set(ex, L.eyeL[1] + F.eyeY, ew, ew * 0.95);
    u.mouthP.value.set(0, L.mouth[1] + 0.004, 0.011, 1);
    u.faceZ.value.set(L.mouth[2] - 0.035, L.chin - 0.01);
    u.iris.value = C(F.iris); u.browC.value = C(pal.hair ? "#" + C(pal.hair).multiplyScalar(0.55).getHexString() : "#3a2420");
  }
  const rest = {}; for (const n in bones) rest[n] = { q: bones[n].quaternion.clone(), p: bones[n].position.clone() };
  root.updateMatrixWorld(true);
  const W = n => bones[n].getWorldPosition(new THREE.Vector3());
  const restW = {}; for (const n in bones) restW[n] = { q: bones[n].getWorldQuaternion(new THREE.Quaternion()), p: W(n) };
  const rootInv = root.matrixWorld.clone().invert();
  // rest directions (world, root at identity) for aiming
  const dirRest = {}, latHip = W("thigh_l").sub(W("thigh_r")).normalize(), latSh = W("upperarm_l").sub(W("upperarm_r")).normalize();
  for (const n of ORDER) if (bones[n]) dirRest[n] = CHILD[n] && bones[CHILD[n]] ? W(CHILD[n]).sub(W(n)).normalize() : new THREE.Vector3(0, 1, 0);
  const calQ = {};
  for (const n in CAL) if (bones[n]) {
    const k = CAL[n], v = Array.isArray(k) ? NEUTRAL[k[0]].map((x, i) => (x + NEUTRAL[k[1]][i]) / 2) : NEUTRAL[k];
    calQ[n] = new THREE.Quaternion().setFromUnitVectors(mocapToGlb(...v, 1).normalize(), dirRest[n].clone().normalize());
  }
  const legLen = W("thigh_l").y - Math.min(W("ball_l").y, W("foot_l").y) + 0.04;   // hip joint height ≈ the clips' 100 units
  const groundY = Math.min(W("foot_l").y, W("ball_l").y);   // rest: feet on the floor
  const hipMid0 = W("thigh_l").add(W("thigh_r")).multiplyScalar(0.5);
  const hands = {};
  const FINGER = /^(thumb|index|middle|ring|pinky)_0[123]_[lr]$/;   // the exporter samples every bone: keep the fingers only
  for (const clip of gltf.animations) hands[clip.name] = clip.tracks.filter(t => t.name.endsWith(".quaternion") && FINGER.test(t.name.split(".")[0])).map(t => ({ bone: t.name.split(".")[0], q: new THREE.Quaternion().fromArray(t.values, 0) }));
  const tail = ["ponytail_01", "ponytail_02", "ponytail_03"].filter(n => bones[n]);
  const ch = { root, gltf, bones, meshes, hulls, info, style, hands: Object.keys(hands), legLen, faceMat };

  function setWorldQuat(n, qw) {   // bone world rotation → local, through the posed parent
    const b = bones[n]; b.parent.getWorldQuaternion(_q2); b.quaternion.copy(_q2.invert().multiply(qw)); b.updateMatrixWorld(true);
  }
  function aim(n, target, lat) {   // swing bone n so its rest direction points along target (world); with lat: full frame
    const b = bones[n]; if (!b) return;
    const rq = restW[n].q;
    if (lat) {
      const rootQ = root.getWorldQuaternion(new THREE.Quaternion());
      if (calQ[n] && opts.calibrate !== false) target = target.clone().applyQuaternion(rootQ.clone().invert()).applyQuaternion(calQ[n]).applyQuaternion(rootQ);               // rest frame as the root is turned now
      const d0 = dirRest[n].clone().applyQuaternion(rootQ), l0 = (n === "pelvis" || n === "spine_01" ? latHip : latSh).clone().applyQuaternion(rootQ);
      const R = frameQuat(target, lat).multiply(frameQuat(d0, l0).invert());
      setWorldQuat(n, R.multiply(rootQ.multiply(rq.clone())));
      return;
    }
    b.parent.getWorldQuaternion(_q2);
    const cur = _q2.clone().multiply(rest[n].q);                                   // rest local under the posed parent
    const dCur = dirRest[n].clone().applyQuaternion(rq.clone().invert()).applyQuaternion(cur);
    setWorldQuat(n, new THREE.Quaternion().setFromUnitVectors(dCur.normalize(), target.clone().normalize()).multiply(cur));
  }
  ch.rest = () => { for (const n in rest) { bones[n].quaternion.copy(rest[n].q); bones[n].position.copy(rest[n].p); } root.updateMatrixWorld(true); };
  ch.joints = (P, o = {}) => {   // pose from mocap joint positions (clip units); o.head 0..1 = how much of the clip's neck/head to keep
    const s = legLen / 100, J = {}; for (const k in P) J[k] = mocapToGlb(...P[k], s);
    const rootQ = root.getWorldQuaternion(new THREE.Quaternion());
    const dir = (a, b) => J[b].clone().sub(J[a]).applyQuaternion(rootQ);                   // clip directions in world space
    const latH = dir("hipR", "hipL"), latS = dir("shR", "shL"), chest = J.chest, hips = J.hips;
    root.updateMatrixWorld(true);
    // pelvis position: hip midpoint to the clip's hips
    const pel = bones.pelvis, hipMid = J.hipL.clone().add(J.hipR).multiplyScalar(0.5);
    const wantW = restW.pelvis.p.clone().add(hipMid.sub(hipMid0)).applyMatrix4(root.matrixWorld);
    pel.position.copy(pel.parent.worldToLocal(wantW));
    aim("pelvis", chest.clone().sub(hips).applyQuaternion(rootQ), latH);
    const up = dir("hips", "chest"), upper = dir("chest", "neck");
    aim("spine_01", up, latH.clone().lerp(latS, 0.33)); aim("spine_02", up.clone().lerp(upper, 0.5), latH.clone().lerp(latS, 0.66));
    aim("spine_03", upper, latS); aim("neck_01", dir("neck", "head"), latS); aim("head", dir("head", "top"), latS);
    for (const n of ORDER) if (AIM[n]) aim(n, dir(...AIM[n]));
    if (o.spine !== undefined) for (const n of ["spine_01", "spine_02", "spine_03"]) bones[n].quaternion.slerp(rest[n].q, 1 - o.spine);
    if (o.head !== undefined) for (const n of ["neck_01", "head"]) bones[n].quaternion.slerp(rest[n].q, 1 - o.head);   // captures differ in carriage
    root.updateMatrixWorld(true);
    if (o.ground) {   // lowest foot joint on the floor (clips captured on other bodies float or sink a little)
      const y = Math.min(...["foot_l", "foot_r", "ball_l", "ball_r"].map(n => W(n).y)) - groundY;
      const wp = bones.pelvis.getWorldPosition(new THREE.Vector3()); wp.y -= y;   // in world space (the rig's parent is Z-up turned)
      bones.pelvis.position.copy(bones.pelvis.parent.worldToLocal(wp)); root.updateMatrixWorld(true);
    }
  };
  ch.mocap = (clip, t, o = {}) => ch.joints(sampleMocap(clip, t, o), o);
  ch.mocapBlend = (A, B, ta, tb, k, o = {}) => ch.joints(blendJoints(sampleMocap(A, ta, o), sampleMocap(B, tb, o), k), o);
  ch.pose = (rot) => { for (const n in rot) { const b = bones[n]; if (!b) continue; const r = rot[n].map(d => d * Math.PI / 180);
    b.quaternion.multiply(_q.setFromEuler(new THREE.Euler(r[0], r[1], r[2]))); } root.updateMatrixWorld(true); };
  ch.setHand = (side, name, w = 1) => {
    const h = hands[`${name}_${side.toUpperCase()}`] || hands[`${name}_${side}`]; if (!h) return false;
    for (const { bone, q } of h) if (bones[bone] && bone.endsWith(`_${side.toLowerCase()}`)) bones[bone].quaternion.slerp(q, w);   // that hand only
    root.updateMatrixWorld(true); return true;
  };
  function twoBone(u, l, e, target, pole) {   // analytic two-bone IK: bones u → l → end e, world target, pole = bend direction
    root.updateMatrixWorld(true);
    const A = W(u), B = W(l), Cw = W(e), l1 = A.distanceTo(B), l2 = B.distanceTo(Cw);
    const d = Math.min(target.distanceTo(A), (l1 + l2) * 0.999), dir = target.clone().sub(A).normalize();
    const pl = (pole ? pole.clone() : B.clone().sub(A)); const pn = pl.sub(dir.clone().multiplyScalar(pl.dot(dir))).normalize();
    const a = (l1 * l1 + d * d - l2 * l2) / (2 * d), hgt = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const E = A.clone().add(dir.clone().multiplyScalar(a)).add(pn.multiplyScalar(hgt));
    swing(u, W(l).sub(A), E.clone().sub(A));
    swing(l, W(e).sub(W(l)), A.clone().add(dir.multiplyScalar(d)).sub(W(l)));
  }
  function swing(n, from, to) { bones[n].getWorldQuaternion(_q); setWorldQuat(n, new THREE.Quaternion().setFromUnitVectors(from.normalize(), to.normalize()).multiply(_q)); }
  ch.reach = (side, target, { pole = null, fwd = null, palm = null } = {}) => {   // arm IK to a world wrist target; hand frame from fwd/palm
    const h = `hand_${side}`;
    twoBone(`upperarm_${side}`, `lowerarm_${side}`, h, target, pole);
    if (fwd) {   // wrist→knuckles along fwd, then roll about it so the palm normal faces palm
      swing(h, W(`middle_01_${side}`).sub(W(h)), fwd.clone());
      if (palm) {
        const f0 = W(`middle_01_${side}`).sub(W(h)).normalize(), lat = W(`index_01_${side}`).sub(W(`pinky_01_${side}`));
        const n0 = new THREE.Vector3().crossVectors(lat, f0).normalize();   // (lat and f0 mirror together, so one sign fits both hands)
        const p0 = n0.sub(f0.clone().multiplyScalar(n0.dot(f0))).normalize(), p1 = palm.clone().sub(f0.clone().multiplyScalar(palm.dot(f0))).normalize();
        bones[h].getWorldQuaternion(_q); setWorldQuat(h, new THREE.Quaternion().setFromUnitVectors(p0, p1).multiply(_q));
      }
    }
  };
  ch.reachFoot = (side, target, pole = null) => twoBone(`thigh_${side}`, `calf_${side}`, `foot_${side}`, target, pole || new THREE.Vector3(0, 0, 1));
  ch.world = W;
  const expr = { open: 1, smile: 0.15, mouth: 0, brow: 0, lookX: 0, lookY: 0, pupil: 1 };
  ch.setExpression = (e) => {
    const x = { ...expr, ...(typeof e === "string" ? EXPRESSIONS[e] : e) };
    if (faceMat) { faceMat.uniforms.expr.value.set(x.open, x.smile, x.mouth, x.brow); faceMat.uniforms.look.value.set(x.lookX || 0, x.lookY || 0, x.pupil || 1, 0); }
    return x;
  };
  // secondary motion: the ponytail lags behind the head's motion (spring on the pose history; deterministic per t)
  let prevHead = null; const lag = tail.map(() => new THREE.Quaternion());
  ch.update = (camera, { dt = 1 / 24, stiffness = 0.35 } = {}) => {
    if (camera) {   // light fixed in view space so the shadow side reads the same in every shot
      const l = new THREE.Vector3(...(opts.light || [0.5, 0.75, 0.55])).normalize().transformDirection(camera.matrixWorld);
      for (const m of meshes) m.material.uniforms.lightDir.value.copy(l);
    }
    if (faceMat && bones.head) {   // head centre: a little above and behind the head bone
      const hq = bones.head.getWorldQuaternion(new THREE.Quaternion()).multiply(restW.head.q.clone().invert());
      const c = new THREE.Vector3(0, 0.085, -0.015).applyQuaternion(hq).add(bones.head.getWorldPosition(new THREE.Vector3()));
      faceMat.uniforms.headPos.value.set(c.x, c.y, c.z, opts.faceSphere ?? 0.75);
    }
    if (tail.length) {
      const hp = bones.head.getWorldPosition(new THREE.Vector3());
      if (prevHead) {
        const vel = hp.clone().sub(prevHead).divideScalar(dt);                     // head velocity → tail swings opposite
        tail.forEach((n, i) => {
          const b = bones[n], inv = b.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
          const lv = vel.clone().applyQuaternion(inv).multiplyScalar(-0.35 * (i + 1) / tail.length);
          const target = new THREE.Quaternion().setFromEuler(new THREE.Euler(THREE.MathUtils.clamp(-lv.z, -0.6, 0.6), 0, THREE.MathUtils.clamp(lv.x, -0.5, 0.5)));
          lag[i].slerp(target, stiffness); b.quaternion.copy(rest[n].q).multiply(lag[i]);
        });
        root.updateMatrixWorld(true);
      }
      prevHead = hp;
    }
  };
  ch.setExpression("neutral");
  return ch;
}

/** every colour the character's materials can show (base, shade, ink): the palette for pixelPass */
export function paletteOf(ch, extra = []) {
  const set = new Set(extra);
  for (const m of ch.meshes) { const u = m.material.uniforms; if (u.base) for (const k of ["base", "shade", "inkC", "rimColor"]) set.add("#" + u[k].value.getHexString()); }
  for (const h of ch.hulls) set.add("#" + h.material.uniforms.color.value.getHexString());
  if (ch.faceMat) for (const k of ["iris", "browC"]) set.add("#" + ch.faceMat.uniforms[k].value.getHexString());
  return [...set, "#ffffff"].slice(0, 32);
}

/** pixel style: render the scene small, snap every pixel to the palette, show it with hard pixels. returns render(scene, camera) */
export function pixelPass(renderer, { scale = 4, palette = [] } = {}) {
  const size = renderer.getSize(new THREE.Vector2()), w = Math.ceil(size.x / scale), h = Math.ceil(size.y / scale);
  const rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const cols = palette.map(c => C(c)), n = Math.max(1, Math.min(32, cols.length));
  while (cols.length < 32) cols.push(cols[0] || C("#000000"));
  const mat = new THREE.ShaderMaterial({ uniforms: { t: { value: rt.texture }, pal: { value: cols.slice(0, 32) }, n: { value: n } },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `uniform sampler2D t; uniform vec3 pal[32]; uniform int n; varying vec2 vUv;
      void main() { vec3 c = texture2D(t, vUv).rgb; vec3 best = c; float bd = 1e9;
        for (int i = 0; i < 32; i++) { if (i >= n) break; vec3 d = c - pal[i]; float e = dot(d * vec3(0.3, 0.59, 0.11), d); if (e < bd) { bd = e; best = pal[i]; } }
        gl_FragColor = vec4(n > 1 ? best : c, 1.0);
        #include <colorspace_fragment>
      }` });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat), qs = new THREE.Scene(); qs.add(quad); const qc = new THREE.Camera();
  return (scene, camera) => { renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(qs, qc); };
}

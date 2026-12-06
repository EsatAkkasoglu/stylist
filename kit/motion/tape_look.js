// Home-video tape look for code films: a believable camcorder operator, zoom rocker, autofocus hunt, auto-exposure lag,
// date stamp / deck / viewfinder OSD, and a WebGL tape pass (VHS luma and chroma bandwidth, chroma bleed, sharpness halo,
// head-switch noise, tracking rolls, dropouts, interlace comb, lifted blacks, tape-stop). Every value is a pure function of
// (time, frame, keyed lists), so --frames / --resume renders and parallel workers match. No DOM at import.
/**
 * kit/motion/tape_look.js (camcorder-tape, analog-horror, any "found home video" look). Usage in a page:
 *
 *   import * as V from "./tape_look.js";
 *   const pass = V.createTapePass(canvas, { box: V.PILLAR_4x3 });     // canvas#c gets a WebGL context
 *   // per frame, draw the scene into an offscreen 4:3 canvas `src` inside the operator's camera:
 *   const cam = V.operator(t, { pans: [{ t: 3.1, dx: 80 }] });       // px offsets at 480 lines + roll in degrees
 *   const z = V.rocker(t, [{ t: 3.1, from: 1, to: 1.8, steps: 3 }]); // stair-stepped zoom
 *   ...scene...; V.drawStamp(g, w, h, V.stampText(V.clock(base, t, jumps)));   // burned in BEFORE the pass so it degrades
 *   pass.draw(src, V.fx(t, f, { af: V.afHunt(t, [5.2]), ev: V.exposure(t, [[16, 1.2]]), rolls: [[4.85, 5.25]] }));
 *
 * Frames of reference (pick ONE per shot, never mix): a tape PLAYED BACK shows the burned-in date stamp and the deck OSD
 * (PLAY/STOP, from the VCR, clean white); a VIEWFINDER shot shows REC, battery and the tape counter (never recorded on tape).
 */
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
export const hash = (i, s = 0) => { let h = Math.imul((i | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((s | 0) + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 13; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const vnoise = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i, s), hash(i + 1, s), u) * 2 - 1; };
const fbm = (x, s) => (vnoise(x, s) + 0.5 * vnoise(x * 2.1, s + 9) + 0.25 * vnoise(x * 4.3, s + 19)) / 1.75;
const settle = x => { x = clamp(x); return 1 - Math.exp(-6 * x) * Math.cos(9 * x); };   // overshoot then settle (~10 %)

export const PILLAR_4x3 = [0.125, 0.875];   // the 4:3 past inside a 16:9 frame
export const FULL = [0, 1];

/** A person holding a camcorder at eye level, in px at 480 lines (scale by your picture height / 480) and degrees.
 *  o: amp (1 = a relaxed adult, 1.6 = laughing / walking, 0.3 = elbows on a table), seed, breath Hz (0.22-0.3),
 *  walk: [t0, t1, stepHz] (a vertical bob on each step + a roll sway), pans: [{ t, dx, dy, dur = 0.5 }] reframes that
 *  overshoot and settle back in 6-12 frames, laugh: [t0, t1] (fast vertical bounce, the operator laughing), still: [t0, t1]
 *  the camera is set down (only the tape breathes). Never rests: a handheld frame that stops dead reads as a tripod. */
export function operator(t, o = {}) {
  const A = o.amp ?? 1, s = o.seed ?? 1, br = o.breath ?? 0.26;
  let x = (fbm(t * 0.5, s) * 7 + fbm(t * 1.9, s + 3) * 1.6) * A, y = (fbm(t * 0.6, s + 5) * 5 + Math.sin(t * 2 * Math.PI * br + s) * 2.2) * A, r = fbm(t * 0.4, s + 11) * 0.8 * A;
  x += Math.sin(t * 2 * Math.PI * 7.5 + s) * 0.25 * A; y += Math.sin(t * 2 * Math.PI * 8.3 + s * 2) * 0.2 * A;   // muscle tremor, tiny
  if (o.walk) { const [a, b, hz = 1.8] = o.walk, k = seg(t, a, a + 0.3) * (1 - seg(t, b - 0.3, b)); y += Math.abs(Math.sin(Math.PI * hz * t)) * 9 * k; r += Math.sin(Math.PI * hz * t) * 1.2 * k; }
  if (o.laugh) { const [a, b] = o.laugh, k = seg(t, a, a + 0.15) * (1 - seg(t, b - 0.3, b)); y += Math.abs(Math.sin(t * 2 * Math.PI * 4.5)) * 6 * k; r += Math.sin(t * 2 * Math.PI * 2.2) * 0.6 * k; }
  for (const p of o.pans || []) { const k = settle(seg(t, p.t, p.t + (p.dur ?? 0.5))); x += (p.dx || 0) * k; y += (p.dy || 0) * k; }
  if (o.still) { const [a, b] = o.still, k = t >= a && t < b ? 1 - 0.95 * seg(t, a, a + 0.12) : 1; x *= k; y *= k; r *= k; }
  return { x, y, r };
}

/** Zoom rocker: moves [{ t, from, to, steps = 3, dur = 0.5 }] → scale. A cheap rocker zooms in visible steps: each step
 *  jumps in ~2 frames then holds; between moves the scale holds. Before the first move: the first move's `from`. */
export function rocker(t, moves, fps = 30) {
  if (!moves.length) return 1;
  let z = moves[0].from;
  for (const m of moves) {
    if (t < m.t) break;
    const n = m.steps ?? 3, dur = m.dur ?? 0.5; let k = 0;
    for (let i = 0; i < n; i++) { const j = clamp((t - m.t - i * dur / n) * fps / 2); k += j * j * (3 - 2 * j) / n; }   // each step jumps in 2 frames, then holds
    z = lerp(m.from, m.to, k);
  }
  return z;
}

/** Autofocus hunt: events [t | { t, dur = 0.8, amp = 1 }] → blur 0..1. The lens drifts out of focus, comes back past the
 *  subject (a smaller second lobe) and lands. 0 before and after each hunt. */
export function afHunt(t, events) {
  let b = 0;
  for (const e of events) { const E = typeof e === "number" ? { t: e } : e, u = (t - E.t) / (E.dur ?? 0.8); if (u <= 0 || u >= 1) continue;
    b = Math.max(b, Math.abs(Math.sin(u * Math.PI * 1.5)) * Math.pow(1 - u, 0.7) * (E.amp ?? 1)); }
  return clamp(b);
}

/** Auto-iris lag in stops: steps [[t, stops]] = the scene got `stops` brighter (+) or darker (-) at t (a cut, a pan into the
 *  sun, the camera swung down at the grass). The picture jumps by that much, then the iris pulls it back over tau seconds with a
 *  small overshoot. Feed the result to fx({ ev }). */
export function exposure(t, steps, tau = 0.45) {
  let ev = 0;
  for (const [t0, st] of steps) { const d = t - t0; if (d < 0) continue; const u = d / tau; ev += st * Math.exp(-u) * Math.cos(u * 0.9); }
  return ev;
}

/** Deterministic dropouts for frame f: [{ line (0..1), x (0..1), len (0..1) }], `rate` = chance per slot per frame. */
export function dropouts(f, rate = 0.07, slots = 3) {
  const out = [];
  for (let i = 0; i < slots; i++) if (hash(f, 40 + i) < rate) out.push({ line: hash(f, 50 + i), x: hash(f, 60 + i), len: 0.015 + 0.07 * hash(f, 70 + i) });
  return out;
}

/** Tracking-roll cut: rolls [[t0, t1]] → { roll (band centre, 1.15 → -0.15, bottom to top), amp }. */
export function roll(t, rolls) { for (const [a, b] of rolls) if (t >= a && t <= b) return { roll: lerp(1.15, -0.15, seg(t, a, b)), amp: 1 }; return { roll: -1, amp: 0 }; }

/** Tape-stop between t0 and t1: the picture freezes (use `tapeStopTime` for the scene clock), the field jitters, a band crawls up,
 *  the frame stretches, skews and darkens. Returns uniform overrides for fx(). */
export function tapeStop(t, f, t0, t1) {
  if (t < t0 || t >= t1) return null; const k = seg(t, t0, t1);
  return { voff: (f % 2 ? 1 : -1) * 0.004 * (1 + k * 2), roll: lerp(1.05, 0.35, k), rollAmp: 0.8 + k * 0.4, stretch: k * k * 0.5, dark: 1 - k * k * 0.85, skew: k * 0.04, af: k * 0.6 };
}
export const tapeStopTime = (t, t0, t1, fps = 30) => t >= t0 && t < t1 ? t0 - 1 / fps : t;

/** All uniforms for one frame, clamped so the face always wins (artefacts never take the picture away). o overrides any key. */
export function fx(t, f, o = {}) {
  const r = o.rolls ? roll(t, o.rolls) : { roll: -1, amp: 0 };
  const u = { t, seed: (f * 7.31) % 97, roll: r.roll, rollAmp: r.amp, wob: 1, af: 0, comb: 0, str: 1, stretch: 0, dark: 1, voff: 0, skew: 0, ev: 0,
    lines: 330, chroma: 1, sharp: 1, noise: 1, vignette: 1, drops: dropouts(f, o.dropRate ?? 0.07), ...o };
  if (o.stop) Object.assign(u, tapeStop(t, f, o.stop[0], o.stop[1]) || {});
  return pack(u);
}
/** Clamp ranges: AF blur ≤ 1, chroma smear ≤ 1.6, exposure ±2 stops, roll amplitude ≤ 1.2, lines 200-480, ≤ 3 dropouts. */
export function pack(u) {
  return { ...u, af: clamp(u.af, 0, 1), chroma: clamp(u.chroma, 0, 1.6), ev: clamp(u.ev, -2, 2), rollAmp: clamp(u.rollAmp, 0, 1.2), lines: clamp(u.lines, 200, 480),
    wob: clamp(u.wob, 0, 2), str: clamp(u.str, 0, 1.5), dark: clamp(u.dark, 0, 1), drops: (u.drops || []).slice(0, 3) };
}

// ---------------- OSD ----------------
const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
/** Clock: base { y, mo (1-12), d, h (0-23), mi }, jumps [[t, minutes]] (the clock moves on at each cut) → the same shape. */
export function clock(base, t, jumps = []) {
  let mi = base.h * 60 + base.mi + Math.floor(t / 60); for (const [a, m] of jumps) if (t >= a) mi += m;
  return { ...base, h: Math.floor(mi / 60) % 24, mi: mi % 60 };
}
/** Camcorder date stamp lines: ["JUL 9 1994", "4:12PM"]. */
export function stampText(c) {
  const h12 = c.h % 12 === 0 ? 12 : c.h % 12;
  return [`${MON[c.mo - 1]} ${c.d} ${c.y}`, `${h12}:${String(c.mi).padStart(2, "0")}${c.h < 12 ? "AM" : "PM"}`];
}
function vt(g, s, X, Y, size, col, font, align = "left") {
  g.font = `${size}px ${font}`; g.textAlign = align; g.textBaseline = "alphabetic";
  g.fillStyle = "#1A1A1A"; g.fillText(s, X + Math.max(1, size / 26), Y + Math.max(1, size / 26)); g.fillStyle = col; g.fillText(s, X, Y);
}
/** The burned-in stamp, bottom right of the (w x h) picture, never moving with the camera. Draw it into the scene canvas before
 *  the pass. size ≈ h / 20. font: a pixel face you ship (VT323, OFL). */
export function drawStamp(g, w, h, lines, o = {}) {
  const size = o.size ?? Math.round(h / 20.5), font = o.font ?? "VT", col = o.color ?? "#FFE9A8";
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  lines.forEach((s, i) => vt(g, s, w - w * 0.058, h - h * 0.118 + i * size * 0.92, size, col, font, "right"));
  g.restore();
}
/** Deck or viewfinder OSD, top left. kind: "PLAY" | "STOP" | "PAUSE" | "REW" | "FF" (deck: clean white) or "REC" (viewfinder:
 *  red dot blinking at 1 Hz, battery bars `battery` 0..1 top right, the counter `counter` s). alpha fades it. */
export function drawOSD(g, w, h, kind, t, o = {}) {
  const size = o.size ?? Math.round(h / 17), font = o.font ?? "VT", X = w * 0.07, Y = h * 0.11;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = o.alpha ?? 1;
  if (kind === "REC") {
    if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = "#e0302a"; g.beginPath(); g.arc(X + size * 0.3, Y - size * 0.3, size * 0.25, 0, 7); g.fill(); }
    vt(g, "REC", X + size * 0.7, Y, size, "#ffffff", font);
    const b = o.battery ?? 0.7, bx = w * 0.93 - size * 1.4, by = Y - size * 0.6; g.strokeStyle = "#fff"; g.lineWidth = Math.max(1, size / 14);
    g.strokeRect(bx, by, size * 1.3, size * 0.55); g.fillStyle = "#fff"; g.fillRect(bx + size * 1.3, by + size * 0.15, size * 0.1, size * 0.25);
    for (let i = 0; i < 3; i++) if (b > i / 3 + 0.05) g.fillRect(bx + size * (0.08 + i * 0.4), by + size * 0.08, size * 0.34, size * 0.39);
    if (o.counter != null) { const c = Math.floor(o.counter); vt(g, `${Math.floor(c / 3600)}:${String(Math.floor(c / 60) % 60).padStart(2, "0")}:${String(c % 60).padStart(2, "0")}`, w * 0.93, h * 0.9, size * 0.8, "#fff", font, "right"); }
  } else {
    const glyph = { PLAY: "▶", STOP: "■", PAUSE: "❙❙", REW: "◀◀", FF: "▶▶" }[kind] || "";
    if (kind === "STOP") { g.fillStyle = "#1A1A1A"; g.fillRect(X + 1, Y - size * 0.62 + 1, size * 0.55, size * 0.55); g.fillStyle = "#fff"; g.fillRect(X, Y - size * 0.62, size * 0.55, size * 0.55); }
    else if (kind === "PLAY") { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(X, Y - size * 0.65); g.lineTo(X + size * 0.5, Y - size * 0.35); g.lineTo(X, Y - size * 0.05); g.fill(); }
    else vt(g, glyph, X, Y, size, "#fff", font);
    vt(g, kind, X + size * 0.85, Y, size, "#ffffff", font);
  }
  g.restore();
}

// ---------------- daylight for drawn sets (before the stamp and the pass) ----------------
// Flat vector fills under a tape filter still read as a cartoon. Real backyard video has a key light with a colour, leaf
// shadows, and texture on every surface. daylight() adds a coloured key and texture; lens() is the camera's optics.
const mkc = (w, h) => { const c = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(w, h) : document.createElement("canvas"); c.width = w; c.height = h; return c; };
/** Sun on the set: a warm key from o.sun ([x, y] 0..1, default upper left), a cool fill in the far corner, and surface detail
 *  (o.detail 0..1: a fixed noise texture in overlay, o.offset [px, px] so it stays on the set when the camera moves).
 *  (Tried and dropped: soft leaf-dapple blobs; under the tape they read as stains, not light.) */
export function daylight(g, w, h, o = {}) {
  const [sx, sy] = o.sun ?? [0.1, -0.1], warm = o.warm ?? 0.18, [ox, oy] = o.offset ?? [0, 0];
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createLinearGradient(sx * w, sy * h, (1 - sx) * w, (1 - sy) * h);
  gr.addColorStop(0, `rgba(255,214,150,${warm})`); gr.addColorStop(0.55, "rgba(255,214,150,0)"); gr.addColorStop(1, `rgba(70,90,130,${warm * 0.8})`);
  g.globalCompositeOperation = "soft-light"; g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (o.detail) { const T = detailTile(o.makeCanvas || mkc); g.globalCompositeOperation = "overlay"; g.globalAlpha = o.detail;
    const ts = 256, x0 = ((ox % ts) + ts) % ts - ts, y0 = ((oy % ts) + ts) % ts - ts; for (let y = y0; y < h; y += ts) for (let x = x0; x < w; x += ts) g.drawImage(T, x, y); }
  g.restore();
}
/** The camera's optics on the scene canvas, BEFORE the date stamp (the date generator sits after the lens: the stamp never
 *  blurs with the autofocus nor brightens with the iris). o.af 0..1 (afHunt), o.ev stops (exposure; over 0 the whites clip
 *  and blow out like a cheap CCD). Uses ctx.filter on a scratch copy. */
let LC = null;
export function lens(g, w, h, o = {}) {
  const af = clamp(o.af ?? 0), ev = clamp(o.ev ?? 0, -2, 2); if (af < 0.02 && Math.abs(ev) < 0.02) return;
  if (!LC || LC.width !== w || LC.height !== h) LC = mkc(w, h);
  const x = LC.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.filter = "none"; x.clearRect(0, 0, w, h); x.drawImage(g.canvas, 0, 0);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${(af * h / 90).toFixed(2)}px) brightness(${Math.pow(2, ev).toFixed(3)})`;
  g.drawImage(LC, 0, 0); g.filter = "none"; g.restore();
}
let DT = null;
function detailTile(make) {   // tileable value noise, 3 octaves, mid grey ± detail (fixed: the texture belongs to the set, it does not boil)
  if (DT) return DT; const n = 256, c = make(n, n), x = c.getContext("2d"), im = x.createImageData(n, n);
  const vn = (px, py, p, s) => { const X = Math.floor(px), Y = Math.floor(py), fx = px - X, fy = py - Y, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), H = (a, b) => hash(((a % p) + p) % p * 131 + ((b % p) + p) % p, s);
    return lerp(lerp(H(X, Y), H(X + 1, Y), u), lerp(H(X, Y + 1), H(X + 1, Y + 1), u), v); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = vn(i / 32, j / 32, 8, 1) * 0.5 + vn(i / 8, j / 8, 32, 2) * 0.3 + vn(i / 2, j / 2, 128, 3) * 0.2, k = (j * n + i) * 4;
    im.data[k] = im.data[k + 1] = im.data[k + 2] = 128 + (v - 0.5) * 170; im.data[k + 3] = 255; }
  x.putImageData(im, 0, 0); return (DT = c);
}

// ---------------- the tape pass (WebGL1) ----------------
export const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }`;
export const FRAG = `precision highp float;
uniform sampler2D T; uniform vec2 uBox; uniform float uT, uSeed, uRoll, uRollAmp, uWob, uAF, uComb, uStr, uStretch, uDark, uVOff, uSkew, uEV, uLines, uChroma, uSharp, uNoise, uVig;
uniform vec4 uDrop[3];
varying vec2 v;
float h1(float n){ return fract(sin(n * 12.9898 + uSeed * 4.123) * 43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSeed * 1.37) * 43758.5453); }
vec3 yiq(vec3 c){ return vec3(dot(c, vec3(0.299, 0.587, 0.114)), dot(c, vec3(0.596, -0.274, -0.322)), dot(c, vec3(0.211, -0.523, 0.312))); }
vec3 rgb(vec3 y){ return vec3(y.x + 0.956 * y.y + 0.621 * y.z, y.x - 0.272 * y.y - 0.647 * y.z, y.x - 1.106 * y.y + 1.703 * y.z); }
vec3 tx(vec2 u){ return texture2D(T, clamp(u, vec2(0.001), vec2(0.999))).rgb; }
float lumaAt(vec2 u, float w){ return yiq(tx(u) * 0.4 + (tx(u + vec2(0.5 * w, 0.0)) + tx(u - vec2(0.5 * w, 0.0))) * 0.22 + (tx(u + vec2(1.2 * w, 0.0)) + tx(u - vec2(1.2 * w, 0.0))) * 0.08).x; }
void main(){
  if (v.x < uBox.x || v.x > uBox.y) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
  vec2 u = vec2((v.x - uBox.x) / (uBox.y - uBox.x), v.y);
  u.y = (u.y - 0.5) / (1.0 + uStretch) + 0.5 + uVOff;
  float line = floor(u.y * uLines);
  u.y = (line + 0.5) / uLines * 0.7 + u.y * 0.3;                                // ~330 scan lines, softly
  float dx = uWob * (sin(line * 0.043 + uT * 2.7) * 0.0009 + (h1(line + floor(uT * 30.0) * 7.0) - 0.5) * 0.0011);
  dx += uSkew * (u.y - 0.5);
  float hs = smoothstep(1.0 - 9.0 / 480.0, 1.0, u.y);                          // head-switching band
  dx += hs * (0.018 + 0.03 * h1(line * 3.1)) * uStr;
  float d = (u.y - uRoll) / 0.075, tear = max(0.0, 1.0 - d * d);               // tracking roll
  dx += tear * uRollAmp * (h1(line * 1.7) - 0.35) * 0.09;
  if (mod(line, 2.0) > 0.5) dx += uComb * 0.0013;                               // interlace comb on fast moves
  u.x += dx;
  float r = uAF * 0.0075;                                                       // focus hunting
  float w = 1.0 / 330.0 + r;                                                    // VHS luma bandwidth (~240 TVL)
  float Y = lumaAt(u, w);
  if (uAF > 0.05) Y = Y * 0.4 + (lumaAt(u + vec2(0.0, r * 1.3), w) + lumaAt(u - vec2(0.0, r * 1.3), w)) * 0.3;
  float Yw = lumaAt(u, w * 3.0);
  Y += (Y - Yw) * 0.55 * uSharp;                                                // the camcorder's edge enhancer: a halo on every edge
  vec3 cs = vec3(0.0);                                                          // chroma: low bandwidth, smeared and late (bleeds right)
  for (int i = 0; i < 8; i++) { float o = (float(i) - 3.5) * 0.0042 * uChroma + 0.0055 * uChroma + r * 0.5; cs += tx(u - vec2(o, 0.0)); }
  vec3 C = yiq(cs / 8.0);
  float ex = exp2(uEV);                                                         // auto-exposure lag
  Y *= ex; C.yz *= ex;
  float hi = max(0.0, yiq(cs / 8.0).x * ex - 0.78);                             // blown highlights bloom past their edges
  Y += hi * 0.9; Y = Y < 0.9 ? Y : 0.9 + (1.0 - exp(-(Y - 0.9) * 6.0)) * 0.1;   // soft clip: whites blow out, not hard
  float sat = 1.1 + 0.03 * sin(uT * 1.3);
  vec3 col = rgb(vec3(Y, C.y * sat, C.z * sat));
  col *= vec3(1.04, 1.0, 0.92);                                                  // warm white balance
  vec3 floorC = vec3(0.169, 0.184, 0.227);                                       // lifted shadow floor #2B2F3A
  col = floorC + col * (vec3(1.0) - floorC);
  vec2 q = u - 0.5; col *= 1.0 - uVig * dot(q, q) * 0.55;                        // cheap zoom lens vignette
  float sp = h2(vec2(floor(u.x * 240.0), line + floor(uT * 30.0)));
  col = mix(col, vec3(0.92), tear * uRollAmp * step(0.82, sp) * 0.9);
  col += tear * uRollAmp * 0.08;
  for (int i = 0; i < 3; i++) { vec4 dq = uDrop[i]; if (dq.w > 0.5 && abs(line - floor(dq.x * uLines)) < 1.0 && u.x > dq.y && u.x < dq.y + dq.z) col = mix(col, vec3(0.95), 0.85); }
  col = mix(col, vec3(h2(vec2(u.x * 300.0, line))) * 0.6 + 0.2, hs * 0.55 * uStr);
  col += (h2(vec2(floor(u.x * 160.0), line + uT)) - 0.5) * 0.03 * uNoise * uStr;   // tape noise: streaky along the line, not grain
  col += (h2(v * 800.0 + uT) - 0.5) * 0.015 * uNoise * uStr;
  col *= 0.97 + 0.03 * sin(line * 3.14159);
  col *= uDark;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;
const UNI = { uT: "t", uSeed: "seed", uRoll: "roll", uRollAmp: "rollAmp", uWob: "wob", uAF: "af", uComb: "comb", uStr: "str", uStretch: "stretch", uDark: "dark", uVOff: "voff", uSkew: "skew",
  uEV: "ev", uLines: "lines", uChroma: "chroma", uSharp: "sharp", uNoise: "noise", uVig: "vignette" };
export const UNIFORMS = Object.keys(UNI);

/** Compile the pass on `canvas` (WebGL1). o.box: PILLAR_4x3 (default) or FULL. → { draw(sourceCanvas, fx(...)) }. */
export function createTapePass(canvas, o = {}) {
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false }); if (!gl) throw new Error("tape_look: no WebGL");
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const ap = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const U = Object.fromEntries([...UNIFORMS, "uDrop", "uBox"].map(n => [n, gl.getUniformLocation(prog, n)]));
  const box = o.box || PILLAR_4x3;
  return {
    gl,
    draw(src, u) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
      gl.uniform2f(U.uBox, box[0], box[1]);
      for (const n of UNIFORMS) gl.uniform1f(U[n], u[UNI[n]]);
      const dr = []; for (let i = 0; i < 3; i++) { const d = u.drops[i]; dr.push(d ? d.line : 0, d ? d.x : 0, d ? d.len : 0, d ? 1 : 0); }
      gl.uniform4fv(U.uDrop, new Float32Array(dr));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

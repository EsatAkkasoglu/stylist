// Old-film finish for code films: gate weave, flicker, grain, dust, hairs, scratches, a rounded projector gate and a tint, plus the silent era: hand-cranked time, orthochromatic print and scene tints, iris mattes, mood-ornamented intertitles and the pantomime double take; all deterministic per frame.
/**
 * kit/motion/film_gate.js — dependency-free ES module for a 2D canvas (rubber-hose, silent film, newsreel, any "printed on old
 * film" look). Every value is a pure function of the frame number, so --frames and --resume renders match.
 *
 *   import * as F from "./film_gate.js";
 *   const [dx, dy] = F.weave(f);                       // draw the scene inside g.translate(dx, dy): the picture weaves, the gate does not
 *   ...draw the scene...
 *   F.finish(g, W, H, f, { grain: .07, flicker: .03, tint: "#E9DDC4", scratches: 1, dust: 1 });   // then the film on top
 * Era numbers (STYLE rubber-hose §2): grain 6-8 %, flicker ±3 %, weave 1-2 px at 1080p (low frequency), scratches and dust
 * occasional, a rounded-corner gate with a soft vignette. A "frame line slip" (the film is an object) is weave(f, { slip }) with a
 * slip window [start, end] in frames: the picture rolls one frame height and settles.
 */
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const noise1 = (t, seed = 0) => { const i = Math.floor(t), f = t - i, a = hash(i + seed * 101), b = hash(i + 1 + seed * 101), u = f * f * (3 - 2 * f); return a + (b - a) * u; };

/** Gate weave in px at 1080 lines (scaled by o.h / 1080): a slow wander (two octaves), never a jitter. o.slip: [f0, f1] frame window. */
export function weave(f, o = {}) {
  const k = (o.h || 1080) / 1080, amp = (o.amp ?? 1.5) * k, t = f / (o.fps || 30);
  let dx = (noise1(t * 1.3, 1) - .5) * 2 * amp * .6 + (noise1(t * 4.1, 2) - .5) * amp * .4, dy = (noise1(t * 1.1, 3) - .5) * 2 * amp + (noise1(t * 3.7, 4) - .5) * amp * .5;
  if (o.slip && f >= o.slip[0] && f < o.slip[1]) { const u = (f - o.slip[0]) / (o.slip[1] - o.slip[0]); dy += (o.h || 1080) * (u < .5 ? u * 2 : 1) * (1 - Math.max(0, (u - .5) * 2)) * .12; }
  return [dx, dy];
}
/** Brightness factor for frame f: random per frame (±amp), a little smoothed with the neighbour so it shimmers, not strobes. */
export const flicker = (f, amp = .03) => 1 + amp * ((hash(f * 1.7) - .5) * 1.4 + (hash((f - 1) * 1.7) - .5) * .6);

const tiles = new Map();
function grainTiles(make, n = 6, size = 256) {
  const key = `${n}x${size}`; if (tiles.has(key)) return tiles.get(key);
  const out = [];
  for (let k = 0; k < n; k++) { const c = make(size, size), x = c.getContext("2d"), im = x.createImageData(size, size);
    for (let i = 0; i < size * size; i++) { const v = (hash(i * 3.1 + k * 977) + hash(i * 1.3 + k * 131) + hash(i * .7 + k * 57)) / 3 * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
    x.putImageData(im, 0, 0); out.push(c); }
  tiles.set(key, out); return out;
}
const mk = (w, h) => { const c = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(w, h) : document.createElement("canvas"); c.width = w; c.height = h; return c; };

/** The film on top of a drawn frame. o: grain (0..1, alpha of an overlay grain), grainScale (px per grain cell at 1080), flicker,
 *  tint (multiply colour, null = none), vignette (0..1), gate (corner radius as a fraction of H, 0 = none), scratches, dust (rates). */
export function finish(g, W, H, f, o = {}) {
  const k = H / 1080;
  g.save();
  if (o.tint) { g.globalCompositeOperation = "multiply"; g.fillStyle = o.tint; g.fillRect(0, 0, W, H); }
  const fl = flicker(f, o.flicker ?? .03); g.globalCompositeOperation = fl > 1 ? "screen" : "multiply";
  g.fillStyle = fl > 1 ? `rgba(255,250,240,${Math.min(.2, (fl - 1) * 1.6)})` : `rgba(0,0,0,${Math.min(.2, (1 - fl) * 1.6)})`; g.fillRect(0, 0, W, H);
  // grain: a pre-made noise tile (one of n) at a random offset per frame, scaled to the grain size, as an overlay
  const T = grainTiles(o.makeCanvas || mk), t = T[Math.floor(hash(f * .91) * T.length)], sc = (o.grainScale ?? 1.6) * k;
  g.globalCompositeOperation = "overlay"; g.globalAlpha = o.grain ?? .07; g.imageSmoothingEnabled = true;
  const ox = -hash(f * 1.13) * 256 * sc, oy = -hash(f * 2.17) * 256 * sc;
  for (let y = oy; y < H; y += 256 * sc) for (let x = ox; x < W; x += 256 * sc) g.drawImage(t, x, y, 256 * sc, 256 * sc);
  g.globalAlpha = 1;
  // dust and hairs: a few per frame, dark (on the print) or light (on the negative)
  g.globalCompositeOperation = "source-over";
  const nd = Math.floor((o.dust ?? 1) * (2 + hash(f * 5.3) * 5));
  for (let i = 0; i < nd; i++) { const s = f * 31 + i * 7, x = hash(s) * W, y = hash(s + 1) * H, r = (1 + hash(s + 2) * 3.5) * k, dark = hash(s + 3) > .35;
    g.fillStyle = dark ? `rgba(18,17,16,${.35 + hash(s + 4) * .4})` : `rgba(250,246,236,${.3 + hash(s + 4) * .4})`;
    if (hash(s + 5) > .86) { g.strokeStyle = g.fillStyle; g.lineWidth = 1.2 * k; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 20 * k, y - 14 * k, x + 8 * k, y + 22 * k, x + 34 * k * (hash(s + 6) - .3), y + 30 * k); g.stroke(); }
    else { g.beginPath(); g.ellipse(x, y, r, r * (.6 + hash(s + 6) * .6), hash(s) * 3, 0, 7); g.fill(); } }
  // scratches: a vertical line that lives for a few frames and drifts a little
  const rate = o.scratches ?? 1;
  for (let lane = 0; lane < 3; lane++) { const life = 9 + lane * 4, seg = Math.floor(f / life), on = hash(seg * 13.7 + lane * 3) < .32 * rate; if (!on) continue;
    const x = (hash(seg * 7.1 + lane) * .9 + .05) * W + (f % life) * (hash(seg + lane) - .5) * 1.5 * k, a = .12 + hash(seg * 3 + f) * .2;
    g.strokeStyle = hash(seg + lane * 9) > .5 ? `rgba(242,238,228,${a})` : `rgba(18,17,16,${a})`; g.lineWidth = (.8 + hash(seg * 5) * 1.2) * k;
    g.beginPath(); g.moveTo(x, hash(seg * 2 + f) * H * .2); g.lineTo(x + (hash(f) - .5) * 3 * k, H - hash(seg * 4) * H * .25); g.stroke(); }
  // vignette and the rounded gate
  const v = o.vignette ?? .55, rg = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .95);
  rg.addColorStop(0, "rgba(0,0,0,0)"); rg.addColorStop(1, `rgba(10,9,8,${v})`); g.fillStyle = rg; g.fillRect(0, 0, W, H);
  const R = (o.gate ?? .045) * H;
  if (R > 0) { g.fillStyle = "#050404"; g.beginPath(); g.rect(-10, -10, W + 20, H + 20); roundRect(g, 1.5 * k, 1.5 * k, W - 3 * k, H - 3 * k, R); g.fill("evenodd");
    g.filter = `blur(${6 * k}px)`; g.strokeStyle = "rgba(5,4,4,.55)"; g.lineWidth = 14 * k; g.beginPath(); roundRect(g, 1.5 * k, 1.5 * k, W - 3 * k, H - 3 * k, R); g.stroke(); g.filter = "none"; }
  g.restore();
}
function roundRect(g, x, y, w, h, r) { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
/** A period title card plate (subtitle or title): near-black plate, a white double-rule border, dot-and-ring corners. → the inner box. */
export function plate(g, x, y, w, h, o = {}) {
  const k = o.k ?? 1, ink = o.fill || "#1A1918", line = o.line || "#F2EEE4";
  g.save(); g.fillStyle = ink; g.fillRect(x, y, w, h); g.strokeStyle = line; g.lineWidth = 2.2 * k; g.strokeRect(x + 7 * k, y + 7 * k, w - 14 * k, h - 14 * k);
  g.lineWidth = 1 * k; g.strokeRect(x + 12 * k, y + 12 * k, w - 24 * k, h - 24 * k);
  for (const [cx, cy] of [[x + 7 * k, y + 7 * k], [x + w - 7 * k, y + 7 * k], [x + 7 * k, y + h - 7 * k], [x + w - 7 * k, y + h - 7 * k]]) {
    g.beginPath(); g.arc(cx, cy, 5 * k, 0, 7); g.fillStyle = ink; g.fill(); g.lineWidth = 1.6 * k; g.stroke(); g.beginPath(); g.arc(cx, cy, 1.8 * k, 0, 7); g.fillStyle = line; g.fill(); }
  g.restore(); return { x: x + 16 * k, y: y + 16 * k, w: w - 32 * k, h: h - 32 * k };
}

// ———————————————— silent-era cinema (STYLE silent-film; guide draw §12 "silent-film") ————————————————
// Studied from how the films were made (looked at, never traced): hand-cranked cameras at ~16-18 frames a second whose
// speed drifted with the operator's arm; orthochromatic stock (blind to red, very sensitive to blue); whole reels dyed one
// colour per scene (amber day, blue night, pink for romance); iris mattes; painted title cards whose border said the mood;
// pantomime acting (big readable poses, held reactions, a look to the lens).

/** Hand-cranked time: the drawing time for output time t (s). Drawings are exposed `rate` times a second (16-18; 20-22 to
 *  undercrank a chase) by an arm that drifts ±`jitter` (fraction of the rate, slow), so drawings are held for an uneven 1-2
 *  output frames, the stutter of a period print projected at 24/30. o.fast: [[t0, t1, rate], ...] windows with another rate.
 *  Animate every figure and camera at crank(t); flicker, weave and grain stay on the output frame. Returns a value <= t. */
export function crank(t, o = {}) {
  let rate = o.rate ?? 16; for (const [a, b, r] of o.fast || []) if (t >= a && t < b) rate = r;
  const j = o.jitter ?? .08, S = u => (noise1(u * .5, 7) - .5) * 4 / 3;           // |S'| <= 1, so the arm never runs backwards
  const n = Math.floor(rate * (t + j * S(t)) + 1e-9); let ts = t;
  for (let i = 0; i < 8; i++) ts = n / rate - j * S(ts);                           // solve rate·(ts + j·S(ts)) = n: the drawing's own time
  return Math.min(t, ts);
}

/** Orthochromatic stock: grey (0..1) from sRGB 0..255. Red barely exposes (lips, a red rose, a maroon coat print near black),
 *  blue exposes strongly (a blue sky or dress prints pale), then the print curve: hard shadows, few mid greys, whites crushed. */
export const ORTHO = [.06, .42, .52];
export function orthoGrey(r, g, b) {
  const v = (ORTHO[0] * r + ORTHO[1] * g + ORTHO[2] * b) / 255, c = Math.min(1, Math.max(0, (v - .5) * 1.18 + .5));
  return c > .86 ? .86 + (1 - .86) * Math.min(1, (c - .86) / .1) : c;            // the shoulder: whites clip early
}
/** "#rrggbb" → the grey hex it prints as (design palettes in colour, see them in ortho). */
export const ortho = hex => { const n = parseInt(hex.slice(1), 16), v = Math.round(orthoGrey(n >> 16 & 255, n >> 8 & 255, n & 255) * 255).toString(16).padStart(2, "0"); return `#${v}${v}${v}`; };
/** Whole-shot tints (dyed film base: the highlights take the colour, black stays black). STYLE §3 day/night; rose = romance. */
export const TINTS = { day: "#B89B72", night: "#5D7391", rose: "#B98A8E" };
/** Develop a drawn region as an orthochromatic print, tinted: every pixel → orthoGrey → × mix(white, tint, strength).
 *  Draw the scene in its real colours, then call this (before finish(), which adds the film on top). */
export function orthoPass(g, x, y, w, h, o = {}) {
  const tn = o.tint ? parseInt(o.tint.slice(1), 16) : 0xffffff, s = o.tint ? o.strength ?? .5 : 0;
  const tc = [tn >> 16 & 255, tn >> 8 & 255, tn & 255].map(c => 1 - s + s * c / 255);
  const lut = new Uint8ClampedArray(256 * 3); for (let v = 0; v < 256; v++) { const q = orthoGrey(v, v, v) * 255; for (let c = 0; c < 3; c++) lut[v * 3 + c] = q * tc[c]; }
  const im = g.getImageData(x, y, w, h), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const v = Math.min(255, Math.round(ORTHO[0] * d[i] + ORTHO[1] * d[i + 1] + ORTHO[2] * d[i + 2])) * 3; d[i] = lut[v]; d[i + 1] = lut[v + 1]; d[i + 2] = lut[v + 2]; }
  g.putImageData(im, x, y);
}

/** Iris matte: black outside a circle with a soft edge (o.soft px at 1080 lines). open (0..1): 0 shut, 1 just clears the
 *  farthest corner from (cx, cy). Returns the radius. g null = geometry only. */
export function iris(g, W, H, cx, cy, open, o = {}) {
  const far = Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => Math.hypot(x - cx, y - cy))), soft = (o.soft ?? 4) * H / 1080;
  const r = Math.max(0, Math.min(1, open)) * (far + soft);
  if (g && r < far + soft) { const gr = g.createRadialGradient(cx, cy, Math.max(0, r - soft), cx, cy, r + soft);
    gr.addColorStop(0, "rgba(8,7,6,0)"); gr.addColorStop(1, o.col || "rgba(8,7,6,1)"); g.save(); g.fillStyle = gr; g.fillRect(-20, -20, W + 40, H + 40); g.restore(); }
  return r;
}

/** Pantomime double take starting on the drawing at t0 (pass a drawing time: crank(event)), counted in the crank's drawings
 *  (`rate`; rounding absorbs the arm's drift): glance at the cause (1 drawing), back to front (2 drawings, deadpan), then the
 *  snap back with brows up on one stretched drawing, one squash, and the reaction HELD. → { look 0..1, brow 0..1, squash }. */
export function take(t, t0, o = {}) {
  const i = Math.round((t - t0) * (o.rate ?? 16));
  if (i < 0) return { look: 0, brow: 0, squash: 0 };
  if (i === 0) return { look: 1, brow: 0, squash: 0 };
  if (i < 3) return { look: 0, brow: 0, squash: 0 };
  if (i === 3) return { look: 1, brow: 1, squash: -.1 };
  return { look: 1, brow: 1, squash: i === 4 ? .06 : 0 };
}

/** Painted intertitle, the period's way: a mottled black card, an ornament that tells the mood, a few words.
 *  o: { text (string or lines), mood: "shout" | "narration" | "tender", t (s, for the shout's shake), font ("700 120px Serif"),
 *  ink, rule, track (letter spacing at 1080), lineH, baseline, make (canvas factory) }. Shout: one heavy rule + corner blocks,
 *  the text shakes 2 px; narration: double rule with stepped corners and deco fans; tender: vines with leaves, corner flowers.
 *  → { box, lines: [[x, y, str]], shake }; g null = layout only. */
export function intertitle(g, W, H, o = {}) {
  const k = H / 1080, mood = o.mood || "narration", ink = o.ink || "#ECE8DE", rule = o.rule || "#D8D3C7", dim = "#A9A397";
  const q = Math.floor((o.t || 0) * 16), shake = mood === "shout" ? [(hash(q * 1.3) - .5) * 4 * k, (hash(q * 2.9 + 4) - .5) * 4 * k] : [0, 0];
  const lines = [].concat(o.text || []), lh = (o.lineH ?? 150) * k, y0 = H / 2 - (lines.length - 1) * lh / 2 + (o.baseline ?? 40) * k;
  const out = { box: [70 * k, 70 * k, W - 140 * k, H - 140 * k], lines: lines.map((s, i) => [W / 2 + shake[0], y0 + i * lh + shake[1], s]), shake };
  if (!g) return out;
  g.save(); g.fillStyle = "#141311"; g.fillRect(0, 0, W, H); g.globalAlpha = .9; g.drawImage(cardTex(o.make || mk), 0, 0, W, H); g.globalAlpha = 1;
  g.lineCap = "round";
  const L = (a, b, c, d, col, lw) => { g.strokeStyle = col; g.lineWidth = lw * k; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
  if (mood === "shout") { const i = 78 * k; g.strokeStyle = rule; g.lineWidth = 14 * k; g.strokeRect(i, i, W - 2 * i, H - 2 * i); g.fillStyle = rule;
    for (const [x, y] of [[i, i], [W - i, i], [i, H - i], [W - i, H - i]]) g.fillRect(x - 16 * k, y - 16 * k, 32 * k, 32 * k); }
  else if (mood === "narration") { const i = 66 * k, j = i + 22 * k; stepRect(g, i, i, W - i, H - i, 56 * k, rule, 5 * k); stepRect(g, j, j, W - j, H - j, 40 * k, dim, 2 * k);
    fan(g, W / 2, j, 62 * k, -1, rule, k); fan(g, W / 2, H - j, 62 * k, 1, rule, k);
    for (const s of [-1, 1]) { L(W / 2 + s * 90 * k, j, W / 2 + s * 300 * k, j, rule, 5); L(W / 2 + s * 90 * k, H - j, W / 2 + s * 300 * k, H - j, rule, 5); } }
  else { const i = 82 * k, v = 24 * k; g.strokeStyle = rule; g.lineWidth = 3 * k; g.strokeRect(i, i, W - 2 * i, H - 2 * i);
    vine(g, i + 60 * k, i + v, W - i - 60 * k, i + v, k); vine(g, i + 60 * k, H - i - v, W - i - 60 * k, H - i - v, k); vine(g, i + v, i + 60 * k, i + v, H - i - 60 * k, k); vine(g, W - i - v, i + 60 * k, W - i - v, H - i - 60 * k, k);
    for (const [x, y] of [[i, i], [W - i, i], [i, H - i], [W - i, H - i]]) { g.fillStyle = rule; for (let a = 0; a < 5; a++) { g.beginPath(); g.arc(x + Math.cos(a * 1.2566) * 12 * k, y + Math.sin(a * 1.2566) * 12 * k, 9 * k, 0, 7); g.fill(); }
      g.fillStyle = "#141311"; g.beginPath(); g.arc(x, y, 7 * k, 0, 7); g.fill(); } }
  g.font = o.font || `700 ${120 * k}px serif`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = ink;
  if ("letterSpacing" in g && o.track) g.letterSpacing = o.track * k + "px";
  for (const [x, y, s] of out.lines) g.fillText(s, x, y);
  if ("letterSpacing" in g) g.letterSpacing = "0px";
  if (mood === "shout") L(W / 2 - 330 * k, out.lines.at(-1)[1] + 58 * k, W / 2 + 330 * k, out.lines.at(-1)[1] + 58 * k, rule, 8);
  g.restore(); return out;
}
let cardTexC = null;
function cardTex(make) {   // painted-card mottle, made once
  if (cardTexC) return cardTexC; const c = make(480, 270), x = c.getContext("2d"), im = x.createImageData(480, 270), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const p = i / 4, px = p % 480, py = Math.floor(p / 480), v = 18 + ((noise1(px / 9, py * .7) - .5) + (noise1(py / 7, px * .3 + 40) - .5)) * 10 + hash(p) * 4;
    d[i] = d[i + 1] = v; d[i + 2] = v - 1; d[i + 3] = 255; }
  x.putImageData(im, 0, 0); return (cardTexC = c);
}
/** A rule with stepped (deco) corners. */
export function stepRect(g, x0, y0, x1, y1, st, col, lw) {
  const h = st / 2, P = [[x0 + st, y0], [x1 - st, y0], [x1 - st, y0 + h], [x1 - h, y0 + h], [x1 - h, y0 + st], [x1, y0 + st], [x1, y1 - st], [x1 - h, y1 - st], [x1 - h, y1 - h], [x1 - st, y1 - h], [x1 - st, y1],
    [x0 + st, y1], [x0 + st, y1 - h], [x0 + h, y1 - h], [x0 + h, y1 - st], [x0, y1 - st], [x0, y0 + st], [x0 + h, y0 + st], [x0 + h, y0 + h], [x0 + st, y0 + h]];
  g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.strokeStyle = col; g.lineWidth = lw; g.stroke();
}
/** A deco fan (half disc of rays) at (x, y), opening down (dir -1) or up (dir 1). */
export function fan(g, x, y, r, dir, col, k = 1) {
  g.save(); g.translate(x, y); g.strokeStyle = col; g.fillStyle = col; const a0 = dir > 0 ? Math.PI : 0, a1 = dir > 0 ? 0 : Math.PI;
  for (const f of [1, .55]) { g.lineWidth = 2.5 * k; g.beginPath(); g.arc(0, 0, r * f, a0, a1, dir < 0); g.stroke(); }
  g.lineWidth = 2 * k; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8, sx = Math.cos(a), sy = (dir > 0 ? -1 : 1) * Math.sin(a); g.beginPath(); g.moveTo(sx * r * .2, sy * r * .2); g.lineTo(sx * r, sy * r); g.stroke(); }
  g.beginPath(); g.arc(0, 0, r * .12, 0, 7); g.fill(); g.restore();
}
/** A vine with alternating leaves from (x0, y0) to (x1, y1). */
export function vine(g, x0, y0, x1, y1, k = 1, col = "#BDB7AB") {
  const n = 9, dx = (x1 - x0) / n, dy = (y1 - y0) / n, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
  g.beginPath(); g.moveTo(x0, y0); for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; g.quadraticCurveTo(x0 + dx * (i + .5) + nx * 16 * k * s, y0 + dy * (i + .5) + ny * 16 * k * s, x0 + dx * (i + 1), y0 + dy * (i + 1)); }
  g.strokeStyle = col; g.lineWidth = 2.5 * k; g.stroke(); g.fillStyle = col;
  for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, px = x0 + dx * (i + .5) + nx * 22 * k * s, py = y0 + dy * (i + .5) + ny * 22 * k * s; g.beginPath(); g.ellipse(px, py, 9 * k, 4.5 * k, Math.atan2(ny * s, nx * s), 0, 7); g.fill(); }
}

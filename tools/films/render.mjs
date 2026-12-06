// Render a film made in code (2D canvas, WebGL or three.js) frame by frame, then encode the master.
//   node tools/films/render.mjs <film dir> <out dir> [--w 1920] [--h 1080] [--fps 30] [--frames a-b] [--resume] [--png] [--q 0.95] [--gpu] [--query k=v&...]
// Page contract (<film dir>/web/index.html, or <film dir>/index.html): read w, h, fps from the URL query; draw into
// canvas#c; set window.ready = true (or window.err) when loaded; window.frames = total frame count; window.renderFrame(f)
// draws frame f (may return a promise). The canvas is read right after renderFrame, so WebGL needs no preserveDrawingBuffer.
// Served paths: the web folder at /, site/node_modules at /node_modules/ (three, ...), %STYLIST_ASSETS% at /assets/.
// Writes <out>/frames/f00000.jpg ... and, when every frame exists, <out>/master.mp4 (H.264 yuv420p CRF 18, no audio).
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url'; import os from 'os';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
// ponytail: playwright and three come from site/node_modules (already installed there for the site's tests)
const { chromium } = createRequire(path.join(ROOT, 'site', 'package.json'))('playwright');

const argv = process.argv.slice(2), pos = [], opt = { w: 1920, h: 1080, fps: 30, q: 0.95 };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--resume' || a === '--png' || a === '--gpu' || a === '--count') opt[a.slice(2)] = true;
  else if (a.startsWith('--')) opt[a.slice(2)] = argv[++i];
  else pos.push(a);
}
const [filmDir, outDir] = pos;
if (!filmDir || !outDir) { console.error('usage: node render.mjs <film dir> <out dir> [--w --h --fps --frames a-b --resume --png --q]'); process.exit(2); }
const web = fs.existsSync(path.join(filmDir, 'web', 'index.html')) ? path.join(filmDir, 'web') : filmDir;
const mounts = [['/node_modules/', path.join(ROOT, 'site', 'node_modules')],
  ['/assets/', process.env.STYLIST_ASSETS || path.join(os.homedir(), 'stylist-assets')], ['/', web]].map(([u, d]) => [u, path.resolve(d)]);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.hdr': 'application/octet-stream',
  '.exr': 'application/octet-stream', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream',
  '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4' };

const srv = http.createServer((q, s) => {
  const url = decodeURIComponent(q.url.split('?')[0]);
  const [pre, dir] = mounts.find(([u]) => url.startsWith(u));
  const p = path.resolve(dir, '.' + url.slice(pre.length - 1));
  if (!p.startsWith(dir) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': MIME[path.extname(p).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
}).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r));

const W = +opt.w, H = +opt.h, FPS = +opt.fps, ext = opt.png ? 'png' : 'jpg';
const fdir = path.join(outDir, 'frames'); fs.mkdirSync(fdir, { recursive: true });
const name = f => path.join(fdir, `f${String(f).padStart(5, '0')}.${ext}`);
// --gpu (or RENDER_GPU=1): WebGL on the real GPU through ANGLE/D3D11, many times faster for three.js scenes.
// Default stays SwiftShader (CPU) so a machine without a usable GPU still renders the same film.
const gpu = opt.gpu || process.env.RENDER_GPU === '1';
const b = await chromium.launch({ args: gpu ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu']
                                            : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: W, height: H } });
pg.on('console', m => /GL Driver Message/.test(m.text()) || console.log('PAGE', m.text())); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?w=${W}&h=${H}&fps=${FPS}${opt.query ? '&' + opt.query : ''}`, { waitUntil: 'commit', timeout: 180000 });   // heavy pages build at load: readiness is window.ready below
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
if (await pg.evaluate(() => window.err)) { console.error('page error:', await pg.evaluate(() => String(window.err))); process.exit(1); }
const total = await pg.evaluate(() => window.frames | 0);
if (opt.count) { console.log(`frames ${total}`); await b.close(); srv.close(); process.exit(0); }   // render_par.sh asks first
const [a, z] = opt.frames ? opt.frames.split('-').map(Number) : [0, total - 1];
if (!(z >= a)) { console.error('no frames: set window.frames in the page or pass --frames a-b'); process.exit(1); }

const t0 = Date.now(); let n = 0;
for (let f = a; f <= z; f++) {
  if (opt.resume && fs.existsSync(name(f))) continue;
  const d = await pg.evaluate(async ([f, type, q]) => { await window.renderFrame(f); return document.getElementById('c').toDataURL(type, q); },
    [f, opt.png ? 'image/png' : 'image/jpeg', +opt.q]);
  fs.writeFileSync(name(f) + '.part', Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'));
  fs.renameSync(name(f) + '.part', name(f));   // a killed run never leaves a half-written frame for --resume
  n++;
}
const spf = n ? (Date.now() - t0) / n / 1000 : 0;
console.log(`rendered ${n} frames (${a}-${z}), ${spf.toFixed(3)} s/frame`);
await b.close(); srv.close();

const all = total > 0 && Array.from({ length: total }, (_, f) => fs.existsSync(name(f))).every(Boolean);
if (all) {
  const mp4 = path.join(outDir, 'master.mp4');
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-start_number', '0', '-i', path.join(fdir, `f%05d.${ext}`),
    '-frames:v', String(total), // browser JPEG/PNG frames are full-range BT.601: convert to limited-range BT.709 and tag it, as HD players assume 709
    '-vf', 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-r', String(FPS), '-movflags', '+faststart', mp4], { stdio: 'inherit' });
  if (r.status) process.exit(r.status);
  console.log(`master ${mp4}: ${total} frames, ${(total / FPS).toFixed(2)} s`);
} else console.log(total ? 'not every frame exists yet: master.mp4 not written' : 'window.frames not set: master.mp4 not written');

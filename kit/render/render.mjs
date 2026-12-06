// Render a film made in code (2D canvas, WebGL or three.js) frame by frame in headless Chromium, then encode the master.
//   node render.mjs <film dir> <out dir> [--w 1920] [--h 1080] [--fps 24] [--frames a-b] [--workers N] [--resume] [--count] [--png] [--q 0.95] [--gpu] [--query k=v&...]
// Once per project: npm i playwright three && npx playwright install chromium (found from the current folder or this file's).
// Page contract (<film dir>/web/index.html, or <film dir>/index.html): read w, h, fps from the URL query; draw into
// canvas#c; set window.ready = true (or window.err) when loaded; window.frames = total frame count; window.renderFrame(f)
// draws frame f (may return a promise). The canvas is read right after renderFrame, so WebGL needs no preserveDrawingBuffer.
// Served: the web folder at /, the project's node_modules at /node_modules/ (importmap "three": "/node_modules/three/build/three.module.js").
// --frames a-b renders a slice (split a long film over several runs or machines); --resume skips frames already on disk;
// --workers N splits the frames over N browser processes and encodes once when all are done (use the CPU cores; --gpu shares one GPU);
// --count prints the page's frame count and exits; --gpu: WebGL on the real GPU through ANGLE (default: SwiftShader on the CPU).
// Writes <out>/frames/f00000.jpg ... and, when every frame exists, <out>/master.mp4 (H.264 yuv420p CRF 18, BT.709 matrix/primaries/transfer, tv range, no audio).
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
import { spawn, spawnSync } from 'child_process'; import { fileURLToPath } from 'url';

const reqs = [path.join(process.cwd(), 'x.js'), fileURLToPath(import.meta.url)].map(p => createRequire(p));
const find = m => { for (const r of reqs) try { return r.resolve(m); } catch {} };
const pw = find('playwright'), three = find('three');
if (!pw) { console.error('playwright not found: run once in your project: npm i playwright three && npx playwright install chromium'); process.exit(2); }
const { chromium } = reqs[0](pw);

const argv = process.argv.slice(2), pos = [], opt = { w: 1920, h: 1080, fps: 24, q: 0.95 };   // fps: the style's STYLE.md fps, else 24 (guide "operator")
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (['--resume', '--png', '--gpu', '--count', '--no-encode'].includes(a)) opt[a.slice(2)] = true;   // --no-encode: a --workers child
  else if (a.startsWith('--')) opt[a.slice(2)] = argv[++i];
  else pos.push(a);
}
const [filmDir, outDir] = pos;
if (!filmDir || !outDir) { console.error('usage: node render.mjs <film dir> <out dir> [--w --h --fps --frames a-b --workers N --resume --count --png --q --gpu]'); process.exit(2); }
const web = fs.existsSync(path.join(filmDir, 'web', 'index.html')) ? path.join(filmDir, 'web') : filmDir;
const mounts = [['/node_modules/', three ? path.resolve(three, '../../..') : path.join(process.cwd(), 'node_modules')], ['/', web]].map(([u, d]) => [u, path.resolve(d)]);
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
// --gpu (or RENDER_GPU=1): many times faster for three.js scenes. Default SwiftShader (CPU): any machine renders the same film.
const gpu = opt.gpu || process.env.RENDER_GPU === '1', angle = { win32: 'd3d11', darwin: 'metal' }[process.platform] || 'gl';
const b = await chromium.launch({ args: gpu ? [`--use-angle=${angle}`, '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu']
                                            : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: W, height: H } });
pg.on('console', m => /GL Driver Message/.test(m.text()) || console.log('PAGE', m.text())); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?w=${W}&h=${H}&fps=${FPS}${opt.query ? '&' + opt.query : ''}`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
if (await pg.evaluate(() => window.err)) { console.error('page error:', await pg.evaluate(() => String(window.err))); process.exit(1); }
const total = await pg.evaluate(() => window.frames | 0);
if (opt.count) { console.log(`frames ${total}`); await b.close(); srv.close(); process.exit(0); }
const [a, z] = opt.frames ? opt.frames.split('-').map(Number) : [0, total - 1];
if (!(z >= a)) { console.error('no frames: set window.frames in the page or pass --frames a-b'); process.exit(1); }

const t0 = Date.now(); let n = 0;
const workers = Math.min(Math.max(1, +opt.workers | 0), z - a + 1);
if (workers > 1) {   // the same command per slice, without --workers/--frames and without the encode; this process encodes once after
  await b.close();
  const rest = []; for (let i = 0; i < argv.length; i++) argv[i] === '--workers' || argv[i] === '--frames' ? i++ : rest.push(argv[i]);
  const per = Math.ceil((z - a + 1) / workers);
  const codes = await Promise.all(Array.from({ length: workers }, (_, i) => [a + i * per, Math.min(z, a + (i + 1) * per - 1)]).filter(([s, e]) => e >= s)
    .map(([s, e]) => new Promise(res => spawn(process.execPath, [fileURLToPath(import.meta.url), ...rest, '--frames', `${s}-${e}`, '--no-encode'], { stdio: 'inherit' })
      .on('exit', c => res(c ?? 1)).on('error', () => res(1)))));
  if (codes.some(Boolean)) { console.error(`a worker failed (exit ${codes.join(', ')}): rerun with --resume`); srv.close(); process.exit(1); }
}
for (let f = a; f <= z && workers === 1; f++) {
  if (opt.resume && fs.existsSync(name(f))) continue;
  const d = await pg.evaluate(async ([f, type, q]) => { await window.renderFrame(f); return document.getElementById('c').toDataURL(type, q); },
    [f, opt.png ? 'image/png' : 'image/jpeg', +opt.q]);
  fs.writeFileSync(name(f) + '.part', Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'));
  fs.renameSync(name(f) + '.part', name(f));   // a killed run never leaves a half-written frame for --resume
  n++;
}
const spf = n ? (Date.now() - t0) / n / 1000 : 0;
if (workers === 1) { console.log(`rendered ${n} frames (${a}-${z}), ${spf.toFixed(3)} s/frame`); await b.close(); }
else console.log(`${workers} workers rendered frames ${a}-${z} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
srv.close();
if (opt['no-encode']) process.exit(0);

const all = total > 0 && Array.from({ length: total }, (_, f) => fs.existsSync(name(f))).every(Boolean);
if (all) {
  const mp4 = path.join(outDir, 'master.mp4');
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-start_number', '0', '-i', path.join(fdir, `f%05d.${ext}`),
    '-frames:v', String(total), // browser JPEG/PNG frames are full-range BT.601: convert to limited-range BT.709 and tag it, as HD players assume 709
    // setparams tags the frames themselves: ffmpeg 7 takes primaries/transfer from the frames (unknown) over -color_primaries/-color_trc
    '-vf', 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-r', String(FPS), '-movflags', '+faststart', mp4], { stdio: 'inherit' });
  if (r.status) process.exit(r.status);
  console.log(`master ${mp4}: ${total} frames, ${(total / FPS).toFixed(2)} s`);
} else console.log(total ? 'not every frame exists yet: master.mp4 not written' : 'window.frames not set: master.mp4 not written');

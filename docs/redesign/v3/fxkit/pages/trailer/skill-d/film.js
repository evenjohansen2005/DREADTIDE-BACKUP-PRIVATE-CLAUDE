// node film.js <page.html> <out-base> [--v] [--sheet]   e.g. node film.js ghost-fleet.html films/ghost-fleet-9x16 --v
// Films a skill page frame by frame (30 fps, deterministic SKB.frame(t)), pipes the ART canvas to ffmpeg scaled 6x nearest (H.264, yuv420p, crf 18),
// writes <out-base>.mp4 and <out-base>-sheet.png (a frame every 250 ms with its time).
const { chromium } = require('playwright'); const { spawn, execFileSync } = require('child_process'); const fs = require('fs'); const path = require('path');
(async () => {
  const a = process.argv.slice(2), page_ = a[0], base = a[1], V = a.includes('--v'), FPS = 30;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 400 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/trailer/' + path.basename(__dirname) + '/' + page_ + '?film=1' + (V ? '&v=1' : '')); await p.waitForFunction(() => window.SKB && SKB.ready, null, { timeout: 120000 });
  const { S, W, H, dur, err } = await p.evaluate(() => ({ S: SKB.S, W: SKB.W, H: SKB.H, dur: SKB.dur, err: SKB.err })); if (err) errs.push(err);
  const N = Math.round(dur / 1000 * FPS); fs.mkdirSync(path.dirname(base), { recursive: true });
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-vf', `scale=${W * S}:${H * S}:flags=neighbor,format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', base + '.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  const tmp = path.join(path.dirname(base), '.frames-' + path.basename(base)); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true }); const marks = [];
  for (let i = 0; i < N; i++) { const t = i * 1000 / FPS; const url = await p.evaluate(t => SKB.png(t), t); const buf = Buffer.from(url.split(',')[1], 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i === 0 || Math.floor(t / 250) !== Math.floor((i - 1) * 1000 / FPS / 250)) { const f = path.join(tmp, String(marks.length).padStart(3, '0') + '.png'); fs.writeFileSync(f, buf); marks.push([f, Math.round(t)]); } }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
  fs.writeFileSync(path.join(tmp, 'list.json'), JSON.stringify(marks)); execFileSync('python3', [path.join(__dirname, 'sheet.py'), path.join(tmp, 'list.json'), base + '-sheet.png', V ? '1' : '0'], { stdio: 'inherit' });
  console.log(JSON.stringify({ frames: N, ms: dur, errors: errs.slice(0, 5) }));
})();

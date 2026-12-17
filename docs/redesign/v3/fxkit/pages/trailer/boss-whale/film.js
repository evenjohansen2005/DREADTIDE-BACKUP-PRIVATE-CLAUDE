// node film.js <page.html> <durMs> <out.mp4> [sheet.png] [stillMs:still.png]
// Films a shot page frame by frame (30 fps, deterministic SHOT.frame(t)), pipes the ART canvas to ffmpeg, scales it by the page's integer factor (nearest).
const { chromium } = require('playwright'); const { spawn, execFileSync } = require('child_process'); const fs = require('fs'); const path = require('path');
(async () => {
  const [page_, dur, out, sheet, still] = process.argv.slice(2); const FPS = 30, N = Math.round(+dur / 1000 * FPS);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 600, height: 600 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/trailer/boss-whale/' + page_ + (page_.includes('?') ? '&' : '?') + 'film=1'); await p.waitForFunction(() => window.SHOT && SHOT.ready, null, { timeout: 120000 });
  const S = await p.evaluate(() => SHOT.S), W = await p.evaluate(() => SHOT.W), H = await p.evaluate(() => SHOT.H);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-vf', `scale=${W * S}:${H * S}:flags=neighbor,format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const tmp = path.join(path.dirname(out), '.sheet-' + path.basename(out)); fs.mkdirSync(tmp, { recursive: true }); const marks = [];
  for (let i = 0; i < N; i++) { const t = i * 1000 / FPS; const url = await p.evaluate(t => SHOT.png(t), t); const buf = Buffer.from(url.split(',')[1], 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    const ms = Math.round(t); if (sheet && Math.floor(i * 1000 / FPS / 250) !== Math.floor((i - 1) * 1000 / FPS / 250) || i === 0) { const f = path.join(tmp, String(marks.length).padStart(3, '0') + '.png'); fs.writeFileSync(f, buf); marks.push([f, ms]); } }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  if (still) { const [ms, f] = still.split(':'); const url = await p.evaluate(t => { SHOT.frame(t); return document.getElementById('view').toDataURL('image/png'); }, +ms); fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); }
  await b.close();
  if (sheet) { fs.writeFileSync(path.join(tmp, 'list.json'), JSON.stringify(marks)); execFileSync('python3', [path.join(__dirname, 'sheet.py'), path.join(tmp, 'list.json'), sheet, String(S)], { stdio: 'inherit' }); }
  console.log(JSON.stringify({ frames: N, errors: errs }));
})();

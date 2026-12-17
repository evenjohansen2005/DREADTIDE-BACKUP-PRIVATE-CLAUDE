// node film.js <guillotine|lightsout> <v 0|1> <out.mp4> [sheet.png]
// Films the shot frame by frame (30 fps, deterministic SHOT.png(t)) at the art resolution, ffmpeg scales x5 nearest -> 1080x1920 or 1280x720.
// Writes a watch sheet: one frame every 250 ms with its time printed.
const { chromium } = require('playwright'); const { spawn, execFileSync } = require('child_process'); const fs = require('fs'); const path = require('path');
(async () => {
  const [skill, v, out, sheet] = process.argv.slice(2); const FPS = 30;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 400 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://127.0.0.1:8765/fxkit/pages/trailer/skill-a/index.html?s=${skill}&v=${v}&film=1`); await p.waitForFunction(() => window.SHOT && SHOT.ready, null, { timeout: 120000 });
  const { W, H, S, dur } = await p.evaluate(() => ({ W: SHOT.W, H: SHOT.H, S: SHOT.S, dur: SHOT.dur })); const N = Math.round(dur / 1000 * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-vf', `scale=${W * S}:${H * S}:flags=neighbor,format=yuv420p`, '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const tmp = path.join(path.dirname(out), '.sheet-' + path.basename(out, '.mp4')); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true }); const marks = [];
  for (let i = 0; i < N; i++) { const t = i * 1000 / FPS; const url = await p.evaluate(t => SHOT.png(t), t); const buf = Buffer.from(url.split(',')[1], 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i === 0 || Math.floor(t / 250) !== Math.floor((i - 1) * 1000 / FPS / 250)) { const f = path.join(tmp, String(marks.length).padStart(3, '0') + '.png'); fs.writeFileSync(f, buf); marks.push([f, Math.round(t)]); } }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
  if (sheet) { fs.writeFileSync(path.join(tmp, 'list.json'), JSON.stringify(marks)); execFileSync('python3', [path.join(__dirname, 'sheet.py'), path.join(tmp, 'list.json'), sheet], { stdio: 'inherit' }); }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(JSON.stringify({ skill, v, frames: N, ms: dur, errors: errs }));
})();

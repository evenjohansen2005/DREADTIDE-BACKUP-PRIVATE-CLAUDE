// f2 film: the lead's army/_template/film.js with a query string, a sub-folder and a wait for the game frames. (copied, f2)
// usage (from /home/user/Ny mappe): node docs/redesign/v3/fxkit/pages/fight/lab/army/f2/film.js <outdir rel to f2> "<query>" [fps] [stripAtMs] [fromMs] [toMs]
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const { execSync } = require('child_process');
(async () => {
  const sub = process.argv[2] || '.', qs = process.argv[3] || '', fps = +(process.argv[4] || 30), stripAt = process.argv[5] && process.argv[5] !== '-' ? +process.argv[5] : null;
  const from = +(process.argv[6] || 0), to = process.argv[7] ? +process.argv[7] : null;
  const base = '/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/army/f2'; const dir = path.join(base, sub); const dump = path.join(dir, 'dump');
  fs.rmSync(dump, { recursive: true, force: true }); fs.mkdirSync(dump, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('requestfailed', r => errs.push('failed ' + r.url()));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/army/f2/index.html' + qs);
  await p.waitForFunction(() => window.PIECEAPI && window.PIECEAPI.ready(), null, { timeout: 120000 });
  await p.waitForTimeout(300);
  const dur = await p.evaluate(() => window.PIECEAPI.dur()); const step = 1000 / fps; let i = 0; const end = to == null ? dur : Math.min(dur, to);
  for (let t = from; t < end; t += step) { i++; await p.evaluate(ms => window.PIECEAPI.seek(ms), t); await p.screenshot({ path: path.join(dump, 'f' + String(i).padStart(4, '0') + '-' + Math.round(t) + 'ms.png') }); }
  await b.close();
  execSync(`ffmpeg -y -loglevel error -framerate ${fps} -pattern_type glob -i '${dump}/f*.png' -vf "format=yuv420p" -c:v libx264 -crf 20 -preset veryfast '${dir}/film.mp4'`);
  execSync(`python3 /home/user/Ny\\ mappe/docs/redesign/v3/fxkit/pages/fight/lab/army/_template/sheets.py '${dir}' ${stripAt == null ? '' : stripAt}`, { stdio: 'inherit' });
  console.log(JSON.stringify({ frames: i, durMs: dur, errors: errs.slice(0, 10) }));
})();

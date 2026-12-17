// film-b10.js: film.js (the lead's) with a query string and an output sub-folder, so versions can be filmed side by side.
// usage (from /home/user/Ny mappe): node docs/redesign/v3/fxkit/pages/fight/lab/army/b10/film-b10.js "<query>" <outSub|.> [fps] [stripAtMs]
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const { execSync } = require('child_process');
(async () => {
  const q = process.argv[2] || '', sub = process.argv[3] || '.', fps = +(process.argv[4] || 30), stripAt = process.argv[5] != null ? +process.argv[5] : null;
  const dir = path.join('/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/army/b10', sub); const dump = path.join(dir, 'dump');
  fs.rmSync(dump, { recursive: true, force: true }); fs.mkdirSync(dump, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('requestfailed', r => errs.push('failed ' + r.url()));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/army/b10/index.html' + (q ? '?' + q : ''));
  await p.waitForFunction(() => window.PIECEAPI && window.PIECEAPI.ready(), null, { timeout: 30000 });
  await p.waitForTimeout(300);
  const dur = await p.evaluate(() => window.PIECEAPI.dur()); const step = 1000 / fps; let i = 0;
  for (let t = 0; t < dur; t += step) { i++; await p.evaluate(ms => window.PIECEAPI.seek(ms), t); await p.screenshot({ path: path.join(dump, 'f' + String(i).padStart(4, '0') + '-' + Math.round(t) + 'ms.png') }); }
  await b.close();
  execSync(`ffmpeg -y -loglevel error -framerate ${fps} -pattern_type glob -i '${dump}/f*.png' -vf "format=yuv420p" -c:v libx264 -crf 20 -preset veryfast '${dir}/film.mp4'`);
  execSync(`python3 /home/user/Ny\\ mappe/docs/redesign/v3/fxkit/pages/fight/lab/army/_template/sheets.py '${dir}' ${stripAt == null ? '' : stripAt}`, { stdio: 'inherit' });
  console.log(JSON.stringify({ frames: i, durMs: dur, errors: errs }));
})();

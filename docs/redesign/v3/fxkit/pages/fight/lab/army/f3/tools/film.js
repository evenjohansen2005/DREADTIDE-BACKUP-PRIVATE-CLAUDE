// film.js: film an army piece into frames + an MP4 + a watch sheet + a strip. (Opus 5.5 lead, entry 185)
// usage (from /home/user/Ny mappe): node docs/redesign/v3/fxkit/pages/fight/lab/army/_template/film.js <piece folder name> [fps=30] [stripAtMs]
// writes into the piece folder: dump/f0001-0ms.png..., film.mp4, watch.png (one frame every 250 ms), strip.png (36 consecutive frames at stripAtMs)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const { execSync } = require('child_process');
(async () => {
  const name = process.argv[2], fps = +(process.argv[3] || 30), stripAt = process.argv[4] != null ? +process.argv[4] : null;
  const dir = path.join('/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/army', name); const dump = path.join(dir, 'dump');
  fs.rmSync(dump, { recursive: true, force: true }); fs.mkdirSync(dump, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('requestfailed', r => errs.push('failed ' + r.url()));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/army/' + name + '/index.html');
  await p.waitForFunction(() => window.PIECEAPI && window.PIECEAPI.ready(), null, { timeout: 180000 });
  const dur = await p.evaluate(() => window.PIECEAPI.dur()); const step = 1000 / fps; let i = 0;
  for (let t = 0; t < dur; t += step) { i++; await p.evaluate(ms => window.PIECEAPI.seek(ms), t); await p.screenshot({ path: path.join(dump, 'f' + String(i).padStart(4, '0') + '-' + Math.round(t) + 'ms.png') }); }
  await b.close();
  execSync(`ffmpeg -y -loglevel error -framerate ${fps} -pattern_type glob -i '${dump}/f*.png' -vf "format=yuv420p" -c:v libx264 -crf 20 -preset veryfast '${dir}/film.mp4'`);
  execSync(`python3 /home/user/Ny\\ mappe/docs/redesign/v3/fxkit/pages/fight/lab/army/_template/sheets.py '${dir}' ${stripAt == null ? '' : stripAt}`, { stdio: 'inherit' });
  console.log(JSON.stringify({ frames: i, durMs: dur, errors: errs }));
})();

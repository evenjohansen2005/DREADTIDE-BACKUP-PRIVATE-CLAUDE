// b12 helper: node shots.js "<query>" <outdir (inside b12)> <ms,ms,...|all@fps>  -> PNG frames (+ errors). Owned by b12 only.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const qs = process.argv[2] || '', out = path.join(__dirname, process.argv[3] || 'tmp'), spec = process.argv[4] || 'all@30';
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/army/b12/index.html' + (qs ? '?' + qs : ''));
  await p.waitForFunction(() => window.PIECEAPI && window.PIECEAPI.ready(), null, { timeout: 30000 });
  const dur = await p.evaluate(() => window.PIECEAPI.dur()); let list = [];
  if (spec.startsWith('all@')) { const st = 1000 / +spec.slice(4); for (let t = 0; t < dur; t += st) list.push(t); } else list = spec.split(',').map(Number);
  let i = 0; for (const t of list) { i++; await p.evaluate(ms => window.PIECEAPI.seek(ms), t); await p.screenshot({ path: path.join(out, 'f' + String(i).padStart(4, '0') + '-' + Math.round(t) + 'ms.png') }); }
  await b.close(); console.log(JSON.stringify({ frames: i, dur, errors: errs }));
})();

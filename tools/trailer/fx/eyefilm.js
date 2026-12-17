#!/usr/bin/env node
/* eyefilm.js (2026-12-16, editor E10): film a trailer/shots SHOT page (e.g. eye-gaze.html) as ART-SIZE PNG frames (no scaling),
   for compositing in Python (crack.py) and scaling there with NEAREST.
   usage: node eyefilm.js <page.html> <cfg.json|-> <durMs> <outdir> [--every n]   (needs the server on 127.0.0.1:8765)
   cfg.json is passed to the page as ?cfg=<url-encoded JSON>. --every n films only every n-th frame (quick looks).
   Output: outdir/e00001.png ... at 30 fps, art size (e.g. 360x640). */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const a = process.argv.slice(2), [page_, cfgf, dur, out] = a, every = a.includes('--every') ? +a[a.indexOf('--every') + 1] : 1;
  const cfg = cfgf === '-' ? '{}' : fs.readFileSync(cfgf, 'utf8'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 400 } }); const errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/trailer/shots/' + page_ + '?film=1&cfg=' + encodeURIComponent(cfg));
  await p.waitForFunction(() => window.SHOT && SHOT.ready, null, { timeout: 300000 });
  const N = Math.round(+dur / 1000 * 30);
  for (let i = 0; i < N; i += every) { const url = await p.evaluate(t => SHOT.png(t), i * 1000 / 30); fs.writeFileSync(path.join(out, 'e' + String(i + 1).padStart(5, '0') + '.png'), Buffer.from(url.split(',')[1], 'base64')); }
  await b.close(); console.log(JSON.stringify({ frames: N, every, errors: errs }));
})();

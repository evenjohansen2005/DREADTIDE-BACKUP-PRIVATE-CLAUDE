/* d3: a 30 fps dump of a path via seek (for tools/motionlint.py and the measurements). node tools/dump30.js <path> <outdir> [from] [to] [scale=0.5]
   Frames: f<NNNN>-<ms>ms.png (half size by default: 640x360, enough for motion/flash/black checks). */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const [p, out, from = '0', to = '', sc = '0.5', stepArg = ''] = process.argv.slice(2); const STEP = stepArg ? +stepArg : 1000 / 30; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 830 } }); const errs = [];
  pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d3/reveal.html?clean=1&path=' + p);
  await pg.waitForFunction(() => window.REVEAL && REVEAL.readyDone, null, { timeout: 60000 });
  const dur = await pg.evaluate(() => REVEAL.dur()); const end = to ? +to : dur;
  await pg.evaluate((sc) => { window.__dc = document.createElement('canvas'); __dc.width = 1280 * sc; __dc.height = 720 * sc; window.__dg = __dc.getContext('2d'); __dg.imageSmoothingEnabled = false; }, +sc);
  let n = 0;
  for (let i = Math.round(+from / STEP); i * STEP <= end; i += 8) {
    const urls = await pg.evaluate(([i0, end, STEP]) => { const r = []; for (let i = i0; i < i0 + 8 && i * STEP <= end; i++) { REVEAL.seek(i * STEP); __dg.drawImage(document.getElementById('view'), 0, 0, __dc.width, __dc.height); r.push([i, __dc.toDataURL('image/png')]); } return r; }, [i, end, STEP]);
    for (const [k, u] of urls) { fs.writeFileSync(path.join(out, (STEP === 1000 / 30 ? 'f' + String(k).padStart(4, '0') + '-' + Math.round(k * STEP) + 'ms.png' : 'f_' + String(Math.round(k * STEP)).padStart(6, '0') + '.png')), Buffer.from(u.split(',')[1], 'base64')); n++; }
  }
  console.log('frames', n, 'dur', dur, 'errors', errs); await b.close();
})();

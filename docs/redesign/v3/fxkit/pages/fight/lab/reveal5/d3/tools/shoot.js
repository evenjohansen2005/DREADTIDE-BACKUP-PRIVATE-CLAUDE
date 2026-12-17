/* d3 film tool: node tools/shoot.js <path 1-8> <outdir> [stepMs=250] [fromMs=0] [toMs=dur] [first=1]
   Loads the page, plays the path, then SEEKS every step and writes frame PNGs (f_<ms>.png) + info.json (beats, errors, problems). */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [p, out, step = '250', from = '0', to = '', first = '1'] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 830 } });
  const errs = [], fails = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  pg.on('requestfailed', r => fails.push(r.url())); pg.on('response', r => { if (r.status() >= 400 && !/manifest\.json/.test(r.url())) fails.push(r.status() + ' ' + r.url()); });
  await pg.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d3/reveal.html?clean=1&path=' + p, { waitUntil: 'load' });
  await pg.waitForFunction(() => window.REVEAL && REVEAL.readyDone, null, { timeout: 60000 });
  await pg.evaluate((f) => { REVEAL.S.firstRule = f === '1'; }, first);
  const info = await pg.evaluate(() => ({ dur: REVEAL.dur(), state: REVEAL.state(), beats: REVEAL.beats() }));
  const end = to ? +to : info.dur;
  for (let t = +from; t <= end; t += +step) {
    await pg.evaluate(t => REVEAL.seek(t), t);
    const el = await pg.$('#view'); await el.screenshot({ path: path.join(out, 'f_' + String(t).padStart(6, '0') + '.png') });
  }
  info.errors = errs; info.failed = fails;
  fs.writeFileSync(path.join(out, 'info.json'), JSON.stringify(info, null, 1));
  console.log('dur', info.dur, 'errors', errs.length, errs.slice(0, 5), 'failed', fails.length, fails.slice(0, 5), 'problems', info.state && info.state.problems);
  await b.close();
})();

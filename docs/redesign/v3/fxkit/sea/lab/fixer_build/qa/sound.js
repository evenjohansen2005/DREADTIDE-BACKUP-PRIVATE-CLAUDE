// node qa/sound.js: do the new sounds load and decode in the page, and does the ambience start (no ears here: this only proves they play)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = [], bad = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('response', r => { if (r.status() >= 400) bad.push(r.url().split('/').pop() + ' ' + r.status()); });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(3500);
  const a = await p.evaluate(() => JSON.stringify(SEA.K.audio)); await p.evaluate(() => SEA.wx('storm')); await p.waitForTimeout(5000);
  const c = await p.evaluate(() => JSON.stringify(SEA.K.audio)); console.log(JSON.stringify({ audioAtStart: a, afterStorm: c, bad, errs }).slice(0, 700)); await b.close(); })();

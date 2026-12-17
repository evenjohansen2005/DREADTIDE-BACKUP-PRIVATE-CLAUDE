/* dev stills: node .../deckart/shot.js [w h ms dirs] -> strips/tmp/dev_d<N>.png  (paused toy, advanced by TOY.advance) */
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const [w, h, ms, dirs] = [+(process.argv[2] || 1600), +(process.argv[3] || 900), +(process.argv[4] || 9000), (process.argv[5] || '1,2,3,4').split(',').map(Number)];
const OUT = path.join(__dirname, 'strips', 'tmp'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const d of dirs) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(`http://127.0.0.1:8765/fxkit/pages/fight/lab/art/deckart/index.html?d=${d}&clean=1`);
    try { await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 30000 }); } catch (e) { console.log('not ready', errs); throw e; }
    await p.evaluate(m => { TOY.pause(true); TOY.test.mute(true); TOY.advance(m); }, ms);
    await p.screenshot({ path: path.join(OUT, `dev_d${d}_${w}.png`) }); await p.close();
  }
  console.log('errors', errs.length, errs.slice(0, 5)); await b.close();
})();

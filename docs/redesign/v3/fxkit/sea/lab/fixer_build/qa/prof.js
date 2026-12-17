// node prof.js <url>: milliseconds per picture spent in our own drawing (SEA.perf), at rest and at depth, plus errors
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.argv[2]); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(1500);
  for (const z of [-1, 0, 4, 8]) { await p.evaluate(v => { if (v >= 0) { SEA.cam.ty = v * 540 + 40; SEA.S.state = 'x'; } SEA.perf.ms = 0; SEA.perf.n = 0; }, z); await p.waitForTimeout(2500);
    console.log('zone', z, await p.evaluate(() => (SEA.perf.ms / SEA.perf.n).toFixed(2) + ' ms draw, ' + SEA.perf.n + ' pictures in 2.5 s')); }
  console.log('errors', JSON.stringify(errs)); await b.close(); })();

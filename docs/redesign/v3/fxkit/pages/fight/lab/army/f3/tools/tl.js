const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/army/f3/index.html' + (process.argv[2] || ''));
  await p.waitForFunction(() => window.F3, null, { timeout: 60000 });
  console.log(JSON.stringify(await p.evaluate(() => ({ dur: F3.DUR, res: F3.RESOLVE_AT, tl: F3.TL.map(e => [typeof e.e[1] === 'function' ? e.e[0] : e.e.slice(0, 3).join(' '), Math.round(e.t0), Math.round(e.d)]) }))));
  await b.close(); })();

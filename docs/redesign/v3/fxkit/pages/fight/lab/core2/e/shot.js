/* dev stills: node shot.js  (env TS="0.3,2,5" seconds after the fight starts, W, H, OUT dir) */
const { chromium } = require('playwright');
(async () => { const W = +process.env.W || 1280, H = +process.env.H || 720; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } }); const errs = [];
  p.on('pageerror', e => errs.push('PE ' + e)); p.on('console', m => { if (m.type() === 'error') errs.push('CE ' + m.text()); }); p.on('requestfailed', r => errs.push('RF ' + r.url()));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/e/index.html'); await p.waitForFunction(() => window.CORE2 && CORE2.ready, null, { timeout: 120000 });
  const out = process.env.OUT || '/tmp/claude-0/s/856526756403/scratchpad/', t0 = Date.now();
  if (process.env.EVAL) await p.evaluate(process.env.EVAL);
  for (const t of (process.env.TS || '0.3,2,5,9').split(',').map(Number)) { const w = t * 1000 - (Date.now() - t0); if (w > 0) await p.waitForTimeout(w); await p.screenshot({ path: out + 'e_' + t + '.png' }); }
  console.log(JSON.stringify(await p.evaluate(() => CORE2.state()))); console.log(JSON.stringify(await p.evaluate(() => CORE2.clips()))); console.log(errs.slice(0, 10)); await b.close(); })();

// peek rule check: screenshots 1 s and 3 s after navigation (before the engine is warm), then 6 s into the fight.
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +(process.argv[2]||1280), height: +(process.argv[3]||720) } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const t0 = Date.now(); await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/c/index.html', { waitUntil: 'commit' });
  for (const s of [1, 3]) { await p.waitForTimeout(s * 1000 - (Date.now() - t0)); await p.screenshot({ path: path.join(__dirname, '..', '..', '..', '..', '..', '..', '..', '..', '..', 'tmp_c_early_' + s + '.png').replace(/.*tmp_c_early/, '/tmp/claude-0/s/856526756403/scratchpad/c_early') }); }
  await p.waitForFunction(() => window.CORE2 && CORE2.ready, null, { timeout: 90000 }); const rd = (Date.now() - t0) / 1000;
  await p.waitForTimeout(6000); await p.screenshot({ path: '/tmp/claude-0/s/856526756403/scratchpad/c_early_fight.png' });
  console.log('ready after', rd, 'errors', errs); await b.close(); })();

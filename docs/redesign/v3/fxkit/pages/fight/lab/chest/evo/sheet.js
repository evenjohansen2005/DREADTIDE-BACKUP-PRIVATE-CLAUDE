/* node sheet.js [n] [seedKey...]   (EVO_EXACT=1: draw exactly those keys; EVO_RS=<n>: another random stream;
   EVO_MIN=60: keep drawing until n chests score >= 60, sorted by score; EVO_V1=1: the small v1 chests)
   -> evo-sheet-<time>.png (n chests, 8 per row, each on a deck tile at 2x, its key under it) + evo-metrics.json
   With seed keys: the n are children of those seeds (the BREED rule). Needs the preview server: EVO_URL (default http://127.0.0.1:8782/fxkit/pages/fight/lab/chest/evo/evolve.html). */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const args = process.argv.slice(2), n = parseInt(args[0], 10) || 96, seeds = args.slice(1).filter(a => /^C[0-9a-z]{21}$/i.test(a));
  const base = process.env.EVO_URL || 'http://127.0.0.1:8782/fxkit/pages/fight/lab/chest/evo/evolve.html';
  const url = base + '?sheet=' + n + (seeds.length ? '&seeds=' + seeds.join(',') : '') + '&rs=' + (process.env.EVO_RS || 7) + (process.env.EVO_EXACT ? '&exact=1' : '') + '&min=' + (process.env.EVO_MIN || 0) + (process.env.EVO_V1 ? '&v1' : '');
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2200, height: 1200 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const t0 = Date.now(); await p.goto(url); await p.waitForFunction(() => window.SHEET_DONE, null, { timeout: 60000 });
  const done = await p.evaluate(() => window.SHEET_DONE), metrics = done.chests, stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const out = path.join(__dirname, 'evo-sheet-' + stamp + (seeds.length ? (process.env.EVO_EXACT ? '-exact' : '-children') : '-random') + '.png');
  await (await p.$('#sheet')).screenshot({ path: out });
  fs.writeFileSync(path.join(__dirname, 'evo-metrics.json'), JSON.stringify({ made: stamp, n, seeds, ms: Date.now() - t0, errors: errs, sheet: path.basename(out), tried: done.tried, passed: done.passed, dropped: done.dropped, min: done.min, mode: done.mode, chests: metrics }, null, 1));
  console.log(out, (Date.now() - t0) + ' ms', 'passed ' + done.passed + ' of ' + done.tried + ' (min ' + done.min + ')', errs.length ? 'ERRORS: ' + errs.join(' | ') : '0 errors');
  await b.close();
})();

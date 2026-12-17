/* dev screenshots: node docs/redesign/v3/fxkit/pages/fight/lab/stage/clash/shot.js <w> <h> <ms,ms,...> [prefix]   (paused toy, advanced by TOY.advance) */
const { chromium } = require('playwright'); const path = require('path');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/stage/clash/index.html';
(async () => {
  const [w, h, times, pre] = [+process.argv[2] || 844, +process.argv[3] || 390, (process.argv[4] || '0').split(',').map(Number), process.argv[5] || 'dev'];
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(URL); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
  await p.evaluate(() => { TOY.pause(true); TOY.test.mute(true); });
  let cur = 0;
  for (const t of times) { await p.evaluate(m => TOY.advance(m), t - cur); cur = t; const f = path.join('/tmp/claude-0/s/856526756403/scratchpad', `${pre}_${w}_${t}.png`); await p.screenshot({ path: f }); const s = await p.evaluate(() => { const s = TOY.state(); delete s.log; return s; }); console.log(f, JSON.stringify(s)); }
  console.log('errors', errs.length, errs.slice(0, 5), await p.evaluate(() => TOY.errors()));
  await b.close();
})();

/* dev: node shot2.js <setupMs> <tier> <fin> <ms,...> <prefix> */
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [setup, tier, fin, list, pre] = [+process.argv[2], +process.argv[3], process.argv[4] === '0' ? 0 : process.argv[4], process.argv[5].split(',').map(Number), process.argv[6]];
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 844, height: 390 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/cast/deck/index.html'); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
  await p.evaluate(() => TOY.pause(true)); await p.evaluate(ms => TOY.advance(ms), setup);
  await p.evaluate(([t, f]) => TOY.test.drop(t, f), [tier, fin]);
  let cur = 0; for (const t of list) { await p.evaluate(ms => TOY.advance(ms), t - cur); cur = t; await p.screenshot({ path: path.join('/tmp/claude-0/s/856526756403/scratchpad', `${pre}_${t}.png`) }); }
  console.log('errors', errs); await b.close();
})();

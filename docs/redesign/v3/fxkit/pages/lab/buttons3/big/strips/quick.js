/* quick look: every take at 1.5 s, whole page at 1600x900. node docs/redesign/v3/fxkit/pages/lab/buttons3/big/strips/quick.js [hover] */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/lab/buttons3/big/index.html'); await p.waitForFunction(() => window.BB_READY, null, { timeout: 15000 });
  const n = await p.evaluate(() => BB.TAKES.length);
  for (let i = 0; i < n; i++) {
    await p.evaluate(i => { BB.pause(true); BB.take(i); BB.advance(1500); }, i);
    if (process.argv[2] === 'hover') { const r = await p.evaluate(() => BB.rect('buy')); if (r) { await p.mouse.move(r.x, r.y); await p.evaluate(() => BB.advance(700)); } }
    await p.screenshot({ path: path.join('/tmp/claude-0/s/856526756403/scratchpad', 'q' + (i + 1) + (process.argv[2] || '') + '.png') });
    await p.mouse.move(5, 5);
  }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();

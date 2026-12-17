/* dev: node shot.js <W> <H> <king> <ms,ms,...> [prefix] : screenshots of the paused toy at cycle times */
const { chromium } = require('playwright');
(async () => {
  const [w, h, k, list, pre] = [+process.argv[2] || 844, +process.argv[3] || 390, process.argv[4] || 'leviathan', (process.argv[5] || '0').split(',').map(Number), process.argv[6] || 'dev'];
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/art/seaking/index.html?k=' + k); await p.waitForFunction(() => window.SK && SK.ready, null, { timeout: 90000 });
  await p.evaluate(() => SK.pause(true));
  for (const t of list) { await p.evaluate(ms => SK.seek(ms), t); await p.screenshot({ path: '/tmp/claude-0/s/856526756403/scratchpad/' + pre + '_' + t + '.png' }); }
  console.log(JSON.stringify(await p.evaluate(() => SK.state())), 'errors', errs.length, errs.slice(0, 3), JSON.stringify(await p.evaluate(() => SK.errors())).slice(0, 500));
  await b.close();
})();

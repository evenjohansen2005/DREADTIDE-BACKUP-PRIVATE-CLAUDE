/* dev helper: node dev.js <W> <H> <event> <offsets ms,...> [prefix]  : run the paused toy until the first log line of <event>, then shoot at offsets after it */
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [w, h, evn, list, pre] = [+process.argv[2], +process.argv[3], process.argv[4], process.argv[5].split(',').map(Number), process.argv[6] || 'ev'];
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/stage/director/index.html' + (process.env.Q || '')); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
  await p.evaluate(() => { TOY.pause(true); TOY.test.mute(true); });
  let s = await p.evaluate(() => TOY.state()); while (!s.log.some(l => l.kind === evn || (l.kind + ':' + l.n) === evn) && s.T < 120000) { await p.evaluate(() => TOY.advance(100)); s = await p.evaluate(() => TOY.state()); }
  const t0 = s.log.find(l => l.kind === evn || (l.kind + ':' + l.n) === evn).T; let cur = s.T;
  for (const o of list) { const want = t0 + o; if (want > cur) { await p.evaluate(ms => TOY.advance(ms), want - cur); cur = want; } await p.screenshot({ path: path.join('/tmp/claude-0/s/856526756403/scratchpad', `${pre}_${o}.png`) }); const c = await p.evaluate(() => TOY.state().cam); console.log(o, JSON.stringify(c)); }
  console.log('event at', t0, 'errors', errs.length, errs.slice(0, 3));
  await b.close();
})();

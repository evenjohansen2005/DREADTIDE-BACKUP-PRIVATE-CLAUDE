/* dev helper: node shot.js <W> <H> <ms,ms,...> [prefix] [view|split] : screenshots of the paused toy advanced to each time (into the scratchpad) */
const { chromium } = require('playwright'); const path = require('path');
const OUT = '/tmp/claude-0/s/856526756403/scratchpad';
(async () => {
  const [w, h, list, pre, view] = [+process.argv[2] || 844, +process.argv[3] || 390, (process.argv[4] || '0').split(',').map(Number), process.argv[5] || 'dev', process.argv[6]];
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/v4/index.html'); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
  await p.evaluate(() => { TOY.pause(true); TOY.test.mute(true); });
  if (view) await p.evaluate(v => { TOY.view(v); }, view);
  let cur = 0;
  for (const t of list) { await p.evaluate(ms => TOY.advance(ms), t - cur); cur = t; await p.screenshot({ path: path.join(OUT, `${pre}_${t}.png`) }); }
  const s = await p.evaluate(() => { const s = TOY.state(); s.logTail = s.log.filter(l => l.kind !== 'tap').slice(-25).map(l => l.T + ':' + l.kind + ':' + (l.n || '')).join(' '); delete s.log; return s; });
  console.log(JSON.stringify(s)); console.log('errors', errs.length, errs.slice(0, 5), await p.evaluate(() => TOY.errors()));
  await b.close();
})();

/* dev helper: node shot.js <W> <H> <ms,ms,...> [prefix] [js-before] : screenshots after advancing the paused toy to each time */
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [w, h, list, pre, pre_js] = [+process.argv[2] || 844, +process.argv[3] || 390, (process.argv[4] || '0').split(',').map(Number), process.argv[5] || 'dev', process.argv[6] || ''];
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/core/kingbar/index.html'); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
  await p.evaluate(() => { TOY.pause(true); TOY.test.mute(true); }); if (pre_js) await p.evaluate(pre_js);
  let cur = 0;
  for (const t of list) { await p.evaluate(ms => TOY.advance(ms), t - cur); cur = t; await p.screenshot({ path: path.join('/tmp/claude-0/s/856526756403/scratchpad', `${pre}_${t}.png`) }); }
  const s = await p.evaluate(() => { const s = TOY.state(); s.log = s.log.filter(l => !/kill|skill|chain/.test(l.kind)); return s; });
  console.log(JSON.stringify(s)); console.log('errors', errs.length, errs.slice(0, 5), await p.evaluate(() => TOY.errors()));
  await b.close();
})();

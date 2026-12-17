/* d3: print every path's length (to the END screen) and the rule checks, without filming. node tools/lengths.js */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 830 } }); const errs = [];
  pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d3/reveal.html?clean=1&path=1');
  await pg.waitForFunction(() => window.REVEAL && REVEAL.readyDone, null, { timeout: 60000 });
  const out = await pg.evaluate(() => { const r = []; for (let p = 1; p <= 8; p++) { const pr = D3PLAN.PRESETS[p]; const o = { type: pr.type, seals: pr.seals, grade: pr.grade, event: pr.event, tutorial: pr.tutorial }; const pl = D3PLAN.build(o); const W = {}; for (let k = 0; k < 6; k++) W['w' + k] = 250; const pt = D3PLAN.build(o, W); r.push({ p, name: pr.name, tapped: pt.meta.tEnd, toEnd: pl.meta.tEnd, withCard: pl.meta.tEnd + 3400, problems: pl.meta.problems }); } return r; });
  out.forEach(o => console.log('path', o.p, 'idle ' + (o.toEnd / 1000).toFixed(1) + ' s / tapping ' + (o.tapped / 1000).toFixed(1) + ' s to the end screen,', (o.withCard / 1000).toFixed(1) + ' s with the card built |', o.name, o.problems.length ? o.problems : ''));
  console.log('errors', errs); await b.close();
})();

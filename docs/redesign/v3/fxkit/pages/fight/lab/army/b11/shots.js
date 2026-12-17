// shots.js <query> <outPrefix> <ms,ms,...> : seek and save frames into b11/work (b11's own tool)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const q = process.argv[2] || '', pre = process.argv[3], times = (process.argv[4] || '').split(',').filter(Boolean).map(Number);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/army/b11/index.html' + (q ? '?' + q : ''));
  await p.waitForFunction(() => window.PIECEAPI && window.PIECEAPI.ready(), null, { timeout: 30000 });
  const sched = await p.evaluate(() => JSON.stringify({ dur: window.PIECE.dur, paths: window.B11.PATHS.map(P => ({ id: P.id, t0: P.t0, t1: P.t1, ev: P.ev.map(e => [e.seal, e.out, e.from, e.to, e.tap, e.snap, e.end, e.last ? 'LAST' : '']) })) }));
  console.log(sched);
  for (const t of times) { await p.evaluate(ms => window.PIECEAPI.seek(ms), t); await p.screenshot({ path: path.join(__dirname, pre + '-' + t + '.png') }); }
  console.log(JSON.stringify(errs)); await b.close();
})();

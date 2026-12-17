// the new Log page inside the real game. Run: node qa/log2.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForTimeout(1500); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(900);
  // catch a few things by force so the log has content
  for (const q of [{ t: 0 }, { t: 0 }, { t: 1 }, { t: 2, v: 1 }]) { await p.evaluate((q) => { SEA.S.casts = 10; SEA.S.next = 0; SEA.cast(q); }, q);
    for (let i = 0; i < 200; i++) { await p.waitForTimeout(120); const st = await p.evaluate(() => SEA.S.state); if (st === 'bite' && await p.evaluate(() => SEA.biteP()) > .6) await p.evaluate(() => { SEA.hook(); }); if (st === 'haul') await p.evaluate(() => { SEA.reel(); }); if (st === 'show') await p.mouse.click(640, 300); if (st === 'idle' && i > 10) break; } }
  await p.evaluate(() => { SEA.open('log'); }); await p.waitForTimeout(700); await p.screenshot({ path: 'qa/e50_log.png' });
  const info = await p.evaluate(() => ({ state: SEA.S.state, log: Object.keys(SEA.S.log), reached: SEA.S.reached, pearls: SEA.S.pearls }));
  await p.evaluate(() => { SEA.close(); }); await p.waitForTimeout(300);
  const after = await p.evaluate(() => [SEA.S.state, document.getElementById('logHost').children.length, getComputedStyle(document.getElementById('panel')).display]);
  console.log(JSON.stringify({ info, after, errs })); await b.close();
})();

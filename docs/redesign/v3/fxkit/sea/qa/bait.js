// bait in a real cast: buy, put on, cast, see the stack go down and the effect happen. Run from fxkit/sea: node qa/bait.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [], out = {};
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForTimeout(1500); await p.mouse.click(640, 300); await p.waitForTimeout(900);
  await p.evaluate(() => { SEA.S.pearls = 200; SEA.S.casts = 10; SEA.open('bait'); }); await p.waitForTimeout(600); await p.screenshot({ path: 'qa/bait_box.png' });
  await p.click('.tk-tab[data-tab="deep"]'); await p.waitForTimeout(200); await p.click('.tk-cell[data-id="sinker"]'); await p.waitForTimeout(200); await p.click('.tk-buy[data-n="10"]');      /* 2026-12-14: the bait store is the tackle box now (tackle.js) */ await p.waitForTimeout(400);
  out.afterBuy = await p.evaluate(() => ({ pearls: SEA.S.pearls, owned: SEA.S.bait, on: SEA.S.baitOn })); await p.screenshot({ path: 'qa/bait_bought.png' });
  await p.click('.tk-x'); await p.waitForTimeout(400); out.btn = await p.evaluate(() => document.getElementById('baitS').textContent); await p.screenshot({ path: 'qa/bait_bar.png' });
  const zones = [];
  for (let k = 0; k < 3; k++) { await p.evaluate(() => { SEA.S.next = 0; SEA.cast(); });
    for (let i = 0; i < 300; i++) { await p.waitForTimeout(80); const st = await p.evaluate(() => SEA.S.state); if (st === 'bite' && await p.evaluate(() => SEA.biteP()) > .6) await p.evaluate(() => { SEA.hook(); }); if (st === 'haul') await p.evaluate(() => { SEA.reel(); }); if (st === 'show') await p.mouse.click(640, 300); if (st === 'idle' && i > 10) break; }
    zones.push(await p.evaluate(() => [SEA.S.bait.sinker, SEA.S.reached])); }
  out.afterCasts = zones; console.log(JSON.stringify({ out, errs })); await b.close();
})();

// the twelve invented creatures, each caught by force in the real page; one picture of each at the reveal. Run: node qa/twelve.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [], got = {};
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForTimeout(1500); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(900);
  const ids = ['paperboat', 'keyfish', 'roguewave', 'compassray', 'chandelier', 'lighthouse', 'squall', 'brig', 'ropedragon', 'caldera', 'emptycoat', 'starserpent'];
  for (const id of ids) { await p.evaluate((id) => { SEA.S.casts = 10; SEA.S.next = 0; SEA.S.log[id] = undefined; delete SEA.S.log[id]; SEA.cast({ id: id }); }, id); let shot = false;
    for (let i = 0; i < 260; i++) { await p.waitForTimeout(110); const st = await p.evaluate(() => SEA.S.state); if (st === 'bite' && await p.evaluate(() => SEA.biteP()) > .6) await p.evaluate(() => { SEA.hook(); }); if (st === 'haul') await p.evaluate(() => { SEA.reel(); });
      if (st === 'show' && !shot) { await p.waitForTimeout(1500); await p.screenshot({ path: 'qa/tw_' + id + '.png' }); shot = true; await p.mouse.click(640, 300); } if (st === 'idle' && i > 10) break; }
    got[id] = await p.evaluate((id) => !!SEA.S.log[id], id); }
  console.log(JSON.stringify({ got, errs })); await b.close();
})();

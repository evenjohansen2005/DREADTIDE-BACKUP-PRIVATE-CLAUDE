// the quest board in the real page: opens, counts real events, pays. Run from fxkit/sea: node qa/quest.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [], out = {};
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForTimeout(1500); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(900);
  await p.evaluate(() => { SEA.S.casts = 10; SEA.open('quest'); }); await p.waitForTimeout(700); await p.screenshot({ path: 'qa/quest_open.png' });
  out.state0 = await p.evaluate(() => JSON.stringify(QUESTS.state()).slice(0, 500));
  await p.evaluate(() => { SEA.close(); }); await p.waitForTimeout(300);
  for (let k = 0; k < 4; k++) { await p.evaluate(() => { SEA.S.next = 0; SEA.cast(); });
    for (let i = 0; i < 300; i++) { await p.waitForTimeout(80); const st = await p.evaluate(() => SEA.S.state); const bb = await p.evaluate(() => SEA.bubbles.length); if (bb) await p.evaluate(() => { SEA.pop(); });
      if (st === 'bite' && await p.evaluate(() => SEA.biteP()) > .6) await p.evaluate(() => { SEA.hook(); }); if (st === 'haul') await p.evaluate(() => { SEA.reel(); }); if (st === 'show') await p.mouse.click(640, 300); if (st === 'idle' && i > 10) break; } }
  out.claimable = await p.evaluate(() => QUESTS.claimable()); out.badge = await p.evaluate(() => document.getElementById('questS').textContent);
  await p.evaluate(() => { QUESTS.force(0); }); out.forced = await p.evaluate(() => QUESTS.claimable());
  const pr0 = await p.evaluate(() => SEA.S.pearls);
  await p.evaluate(() => { SEA.open('quest'); }); await p.waitForTimeout(700); await p.screenshot({ path: 'qa/quest_done.png' });
  out.pearls = [pr0]; console.log(JSON.stringify({ out, errs })); await b.close();
})();

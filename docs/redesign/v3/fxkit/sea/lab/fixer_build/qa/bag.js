// the bag in the real page: catch, open, sell one (the cat eats it), sell all; the wallet is paid once. Run from fxkit/sea: node qa/bag.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [], out = {};
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForTimeout(1500); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(900);
  for (const q of [{ t: 0 }, { t: 1 }, { t: 2, v: 1 }, { t: 3 }, { t: 5 }]) { await p.evaluate((q) => { SEA.S.casts = 10; SEA.S.next = 0; SEA.cast(q); }, q);
    for (let i = 0; i < 300; i++) { await p.waitForTimeout(80); const st = await p.evaluate(() => SEA.S.state); if (st === 'bite' && await p.evaluate(() => SEA.biteP()) > .6) await p.evaluate(() => { SEA.hook(); }); if (st === 'haul') await p.evaluate(() => { SEA.reel(); }); if (st === 'show') await p.mouse.click(640, 300); if (st === 'idle' && i > 10) break; } }
  out.bag = await p.evaluate(() => ({ n: SEA.S.bag.length, worth: Math.round(SEA.S.bag.reduce((a, x) => a + x.beli, 0)), wallet: Math.round(SEA.S.wallet) }));
  await p.evaluate(() => { SEA.open('bag'); }); await p.waitForTimeout(900); await p.screenshot({ path: 'qa/bag_open.png' });
  const uid = await p.evaluate(() => SEA.S.bag[0].uid, null); const v0 = await p.evaluate(() => SEA.S.bag[0].beli);
  await p.evaluate((u) => { INVENTORY.test.pick(u); INVENTORY.test.sell(); }, uid);
  for (const ms of [500, 1000, 1500, 2100]) { await p.waitForTimeout(ms === 500 ? 500 : 500); await p.screenshot({ path: 'qa/bag_eat_' + ms + '.png' }); }
  await p.waitForTimeout(1800);
  out.afterOne = await p.evaluate(() => ({ n: SEA.S.bag.length, wallet: Math.round(SEA.S.wallet) })); out.oneWorth = Math.round(v0);
  await p.evaluate(() => { INVENTORY.test.sellAll(); }); await p.waitForTimeout(400); await p.evaluate(() => { INVENTORY.test.sellAll(); }); await p.waitForTimeout(1300); await p.screenshot({ path: 'qa/bag_all.png' }); await p.waitForTimeout(5000);
  out.afterAll = await p.evaluate(() => ({ n: SEA.S.bag.length, wallet: Math.round(SEA.S.wallet) }));
  await p.evaluate(() => { SEA.close(); }); await p.waitForTimeout(300); out.closed = await p.evaluate(() => [SEA.S.state, document.getElementById('bagS').textContent, document.getElementById('beliN').textContent]);
  console.log(JSON.stringify({ out, errs })); await b.close();
})();

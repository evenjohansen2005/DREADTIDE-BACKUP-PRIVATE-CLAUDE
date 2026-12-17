// node qa/rods.js <prefix>: the rod shop, buy the Brass Rod, then use the Prism Rod; pictures and the numbers that prove the perks are live
const { chromium } = require('playwright');
(async () => { const pre = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e)));
  const shot = n => p.screenshot({ path: pre + '_' + n + '.png', clip: { x: 0, y: 0, width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(600);
  await p.evaluate(() => { SEA.S.wallet = 3000000; SEA.open('rod'); }); await p.waitForTimeout(300); await shot('shop');
  await p.locator('.sky .buy').nth(1).click(); await p.waitForTimeout(900); await shot('brass'); await p.waitForTimeout(900);
  const a = await p.evaluate(() => ({ rod: SEA.S.rod, wallet: SEA.S.wallet, name: document.getElementById('rodN').textContent, sub: document.getElementById('rodS').textContent }));
  await p.evaluate(() => SEA.open('rod')); await p.waitForTimeout(300); await p.locator('.sky .buy').nth(6).click(); await p.waitForTimeout(1600); await shot('prism');
  const c = await p.evaluate(() => ({ rod: SEA.S.rod, name: document.getElementById('rodN').textContent, sub: document.getElementById('rodS').textContent }));
  console.log(JSON.stringify({ a, c, errs }).slice(0, 900)); await b.close(); })();

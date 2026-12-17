// node qa/shop.js <prefix>: buy a sky in the mock shop, then run the Auto free trial to its end and look at the offer it ends on
const { chromium } = require('playwright');
(async () => { const pre = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e)));
  const shot = n => p.screenshot({ path: pre + '_' + n + '.png', clip: { x: 0, y: 0, width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY'); await p.click('#start'); await p.waitForTimeout(600);
  await p.evaluate(() => { SEA.S.casts = 3; SEA.open('sky'); }); await p.waitForTimeout(300); await p.locator('.sk-buy').nth(1).click(); await p.waitForTimeout(1500); await shot('bought');
  const chip0 = await p.evaluate(() => document.getElementById('wxD').textContent); await p.waitForTimeout(2500);
  const chip = await p.evaluate(() => document.getElementById('wx').textContent);
  await p.click('#autoB'); await p.waitForTimeout(300); await p.click('#tryB'); const t0 = Date.now();
  await p.waitForFunction('SEA.S.trialDone && SEA.S.state==="panel"', null, { timeout: 110000 }); await p.waitForTimeout(400); await shot('trialend');
  const st = await p.evaluate(() => ({ casts: SEA.S.casts, auto: SEA.S.auto, got: SEA.S.trialGot, label: document.getElementById('autoS').textContent, sheet: (document.querySelector('.sk-root') || document.getElementById('grid')).textContent.slice(0, 90) }));
  await p.click('#getB'); await p.waitForTimeout(300); const own = await p.evaluate(() => ({ own: SEA.S.autoOwn, auto: SEA.S.auto, label: document.getElementById('autoS').textContent, sell: document.getElementById('autoB').classList.contains('sell') }));
  console.log(JSON.stringify({ card: chip0, chip, secs: Math.round((Date.now() - t0) / 1000), st, own, errs }).slice(0, 1200)); await b.close(); })();

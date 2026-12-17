// node qa/round.js <prefix> [ui]: weather pictures with the card, the sky shop, the Auto panels, a festive catch. One run for the whole round.
const { chromium } = require('playwright');
(async () => { const pre = process.argv[2], ui = process.argv[3] || ''; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e)));
  const shot = n => p.screenshot({ path: pre + '_' + n + '.png', clip: { x: 0, y: 0, width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html' + (ui ? '?ui=' + encodeURIComponent(ui) : '')); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(800); await shot('rest');
  for (const k of ['starry', 'blood', 'storm', 'xmas']) { await p.evaluate(v => SEA.wx(v), k); await p.waitForTimeout(1500); if (k === 'xmas') await shot('card'); await p.waitForTimeout(2600); await shot(k); }
  await p.evaluate(() => SEA.open('sky')); await p.waitForTimeout(400); await shot('sky'); await p.evaluate(() => SEA.close());
  await p.click('#autoB'); await p.waitForTimeout(400); await shot('auto'); await p.evaluate(() => SEA.close());
  await p.evaluate(() => { SEA.S.auto = true; SEA.S.forceV = 9; SEA.cast({ t: 2 }); }); await p.waitForFunction("SEA.S.state==='show'", null, { timeout: 40000 }); await p.waitForTimeout(1900); await shot('festive');
  console.log(JSON.stringify(errs).slice(0, 900)); await b.close(); })();

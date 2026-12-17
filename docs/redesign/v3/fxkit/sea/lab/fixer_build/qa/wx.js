// node qa/wx.js <prefix>: a picture of each weather at rest, and one forced catch under the blood moon
const { chromium } = require('playwright');
(async () => { const pre = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e)));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(800);
  for (const k of ['starry', 'blood', 'storm', 'xmas']) { await p.evaluate(v => SEA.wx(v), k); await p.waitForTimeout(2600); await p.screenshot({ path: pre + '_' + k + '.png', clip: { x: 0, y: 0, width: 1280, height: 720 } }); }
  await p.evaluate(() => { SEA.wx('xmas'); SEA.S.auto = true; SEA.S.forceV = 9; SEA.cast({ t: 4 }); }); await p.waitForFunction("SEA.S.state==='show'", null, { timeout: 40000 }); await p.waitForTimeout(1900); await p.screenshot({ path: pre + '_xmascatch.png', clip: { x: 0, y: 0, width: 1280, height: 720 } });
  console.log(JSON.stringify(errs).slice(0, 600)); await b.close(); })();

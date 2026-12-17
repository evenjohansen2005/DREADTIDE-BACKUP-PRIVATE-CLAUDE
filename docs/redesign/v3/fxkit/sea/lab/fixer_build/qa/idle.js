const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(2500);
  await p.screenshot({ path: 'sh/idle.png', clip: { x: 0, y: 0, width: 1280, height: 720 } });
  for (const [n, y] of [['z1', 480], ['z3', 1180], ['z4', 1400], ['z5', 1800]]) { await p.evaluate(v => { SEA.cam.ty = v; SEA.S.state = 'x'; }, y); await p.waitForTimeout(1500); await p.screenshot({ path: 'sh/' + n + '.png', clip: { x: 0, y: 0, width: 1280, height: 720 } }); }
  console.log(JSON.stringify(errs)); await b.close(); })();

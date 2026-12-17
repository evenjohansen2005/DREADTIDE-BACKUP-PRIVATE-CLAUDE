// node qa/deep.js <prefix>: still pictures of the three deep zones (camera parked), a passing giant, and five pictures of the breach
const { chromium } = require('playwright');
(async () => { const pre = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e)));
  const shot = n => p.screenshot({ path: pre + '_' + n + '.png', clip: { x: 0, y: 0, width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(600);
  for (const [n, y] of [['ventsTop', 3880], ['ventsLow', 4120], ['graveTop', 4360], ['graveLow', 4660], ['voidTop', 4960], ['voidLow', 5300]]) { if (n === 'voidLow') await p.waitForFunction('Math.sin(SEA.K.t / 2300) > .95'); await p.evaluate(v => { SEA.S.state = 'x'; SEA.cam.ty = v; SEA.cam.y = v; }, y); await p.waitForTimeout(700); await shot(n); }
  await p.evaluate(() => { SEA.cam.ty = 300; SEA.cam.y = 300; SEA.S.state = 'idle'; SEA.tease(520); }); await p.waitForTimeout(3400); await shot('giant'); await p.reload(); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(500); await p.evaluate(() => { SEA.S.casts = 2; SEA.cast({ z: 6 }); }); await p.waitForFunction('SEA.hk.y > 1500'); await shot('giant2'); await p.waitForTimeout(700); await shot('giant3');
  await p.reload(); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(500);
  await p.evaluate(() => { SEA.S.casts = 20; SEA.cast({ t: 4 }); }); await p.waitForFunction("SEA.S.state==='bite'", null, { timeout: 40000 }); await p.screenshot({ path: pre + '_arrive.png', clip: { x: 0, y: 0, width: 1280, height: 720 } }); await p.waitForTimeout(600); await p.evaluate(() => SEA.hook());
  await p.waitForFunction("SEA.S.state==='haul'"); const iv = setInterval(() => p.evaluate(() => SEA.reel()).catch(() => {}), 120); await p.waitForFunction("SEA.S.state==='show'", null, { timeout: 40000 }); clearInterval(iv);
  for (let i = 0; i < 5; i++) { await shot('b' + i); await p.waitForTimeout(130); }
  console.log(JSON.stringify(errs).slice(0, 500)); await b.close(); })();

// node depths.js <prefix>: idle + all seven depths at full size
const { chromium } = require('playwright');
(async () => { const pre = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack||e)));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(2500);
  await p.screenshot({ path: pre + '_idle.png', clip: { x: 0, y: 0, width: 1280, height: 720 } });
  for (let z = 0; z < 7; z++) { await p.evaluate(v => { SEA.cam.ty = v; SEA.S.state = 'x'; }, z * 540 + 190 - 150); await p.waitForTimeout(1600); await p.screenshot({ path: pre + '_z' + z + '.png', clip: { x: 0, y: 0, width: 1280, height: 720 } }); }
  console.log(JSON.stringify(errs)); await b.close(); })();

// node fps.js <url>: pictures per second the browser manages, at rest and at four depths (software drawing here: only compare runs)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto(process.argv[2]); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(1500);
  const out = [];
  for (const z of [-1, 0, 1, 4, 6]) { await p.evaluate(v => { if (v >= 0) { SEA.cam.ty = v * 540 + 40; SEA.S.state = 'x'; } }, z); await p.waitForTimeout(1200);
    out.push(await p.evaluate(() => new Promise(ok => { let n = 0, t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else ok(+(n / 3).toFixed(1)); })(); }))); }
  console.log('fps idle, z0, z1, z4, z6:', JSON.stringify(out)); await b.close(); })();

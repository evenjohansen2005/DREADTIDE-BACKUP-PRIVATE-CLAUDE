// node perf.js: how many milliseconds one picture of the sea takes to draw, at rest and at each depth (headless Chromium draws in software: only compare runs)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(1500);
  const out = [];
  for (let z = -1; z < 7; z++) { await p.evaluate(v => { if (v >= 0) { SEA.cam.ty = v * 540 + 40; SEA.S.state = 'x'; } }, z); await p.waitForTimeout(1200); await p.evaluate(() => { SEA.perf.ms = 0; SEA.perf.n = 0; }); await p.waitForTimeout(2000); out.push(await p.evaluate(() => [+(SEA.perf.ms / SEA.perf.n).toFixed(2), SEA.perf.n])); }
  console.log('ms per picture, frames in 2 s: idle, z0..z6', JSON.stringify(out)); await b.close(); })();

// node qa/perf2.js : milliseconds to draw one picture (sea + action layer): at rest, sinking to the Wreck, at the bite. Works on old and new builds.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForFunction('window.SEA_READY');
  await p.evaluate(() => { if (SEA.begin) SEA.begin(); else document.getElementById('start').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }); await p.waitForTimeout(500); if (await p.evaluate("SEA.S.state!=='idle'")) await p.waitForFunction("SEA.S.state==='idle'", null, { timeout: 60000 });
  const m = async ms => { await p.evaluate(() => { SEA.perf.ms = 0; SEA.perf.n = 0; }); await p.waitForTimeout(ms); return +(await p.evaluate(() => SEA.perf.ms / SEA.perf.n)).toFixed(2); }, out = {};
  out.rest = await m(3000); await p.evaluate(() => { SEA.S.casts = 20; SEA.S.next = 0; SEA.cast({ t: 4, z: 4 }); }); await p.waitForFunction('SEA.hk.y > 300'); out.sink = await m(2500); await p.waitForFunction("SEA.S.state==='bite'", null, { timeout: 60000 }); out.bite = await m(700);
  console.log(JSON.stringify(out)); await b.close(); })();

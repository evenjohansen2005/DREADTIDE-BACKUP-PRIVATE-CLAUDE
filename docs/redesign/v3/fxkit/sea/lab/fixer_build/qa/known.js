// node known.js <out.png> [camY]: the sea with half the kinds already in the Log (they swim in colour)
const { chromium } = require('playwright');
(async () => { const [out, cy] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack||e)));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin());
  await p.evaluate(v => { ['sardine','eel','bobber','puffer','wrasse','angel','cutlass','jib','shark','koi'].forEach(k => { if (CREATURES.by[k]) SEA.S.log[k] = { n: 1, best: 1, v: [1,0,0,0] }; }); if (v) { SEA.cam.ty = v; SEA.S.state = 'x'; } }, +(cy || 0));
  await p.waitForTimeout(3000); await p.screenshot({ path: out, clip: { x: 0, y: 0, width: 1280, height: 720 } }); console.log(JSON.stringify(errs)); await b.close(); })();

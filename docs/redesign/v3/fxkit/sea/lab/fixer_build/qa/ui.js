// node qa/ui.js <prefix>: the page at rest in every frame look, one picture each (my comparison sheet)
const { chromium } = require('playwright');
const LOOKS = ['px+dock', 'px+pf+dock', 'px+pf+dock+rope', 'px+pf+dock+dark', 'px+pf+dock+dark+rope', 'px+pf+dock+hero', 'px+pf+dock+rope+hero', 'px+dock+rope+hero'];
(async () => { const pre = process.argv[2]; const b = await chromium.launch(); const errs = [];
  for (const [i, l] of LOOKS.entries()) { const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); p.on('pageerror', e => errs.push(l + ': ' + String(e.stack || e)));
    await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?ui=' + encodeURIComponent(l)); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(900);
    await p.evaluate(() => { SEA.S.casts = 3; SEA.S.state0 = 1; }); await p.waitForTimeout(700); await p.screenshot({ path: pre + '_' + i + '.png', clip: { x: 0, y: 0, width: 1280, height: 720 } }); await p.close(); }
  console.log(JSON.stringify(errs).slice(0, 900)); await b.close(); })();

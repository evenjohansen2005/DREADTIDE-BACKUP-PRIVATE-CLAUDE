// node lab/popups/xcheck.js : with Auto on, every pop-up is opened by its real button and shut by its visible X, 3 rounds; reports how long the X took
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [], out = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForFunction(() => window.SEA_READY); await p.waitForTimeout(600); await p.mouse.click(640, 300); await p.waitForTimeout(400);
  await p.evaluate(() => { SEA.S.autoOwn = true; SEA.S.auto = true; SEA.autoMark(); SEA.S.pearls = 500; SEA.S.wallet = 1e9; SEA.S.casts = 12; });
  const mid = sel => p.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
  for (let round = 0; round < 3; round++) for (const [btn, x] of [['#rodB', '.rr-x'], ['#pearl', '.ps-x'], ['#baitB', '.tk-x'], ['#wx', '.sk-x'], ['#bagB', '.iv-x'], ['#questB', '.qb-x'], ['#logB', '.lg-tap']]) {
    const c = await mid(btn); await p.mouse.click(c[0], c[1]); await p.waitForTimeout(350 + round * 300); const open = await p.evaluate(() => SEA.S.panelOpen); const xc = await mid(x);
    if (!open || !xc) { out.push([btn, 'did not open', open, !!xc]); await p.evaluate(() => SEA.close()); continue; }
    if (btn === '#bagB' && round === 2) { const r = await mid('#rodB'); await p.mouse.click(r[0], r[1]); await p.mouse.click(r[0], r[1]); await p.waitForTimeout(200); }
    await p.mouse.click(xc[0], xc[1]); const t0 = Date.now(); let ms = -1; for (let i = 0; i < 40; i++) { if (!(await p.evaluate(() => SEA.S.panelOpen))) { ms = Date.now() - t0; break; } await p.waitForTimeout(50); }
    out.push([btn, ms]); if (ms < 0) await p.evaluate(() => SEA.close()); await p.waitForTimeout(200);
  }
  console.log(JSON.stringify({ closeMs: out, errs })); await b.close();
})();

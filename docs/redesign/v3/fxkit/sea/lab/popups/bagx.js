// node lab/popups/bagx.js : the bag with fish in it, a tap on a fish, then the X: how many taps on the X does it take? (inventory.js is not part of the pop-up work; this only explains a qa/stuck.js report)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForFunction(() => window.SEA_READY); await p.waitForTimeout(600); await p.mouse.click(640, 300); await p.waitForTimeout(400);
  await p.evaluate(() => { SEA.S.autoOwn = true; SEA.S.auto = true; SEA.autoMark(); }); await p.waitForFunction(() => SEA.S.bag.length >= 2, null, { timeout: 90000 });
  const out = [];
  for (const pt of [[400, 300], [640, 330], [900, 250], [300, 450]]) { await p.evaluate(() => SEA.open('bag')); await p.waitForTimeout(500); await p.mouse.click(pt[0], pt[1]); await p.waitForTimeout(150);
    let n = 0; for (; n < 4; n++) { const x = await p.evaluate(() => { const e = document.querySelector('.iv-x'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); if (!x) break; await p.mouse.click(x[0], x[1]); await p.waitForTimeout(250); if (!(await p.evaluate(() => SEA.S.panelOpen))) { n++; break; } }
    out.push([pt, 'X taps', n, await p.evaluate(() => SEA.S.panelOpen)]); await p.evaluate(() => SEA.close()); }
  console.log(JSON.stringify({ out, errs })); await b.close();
})();

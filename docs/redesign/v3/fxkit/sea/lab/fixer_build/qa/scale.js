// does a 1080p fullscreen picture have even art pixels? old stretch vs whole-number canvases. Run: node qa/scale.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), out = {};
  for (const mode of ['old', 'new']) { const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1' + (mode === 'old' ? '&dpr=old' : '')); await p.waitForTimeout(1500); await p.mouse.click(900, 400); await p.waitForTimeout(800);
    await p.screenshot({ path: 'qa/scale_' + mode + '.png', clip: { x: 60, y: 20, width: 240, height: 135 } });
    await p.evaluate(() => { SEA.S.casts = 10; SEA.cast({ t: 3, z: 6 }); }); await p.waitForTimeout(1200);
    out[mode] = await p.evaluate(() => new Promise(ok => { let n = 0, t0 = performance.now(), w = 0, l = t0; function f() { const t = performance.now(); w = Math.max(w, t - l); l = t; n++; if (t - t0 > 3000) ok({ fps: Math.round(n / (t - t0) * 1000), worst: Math.round(w), cw: document.getElementById('sea').width }); else requestAnimationFrame(f); } requestAnimationFrame(f); }));
    out[mode].errs = errs; await p.close(); }
  console.log(JSON.stringify(out)); await b.close();
})();

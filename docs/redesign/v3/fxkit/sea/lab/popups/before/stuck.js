// node qa/stuck.js [seed] : Auto on, random real clicks on every bar button, then tries to leave by the visible X. Reports any state where a panel is open and cannot be left.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForFunction(() => window.SEA && SEA.S); await p.waitForTimeout(800);
  await p.evaluate(() => { SEA.S.autoOwn = true; SEA.S.auto = true; SEA.autoMark && SEA.autoMark(); SEA.S.pearls = 500; SEA.S.wallet = 1e9; });
  let seed = +(process.argv[2] || 1); const R = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const btns = ['bagB', 'logB', 'questB', 'baitB', 'rodB', 'pearl', 'wx', 'autoB', 'cast'], seq = [], bad = [];
  const centre = id => p.evaluate(id => { const e = document.getElementById(id); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, getComputedStyle(e).visibility, r.width]; }, id);
  const xs = () => p.evaluate(() => { const o = []; document.querySelectorAll('#close,.bt-x,.qb-x,.iv-x,.lg-tap,.tk-x,.ps-x,.rr-x,.sk-x').forEach(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (r.width > 20 && r.width < 90 && s.visibility !== 'hidden' && s.display !== 'none' && e.offsetParent) { const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); o.push([r.left + r.width / 2, r.top + r.height / 2, e.className || e.id, !!(t && (t === e || e.contains(t)))]); } }); return o; });
  for (let i = 0; i < 140; i++) {
    const n = 1 + Math.floor(R() * 3);
    for (let k = 0; k < n; k++) { const id = btns[Math.floor(R() * btns.length)], c = await centre(id); if (c && c[3] > 0) { await p.mouse.click(c[0], c[1]); seq.push(id); } await p.waitForTimeout(40 + R() * 500); }
    if (R() < .4) { await p.mouse.click(200 + R() * 880, 120 + R() * 420); seq.push('tap'); await p.waitForTimeout(100); }
    let st = await p.evaluate(() => [SEA.S.panelOpen, SEA.S.state, SEA.S.auto, document.getElementById('panel').style.display]);
    if (st[0] || st[3] === 'block') {
      const x = await xs(); let closed = false;
      for (const c of x) { await p.mouse.click(c[0], c[1]); await p.waitForTimeout(250); if (!(await p.evaluate(() => SEA.S.panelOpen))) { closed = true; break; } }
      if (!closed) { bad.push({ i, st, x, last: seq.slice(-8) }); await p.screenshot({ path: 'qa/stuck_' + bad.length + '.png' }); await p.evaluate(() => SEA.close()); if (bad.length >= 3) break; }
    }
    await p.evaluate(() => { if (!SEA.S.auto) { SEA.S.auto = true; SEA.autoMark && SEA.autoMark(); } });
  }
  // after everything: does the game still cast?
  await p.evaluate(() => SEA.close()); const c0 = await p.evaluate(() => SEA.S.casts || SEA.tl.length); await p.waitForTimeout(15000); const c1 = await p.evaluate(() => SEA.S.casts || SEA.tl.length);
  console.log(JSON.stringify({ bad, errs: [...new Set(errs)].slice(0, 5), stillCasting: [c0, c1], state: await p.evaluate(() => [SEA.S.state, SEA.S.panelOpen, SEA.S.auto]) }, null, 1));
  await b.close();
})();

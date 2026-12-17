// node qa/chrome.js [png] : the frame's share of the screen at rest (PLAYBOOK rule 5; limit 18%). Every visible frame element is painted into a 1280x720 mask; the share is the count of covered pixels.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(400);
  await p.evaluate(() => { SEA.S.casts = Math.max(SEA.S.casts, 3); SEA.S.state0 = 1; }); await p.waitForTimeout(process.argv[3] ? +process.argv[3] : 900);
  const r = await p.evaluate(() => { const W = 1280, H = 720, m = new Uint8Array(W * H), parts = {}, wr = document.getElementById('world').getBoundingClientRect(), k = W / wr.width;
    const sel = ['#deck', '#nav', '#row > *', '#cast', '#diveNo', '#bagHint', '.seg.tag .sn', '#who', '#title', '#beli', '#pearl', '#gauge', '#rail', '#railTag > *', '#wx', '#streak', '#fire', '#tip', '#bagHint', '#feed'];
    sel.forEach(s => document.querySelectorAll(s).forEach(e => { const cs = getComputedStyle(e); let op = 1, q = e; while (q && q.id !== 'stage') { op *= +getComputedStyle(q).opacity; q = q.parentElement; } if (cs.display === 'none' || cs.visibility === 'hidden' || op < .05) return; const b = e.getBoundingClientRect(); let n = 0;
      const x0 = Math.max(0, Math.round((b.left - wr.left) * k)), x1 = Math.min(W, Math.round((b.right - wr.left) * k)), y0 = Math.max(0, Math.round((b.top - wr.top) * k)), y1 = Math.min(H, Math.round((b.bottom - wr.top) * k));
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (!m[y * W + x]) { m[y * W + x] = 1; n++; } const key = s.replace(' > *', ''); parts[key] = (parts[key] || 0) + n; }));
    let t = 0; for (let i = 0; i < m.length; i++) t += m[i]; const o = {}; Object.keys(parts).forEach(k2 => { if (parts[k2]) o[k2] = +(parts[k2] / (W * H) * 100).toFixed(2); }); return { chromePct: +(t / (W * H) * 100).toFixed(2), parts: o }; });
  if (process.argv[2]) await p.screenshot({ path: process.argv[2] }); console.log(JSON.stringify(r)); await b.close(); })();

// honesty.js (b03): film the piece twice, ?outcome=stay (LEGENDARY stays) vs MYTHICAL, and compare every frame pixel by pixel
// usage (from /home/user/Ny mappe): node docs/redesign/v3/fxkit/pages/fight/lab/army/b03/honesty.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const base = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/army/b03/index.html';
  const pa = await b.newPage({ viewport: { width: 1280, height: 720 } }), pb = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await pa.goto(base); await pb.goto(base + '?outcome=stay');
  for (const p of [pa, pb]) await p.waitForFunction(() => window.PIECEAPI && window.PIECEAPI.ready(), null, { timeout: 30000 });
  const grab = (p, t) => p.evaluate(ms => { window.PIECEAPI.seek(ms); return document.getElementById('c').toDataURL(); }, t);
  let firstDiff = null, same = 0;
  for (let i = 0; i < 90; i++) { const t = i * 1000 / 30; const A = await grab(pa, t), B = await grab(pb, t);
    if (A === B) same++; else if (firstDiff == null) firstDiff = t; }
  console.log(JSON.stringify({ framesCompared: 90, identicalFrames: same, firstDifferentMs: firstDiff && Math.round(firstDiff) }));
  await b.close();
})();

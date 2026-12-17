// honesty.js (b06): renders the piece twice, outcome CALAMITY (default) and outcome STAY (?outcome=stay), every 1000/60 ms,
// and reports the first frame where the two differ. The ratchet holds if that frame is at or after the resolve (2400 ms).
// usage (from /home/user/Ny mappe): node docs/redesign/v3/fxkit/pages/fight/lab/army/b06/honesty.js
const { chromium } = require('playwright'); const crypto = require('crypto');
(async () => {
  const b = await chromium.launch(); const base = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/army/b06/index.html';
  async function open(q) { const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.goto(base + q); await p.waitForFunction(() => window.PIECEAPI && window.PIECEAPI.ready(), null, { timeout: 60000 }); await p.waitForTimeout(300); return p; }
  const pc = await open(''), ps = await open('?outcome=stay');
  async function hash(p, ms) { return p.evaluate(m => { window.PIECEAPI.seek(m); const c = document.getElementById('c'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 2166136261; for (let i = 0; i < d.length; i += 1) { h ^= d[i]; h = Math.imul(h, 16777619); } return h >>> 0; }, ms); }
  let firstDiff = null, n = 0;
  for (let ms = 0; ms <= 3000; ms += 1000 / 60) { n++; const a = await hash(pc, ms), s = await hash(ps, ms); if (a !== s && firstDiff == null) firstDiff = ms; }
  console.log(JSON.stringify({ framesCompared: n, firstDifferentMs: firstDiff == null ? null : Math.round(firstDiff), resolveMs: 2400, identicalBeforeResolve: firstDiff == null || firstDiff >= 2400 }));
  await b.close();
})();

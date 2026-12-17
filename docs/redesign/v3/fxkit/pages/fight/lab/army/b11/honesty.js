// honesty.js: renders pairs of outcome variants and compares every 1/60 s frame (pixel hash of the 1280x720 canvas) from the path start up to the snap.
const { chromium } = require('playwright');
const CASES = [
  ['seal 1 of path A: exhale vs surge vs double', 'only=a&a=XUU', ['only=a&a=UUU', 'only=a&a=DUU'], 0],
  ['seal 2 of path A: exhale vs surge vs double', 'only=a&a=XUU', ['only=a&a=XXU', 'only=a&a=XDU'], 1],
  ['seal 3 (LAST) of path A: surge->RARE vs exhale', 'only=a&a=XUU', ['only=a&a=XUX'], 2],
  ['seal 1 of path B: double vs exhale vs surge', 'only=b&b=DXU', ['only=b&b=XXXU', 'only=b&b=UXXU'], 0],
  ['seal 4 (LAST) of path B: surge->EPIC vs exhale', 'only=b&b=DXU', ['only=b&b=DXX'], 2],
];
(async () => {
  const b = await chromium.launch(); const res = [];
  async function frames(q, until) { const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/army/b11/index.html?' + q); await p.waitForFunction(() => window.PIECEAPI && window.PIECEAPI.ready(), null, { timeout: 30000 });
    const out = await p.evaluate(async (until) => { const cv = document.getElementById('c'), g = cv.getContext('2d'), h = [];
      for (let t = 0; t < until; t += 1000 / 60) { window.PIECEAPI.seek(t); const d = g.getImageData(0, 0, 1280, 720).data; let a = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { a ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); a = Math.imul(a, 16777619) >>> 0; } h.push(a); }
      return h; }, until);
    const ev = await p.evaluate(() => window.B11.PATHS[0].ev.map(e => e.snap)); await p.close(); return { h: out, ev }; }
  for (const [name, base, others, idx] of CASES) {
    const probe = await frames(base, 1); const snap = probe.ev[idx];
    const A = await frames(base, snap); let ok = true, detail = [];
    for (const q of others) { const B = await frames(q, snap); let first = -1; for (let i = 0; i < A.h.length; i++) if (A.h[i] !== B.h[i]) { first = i; break; }
      if (first >= 0) ok = false; detail.push(q + ': ' + (first < 0 ? 'identical' : 'DIFFERS at ' + Math.round(first * 1000 / 60) + ' ms')); }
    const after = await (async () => { const X = await frames(base, snap + 300), Y = await frames(others[0], snap + 300); let f = -1; for (let i = 0; i < X.h.length; i++) if (X.h[i] !== Y.h[i]) { f = i; break; } return f < 0 ? 'never' : Math.round(f * 1000 / 60) + ' ms'; })();
    res.push({ name, snapMs: snap, frames: A.h.length, ok, detail, firstDifferenceAnyFrame: after });
    console.log(JSON.stringify(res[res.length - 1]));
  }
  await b.close();
})();

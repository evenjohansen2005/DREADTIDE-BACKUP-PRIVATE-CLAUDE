// f2 HONESTY CHECK: the MYTHICAL film and the ?out=stay film (the chest stays LEGENDARY) must be pixel-identical until the resolve.
// usage (from /home/user/Ny mappe): node docs/redesign/v3/fxkit/pages/fight/lab/army/f2/honesty.js [fromMs] [toMs]   -> honesty.txt
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const from = +(process.argv[2] || 0), to = +(process.argv[3] || 37000), step = 1000 / 30;
  const b = await chromium.launch(); const hashes = {}; let res = null;
  for (const q of ['', '?out=stay']) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/army/f2/index.html' + q);
    await p.waitForFunction(() => window.PIECEAPI && window.PIECEAPI.ready(), null, { timeout: 120000 }); await p.waitForTimeout(300); if (res === null) res = await p.evaluate(() => window.F2.T.res);
    hashes[q] = await p.evaluate(([from, to, step]) => { const c = document.getElementById('c'), x = c.getContext('2d'), out = [];
      for (let t = from; t < to; t += step) { window.PIECEAPI.seek(t); const d = x.getImageData(0, 0, 1280, 720).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 7) { h ^= d[i]; h = Math.imul(h, 16777619) >>> 0; } out.push([Math.round(t), h]); }
      return out; }, [from, to, step]);
    await p.close();
  }
  await b.close();
  const A = hashes[''], B = hashes['?out=stay']; let first = null, same = 0;
  for (let i = 0; i < A.length; i++) { if (A[i][1] === B[i][1]) { if (first === null) same++; } else if (first === null) first = A[i][0]; }
  const txt = `HONESTY ${new Date().toISOString()}: frames ${from}-${to} ms at 30 fps: ${same} of ${A.length} identical before the first difference; first difference at ${first} ms (the resolve: T.res = ${res} ms).\n`;
  fs.writeFileSync('/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/army/f2/honesty.txt', txt); console.log(txt);
})();

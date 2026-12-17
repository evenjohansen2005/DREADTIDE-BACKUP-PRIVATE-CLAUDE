// HONESTY CHECK (from /home/user/Ny mappe): node docs/redesign/v3/fxkit/pages/fight/lab/army/f1/honesty.js
// Films pairs of outcomes at 60 fps, hashes every whole frame (the canvas pixels), and reports the first frame that differs vs the snap that resolves it.
const { chromium } = require('playwright'); const crypto = require('crypto'); const fs = require('fs');
const PAIRS = [['USU', 'USS', 2], ['USU', 'SUU', 0], ['USU', 'UUU', 1]];
(async () => {
  const b = await chromium.launch(); const res = [];
  async function film(out, until) { const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/army/f1/index.html?out=' + out); await p.waitForFunction(() => window.PIECEAPI && window.PIECEAPI.ready(), null, { timeout: 60000 });
    const info = await p.evaluate(() => window.F1.SEAL.map(s => s.snap)); const hs = [];
    for (let t = 0; t <= until; t += 1000 / 60) hs.push(await p.evaluate(ms => { window.PIECEAPI.seek(ms); const c = document.getElementById('c'); const d = c.getContext('2d').getImageData(0, 0, 1280, 720).data; let h1 = 2166136261, h2 = 0; for (let i = 0; i < d.length; i += 4) { const v = d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h1 = Math.imul(h1 ^ v, 16777619) >>> 0; h2 = (h2 + v * (i % 9973 + 1)) >>> 0; } return h1 + ':' + h2; }, t));
    await p.close(); return { info, hs }; }
  for (const [a, c, si] of PAIRS) {
    const A0 = await film(a, 0); const snapA = A0.info[si]; const until = snapA + 400;
    const A = await film(a, until), C = await film(c, until); let first = -1;
    for (let i = 0; i < A.hs.length; i++) if (A.hs[i] !== C.hs[i]) { first = i; break; }
    const r = { pair: a + ' vs ' + c, seal: si + 1, snapMs: Math.round(snapA), framesCompared: A.hs.length, identicalFrames: first < 0 ? A.hs.length : first, firstDiffMs: first < 0 ? null : Math.round(first * 1000 / 60), pass: first < 0 ? false : first * 1000 / 60 >= snapA - 0.01 };
    console.log(JSON.stringify(r)); res.push(r); }
  fs.writeFileSync(__dirname + '/honesty.txt', res.map(r => JSON.stringify(r)).join('\n') + '\n'); await b.close();
})();

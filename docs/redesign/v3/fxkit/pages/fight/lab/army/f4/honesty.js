// f4 HONESTY CHECK: the same film with different seal outcomes must be pixel-identical until the snap that differs (the ratchet).
// usage (from /home/user/Ny mappe): node docs/redesign/v3/fxkit/pages/fight/lab/army/f4/honesty.js  -> honesty.txt
const { chromium } = require('playwright'); const crypto = require('crypto'); const fs = require('fs'); const path = require('path');
const PAIRS = [['UXUUU', 'XXUUU', 0], ['UXUUU', 'UUUUU', 1], ['UXUUU', 'UXXUU', 2], ['UXUUU', 'UXUXU', 3], ['UXUUU', 'UXUUX', 4]];
(async () => {
  const b = await chromium.launch(); const out = [];
  async function frames(o, t0, t1) { const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/army/f4/index.html?o=' + o);
    await p.waitForFunction(() => window.PIECEAPI && window.PIECEAPI.ready(), null, { timeout: 60000 }); const T = await p.evaluate(() => window.F4.T.taps.map(e => [e.tap, e.snap]));
    const hs = []; for (let t = t0; t <= t1; t += 1000 / 60) { const d = await p.evaluate(ms => { window.PIECEAPI.seek(ms); return document.getElementById('c').toDataURL(); }, t); hs.push([Math.round(t), crypto.createHash('md5').update(d).digest('hex')]); }
    await p.close(); return { hs, T }; }
  for (const [a, c, i] of PAIRS) {
    const probe = await frames(a, 0, 0), snap = probe.T[i][1], tap = probe.T[i][0], t0 = Math.max(0, tap - 1500), t1 = snap + 200;
    const A = await frames(a, t0, t1), C = await frames(c, t0, t1); let firstDiff = null, same = 0;
    for (let k = 0; k < A.hs.length; k++) { if (A.hs[k][1] === C.hs[k][1]) { if (firstDiff === null) same++; } else if (firstDiff === null) firstDiff = A.hs[k][0]; }
    const line = `${a} vs ${c} (seal ${i + 1}, tap ${tap} ms, snap ${snap} ms): ${same} of ${A.hs.length} frames identical from ${t0} ms; first difference at ${firstDiff} ms -> ${firstDiff === null || firstDiff >= snap ? 'PASS' : 'FAIL'}`;
    console.log(line); out.push(line);
  }
  /* the luck values never lead the result: the counter only changes after a snap */
  fs.writeFileSync(path.join(__dirname, 'honesty.txt'), out.join('\n') + '\n'); await b.close();
})();

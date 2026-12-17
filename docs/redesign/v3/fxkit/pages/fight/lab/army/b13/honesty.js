// honesty.js: film ?g=S and ?g=<other> and compare every frame (md5 of the canvas pixels) until they differ. Run from /home/user/Ny mappe with NODE_PATH set.
const { chromium } = require('playwright'); const crypto = require('crypto');
(async () => {
  const other = process.argv[2] || 'C'; const b = await chromium.launch(); const res = {};
  for (const g of ['S', other]) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/army/b13/index.html?g=' + g);
    await p.waitForFunction(() => window.PIECEAPI && window.PIECEAPI.ready() && window.B13, null, { timeout: 30000 });
    const T = await p.evaluate(() => window.B13.T); const hs = [];
    for (let t = 0; t < T.res + 600; t += 1000 / 30) { const h = await p.evaluate(ms => { window.PIECEAPI.seek(ms); const c = document.getElementById('c'); return c.toDataURL(); }, t); hs.push([t, crypto.createHash('md5').update(h).digest('hex')]); }
    res[g] = { T, hs }; await p.close();
  }
  await b.close(); const a = res.S.hs, o = res[other].hs; let first = null;
  for (let i = 0; i < Math.min(a.length, o.length); i++) if (a[i][1] !== o[i][1]) { first = a[i][0]; break; }
  console.log(JSON.stringify({ other, framesCompared: Math.min(a.length, o.length), firstDiffMs: first && Math.round(first), otherResolveMs: res[other].T.res, otherLastPauseEnds: res[other].T.leave[GL = 'FEDCBAS'.indexOf(other)], sResolveMs: res.S.T.res }));
})();

// b04 HONESTY CHECK: film the two outcomes (MYTHICAL comes vs the chest exhales and stays LEGENDARY) and compare every frame before the tell.
// usage (from /home/user/Ny mappe): node docs/redesign/v3/fxkit/pages/fight/lab/army/b04/honesty.js   (needs the server on 127.0.0.1:8765)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const url = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/army/b04/index.html';
  async function open(q) { const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.goto(url + q); await p.waitForFunction(() => window.PIECEAPI && window.PIECEAPI.ready(), null, { timeout: 30000 }); return p; }
  const A = await open(''), S = await open('?out=stay'); let firstDiff = null, same = 0;
  for (let t = 0; t < 2200; t += 1000 / 30) {
    const fa = await A.evaluate(ms => { window.PIECEAPI.seek(ms); return document.getElementById('c').toDataURL(); }, t);
    const fs = await S.evaluate(ms => { window.PIECEAPI.seek(ms); return document.getElementById('c').toDataURL(); }, t);
    if (fa === fs) same++; else if (firstDiff == null) firstDiff = Math.round(t);
  }
  console.log(JSON.stringify({ identicalFrames: same, firstDifferentFrameMs: firstDiff }));
  await b.close();
})();

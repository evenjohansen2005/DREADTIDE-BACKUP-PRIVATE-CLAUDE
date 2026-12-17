// honesty.js (f3): the CALAMITY flow vs ?out=stay (MYTHICAL stays). md5 of the canvas at every frame (30 fps over the whole climb, 60 fps in the
// last 2 s before the resolve and 0.5 s after). PASS = identical up to the resolve (F3.RESOLVE_AT, the first frame of the CALAMITY omen) and different after.
const { chromium } = require('playwright'); const crypto = require('crypto');
async function run(b, q, times) { const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/army/f3/index.html' + q); await p.waitForFunction(() => window.PIECEAPI && PIECEAPI.ready(), null, { timeout: 180000 });
  const res = await p.evaluate(() => window.F3.RESOLVE_AT); const out = [];
  for (const t of times(res)) { const d = await p.evaluate(x => { PIECEAPI.seek(x); return document.getElementById('c').toDataURL(); }, t); out.push([t, crypto.createHash('md5').update(d).digest('hex')]); }
  await p.close(); return { res, out }; }
(async () => { const b = await chromium.launch();
  const times = res => { const a = []; for (let t = 0; t < res - 2000; t += 1000 / 30) a.push(Math.round(t * 1000) / 1000); for (let t = res - 2000; t < res + 500; t += 1000 / 60) a.push(Math.round(t * 1000) / 1000); return a; };
  const A = await run(b, '', times), B = await run(b, '?out=stay', times);
  let same = 0, firstDiff = null; for (let i = 0; i < A.out.length; i++) { if (A.out[i][1] === B.out[i][1]) { if (firstDiff === null) same++; } else if (firstDiff === null) firstDiff = A.out[i][0]; }
  const pre = A.out.filter(x => x[0] < A.res).length;
  console.log(JSON.stringify({ resolveMs: A.res, framesBeforeResolve: pre, identicalFromStart: same, firstDifferenceMs: firstDiff, PASS: same >= pre && firstDiff !== null && firstDiff >= A.res }));
  await b.close(); })();

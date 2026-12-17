/* Brief 080 lane C check, desk only (1280x720). From /home/user/Ny mappe, preview server on 8765:
     node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-world.js
   Drives world-demo.html?manual=1 by world time (DEMO.runTo), counts errors, saves
   w-strip-arrive.png (16 x 50 ms from the start of the 4-enemy wave), w-strip-arrive-b.png (the next 16 x 50 ms),
   w-strip-sail.png (16 frames across the 3 s sail), w-night.png (wave 1 vs boss), w-marks.png, w-seas.png (wave 2 of sea 1/2/3),
   and run-world.json (errors, background animation starts and gaps, max background alpha, marks, brightness of what world.js adds). */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const HERE = __dirname, URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/world-demo.html?manual=1';
const save = (name, url) => fs.writeFileSync(path.join(HERE, name), Buffer.from(url.split(',')[1], 'base64'));
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const bad = { pageerror: [], console: [], failed: [] };
  const open = async (q) => { const p = await ctx.newPage();
    p.on('pageerror', e => bad.pageerror.push(String(e.message))); p.on('console', m => { if (m.type() === 'error') bad.console.push(m.text().slice(0, 300)); });
    p.on('requestfailed', r => bad.failed.push(r.url())); p.on('response', r => { if (r.status() >= 400) bad.failed.push(r.status() + ' ' + r.url()); });
    await p.goto(URL + (q || '')); await p.waitForFunction(() => window.DEMO); return p; };
  const rep = {};
  /* 1. arrivals: wave 3 of sea 1 holds four enemies and starts at 12 000 ms */
  let p = await open();
  const T0 = 12000, tA = [...Array(16)].map((_, i) => T0 + i * 50), tB = [...Array(16)].map((_, i) => T0 + 800 + i * 50);
  save('w-strip-arrive.png', await p.evaluate(t => DEMO.strip(t, [640, 170, 640, 360], 640, 360, 4), tA));
  save('w-strip-arrive-b.png', await p.evaluate(t => DEMO.strip(t, [640, 170, 640, 360], 640, 360, 4), tB));
  rep.arrivals = await p.evaluate(() => DEMO.S.foes.map((f, i) => ({ i, tier: f.tier, kind: f.arr && f.arr.kind, ms: f.arr && f.arr.ms })));
  /* 2. marks: late in wave 3 (scorch from the blasts, dropped hats/blades from kills) */
  save('w-marks.png', await p.evaluate(() => DEMO.strip([17000], [0, 0, 1280, 720], 1280, 720, 1)));
  rep.marksAt17s = await p.evaluate(() => EXT.world._W.marks.map(m => ({ k: m.k, x: Math.round(m.x), wave: m.wave })));
  /* 3. night: wave 1 (t 3 s, fresh page) vs the boss (t 29 s) */
  await p.close(); p = await open();
  save('w-night.png', await p.evaluate(() => DEMO.strip([3000, 29000], [0, 0, 1280, 720], 1280, 720, 2)));
  rep.nightAtBoss = await p.evaluate(() => +EXT.world._W.night.toFixed(3));
  /* brightness: pixels world.js changed in the background (y < 398) at the boss, against the same frame without world.js */
  const q = await open('&noworld=1'); const plain = await q.evaluate(() => { DEMO.runTo(29000); return DEMO.snap(); }); await q.close();
  rep.added = await p.evaluate(src => new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const A = g.getImageData(0, 0, 1280, 398).data, B = document.getElementById('V').getContext('2d').getImageData(0, 0, 1280, 398).data; let maxL = 0, maxUp = 0, n = 0;
    for (let i = 0; i < A.length; i += 4) { const la = 0.2126 * A[i] + 0.7152 * A[i + 1] + 0.0722 * A[i + 2], lb = 0.2126 * B[i] + 0.7152 * B[i + 1] + 0.0722 * B[i + 2]; if (Math.abs(la - lb) > 2) { n++; if (lb > maxL) maxL = lb; if (lb - la > maxUp) maxUp = lb - la; } }
    res({ changedPx: n, maxLumOfChanged: Math.round(maxL), maxBrighten: Math.round(maxUp) }); }; im.src = src; }), plain);
  /* 4. sail: 16 frames across the 3 s (sail starts at 32 000 ms) */
  const tS = [...Array(16)].map((_, i) => 32000 + Math.round(i * 2999 / 15));
  save('w-strip-sail.png', await p.evaluate(t => DEMO.strip(t, [0, 0, 1280, 720], 640, 360, 4), tS));
  /* 5. the three seas, wave 2 each (t 8.5 s, 43.5 s, 78.5 s) */
  { const q2 = await open(); save('w-seas.png', await q2.evaluate(() => DEMO.strip([8500, 8500 + DEMO.SEA, 8500 + 2 * DEMO.SEA], [0, 0, 1280, 720], 640, 360, 3))); await q2.close(); }
  /* 6. run on to 3 seas + 20 s for the restraint numbers */
  await p.evaluate(() => DEMO.runTo(3 * DEMO.SEA + 20000));
  const st = await p.evaluate(() => ({ errs: DEMO.ERR.slice(0, 5), nerr: DEMO.ERR.length, s: EXT.world._W.stats }));
  const starts = st.s.starts, gaps = starts.slice(1).map((x, i) => x.t - starts[i].t);
  rep.restraint = { starts: starts.length, byKind: starts.reduce((o, x) => (o[x.kind] = (o[x.kind] || 0) + 1, o), {}), minGapMs: Math.min(...gaps), maxBackgroundAlpha: st.s.maxAlpha, marksMax: st.s.marksMax,
    gullGapsS: starts.filter(x => x.kind === 'gull').map((x, i, a) => i ? +((x.t - a[i - 1].t) / 1000).toFixed(1) : null).slice(1) };
  rep.events = st.s.events; rep.loopErrors = st.nerr; rep.loopErrorSample = st.errs; rep.bad = bad;
  fs.writeFileSync(path.join(HERE, 'run-world.json'), JSON.stringify(rep, null, 1));
  console.log(JSON.stringify(rep, null, 1)); await b.close();
})();

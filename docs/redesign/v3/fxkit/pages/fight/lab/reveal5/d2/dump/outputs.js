// the required stills: node dump/outputs.js <outdir>; then python3 dump/outputs.py <outdir> builds reveal5-ladder/LvsM/gap/black/end.png
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 820 } });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d2/reveal.html?nostart=1'); await p.waitForFunction(() => window.REVEAL && window.REVEAL.ready, null, { timeout: 60000 });
  const shot = async (name, opts, t) => { if (opts) await p.evaluate(o => window.REVEAL.seek(0, o), opts); await p.evaluate(t => window.REVEAL.seek(t), t); const el = await p.$('#view'); await el.screenshot({ path: `${out}/${name}.png` }); };
  const times = async (opts) => p.evaluate(o => { window.REVEAL.seek(0, o); const S = window.REVEAL.sheet(); return { stamps: S.of('word').filter(b => b.a === 'stamp').map(b => [b.p.tier, b.t]), cal: (S.of('calword')[0] || {}).t, dress: S.of('dress').map(b => [b.p.tier, b.t]), arr: S.of('arr')[0].d, snaps: S.of('seal').filter(b => b.a === 'snap').map(b => b.t), open: (S.of('open')[0] || {}).t, end: S.marks.end, black: S.of('trans').map(b => [b.a, b.t, b.d]), show: (S.of('chest').filter(b => b.a === 'show')[0] || {}).t }; }, opts);
  // the LADDER: the same KRAKEN'S chest, one frame per tier at its peak
  const L = { path: 0, type: 5, seals: [1, 2, 3, 4, 5, 6], grade: 6, premium: 'off', forceTier: null }; let T = await times(L);
  await shot('ladder-0', L, T.show + 300);
  for (const s of T.stamps) await shot('ladder-' + s[0], L, s[1] + (s[0] >= 4 ? 700 : 500));
  await shot('ladder-6', L, T.cal + 1400);
  // LEGENDARY vs MYTHICAL at their peaks (path 5)
  const P5 = { path: 5, premium: 'off' }; T = await times(P5); const leg = T.stamps.find(s => s[0] === 4), myth = T.stamps.find(s => s[0] === 5);
  await shot('LvsM-leg', P5, leg[1] + 500); await shot('LvsM-myth', P5, myth[1] + 700);
  // the GAP: REGULAR (path 1) vs KRAKEN'S (path 6) at matching moments: the arrival's end, the first seal's strain, the open, the end card
  for (const [nm, op] of [['reg', { path: 1, premium: 'off' }], ['krk', { path: 6, premium: 'off' }]]) { T = await times(op); await shot('gap-' + nm + '-1', op, T.arr - 100); await shot('gap-' + nm + '-2', op, T.snaps[0] - 120); await shot('gap-' + nm + '-3', op, T.open + 700); await shot('gap-' + nm + '-4', op, T.end + 2600); }
  // the BLACK: 12 frames around it (path 6)
  const P6 = { path: 6, premium: 'off' }; T = await times(P6); const sh = T.black.find(x => x[0] === 'shatter'), bl = T.black.find(x => x[0] === 'black'), op = T.black.find(x => x[0] === 'open');
  const bt = [sh[1] - 200, sh[1] + 60, sh[1] + 250, sh[1] + 600, sh[1] + 1000, bl[1] + 100, bl[1] + 900, op[1] + 150, op[1] + 420, op[1] + 600, op[1] + 800, op[1] + 1100];
  for (let i = 0; i < bt.length; i++) await shot('black-' + String(i).padStart(2, '0') + '-' + bt[i], i === 0 ? P6 : null, bt[i]);
  await shot('end', P6, T.end + 2600);
  fs.writeFileSync(out + '/times.json', JSON.stringify({ bt })); await b.close(); })();

// node marks.js <outdir> : for six paths dump the frames at weapon / temper / seal / end marks (+ times json)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 806 } }); const errs = [];
  p.on('pageerror', e => errs.push('page ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal4v2/reveal.html?noauto'); await p.waitForFunction('window.REVEAL && window.REVEAL.ready');
  const paths = JSON.parse(process.argv[3] || '[[0,0,2],[1,2,3],[2,3,4],[3,4,5],[5,5,4],[5,6,6]]'); const res = [];
  for (const [ty, ra, gr, vk] of paths) { const m = await p.evaluate(o => { const pl = REVEAL.play(o); REVEAL.seek(0); return { dur: REVEAL.dur(), marks: REVEAL.marks(), luck: pl.luck, oneIn: pl.oneIn }; }, { type: ty, rarity: ra, grade: gr, event: 'none', variantKind: vk || 'none', seed: 7 });
    const g = m.marks.grade, gk = Object.keys(g), ts = { weapon: m.marks.weapon, temper: g[gk[Math.floor(gk.length / 2)]] - 120, seal: m.marks.seal, end: m.marks.end };
    res.push({ ty, ra, gr, card: m.marks.card, k2c: m.marks.card - 400, dur: m.dur, luck: m.luck, oneIn: m.oneIn });
    for (const k in ts) { const url = await p.evaluate(t => { REVEAL.seek(t); return document.getElementById('view').toDataURL('image/png'); }, ts[k]); fs.writeFileSync(`${out}/p${ty}${ra}-${k}.png`, Buffer.from(url.split(',')[1], 'base64')); } }
  console.log(JSON.stringify(res)); console.log('errors', errs.length, errs.slice(0, 5)); await b.close(); })();

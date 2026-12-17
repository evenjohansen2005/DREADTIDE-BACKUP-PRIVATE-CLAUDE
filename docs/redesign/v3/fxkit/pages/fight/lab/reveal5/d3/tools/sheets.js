/* d3: the comparison sheets' frames -> dump/sheets/<name>/NN_<label>.png ; then tools/compose.py makes reveal5-*.png. node tools/sheets.js */
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 830 } }); const errs = [];
  pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d3/reveal.html?clean=1&path=1');
  await pg.waitForFunction(() => window.REVEAL && REVEAL.readyDone, null, { timeout: 60000 });
  const shots = await pg.evaluate(() => {
    const cv = document.getElementById('view'), out = {};
    function snap(set, label, t) { REVEAL.seek(t); (out[set] = out[set] || []).push([label, cv.toDataURL('image/png')]); }
    function stampAt(tier) { return REVEAL.plan().all('words', 'stamp').filter(b => b.p.tier === tier)[0]; }
    /* LADDER: one KRAKEN'S chest climbing every rung, each tier at its peak */
    REVEAL.play({ type: "KRAKEN'S", seals: [1, 1, 1, 1, 1, 1], grade: 'S', seed: 3 });
    const pl = REVEAL.plan(); const c0 = pl.get('c0');
    snap('ladder', '1 COMMON (the strain)', c0.t + 200);
    const peak = { 1: 300, 2: 300, 3: 250, 4: 500, 5: 700, 6: 1100 };
    for (let k = 1; k <= 6; k++) { const s = stampAt(k); if (s) snap('ladder', (k + 1) + ' ' + ['', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY'][k], s.t + peak[k]); }
    const s4 = stampAt(4), s5 = stampAt(5);
    [0, 500, 1100].forEach(d => snap('LvsM', 'LEGENDARY +' + d + ' ms', s4.t + d));
    [0, 500, 1100].forEach(d => snap('LvsM', 'MYTHICAL +' + d + ' ms', s5.t + d));
    /* BLACK: 12 frames around the black screen (path 6) */
    const P6 = D3PLAN.PRESETS[6]; REVEAL.play({ type: P6.type, seals: P6.seals, grade: P6.grade, seed: 19 });
    const bk = REVEAL.plan().all('scene', 'black')[0];
    for (let i = 0; i < 12; i++) { const t = bk.t - 400 + i * 230; snap('black', (t - bk.t) + ' ms from the black', t); }
    const e6 = REVEAL.plan().marks.end; snap('end', "KRAKEN'S CALAMITY S", e6 + 3700);
    /* GAP: REGULAR vs KRAKEN'S at matching moments */
    const moments = (P) => { const p = REVEAL.plan(), ar = p.all('chest', 'arrive')[0], w0 = p.get('w0'), op = p.all('chest', 'open')[0]; return [['the landing', ar.t + ar.p.land + 250], ['the luck', p.all('counter', 'pop').concat(p.all('counter', 'nod'))[0].t + 500], ['the first seal', w0.t + 300], ['the open', op.t + Math.min(900, op.d - 300)], ['the end', p.marks.end + 3600]]; };
    let m6 = moments(); m6.forEach(([l, t]) => snap('gapK', "KRAKEN'S: " + l, t));
    const P1 = D3PLAN.PRESETS[1]; REVEAL.play({ type: P1.type, seals: P1.seals, grade: P1.grade, seed: 4 }); moments().forEach(([l, t]) => snap('gapR', 'REGULAR: ' + l, t));
    snap('end', 'REGULAR COMMON C', REVEAL.plan().marks.end + 3700);
    const P4 = D3PLAN.PRESETS[4]; REVEAL.play({ type: P4.type, seals: P4.seals, grade: P4.grade, seed: 13 }); snap('end', 'GOLD LEGENDARY A', REVEAL.plan().marks.end + 3700);
    return out;
  });
  for (const set in shots) { const d = 'dump/sheets/' + set; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); shots[set].forEach(([l, u], i) => fs.writeFileSync(d + '/' + String(i).padStart(2, '0') + '_' + l.replace(/[^\w+ -]/g, '').replace(/ /g, '_') + '.png', Buffer.from(u.split(',')[1], 'base64'))); }
  console.log(Object.keys(shots).map(k => k + ':' + shots[k].length).join(' '), 'errors', errs); await b.close();
})();

// node vfilm.js jobs.json outdir [marksOnly]
// jobs: [{name, opts:{type,rarity,grade,seed,...}, segs:[[t0ms,t1ms,speed],...]}] -> outdir/<name>/f00000.png ... (1080x1920 canvas, exact via REVEAL.seek)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const [jf, out, mo] = process.argv.slice(2); const jobs = JSON.parse(fs.readFileSync(jf));
const URL = 'http://127.0.0.1:8782/fxkit/pages/trailer/reveal-vertical/reveal.html?noauto';
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 2006 } }); const errs = [];
  p.on('pageerror', e => errs.push('page ' + e.message)); p.on('requestfailed', r => errs.push('req ' + r.url()));
  await p.goto(URL); await p.waitForFunction('window.REVEAL && window.REVEAL.ready', null, { timeout: 30000 }); const res = {};
  for (const j of jobs) { const o = Object.assign({ event: 'none', variantKind: 'none', stage: 15, clean: true, breathe: false }, j.opts);
    const m = await p.evaluate(o => { const pl = REVEAL.play(o); REVEAL.seek(0); return { dur: REVEAL.dur(), marks: REVEAL.marks(), luck: pl.luck, oneIn: pl.oneIn, power: pl.power, weapon: pl.name, rarity: pl.rarity, type: pl.type && (pl.type.n || pl.type) }; }, o);
    res[j.name] = m; console.log(j.name, JSON.stringify({ dur: m.dur, oneIn: m.oneIn, weapon: m.weapon, luck: Math.round(m.luck), rarity: m.rarity, open: m.marks.open, card: m.marks.card, resolve: m.marks.resolve, rung: m.marks.rung, type: m.marks.type }));
    if (mo || !j.segs) continue; const dir = path.join(out, j.name); fs.mkdirSync(dir, { recursive: true }); let i = 0;
    for (const [t0, t1, sp] of j.segs) { for (let t = t0; t < t1; t += 1000 / 30 * sp) { const u = await p.evaluate(t => { REVEAL.seek(t); return document.getElementById('view').toDataURL('image/png'); }, t); fs.writeFileSync(path.join(dir, 'f' + String(i++).padStart(5, '0') + '.png'), Buffer.from(u.split(',')[1], 'base64')); } }
    console.log(j.name, 'frames', i); }
  fs.writeFileSync(path.join(out, 'marks-' + path.basename(jf)), JSON.stringify(res, null, 1)); console.log('errors', errs.length, errs.slice(0, 3)); await b.close(); })();

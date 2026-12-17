// node shots.js <outdir> <ms,ms,...> [breathe] : dumps single 1080x1920 frames of KRAKEN'S -> CALAMITY (the 26M film) at the given times; prints the marks
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const URL = 'http://127.0.0.1:8765/fxkit/pages/trailer/reveal-vertical/reveal.html?noauto';
(async () => { const out = process.argv[2], ts = (process.argv[3] || '0').split(',').map(Number), breathe = process.argv[4] === 'breathe'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 2006 } }); const errs = [];
  p.on('pageerror', e => errs.push('page ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); }); p.on('requestfailed', r => errs.push('request ' + r.url()));
  await p.goto(URL); await p.waitForFunction('window.REVEAL && window.REVEAL.ready', null, { timeout: 30000 });
  const o = { event: 'none', variantKind: 'none', stage: 15, seed: 7, clean: true, type: 5, rarity: 6, grade: 5, breathe };
  const m = await p.evaluate(o => { const pl = REVEAL.play(o); REVEAL.seek(0); return { dur: REVEAL.dur(), marks: REVEAL.marks() }; }, o);
  for (const t of ts) { const u = await p.evaluate(t => { REVEAL.seek(t); return document.getElementById('view').toDataURL('image/png'); }, t); fs.writeFileSync(path.join(out, 'f-' + String(t).padStart(6, '0') + 'ms.png'), Buffer.from(u.split(',')[1], 'base64')); }
  console.log(JSON.stringify(m)); console.log('errors', errs.length, errs.slice(0, 8)); await b.close(); })();

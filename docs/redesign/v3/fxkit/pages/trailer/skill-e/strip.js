// node strip.js <page.html> <out.png> <v 0|1> t1 t2 ...   a row of art-resolution frames at 3x (quick look between films)
const { chromium } = require('playwright'); const fs = require('fs'); const { execFileSync } = require('child_process');
(async () => { const a = process.argv.slice(2), V = a[2] === '1', ts = a.slice(3).map(Number); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 400 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/trailer/skill-e/' + a[0] + '?film=1' + (V ? '&v=1' : '')); await p.waitForFunction(() => window.SKB && SKB.ready, null, { timeout: 120000 });
  const err = await p.evaluate(() => SKB.err); if (err) errs.push(err); const fl = [];
  for (const t of ts) { const url = await p.evaluate(t => SKB.png(t), t); const f = a[1] + '.' + t + '.png'; fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); fl.push(f); }
  await b.close(); if (errs.length) console.log(errs.slice(0, 5).join('\n'));
  execFileSync('python3', [require('path').join(__dirname, 'strip.py'), a[1], V ? '3' : '2', ...fl], { stdio: 'inherit' }); })();

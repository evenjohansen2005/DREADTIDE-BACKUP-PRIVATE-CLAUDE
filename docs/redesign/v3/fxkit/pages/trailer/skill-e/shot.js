// node shot.js <url-path-with-query> <out.png> [selectorDone]   screenshots the #view canvas at its native size
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const a = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 400 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/trailer/skill-e/' + a[0]); await p.waitForFunction(() => window.DONE || (window.SKB && SKB.ready), null, { timeout: 120000 });
  const url = await p.evaluate(() => document.getElementById('view').toDataURL('image/png')); fs.writeFileSync(a[1], Buffer.from(url.split(',')[1], 'base64'));
  const err = await p.evaluate(() => window.SKB && SKB.err); if (err) errs.push(err); if (errs.length) console.log(errs.slice(0, 5).join('\n')); await b.close(); })();

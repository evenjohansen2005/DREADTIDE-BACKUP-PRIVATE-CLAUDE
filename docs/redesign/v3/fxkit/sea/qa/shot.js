// node qa/shot.js <url> <out.png> [w] [h]  : a full-page picture of a check page, console errors printed
const { chromium } = require('playwright');
(async () => { const [url, out, w, h] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +(w || 1400), height: +(h || 900) } }); const errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction('window.DONE', null, { timeout: 120000 }).catch(() => {}); const done = await p.evaluate('window.DONE || null');
  await (await p.$('canvas')).screenshot({ path: out }); console.log(JSON.stringify({ errors: errs, done })); await b.close(); })();

// node shot.js <page> <out.png> [w h] : opens a page of this folder and saves a picture; prints console errors
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const [pg, out, w, h] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +(w || 1600), height: +(h || 900) } }); const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e.stack || e)));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/shared/lab/maker/' + pg); await p.waitForTimeout(+(process.env.WAIT || 600));
  const el = await p.$('#c'); if (el && !process.env.FULL) await el.screenshot({ path: out }); else await p.screenshot({ path: out, fullPage: true }); console.log('title', await p.title(), 'errors', JSON.stringify(errs)); await b.close(); })();

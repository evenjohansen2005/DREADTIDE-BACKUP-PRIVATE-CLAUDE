// node shot.js <out.png> "<query>"   e.g. node shot.js all.png "cols=6&z=3"
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const [out, q] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/creatures/sheet.html?' + (q || '')); 
  try { await p.waitForFunction('document.title === "ready"', null, { timeout: 60000 }); await (await p.$('#c')).screenshot({ path: out }); } catch (e) { errs.push(String(e)); }
  console.log('errors:', JSON.stringify(errs)); await b.close(); })();

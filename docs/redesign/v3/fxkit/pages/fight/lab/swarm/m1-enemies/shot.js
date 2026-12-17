// dev screenshot: node shot.js "<url relative to m1-enemies>" out.png [w h wait]
const { chromium } = require('playwright');
(async () => { const [u, out, w, h, wait] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +(w || 1800), height: +(h || 1200) } });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/swarm/m1-enemies/' + u); await p.waitForTimeout(+(wait || 2500));
  await p.screenshot({ path: out }); console.log('errors', JSON.stringify(errs), JSON.stringify(await p.evaluate(() => window.DONE || null))); await b.close(); })();

// node shot.js <out.png> [query] [evalJS] [waitMs]
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const [out, q, js, w] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/upgrades/index.html' + (q || '')); await p.waitForFunction('window.UP_READY'); await p.waitForTimeout(900);
  if (js) await p.evaluate(js); await p.waitForTimeout(+(w || 300)); await p.screenshot({ path: out }); console.log('errors', JSON.stringify(errs), JSON.stringify(await p.evaluate('PAGE_UPGRADES.test.state().errors'))); await b.close(); })();

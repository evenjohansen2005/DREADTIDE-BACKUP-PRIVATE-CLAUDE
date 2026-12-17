// node shoot.js name [name...]   -> writes <name>.png from sheets.html?sheet=name
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 1200 } }); const errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  for (const n of process.argv.slice(2)) {
    await p.goto('http://127.0.0.1:8765/fxkit/pages/shared/lab/paperdoll/sheets.html?sheet=' + n); await p.waitForTimeout(600);
    await p.locator('#c').screenshot({ path: __dirname + '/' + (n.startsWith('_') ? 'tmp/' : '') + n + '.png' });
  }
  console.log('errors', JSON.stringify(errs.filter(e => !/fonts|ERR_|Failed to load resource/.test(e)))); await b.close();
})();

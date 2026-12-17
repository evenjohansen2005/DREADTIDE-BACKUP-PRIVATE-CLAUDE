/* from /home/user/Ny mappe:  node docs/redesign/v3/fxkit/pages/fight/lab/loopC/shot.js <out.png> "<query>" <seconds> ["js"]   (one still after N real seconds) */
const { chromium } = require('playwright');
(async () => {
  const [out, q, sec, js] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/loopC/proof/index.html' + (q || ''));
  await p.waitForFunction(() => window.PROOF && PROOF.ready, null, { timeout: 20000 });
  await p.waitForTimeout((+sec || 2) * 1000);
  if (js) await p.evaluate(js);
  await p.waitForTimeout(120);
  await p.screenshot({ path: out });
  console.log(JSON.stringify(await p.evaluate(() => PROOF.test.state())), 'errors', JSON.stringify(errs)); await b.close();
})();

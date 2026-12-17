/* node docs/redesign/v3/fxkit/pages/fight/lab/loopB/shot.js [name] [seconds] [preset]   (run from /home/user/Ny mappe) */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/loopB/proof/index.html?lo=' + (process.argv[4] || 'chain')); await p.waitForFunction('window.PROOF && PROOF.ready', null, { timeout: 15000 });
  await p.waitForTimeout((+process.argv[3] || 6) * 1000); await p.screenshot({ path: path.join(__dirname, 'shots', (process.argv[2] || 'a') + '.png') });
  console.log(JSON.stringify(await p.evaluate('PROOF.state()')), errs); await b.close(); })();

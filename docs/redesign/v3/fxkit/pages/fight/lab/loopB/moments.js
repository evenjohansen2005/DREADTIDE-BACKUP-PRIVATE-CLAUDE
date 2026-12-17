/* node docs/redesign/v3/fxkit/pages/fight/lab/loopB/moments.js   (from /home/user/Ny mappe): stills of named moments into shots/ */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/loopB/proof/index.html?seed=' + (process.argv[2] || 7)); await p.waitForFunction('window.PROOF && PROOF.ready');
  const shot = async (n, wait) => { await p.waitForTimeout(wait || 250); await p.screenshot({ path: path.join(__dirname, 'shots', n + '.png') }); };
  const until = (k, pred, max) => p.evaluate(`PROOF.until('${k}', ${max || 90}, ${pred || 'null'})`);
  await until('cast', 'function(e){return e.chain>=2}'); await shot('chain', 200);
  await until('ult'); await shot('ult', 450);
  await until('tele'); await shot('tele', 300);
  await until('mate'); await shot('mate', 450);
  await until('carry', 'function(e){return e.dead}', 200); await shot('oneshot', 200);
  await p.evaluate('PROOF.boss()'); await until('spawn', 'function(e){return e.kind=="boss"}'); await shot('boss', 600); await until('break'); await shot('break', 300);
  await p.evaluate('PROOF.preset("noorder")'); await p.evaluate('PROOF.run(60)'); await shot('noorder', 300);
  await p.evaluate('PROOF.edit(true)'); await shot('edit', 200);
  console.log(JSON.stringify(await p.evaluate('PROOF.state()')), errs); await b.close(); })();

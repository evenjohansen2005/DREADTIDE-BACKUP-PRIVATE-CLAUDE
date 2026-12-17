/* node docs/redesign/v3/fxkit/pages/lab/icons/final/check.js <outdir>: clicks the live page at 844 x 390 (frame switcher, press, double-click disable, cooldown) and counts page errors. */
const { chromium } = require('playwright');
const OUT = process.argv[2] || __dirname;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 } }); const errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/lab/icons/final/index.html'); await p.waitForFunction(() => ICONPAGE.hasDeck());
  const btns = await p.$$('#sw button'); for (const x of btns) { await x.click(); await p.waitForTimeout(150); }
  const live = await p.$$('#live canvas'); console.log('live buttons', live.length);
  const box = await live[0].boundingBox(); await p.mouse.move(box.x + 20, box.y + 20); await p.mouse.down(); await p.waitForTimeout(100);
  await p.screenshot({ path: OUT + '/pressed.png', clip: { x: box.x - 4, y: box.y - 4, width: 240, height: 90 } }); await p.mouse.up();
  await live[1].dblclick(); await p.waitForTimeout(100);
  await p.click('#slots canvas'); await p.waitForTimeout(1500);
  const iw = await p.evaluate(() => innerWidth); console.log('innerWidth', iw);
  await p.screenshot({ path: OUT + '/phone.png' });
  const sl = await p.$('#slots canvas'); await sl.scrollIntoViewIfNeeded(); await sl.screenshot({ path: OUT + '/slots.png' });
  console.log('errors', errs.length, errs); await b.close(); })();

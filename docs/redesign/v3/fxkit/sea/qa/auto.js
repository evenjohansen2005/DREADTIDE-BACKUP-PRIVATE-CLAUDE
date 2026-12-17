// tries Auto Fish for some casts and buying in the rod panel: node auto.js <prefix>
const { chromium } = require('playwright');
(async () => {
  const pre = process.argv[2];
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY', null, { timeout: 15000 });
  await p.click('#start'); await p.waitForTimeout(300);
  const shot = n => p.screenshot({ path: pre + '_' + n + '.png', clip: { x: 0, y: 0, width: 1280, height: 720 } });
  await p.evaluate(() => { SEA.S.autoOwn = true; SEA.S.auto = !SEA.S.auto; SEA.autoMark(); });
  const t0 = Date.now(); const seen = [];
  while (Date.now() - t0 < 75000) { const s = await p.evaluate(() => ({ c: SEA.S.casts, w: SEA.S.wallet, st: SEA.S.state, sk: SEA.S.streak })); if (!seen.length || seen[seen.length - 1].c !== s.c) seen.push(s); if (s.c >= 6 && s.st === 'idle') break; await p.waitForTimeout(400); }
  console.log('auto', JSON.stringify(seen), 'secs', Math.round((Date.now() - t0) / 1000));
  await p.evaluate(() => { SEA.S.autoOwn = true; SEA.S.auto = !SEA.S.auto; SEA.autoMark(); }); await p.waitForFunction("SEA.S.state==='idle'", null, { timeout: 30000 });
  await p.evaluate(() => { SEA.S.wallet += 50000; });
  await p.click('#rodB'); await p.waitForTimeout(400); await shot('rod1');
  const before = await p.evaluate(() => ({ w: SEA.S.wallet, eye: SEA.S.eye, hook: SEA.S.hookLv }));
  const n = await p.$$eval('.rr-main', e => e.length);      /* 2026-12-14: the rod pop-up is the rod rack now (rodrack.js): its one button buys the NEXT pick */
  if (n) { await p.click('.rr-main'); await p.waitForTimeout(400); }
  const after = await p.evaluate(() => ({ w: SEA.S.wallet, eye: SEA.S.eye, hook: SEA.S.hookLv }));
  await shot('rod2'); console.log('buy buttons', n, 'before', JSON.stringify(before), 'after', JSON.stringify(after));
  await p.click('.rr-x'); await p.waitForTimeout(300); await shot('after');
  console.log('errors', JSON.stringify(errs).slice(0, 1500)); await b.close();
})();

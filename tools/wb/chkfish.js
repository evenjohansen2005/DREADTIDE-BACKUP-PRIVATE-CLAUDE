const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('requestfailed', r => errs.push('failed ' + r.url())); p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await p.goto('http://127.0.0.1:8767/fxkit/pages/fight/lab/slice2/index.html'); await p.waitForTimeout(5000);
  await p.click('[data-k="nav-fishing"]'); await p.waitForTimeout(9000); await p.screenshot({ path: process.argv[2] + '/wb-fish.png' });
  const n = p.frames().length; await p.keyboard.press('Escape'); await p.waitForTimeout(1500); const n2 = p.frames().length;
  await b.close(); console.log('frames', n, '->', n2, 'errs', JSON.stringify(errs.slice(0, 6)), errs.length); })();

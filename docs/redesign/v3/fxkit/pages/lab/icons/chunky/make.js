/* node make.js  (from the project root or anywhere): renders sheet_A.png, sheet_B.png, tiny.png, squint.png, buttons_A.png, buttons_B.png,
   phone.png (the page at 844 x 390), and prints page errors, tone counts and look-alike pairs. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const dir = __dirname;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.join(dir, 'index.html')); await p.waitForTimeout(400);
  const out = await p.evaluate(() => { const P = window.ICONPAGE, K = window.ICONKIT, o = {};
    o.sheet_A = P.sheet('A').toDataURL(); o.sheet_B = P.sheet('B').toDataURL(); o.tiny = P.tiny().toDataURL(); o.squint = P.squint().toDataURL();
    o.buttons_A = P.buttons('A').toDataURL(); o.buttons_B = P.buttons('B').toDataURL();
    o.look = { A: P.lookalikes('A'), B: P.lookalikes('B') };
    o.tones = {}; K.order.forEach(id => { o.tones[id] = [K.tones(id, 'A'), K.tones(id, 'B')]; });
    return o; });
  for (const k of ['sheet_A', 'sheet_B', 'tiny', 'squint', 'buttons_A', 'buttons_B']) fs.writeFileSync(path.join(dir, k + '.png'), Buffer.from(out[k].split(',')[1], 'base64'));
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(dir, 'phone.png') });
  console.log('page errors:', errs.length, errs.slice(0, 5));
  console.log('look-alikes A:', JSON.stringify(out.look.A)); console.log('look-alikes B:', JSON.stringify(out.look.B));
  console.log('tones (A incl. outline, B incl. border+shadow):', JSON.stringify(out.tones));
  await b.close();
})();

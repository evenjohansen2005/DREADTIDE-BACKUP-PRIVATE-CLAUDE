// Builds sheet_A.png, sheet_B.png, tiny.png, squint.png, buttons.png, confuse.txt and phone/desktop shots.
// Run from the project root:  node docs/redesign/v3/fxkit/pages/lab/icons/object/build.js
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = __dirname, URL = 'http://127.0.0.1:8765/fxkit/pages/lab/icons/object/index.html';
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(URL); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
  const out = await pg.evaluate(() => { const S = window.SHEETS; return {
    sheet_A: S.sheet('A').toDataURL(), sheet_B: S.sheet('B').toDataURL(), tiny: S.tiny().toDataURL(), squint: S.squint().toDataURL(), buttons: S.buttons().toDataURL(),
    cA: S.confuse('A').slice(0, 8), cB: S.confuse('B').slice(0, 8) }; });
  for (const k of ['sheet_A', 'sheet_B', 'tiny', 'squint', 'buttons']) fs.writeFileSync(path.join(DIR, k + '.png'), Buffer.from(out[k].split(',')[1], 'base64'));
  const txt = 'closest pairs (blurred grey distance at 11x11, lower = more alike)\nA: ' + out.cA.map(p => p.join(' ')).join(' | ') + '\nB: ' + out.cB.map(p => p.join(' ')).join(' | ') + '\n';
  fs.writeFileSync(path.join(DIR, 'confuse.txt'), txt); console.log(txt);
  await pg.screenshot({ path: path.join(DIR, 'shots_desk_A.png') });
  await pg.evaluate(() => LAB.setDir('B')); await pg.waitForTimeout(300); await pg.screenshot({ path: path.join(DIR, 'shots_desk_B.png') });
  // a press on the first button, then a phone view
  await pg.mouse.click(60, 120); await pg.waitForTimeout(50);
  await pg.setViewportSize({ width: 844, height: 390 }); await pg.evaluate(() => LAB.setDir('A')); await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(DIR, 'shots_phone.png') });
  const ov = await pg.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth }));
  console.log('phone overflow', JSON.stringify(ov), 'errors', errs.length, errs.slice(0, 5));
  await b.close();
})();

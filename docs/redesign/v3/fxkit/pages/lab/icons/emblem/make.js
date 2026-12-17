/* Brief 041 (emblem): loads index.html, checks 0 page errors, saves every test picture, prints the confusion pairs.
   cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/lab/icons/emblem/make.js */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), D = __dirname;
const URL = 'http://127.0.0.1:8765/fxkit/pages/lab/icons/emblem/index.html';
(async () => {
  const b = await chromium.launch(), errs = [];
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await p.goto(URL); await p.waitForFunction(() => window.LAB_READY, null, { timeout: 10000 }); await p.waitForTimeout(300);
  const save = async (name, js) => { const u = await p.evaluate(js); fs.writeFileSync(path.join(D, name), Buffer.from(u.split(',')[1], 'base64')); console.log('saved', name); };
  await save('sheet_A.png', () => LAB.sheet('A').toDataURL());
  await save('sheet_B.png', () => LAB.sheet('B').toDataURL());
  await save('tiny.png', () => LAB.tiny().toDataURL());
  await save('squint.png', () => LAB.squint().toDataURL());
  await save('sizes_A.png', () => LAB.sizes('A').toDataURL());
  await save('sizes_B.png', () => LAB.sizes('B').toDataURL());
  await save('buttons_A.png', () => LAB.buttons('A').toDataURL());
  await save('buttons_B.png', () => LAB.buttons('B').toDataURL());
  await save('skillstates.png', () => { const a = LAB.skillStates('A', 1700), b = LAB.skillStates('B', 1700), c = document.createElement('canvas'); c.width = a.width * 3; c.height = a.height * 6 + 10; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(a, 0, 0, a.width * 3, a.height * 3); x.drawImage(b, 0, a.height * 3 + 10, a.width * 3, a.height * 3); return c.toDataURL(); });
  console.log('confusion A', JSON.stringify(await p.evaluate(() => LAB.confusion('A'))));
  console.log('confusion B', JSON.stringify(await p.evaluate(() => LAB.confusion('B'))));
  // live buttons: press one, toggle sound, switch to B
  await p.click('canvas.btn[data-id=sound]'); await p.click('.sw button:nth-child(2)'); await p.waitForTimeout(300);
  console.log('set after switch', await p.evaluate(() => LAB.set));
  await p.screenshot({ path: path.join(D, 'shot_page_B.png') });
  const ph = await b.newPage({ viewport: { width: 844, height: 390 } }); ph.on('pageerror', e => errs.push('phone ' + e.message));
  await ph.goto(URL); await ph.waitForFunction(() => window.LAB_READY); await ph.waitForTimeout(400); await ph.screenshot({ path: path.join(D, 'shot_phone_844x390.png') });
  console.log('errors', JSON.stringify(errs)); await b.close();
})();

/* c276 shoot.js: writes sheet.png, roll.png, page.png and cards/<id>.png. From /home/user/Ny mappe, preview server on 8765 (or PORT=8794):
     node docs/redesign/v3/fxkit/pages/crew/lab/c276/shoot.js */
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const HERE = __dirname, U = 'http://127.0.0.1:' + (process.env.PORT || 8765) + '/fxkit/pages/crew/lab/c276/index.html?view=';
(async () => { const b = await chromium.launch(); const bad = [];
  for (const [view, w, h] of [['sheet', 1280, 1180], ['roll', 1280, 720], ['page', 1280, 720]]) { const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
    p.on('pageerror', e => bad.push(view + ' pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error') bad.push(view + ' console ' + m.text().slice(0, 200)); }); p.on('requestfailed', r => bad.push(view + ' failed ' + r.url()));
    await p.goto(U + view); await p.waitForFunction(() => window.DONE, null, { timeout: 20000 }); await p.waitForTimeout(400); await p.screenshot({ path: path.join(HERE, view + '.png') });
    if (view === 'sheet') { fs.mkdirSync(path.join(HERE, 'cards'), { recursive: true }); const ids = await p.evaluate(() => C276.M.map(m => m.id)); for (let i = 0; i < ids.length; i++) await p.screenshot({ path: path.join(HERE, 'cards', ids[i] + '.png'), clip: { x: 28 + (i % 4) * 308, y: 50 + Math.floor(i / 4) * 404, width: 288, height: 400 } }); }
    await p.close(); }
  console.log(JSON.stringify({ errors: bad })); await b.close(); })();

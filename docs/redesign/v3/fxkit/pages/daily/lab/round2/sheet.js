/* node docs/redesign/v3/fxkit/pages/daily/lab/round2/sheet.js  (from /home/user/Ny mappe; server on 8765). Remakes, WITH THE REAL SHELL ON:
   final.png (day 3 at rest), lab/round2/states.png (day 1 fresh / day 3 before / day 3 after / day 7 / a missed day, full size), sheet.png (12 moments at half size). */
let PW; try { PW = require('playwright'); } catch (e) { PW = require('/opt/node-tools/node_modules/playwright'); }
const fs = require('fs'), path = require('path'), DIR = path.join(__dirname, '..', '..'), U = 'http://127.0.0.1:8765/fxkit/pages/daily/index.html?mute=1&';
(async () => {
  const b = await PW.chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), shots = {};
  async function still(name, q, wait) { await p.goto(U + q); await p.waitForFunction('window.READY'); await p.waitForTimeout(wait || 1500); shots[name] = await p.screenshot(); }
  async function film(prefix, q, times, pickI) { await p.goto(U + q); await p.waitForFunction('window.READY'); await p.waitForTimeout(1200); const r = await p.evaluate(() => PAGE_DAILY.test.rects()); await p.mouse.click(r.main[0], r.main[1]); const t0 = Date.now(); let picked = false;
    for (const t of times) { await p.waitForTimeout(Math.max(0, t - (Date.now() - t0))); shots[prefix + ' ' + (t / 1000) + 's'] = await p.screenshot();
      if (!picked && await p.evaluate(() => PAGE_DAILY.test.state().picking)) { const r2 = await p.evaluate(() => PAGE_DAILY.test.rects()); await p.mouse.click(r2['pick' + pickI][0], r2['pick' + pickI][1]); picked = true; } } }
  async function sheet(file, cols, scale, names) { const w = Math.round(1280 * scale), h = Math.round(720 * scale), pg = await b.newPage({ viewport: { width: cols * (w + 8) + 8, height: 100 } });
    await pg.setContent('<body style="margin:0;background:#0C0A14;font:22px monospace;color:#FFF3D6"><div style="display:grid;grid-template-columns:repeat(' + cols + ',' + w + 'px);gap:8px;padding:8px">' + names.map(n => '<div><div style="height:30px">' + n + '</div><img style="width:' + w + 'px;height:' + h + 'px;display:block" src="data:image/png;base64,' + shots[n].toString('base64') + '"></div>').join('') + '</div></body>');
    await pg.waitForTimeout(300); await pg.screenshot({ path: file, fullPage: true }); await pg.close(); }
  await still('DAY 3, BEFORE THE CLAIM (default)', 'day=3&streak=2&total=2&first=1'); fs.writeFileSync(path.join(DIR, 'final.png'), shots['DAY 3, BEFORE THE CLAIM (default)']);
  await still('DAY 1, FIRST VISIT EVER', 'day=1&streak=0&total=0&first=1');
  await still('DAY 3, AFTER THE CLAIM', 'day=3&streak=3&total=3&claimed=1');
  await still('DAY 7, THE WEEK PRIZE', 'day=7&streak=6&total=6');
  await still('A MISSED DAY (forgiven once)', 'day=4&missed=1&streak=3&total=3');
  await still('MISSED AGAIN (back to day 1)', 'day=5&missed=2&streak=4&total=11');
  await still('DAY 30 IS TODAY', 'day=2&total=29&streak=29');
  await sheet(path.join(__dirname, 'states.png'), 2, 1, ['DAY 1, FIRST VISIT EVER', 'DAY 3, BEFORE THE CLAIM (default)', 'DAY 3, AFTER THE CLAIM', 'DAY 7, THE WEEK PRIZE', 'A MISSED DAY (forgiven once)', 'MISSED AGAIN (back to day 1)']);
  await film('claim', 'day=3&streak=2&total=2&grade=2&seed=5', [500, 1300, 2300, 4400, 5400, 7600], 2);
  await film('whale', 'day=7&streak=6&total=6&grade=3&seed=5', [1500, 5000], 2);
  await film('day 30', 'day=2&total=29&streak=29&seed=3', [5500, 12000], 2);
  await sheet(path.join(DIR, 'sheet.png'), 3, .5, ['DAY 3, BEFORE THE CLAIM (default)', 'claim 0.5s', 'claim 1.3s', 'claim 2.3s', 'claim 4.4s', 'claim 5.4s', 'claim 7.6s', 'DAY 7, THE WEEK PRIZE', 'whale 1.5s', 'whale 5s', 'DAY 30 IS TODAY', 'day 30 5.5s']);
  await b.close(); console.log('ok');
})();

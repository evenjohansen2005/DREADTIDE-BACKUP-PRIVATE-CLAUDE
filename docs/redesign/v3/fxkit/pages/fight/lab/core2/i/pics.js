/* CORE2 I "LOOT": the pictures. From the repo root: node docs/redesign/v3/fxkit/pages/fight/lab/core2/i/pics.js
   Frames go to OUT (default /tmp/core2i/pics); montage with pics.py (same folder) into first5.png, sizes.png, boss.png, phone.png. */
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = (process.env.OUT || '/tmp/core2i') + '/pics/'; fs.mkdirSync(OUT, { recursive: true });
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/i/index.html';
async function open(b, w, h) { const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => console.log('PAGEERR', String(e)));
  await p.goto(URL); await p.waitForFunction(() => window.CORE2 && CORE2.ready, null, { timeout: 120000 }); return p; }
async function until(p, fn, arg) { await p.waitForFunction(fn, arg, { timeout: 240000, polling: 30 }); }
async function at(p, t) { await p.evaluate(() => CORE2.speed(1)); await until(p, t => CORE2.state().t >= t, t); await p.evaluate(() => CORE2.speed(0)); await p.waitForTimeout(80); }
(async () => {
  const b = await chromium.launch();
  let p = await open(b, 1280, 720);
  for (let i = 0; i < 12; i++) { const t = i * 5 / 11; await at(p, t); await p.screenshot({ path: OUT + 'first5_' + String(i).padStart(2, '0') + '.png' }); }
  /* sizes: one frozen moment, three cameras */
  await at(p, 5.6); for (const s of [0, 1, 2]) { await p.evaluate(s => CORE2.size(s), s); await p.waitForTimeout(1500); await p.screenshot({ path: OUT + 'size_' + s + '.png' }); console.log('size', s, JSON.stringify(await p.evaluate(() => CORE2.state().heroPct))); }
  await p.evaluate(() => CORE2.size(1));
  /* boss: run at 2x to the boss, then three moments */
  await p.evaluate(() => CORE2.speed(2)); await until(p, () => CORE2.state().mode === 'boss');
  const tb = await p.evaluate(() => CORE2.state().t);
  for (const [k, dt] of [['a', 2.9], ['b', 4.95], ['c', 8.1]]) { await at(p, tb + dt); await p.screenshot({ path: OUT + 'boss_' + k + '.png' }); await p.evaluate(() => CORE2.speed(2)); }
  await until(p, () => CORE2.log().some(e => e.e === 'reward')); await p.evaluate(() => CORE2.speed(0)); await p.waitForTimeout(300); await p.screenshot({ path: OUT + 'boss_d.png' });
  await p.close();
  /* phone */
  p = await open(b, 844, 390);
  for (const t of [1.0, 4.6, 7.0, 13.4]) { await at(p, t); await p.screenshot({ path: OUT + 'phone_' + t + '.png' }); }
  await p.evaluate(() => CORE2.speed(2)); await until(p, () => CORE2.state().mode === 'boss'); const tp = await p.evaluate(() => CORE2.state().t); await at(p, tp + 4.95); await p.screenshot({ path: OUT + 'phone_boss.png' });
  await p.evaluate(() => CORE2.auto(false)); await at(p, tp + 30); await p.screenshot({ path: OUT + 'phone_manual.png' });
  await b.close();
})();

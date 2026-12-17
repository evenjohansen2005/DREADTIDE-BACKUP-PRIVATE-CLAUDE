const L = require('./lib.js');
(async () => { const { b, p, errs } = await L.start(); const D = L.D;
  for (const q of [{ t: 0, z: 0 }, { t: 3, z: 3 }]) { await L.play(p, q, 'tmp', { marks: [], hold: 500 }); await p.waitForTimeout(400); }
  await p.evaluate(() => SEA.open('bag')); await p.waitForTimeout(1200);
  const uid = await p.evaluate(() => SEA.S.bag[0].uid); await p.evaluate((u) => INVENTORY.test.pick(u), uid); await p.waitForTimeout(300);
  await p.evaluate(() => { INVENTORY.test.sell(); INVENTORY.test.seek(0); }); const st = await p.evaluate(() => INVENTORY.test.state()); console.log(JSON.stringify(st));
  const T = (st.T && st.T.end) || 2800; let i = 0;
  for (let ms = 0; ms <= T + 200; ms += 70) { await p.evaluate((ms) => INVENTORY.test.seek(ms), ms); await p.waitForTimeout(40); await p.screenshot({ path: D + 'cat_' + String(ms).padStart(4, '0') + '.png', clip: { x: 0, y: 60, width: 760, height: 520 } }); i++; }
  await p.evaluate(() => INVENTORY.test.play()); console.log(i, errs.slice(0, 3)); await b.close(); })();

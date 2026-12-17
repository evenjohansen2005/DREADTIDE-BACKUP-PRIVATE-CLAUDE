const L = require('./lib.js');
(async () => { const { b, p, errs } = await L.start(); const D = L.D; const sh = (n) => p.screenshot({ path: D + n + '.png' });
  // fill the bag quickly
  for (const q of [{ t: 0, z: 0 }, { t: 2, z: 2 }, { t: 4, z: 4 }, { t: 6, z: 6 }, { t: 1, z: 1 }]) { await L.play(p, q, 'tmp', { marks: [], hold: 600 }); await p.waitForTimeout(400); }
  await p.evaluate(() => { SEA.S.pearls = 200; SEA.S.wallet = 5e8; });
  // fire levels on the idle rod
  for (const f of [0, 5, 10, 20]) { await p.evaluate((f) => { SEA.S.fire = f; }, f); await p.waitForTimeout(900); await sh('fire_' + f); await p.screenshot({ path: D + 'fire_' + f + '_crop.png', clip: { x: 0, y: 0, width: 640, height: 300 } }); }
  await p.evaluate(() => { SEA.S.fire = 0; });
  for (const w of ['log', 'bag', 'quest', 'bait', 'rod', 'sky']) { await p.evaluate((w) => SEA.open(w), w); await p.waitForTimeout(1500); await sh('panel_' + w);
    const info = await p.evaluate(() => { const out = []; document.querySelectorAll('#panel *, #sheet *').forEach(e => { if (e.children.length) return; const t = (e.textContent || '').trim(); if (!t) return; const r = e.getBoundingClientRect(); if (!r.width) return; const c = getComputedStyle(e); out.push(parseFloat(c.fontSize) + '|' + c.fontFamily.slice(0, 12) + '|' + t.slice(0, 24)); }); const m = {}; out.forEach(s => { const k = s.split('|').slice(0, 2).join('|'); (m[k] = m[k] || []).push(s.split('|')[2]); }); return Object.keys(m).map(k => k + ' x' + m[k].length + ' e.g. ' + m[k].slice(0, 4).join(' / ')); });
    console.log(w, JSON.stringify(info, null, 1));
    if (w === 'bag') { const uid = await p.evaluate(() => SEA.S.bag[0] && SEA.S.bag[0].uid); await p.evaluate((u) => { INVENTORY.test.pick(u); }, uid); await p.waitForTimeout(400); await sh('bag_picked'); await p.evaluate(() => INVENTORY.test.sell());
      for (let i = 0; i < 26; i++) { await p.waitForTimeout(110); await sh('bag_eat_' + String(i).padStart(2, '0')); }
      console.log(JSON.stringify(await p.evaluate(() => INVENTORY.test.state()))); await p.waitForTimeout(1500); await sh('bag_after'); }
    await p.evaluate(() => SEA.close()); await p.waitForTimeout(500); }
  console.log(errs); await b.close(); })();

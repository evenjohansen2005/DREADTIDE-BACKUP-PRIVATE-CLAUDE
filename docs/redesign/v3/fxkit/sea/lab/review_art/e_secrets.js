const L = require('./lib.js');
(async () => { const { b, p, errs } = await L.start(); const D = L.D;
  const list = await p.evaluate(() => SECRETS.list);
  // one deep cast; when a secret is on screen, crop it (before tap), tap it, shoot after
  await p.evaluate(() => { SEA.S.casts = 10; SEA.S.next = 0; SEA.cast({ t: 6, z: 9 }); });
  const done = {}; let hooked = false;
  for (let i = 0; i < 1200; i++) { await p.waitForTimeout(40); const s = await p.evaluate(() => ({ st: SEA.S.state, bp: SEA.biteP(), cy: SEA.cam.y }));
    for (const z of list) { if (done[z.z] || (z.z !== 2 && z.z !== 6)) continue; const y = z.y - s.cy + 232; if (y > 90 && y < 600) { done[z.z] = 1; const c = await p.evaluate((z) => { const y = z.y - SEA.cam.y + 232; return y; }, z);
        await p.screenshot({ path: D + 'sec_' + z.z + '_a.png' }); await p.mouse.click(z.x, c); await p.waitForTimeout(350); await p.screenshot({ path: D + 'sec_' + z.z + '_b.png' }); await p.waitForTimeout(700); await p.screenshot({ path: D + 'sec_' + z.z + '_c.png' }); console.log(z.z, z.name, Math.round(c)); } }
    if (s.st === 'bite' && s.bp > .8 && !hooked) { hooked = true; await p.evaluate(() => SEA.hook()); }
    if (s.st === 'haul') await p.evaluate(() => SEA.reel());
    if (s.st === 'show') break; }
  console.log(JSON.stringify(await p.evaluate(() => SEA.S.secrets)), errs.slice(0, 3)); await b.close(); })();

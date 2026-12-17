// finish-line point 2 ("mobs feel dangerous"), measured on the LIVE page (8767 build copy): AUTO, sped up x3, 100 real seconds per run
const { chromium } = require('playwright');
(async () => { const runs = +(process.argv[2] || 3), secs = +(process.argv[3] || 100); const b = await chromium.launch();
  const one = async (k) => { const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto((process.env.BASE || 'http://127.0.0.1:8767') + '/fxkit/pages/fight/lab/slice2/index.html' + (process.env.Q || '')); await p.waitForFunction(() => window.SLICE && SLICE.test, null, { timeout: 60000 }); await p.waitForTimeout(1000);
    const r = await p.evaluate(secs => new Promise(res => { const T = SLICE.test; T.fast(3); T.resetStats(); const o = { phases: {}, crewDownMax: 0, crewDownEvents: 0, heroLow: 1, samples: 0 }; let prevDown = 0;
      const iv = setInterval(() => { o.samples++; const ph = T.phase(); o.phases[ph] = (o.phases[ph] || 0) + 1; const cr = T.crew(), d = cr.filter(c => c.down).length; if (d > prevDown) o.crewDownEvents += d - prevDown; prevDown = d; o.crewDownMax = Math.max(o.crewDownMax, d); },
        250); setTimeout(() => { clearInterval(iv); o.stats = T.stats(); o.run = T.run(); res(o); }, secs * 1000); }), secs);
    r.errors = errs.length; await p.close(); return r; };
  const all = await Promise.all(Array.from({ length: runs }, (_, k) => one(k)));
  all.forEach((r, k) => console.log('run', k, 'minFight', r.stats.minFight && r.stats.minFight.toFixed(2), 'minBoss', r.stats.minBoss && r.stats.minBoss.toFixed(2), 'crewDownEvents', r.crewDownEvents, 'crewDownMax', r.crewDownMax, 'kills', r.run && r.run.kills, 'bosses', r.run && r.run.bosses, 'phases', JSON.stringify(r.phases), 'errors', r.errors));
  await b.close(); })();

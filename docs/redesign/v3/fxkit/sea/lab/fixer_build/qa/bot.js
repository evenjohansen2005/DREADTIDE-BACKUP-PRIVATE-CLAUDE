// node qa/bot.js [casts=20]: a robot plays like a person (taps the ring near the green most of the time, taps to reel, takes half the dive offers)
// and reports the NUMBERS of the core loop: seconds per phase, taps per cast, how often anything surprising happens, casts to the first Rare and Epic.
const { chromium } = require('playwright');
(async () => { const N = +process.argv[2] || 20; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e)));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(500); let taps = 0; const perCast = [];
  for (let c = 0; c < N; c++) { await p.waitForFunction("SEA.S.state==='idle' && SEA.K.t > SEA.S.next", null, { timeout: 90000 }); const i0 = await p.evaluate('SEA.tl.length'); await p.waitForTimeout(350); await p.click('#cast'); let t = 1, done = false;
    while (!done) { const st = await p.evaluate('SEA.S.state');
      if (st === 'dive') { if (Math.random() < .5) { await p.waitForTimeout(450); await p.click('#cast'); t++; } await p.waitForFunction("SEA.S.state!=='dive'", null, { timeout: 9000 }); }
      else if (st === 'bite') { const want = Math.random() < .7 ? .6 + Math.random() * .25 : .2 + Math.random() * .3; await p.waitForFunction('SEA.biteP() >= ' + want + ' || SEA.biteP() < 0', null, { timeout: 9000 }); await p.click('#cast').catch(() => {}); t++; await p.waitForFunction("SEA.S.state!=='bite'", null, { timeout: 9000 }); }
      else if (st === 'haul') { await p.click('#cast').catch(() => {}); t++; await p.waitForTimeout(170); }
      else if (st === 'ice') { await p.click('#cast').catch(() => {}); t++; await p.waitForTimeout(300); }
      else if (st === 'idle' && await p.evaluate('SEA.tl.length') > i0 + 2) done = true; else await p.waitForTimeout(60); }
    taps += t; perCast.push(await p.evaluate(i => SEA.tl.slice(i), i0)); }
  const ph = {}, add = (k, v) => { (ph[k] = ph[k] || []).push(v); }; let surprise = 0, firstRare = 0, firstEpic = 0, snaps = 0, perfect = 0; const tiers = {};
  perCast.forEach((tl, ci) => { const at = n => { const e = tl.find(x => x[0] === n); return e && e[1]; }, info = n => { const e = tl.find(x => x[0] === n); return e && e[2]; };
    const th = at('throw'), si = at('sink'), wa = at('wait'), bi = at('bite'), pu = at('pull'), re = at('reveal'), id = at('idle'), sn = at('snap'), r = info('rolled');
    if (si) add('throw', si - th); if (wa) add('sink', wa - si); if (bi) add('wait for bite', bi - wa); if (pu) add('bite window used', pu - bi); if (re) add('pull', re - pu); if (id) add('reveal to idle', id - re); add('whole cast', (id || sn || tl[tl.length - 1][1]) - th);
    if (sn) snaps++; if (info('pull') && info('pull').qual === 2) perfect++;
    if (r) { if (r.kind === 'fish') tiers[r.tier] = (tiers[r.tier] || 0) + 1; else tiers[r.kind] = (tiers[r.kind] || 0) + 1; if (r.v || r.lucky > 1 || r.dives || r.giant || r.zone >= 7 || r.kind !== 'fish' || r.tier >= 3) surprise++; if (!firstRare && r.kind === 'fish' && r.tier >= 2) firstRare = ci + 1; if (!firstEpic && r.kind === 'fish' && r.tier >= 3) firstEpic = ci + 1; } });
  const avg = a => +(a.reduce((x, y) => x + y, 0) / a.length / 1000).toFixed(2), out = {}; Object.keys(ph).forEach(k => { out[k] = avg(ph[k]) + ' s (max ' + (Math.max(...ph[k]) / 1000).toFixed(1) + ')'; });
  console.log(JSON.stringify({ casts: N, secondsPerPhase: out, tapsPerCast: +(taps / N).toFixed(1), perfectShare: +(perfect / N).toFixed(2), surpriseShare: +(surprise / N).toFixed(2), snaps, firstRare, firstEpic, caught: tiers, wallet: await p.evaluate('Math.round(SEA.S.wallet)'), errs }, null, 1)); await b.close(); })();

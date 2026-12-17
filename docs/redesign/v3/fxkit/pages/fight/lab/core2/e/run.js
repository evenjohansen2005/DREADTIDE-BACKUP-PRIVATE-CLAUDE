/* THE GATE RUN (brief 061/062): 150 s at 1280x720 and 844x390, all sizes used, every card fired twice, boss dead, reward landed.
   node run.js [W H] -> prints the numbers and writes run_<W>.json here. Listeners: pageerror, console error, failed request. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => { const W = +process.argv[2] || 1280, H = +process.argv[3] || 720, SECS = +process.env.SECS || 150;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } }); const errs = { pageerror: [], console: [], request: [] };
  p.on('pageerror', e => errs.pageerror.push('' + e)); p.on('console', m => { if (m.type() === 'error') errs.console.push(m.text()); }); p.on('requestfailed', r => errs.request.push(r.url()));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/e/index.html'); await p.waitForFunction(() => window.CORE2 && CORE2.ready, null, { timeout: 180000 });
  const t0 = Date.now(), sizes = new Set(); let tapped = 0;
  let fps = [], lastG = 0, lastW = Date.now();
  while (true) { const s = await p.evaluate(() => CORE2.state().gt); if (s >= SECS) break; if (Date.now() - t0 > SECS * 4000) break;
    /* the script: AUTO for 50 s, MANUAL taps 50-100 s (taps every full card), AUTO again; sizes 2 -> 1 -> 3 -> 2 */
    const want = s < 40 ? 2 : s < 70 ? 1 : s < 100 ? 3 : 2; await p.evaluate(n => CORE2.size(n), want); sizes.add(want);
    if (s > 50 && s < 100) { await p.evaluate(() => CORE2.auto(false)); const st = await p.evaluate(() => CORE2.state()); for (let i = 0; i < 4; i++) if (st.cards[i].ch >= 1 && !st.clip) { await p.evaluate(i => CORE2.tap(i), i); tapped++; } }
    else await p.evaluate(() => CORE2.auto(true));
    await p.waitForTimeout(250); }
  const st = await p.evaluate(() => CORE2.state()), L = await p.evaluate(() => CORE2.log()), clips = await p.evaluate(() => CORE2.clips()); const f0 = st.t0;
  const ev = L.map(x => ({ t: x.g, wall: +(x.t - f0).toFixed(2), e: x.e, v: x.v }));
  const first = e => { const x = ev.find(y => y.e === e); return x ? x.t : null; };
  const gap = (pred) => { let last = 0, g = 0; ev.filter(pred).forEach(x => { g = Math.max(g, x.t - last); last = x.t; }); return +Math.max(g, SECS - last).toFixed(2); };
  const kills = ev.filter(x => x.e === 'kill'), per10 = []; for (let i = 0; i < SECS; i += 10) per10.push(kills.filter(k => k.t >= i && k.t < i + 10).length);
  const cards = {}; ev.filter(x => x.e === 'card').forEach(x => cards[x.v] = (cards[x.v] || 0) + 1);
  const spec = {}; ev.filter(x => x.e === 'special').forEach(x => spec[x.v] = (spec[x.v] || 0) + 1);
  const hurt = ev.filter(x => x.e === 'hurt'); const R = { viewport: W + 'x' + H, fightStartsAtWallSecond: f0, fightSeconds: SECS, wallSecondsTaken: +((Date.now() - t0) / 1000).toFixed(1), errors: { pageerror: errs.pageerror.length, console: errs.console.length, request: errs.request.length, first: [].concat(errs.pageerror, errs.console, errs.request).slice(0, 5) },
    firstKill: first('kill'), firstCard: first('card'), firstBossIn: first('boss_in'), firstBossDead: first('boss_dead'), reward: first('reward'), kills: kills.length, killsPer10s: per10, longestNoKill: gap(x => x.e === 'kill'), longestNoCard: gap(x => x.e === 'card'),
    cards, special: spec, specialTotal: ev.filter(x => x.e === 'special').length, hurtCount: hurt.length, hurtTotal: hurt.reduce((a, x) => a + x.v, 0), waves: ev.filter(x => x.e === 'wave').map(x => x.v + '@' + x.t), bossIn: ev.filter(x => x.e === 'boss_in').map(x => x.v + '@' + x.t), bossDead: ev.filter(x => x.e === 'boss_dead').map(x => x.v + '@' + x.t), taps: tapped, sizesUsed: [...sizes], end: st, clips };
  console.log(JSON.stringify(R, null, 1)); fs.writeFileSync(path.join(__dirname, 'run_' + W + '.json'), JSON.stringify({ report: R, log: ev }, null, 0)); await b.close(); })();

// The scripted 150 s run (brief 061/062): node run.js [W H] -> prints numbers, writes run_<W>.json. AUTO 0-60 s, MANUAL 60-110 s (a robot hand
// that holds full cards and fires them in a row), AUTO again; SIZE 1 at 40 s, SIZE 3 at 80 s, SIZE 2 at 120 s.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const W = +(process.argv[2] || 1280), H = +(process.argv[3] || 720), DUR = 150;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } }); const errs = { page: [], console: [], request: [] };
  p.on('pageerror', e => errs.page.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.console.push(m.text()); }); p.on('requestfailed', r => errs.request.push(r.url()));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/c/index.html'); await p.waitForFunction(() => window.CORE2 && CORE2.ready, null, { timeout: 90000 });
  const sizes = new Set([await p.evaluate(() => CORE2.state().size)]); let manualTaps = 0; const done = {};
  const t0 = Date.now();
  while ((Date.now() - t0) / 1000 < DUR) {
    const s = (Date.now() - t0) / 1000;
    for (const [at, z] of [[40, 0], [80, 2], [120, 1]]) if (s > at && !done[at]) { done[at] = 1; sizes.add(await p.evaluate(z => CORE2.size(z), z)); }
    if (s > 60 && s < 110) {
      const st = await p.evaluate(() => { if (CORE2.state().auto) CORE2.auto(false); return CORE2.state(); });
      const full = st.cards.map((c, i) => c.charge >= 1 && !c.queued ? i : -1).filter(i => i >= 0);
      // the hand waits for three full cards (or the boss's open moment) and fires them in a row
      if (full.length >= 3 || (full.length >= 2 && st.phase === 'boss')) { for (const i of full.slice(0, 3)) { await p.evaluate(i => CORE2.tap(i), i); manualTaps++; await p.waitForTimeout(450); } }
    } else if (s >= 110) await p.evaluate(() => { if (!CORE2.state().auto) CORE2.auto(true); });
    await p.waitForTimeout(250);
  }
  const out = await p.evaluate(() => ({ log: CORE2.log(), state: CORE2.state() }));
  out.errs = errs; out.sizes = [...sizes]; out.manualTaps = manualTaps; out.viewport = [W, H];
  fs.writeFileSync(path.join(__dirname, 'run_' + W + '.json'), JSON.stringify(out));
  const L = out.log, first = (e, v) => { const x = L.find(l => l.e === e && (v === undefined || l.v === v)); return x ? x.t : null; };
  const kills = L.filter(l => l.e === 'kill').map(l => l.t), cardsT = L.filter(l => l.e === 'card').map(l => l.t), end = L.length ? L[L.length - 1].t : 0;
  const gap = ts => { let g = ts.length ? ts[0] : end, prev = ts[0] || 0; ts.forEach(t => { g = Math.max(g, t - prev); prev = t; }); return +Math.max(g, end - prev).toFixed(2); };
  const per10 = []; for (let a = 0; a < end; a += 10) per10.push(kills.filter(t => t >= a && t < a + 10).length);
  const sp = {}; L.filter(l => l.e === 'special').forEach(l => sp[l.v] = (sp[l.v] || 0) + 1);
  const byCard = {}; L.filter(l => l.e === 'card').forEach(l => byCard[l.v] = (byCard[l.v] || 0) + 1);
  const res = { viewport: [W, H], loadSec: await p.evaluate(() => CORE2.loadSec).catch(()=>null), logEnd: end, firstKill: first('kill'), firstCard: first('card'), firstBossDead: first('boss_dead'), bossDead: L.filter(l => l.e === 'boss_dead').length, rewards: L.filter(l => l.e === 'reward').map(l => l.t + ' ' + l.v),
    kills: kills.length, killsPer10: per10, longestNoKill: gap(kills), longestNoCard: gap(cardsT), cards: byCard, specials: sp, specialTotal: L.filter(l => l.e === 'special').length, hurt: L.filter(l => l.e === 'hurt').length,
    waves: L.filter(l => l.e === 'wave').length, sizes: out.sizes, manualTaps, errors: { page: errs.page.length, console: errs.console.length, request: errs.request.length, first: errs.page.concat(errs.console, errs.request).slice(0, 5) } };
  console.log(JSON.stringify(res, null, 1)); await b.close(); })();

/* CORE2 I "LOOT": the scripted 150 s run (brief 061/062 "done means"). From the repo root:
   node docs/redesign/v3/fxkit/pages/fight/lab/core2/i/run.js [1280x720|844x390] [seconds]
   Writes frames + log JSON to the scratch dir given by OUT (default /tmp/core2i), prints the numbers. */
const { chromium } = require('playwright'); const fs = require('fs');
const [vw, vh] = (process.argv[2] || '1280x720').split('x').map(Number), SECS = +(process.argv[3] || 150);
const OUT = (process.env.OUT || '/tmp/core2i') + '/' + vw + '/'; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: vw, height: vh } });
  const errs = { page: [], console: [], failed: [] };
  p.on('pageerror', e => errs.page.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.console.push(m.text()); }); p.on('requestfailed', r => errs.failed.push(r.url()));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/i/index.html');
  await p.waitForFunction(() => window.CORE2 && CORE2.ready, null, { timeout: 120000 });
  const t0 = Date.now(), el = () => (Date.now() - t0) / 1000; let shot = 0, fired = {};
  /* the script: AUTO 0-75 s, sizes at 20/26/32 s, MANUAL 75-110 s (tap full cards, prefer FINISH; tap gold runners), 2x 110-130 s, AUTO again */
  const plan = [[20, 'size', 0], [26, 'size', 2], [32, 'size', 1], [75, 'auto', false], [110, 'auto', true], [110, 'speed', 2], [130, 'speed', 1]]; let pi = 0;
  while (el() < SECS) {
    const t = el();
    while (pi < plan.length && t >= plan[pi][0]) { const [, k, v] = plan[pi++]; await p.evaluate(([k, v]) => CORE2[k](v), [k, v]); }
    const st = await p.evaluate(() => CORE2.state());
    if (!st.auto) { const rs = await p.evaluate(() => CORE2.runnerScreen()); if (rs) await p.evaluate(([x, y]) => CORE2.tapAt(x, y), rs);
      for (let i = 0; i < 4; i++) if (st.cards[i].charge >= 1) { await p.evaluate(i => CORE2.tap(i), i); break; } }
    if (t >= shot) { await p.screenshot({ path: OUT + 'f' + String(Math.round(shot * 10)).padStart(5, '0') + '.png' }); shot += t < 6 ? 0.42 : 2.5; }
    await p.waitForTimeout(t < 6 ? 60 : 200);
  }
  const log = await p.evaluate(() => CORE2.log()), st = await p.evaluate(() => CORE2.state()), sizes = await p.evaluate(() => CORE2.sizesUsed());
  fs.writeFileSync(OUT + 'log.json', JSON.stringify(log));
  const T = log.length ? log[log.length - 1].t : 0, kills = log.filter(e => e.e === 'kill').map(e => e.t), cards = log.filter(e => e.e === 'card');
  const gap = a => { let g = 0, prev = 0; a.forEach(x => { g = Math.max(g, x - prev); prev = x; }); return +Math.max(g, T - prev).toFixed(2); };
  const per = {}; cards.forEach(c => per[c.v] = (per[c.v] || 0) + 1);
  const spec = {}; log.filter(e => e.e === 'special').forEach(e => spec[e.v] = (spec[e.v] || 0) + 1);
  const first = e => { const x = log.find(q => q.e === e); return x ? x.t : null; };
  const res = { viewport: vw + 'x' + vh, wallSeconds: SECS, simSeconds: T, firstKill: first('kill'), firstCard: first('card'), bossIn: first('boss_in'), bossDead: first('boss_dead'), reward: first('reward'),
    kills: kills.length, killsPer10s: +(kills.length / T * 10).toFixed(2), longestNoKill: gap(kills), longestNoCard: gap(cards.map(c => c.t)), cards: per, hurts: log.filter(e => e.e === 'hurt').length,
    special: Object.values(spec).reduce((a, b) => a + b, 0), specialKinds: spec, waves: st.wave, sea: st.sea, coins: st.coins, sizesUsed: sizes, errors: errs, pageErr: st.errors };
  fs.writeFileSync(OUT + 'numbers.json', JSON.stringify(res, null, 1)); console.log(JSON.stringify(res, null, 1));
  await b.close();
})();

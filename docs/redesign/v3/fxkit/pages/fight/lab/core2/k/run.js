/* K BASELINE: the scripted 150 s run (brief 061/062). Run from "/home/user/Ny mappe":
     node docs/redesign/v3/fxkit/pages/fight/lab/core2/k/run.js 1280      (desktop run + first5.png, sizes.png, boss.png)
     node docs/redesign/v3/fxkit/pages/fight/lab/core2/k/run.js 844       (phone run 844 x 390 + phone.png)
   Writes run_<w>.json (log + metrics) beside this file. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = __dirname, W = +(process.argv[2] || 1280), H = W === 844 ? 390 : 720, DUR = +(process.argv[3] || 150);
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/k/index.html';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H } });
  const errs = { pageerror: [], console: [], requestfailed: [], http: [] };
  p.on('pageerror', e => errs.pageerror.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errs.console.push(m.text()); });
  p.on('requestfailed', r => errs.requestfailed.push(r.url()));
  p.on('response', r => { if (r.status() >= 400) errs.http.push(r.status() + ' ' + r.url()); });
  await p.goto(URL);
  await p.waitForFunction(() => window.CORE2 && window.CORE2.ready, null, { timeout: 20000 });
  const T = () => p.evaluate(() => CORE2.state().t);
  const until = async (s) => { const t = await T(); if (s > t) await p.waitForTimeout((s - t) * 1000); };
  const shots = {}; const snap = async (k) => { shots[k] = await p.screenshot(); };
  const desk = W === 1280;
  if (desk) { for (let i = 0; i < 12; i++) { await until(i * 5 / 11 + 0.02); await snap('f' + i); } }
  const script = [
    [14, async () => { if (desk) { await p.evaluate(() => CORE2.size(1)); await p.waitForTimeout(30); await snap('s1'); await p.evaluate(() => CORE2.size(2)); await p.waitForTimeout(30); await snap('s2'); await p.evaluate(() => CORE2.size(3)); await p.waitForTimeout(30); await snap('s3'); await p.evaluate(() => CORE2.size(2)); } }],
    [20, async () => p.evaluate(() => CORE2.size(1))],
    [30, async () => p.evaluate(() => CORE2.size(3))],
    [40, async () => p.evaluate(() => CORE2.size(2))],
    [70, async () => p.evaluate(() => CORE2.auto(false))],   // MANUAL from 70 s to 100 s: tap a full card when a foe shows FINISH, else after 1 s
    [100, async () => p.evaluate(() => CORE2.auto(true))],
  ];
  let si = 0, bossShot = false, phoneShot = false, lastTap = 0;
  while (true) {
    const st = await p.evaluate(() => CORE2.state()); if (st.t >= DUR) break;
    while (si < script.length && st.t >= script[si][0]) { await script[si][1](); si++; }
    if (!st.auto) { const fin = st.foes.some(f => f.finish) || (st.boss && st.boss.live && st.boss.hp < st.boss.max * 0.15); const i = st.cards.findIndex(c => c.charge >= 1);
      if (i >= 0 && (fin || st.t - lastTap > 2.5)) { await p.evaluate(i => CORE2.tap(i), i); lastTap = st.t; } }
    if (desk && !bossShot) { const lg = await p.evaluate(() => CORE2.log().filter(e => e.v === 'boss_tell')); if (lg.length && st.t > lg[0].t + 1.1) { await snap('boss'); bossShot = true; } }
    if (!desk && !phoneShot && st.t > 12.5) { const bn = await p.evaluate(() => CORE2.log().filter(e => e.e === 'card').pop()); if (bn && st.t - bn.t < 0.6 && st.t - bn.t > 0.25) { await snap('phone'); phoneShot = true; } }
    await p.waitForTimeout(100);
  }
  const log = await p.evaluate(() => CORE2.log()), fin = await p.evaluate(() => CORE2.state());
  // metrics
  const of = e => log.filter(x => x.e === e), first = e => (of(e)[0] || {}).t;
  const gap = (ts) => { let m = 0, prev = 0; ts.forEach(t => { m = Math.max(m, t - prev); prev = t; }); return Math.round(Math.max(m, DUR - prev) * 100) / 100; };
  const kills = of('kill').map(x => x.t), cards = of('card').map(x => x.t);
  const per10 = []; for (let s = 0; s < DUR; s += 10) per10.push(kills.filter(t => t >= s && t < s + 10).length);
  const byName = {}; of('card').forEach(x => byName[x.v] = (byName[x.v] || 0) + 1);
  const spec = {}; of('special').forEach(x => spec[x.v] = (spec[x.v] || 0) + 1);
  const m = { viewport: W + 'x' + H, firstKill: first('kill'), firstCard: first('card'), bossIn: of('boss_in').map(x => x.t), bossDead: of('boss_dead').map(x => x.t), rewards: of('reward').filter(x => !/^wave/.test(x.v)).map(x => x.t + ' ' + x.v),
    kills: kills.length, killsPer10s: per10, avgKillsPer10s: Math.round(kills.length / DUR * 100) / 10, longestNoKill: gap(kills), longestNoCard: gap(cards), cards: cards.length, cardsByName: byName, special: of('special').length, specialByKind: spec,
    hurt: of('hurt').length, hurtTotal: of('hurt').reduce((a, x) => a + x.v, 0), hits: of('hit').length, waves: of('wave').length, endState: { sea: fin.sea, wave: fin.wave, coins: fin.coins, hero: fin.hero }, errors: errs, engineErrors: fin.errors, peopleErrors: fin.peopleErrors };
  fs.writeFileSync(path.join(DIR, 'run_' + W + '.json'), JSON.stringify({ metrics: m, log: log }, null, 0));
  console.log(JSON.stringify(m, null, 1));
  // sheets
  const sheet = async (keys, cols, out, scale, labels) => {
    const imgs = keys.filter(k => shots[k]).map(k => 'data:image/png;base64,' + shots[k].toString('base64')); if (!imgs.length) return;
    const q = await b.newPage({ viewport: { width: 400, height: 300 } });
    const w = Math.round(W * scale), h = Math.round(H * scale), rows = Math.ceil(imgs.length / cols);
    await q.setViewportSize({ width: cols * (w + 6) + 6, height: rows * (h + 6) + 6 });
    await q.setContent('<body style="margin:0;background:#111;display:flex;flex-wrap:wrap;gap:6px;padding:6px;width:' + (cols * (w + 6)) + 'px">' + imgs.map(s => '<img src="' + s + '" style="width:' + w + 'px;height:' + h + 'px;image-rendering:pixelated">').join('') + '</body>');
    await q.waitForTimeout(200); await q.screenshot({ path: path.join(DIR, out) }); await q.close();
  };
  if (desk) { await sheet(Array.from({ length: 12 }, (_, i) => 'f' + i), 4, 'first5.png', 0.4); await sheet(['s1', 's2', 's3'], 3, 'sizes.png', 0.5); await sheet(['boss'], 1, 'boss.png', 1); }
  else await sheet(['phone'], 1, 'phone.png', 1);
  await b.close();
})();

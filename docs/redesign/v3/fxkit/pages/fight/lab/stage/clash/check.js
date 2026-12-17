/* Brief 038 check for the BOARDING CLASH. Run from the repo root:  node docs/redesign/v3/fxkit/pages/fight/lab/stage/clash/check.js [cold] [big] [clicks]
   cold:   844 x 390, cold start left alone for 92 s of REAL time: kills, kills/s, ships beaten by look, boss, drops, page errors, fps, words, smallest text.
   big:    the same at 1600 x 900 for 30 s (fps).
   clicks: real mouse clicks on every control (4 skills, book, a hanging drop, their ship = your cannon). Dead = no tap logged within 250 ms. */
const { chromium } = require('playwright');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/stage/clash/index.html';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const want = process.argv.slice(2), on = k => !want.length || want.includes(k);
  const b = await chromium.launch(), errs = [];
  async function fresh(w, h) {
    const p = await b.newPage({ viewport: { width: w || 844, height: h || 390 } });
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    await p.goto(URL); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 }); return p;
  }
  const st = p => p.evaluate(() => TOY.state());
  async function run(p, secs) {
    const t0 = Date.now(), fpsS = []; let lastF = (await st(p)).frames, lastT = t0;
    while (Date.now() - t0 < secs * 1000) { await sleep(5000); const s = await st(p), now = Date.now(); fpsS.push(Math.round((s.frames - lastF) / ((now - lastT) / 1000))); lastF = s.frames; lastT = now; }
    return { s: await st(p), fpsS, secs: (Date.now() - t0) / 1000 };
  }
  if (on('cold')) {
    const p = await fresh(); const { s, fpsS, secs } = await run(p, 92);
    const at = k => { const l = s.log.find(x => x.kind === k); return l ? (l.T / 1000).toFixed(1) + 's' : 'never'; };
    const k60 = s.log.filter(x => x.kind === 'kill' && x.T <= 60000).length, k30 = s.log.filter(x => x.kind === 'kill' && x.T <= 30000).length;
    const drops = {}; s.log.filter(x => x.kind === 'drop').forEach(x => { const [t, f] = String(x.n).split(':'); const nm = ['', 'uncommon', 'rare', 'epic', 'legendary', 'MYTHICAL'][+t] + (f ? '+' + f : ''); drops[nm] = (drops[nm] || 0) + 1; });
    const sunk = s.log.filter(x => x.kind === 'shipdown').map(x => x.n + '@' + (x.T / 1000).toFixed(1));
    console.log('COLD', JSON.stringify({ realSeconds: +secs.toFixed(1), gameT: s.T, kills: s.kills, killsPerSecFirst30s: +(k30 / 30).toFixed(2), killsBy60s: k60, coins: s.coins, shipsSunk: sunk, captains: s.log.filter(x => x.kind === 'captain').length, boss: at('boss'), bossWin: at('bosswin'), drops, book: s.book, wordsMax: s.wordsMax, minTextCssPx: s.minText, fps: fpsS, fpsMin: Math.min(...fpsS), engineErrors: await p.evaluate(() => TOY.errors()) }));
    await p.close();
  }
  if (on('big')) { const p = await fresh(1600, 900); const { s, fpsS } = await run(p, 30); console.log('BIG 1600x900', JSON.stringify({ kills: s.kills, fps: fpsS, fpsMin: Math.min(...fpsS), W: s.W, minTextCssPx: s.minText })); await p.close(); }
  if (on('clicks')) {
    const p = await fresh(); let dead = 0, total = 0; const res = {};
    async function click(name, key) {
      const tg = await p.evaluate(() => TOY.targets()); const k = key || name; if (!tg[k]) { res[name] = (res[name] || '') + ' [no target]'; return; }
      const L0 = (await st(p)).log.length; await p.mouse.click(tg[k][0], tg[k][1]); await sleep(250);
      const got = (await st(p)).log.slice(L0).filter(x => x.kind === 'tap'); total++;
      if (!got.length) { dead++; res[name] = (res[name] || '') + ' DEAD'; } else res[name] = (res[name] || '') + ' ' + got[0].n.split(':').slice(1).join(':');
    }
    for (let i = 0; i < 3; i++) { for (const n of ['style', 'weapon', 'fruit', 'ult', 'ship']) await click(n); await sleep(700); }
    const fired = {};
    for (let i = 0; i < 4; i++) { const n = ['style', 'weapon', 'fruit', 'ult'][i]; const tA = Date.now(); fired[n] = 'never ready';
      while (Date.now() - tA < 25000) { const s0 = await st(p); if (s0.ready[i] && s0.mode === 'farm') { const t = await p.evaluate(() => TOY.targets()); const L0 = s0.log.length, c0 = Date.now(); await p.mouse.click(t[n][0], t[n][1]); total++;
        let hit = null; while (Date.now() - c0 < 1500) { hit = (await st(p)).log.slice(L0).find(x => x.kind === 'skill'); if (hit) break; await sleep(20); }
        const tp = (await st(p)).log.slice(L0).find(x => x.kind === 'tap'); if (!tp) dead++; fired[n] = hit ? 'fired ' + hit.n + ' in ' + (Date.now() - c0) + 'ms' : 'tap=' + (tp && tp.n); break; } await sleep(15); } }
    console.log('FIRE ON READY', JSON.stringify(fired));
    await p.evaluate(() => TOY.test.drop(3, 0)); await sleep(150); const tg = await p.evaluate(() => TOY.targets()); const dk = Object.keys(tg).find(k => k.startsWith('drop:')); await click('drop', dk);
    for (let i = 0; i < 4; i++) { let s = await st(p); while (!(s.ship && /locked/.test(s.ship))) { await sleep(100); s = await st(p); } await click('ship'); await sleep(i & 1 ? 200 : 900); }
    await p.evaluate(() => TOY.test.flag()); await p.evaluate(() => TOY.test.beat()); let s = await st(p); while (s.mode !== 'boss') { await sleep(100); s = await st(p); }
    for (const n of ['style', 'weapon', 'fruit', 'ult', 'ship']) await click(n + '(boss)', n);
    s = await st(p);
    console.log('CLICKS dead', dead, 'of', total, JSON.stringify(res), 'cannon shots by tap', s.log.filter(x => x.kind === 'tap' && x.n === 'ship:fire').length, 'minTextCssPx', s.minText);
    await p.close();
  }
  console.log('PAGE ERRORS', errs.length, errs.slice(0, 5));
  await b.close();
})();

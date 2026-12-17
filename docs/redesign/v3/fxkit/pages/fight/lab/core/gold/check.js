/* Brief 032 check for the GOLD WINDOW toy. Run from the repo root:  node docs/redesign/v3/fxkit/pages/fight/lab/core/gold/check.js [cold] [sim] [clicks] [big]
   cold:   844 x 390, concept 1, a cold start left alone for 180 s of REAL time: page errors, fps (rAF frames / 5 s), words, smallest text.
   sim:    the same toy moved on by TOY.advance (paused, 16 ms steps) for 180 s of toy time, each concept x each hand:
           off (never taps), perfect (a robot taps the middle of every gold part), random (taps anywhere in the window), early.
           Kills, coins, drops by tier, lucky drops, upgrades, capped gold taps, windows by answer, how long auto waits.
   clicks: real mouse clicks on every control (3 concept plates, book, 4 icons, the scene) and real gold attempts in each concept.
   big:    1600 x 900 page errors and smallest text after 20 s. */
const { chromium } = require('playwright');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core/gold/index.html';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const want = process.argv.slice(2), on = k => !want.length || want.includes(k);
  const b = await chromium.launch(), errs = [];
  async function fresh(c, w, h) {
    const p = await b.newPage({ viewport: { width: w || 844, height: h || 390 } });
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    await p.goto(URL + '?c=' + (c || 1)); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 }); return p;
  }
  const st = p => p.evaluate(() => TOY.state());
  function sum(s, secs) {
    const tiers = [0, 0, 0, 0, 0, 0]; s.log.filter(x => x.kind === 'drop').forEach(x => tiers[+String(x.n).split(':')[0]]++);
    const nd = tiers.reduce((a, b) => a + b, 0), mean = nd ? tiers.reduce((a, n, t) => a + n * t, 0) / nd : 0;
    const wins = s.log.filter(x => x.kind === 'window').map(x => +x.n.split(':')[2]);
    return { killsPerMin: +(s.kills / secs * 60).toFixed(1), coins: s.coins, drops: tiers.slice(1).join('/'), meanTier: +mean.toFixed(2), lucky: s.cnt.doubles, upgrades: s.cnt.upgrades, capped: s.cnt.capped,
      gold: s.cnt.gold, early: s.cnt.early, late: s.cnt.late, auto: s.cnt.auto, windowsPerMin: +(wins.length / secs * 60).toFixed(1), msOpenMean: wins.length ? Math.round(wins.reduce((a, b) => a + b, 0) / wins.length) : 0,
      skills: s.log.filter(x => x.kind === 'skill').length, full: s.log.filter(x => x.kind === 'skill' && /full$/.test(x.n)).length };
  }
  if (on('cold')) {
    const p = await fresh(1); const t0 = Date.now(); const fpsS = []; let lastF = (await st(p)).frames, lastT = t0;
    while (Date.now() - t0 < 180000) { await sleep(5000); const s = await st(p), now = Date.now(); fpsS.push(Math.round((s.frames - lastF) / ((now - lastT) / 1000))); lastF = s.frames; lastT = now; }
    const s = await st(p), secs = (Date.now() - t0) / 1000;
    console.log('COLD 180s real, concept 1, untouched', JSON.stringify(Object.assign(sum(s, s.T / 1000), { realSeconds: +secs.toFixed(1), toyT: s.T, wordsMax: s.wordsMax, minTextCssPx: s.minText, fps: fpsS, fpsMin: Math.min(...fpsS), engineErrors: await p.evaluate(() => TOY.errors()) })));
    await p.close();
  }
  if (on('sim')) {
    for (const c of (process.env.SIMC || '1,2,3').split(',').map(Number)) for (const hand of ['off', 'perfect', 'random', 'early']) {
      const p = await fresh(c); await p.evaluate(h => { TOY.pause(true); TOY.test.mute(true); TOY.test.robot(h === 'off' ? null : h); }, hand);
      for (let i = 0; i < 36; i++) await p.evaluate(() => TOY.advance(5000));
      const s = await st(p); console.log('SIM c' + c, hand.padEnd(7), JSON.stringify(sum(s, s.T / 1000)), 'minText', s.minText, 'wordsMax', s.wordsMax);
      await p.close();
    }
  }
  if (on('clicks')) {
    let dead = 0, total = 0; const res = {};
    for (const c of [1, 2, 3]) {
      const p = await fresh(c);
      async function click(name, key) {
        const tg = await p.evaluate(() => TOY.targets()); const k = key || name; if (!tg[k]) { res[c + name] = (res[c + name] || '') + ' [no target]'; return null; }
        const L0 = (await st(p)).log.length; await p.mouse.click(tg[k][0], tg[k][1]); await sleep(120);
        const got = (await st(p)).log.slice(L0).filter(x => x.kind === 'tap'); total++;
        if (!got.length) { dead++; res[c + name] = (res[c + name] || '') + ' DEAD'; return null; } const r = got[0].n.split(':').slice(1).join(':'); res[c + name] = (res[c + name] || '') + ' ' + r; return r;
      }
      for (const n of ['c1', 'c2', 'c3']) await click(n); await click('c' + c);
      for (const n of ['book', 'style', 'weapon', 'fruit', 'ult']) await click(n);
      if (c !== 1) await click('scene');
      // real gold attempts: wait for an open window, wait for its gold part, click (icon in concept 1, the scene in 2 and 3)
      const tries = { gold: 0, early: 0, late: 0, other: 0 }, lat = [];
      for (let i = 0; i < 6; i++) {
        let s = await st(p), tA = Date.now(); while (!(s.win && s.win.gold) && Date.now() - tA < 30000) { await sleep(10); s = await st(p); }
        if (!s.win) { tries.other++; continue; }
        const key = c === 1 ? s.win.n : 'scene'; const t0 = Date.now(); const r = await click('gold' + s.win.n, key); lat.push(Date.now() - t0);
        if (r && r in tries) tries[r]++; else tries.other++;
      }
      // one early tap: click the moment a window opens
      let s = await st(p), tA = Date.now(); while (!(s.win && s.win.age < 300) && Date.now() - tA < 30000) { await sleep(10); s = await st(p); }
      if (s.win) await click('early' + s.win.n, c === 1 ? s.win.n : 'scene');
      s = await st(p);
      console.log('CLICKS concept', c, 'gold attempts', JSON.stringify(tries), 'click ms', JSON.stringify(lat), 'bank', s.bank, 'capped', s.cnt.capped, 'minText', s.minText);
      await p.close();
    }
    console.log('CLICKS dead', dead, 'of', total, JSON.stringify(res));
  }
  if (on('big')) {
    const p = await fresh(2, 1600, 900); await sleep(20000); const s = await st(p); console.log('BIG 1600x900 c2', JSON.stringify({ W: s.W, KD: s.KD, minText: s.minText, kills: s.kills })); await p.close();
  }
  console.log('PAGE ERRORS', errs.length, errs.slice(0, 5));
  await b.close();
})();

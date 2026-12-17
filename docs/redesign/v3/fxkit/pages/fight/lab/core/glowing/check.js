/* Brief 032 check for THE GLOWING ONE. Run from the repo root:  node docs/redesign/v3/fxkit/pages/fight/lab/core/glowing/check.js [sim] [cold] [every] [clicks]
   sim:    both modes, 180 s each by TOY.advance (same seeded run, no rendering cost): reveals per minute by minute, elites, hauls.
   cold:   844 x 390, HAUL mode left alone for 180 s of REAL time: page errors, fps per 5 s, elite gaps, hauls, reveals, words, smallest text.
   every:  844 x 390, EVERY KILL mode, 60 s real time: fps and errors (the busy mode).
   clicks: real mouse clicks on every control (4 skills, book, the switch both ways, a column drop, a haul bundle on stage and one waiting).
           Dead = no tap logged within 250 ms. */
const { chromium } = require('playwright');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core/glowing/index.html';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const want = process.argv.slice(2), on = k => !want.length || want.includes(k);
  const b = await chromium.launch(), errs = [];
  async function fresh(q, w, h) {
    const p = await b.newPage({ viewport: { width: w || 844, height: h || 390 } });
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    await p.goto(URL + (q || '')); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 }); return p;
  }
  const st = p => p.evaluate(() => TOY.state());
  function perMinute(log, mode) { const m = [0, 0, 0]; log.filter(x => x.kind === 'reveal' && x.n.startsWith(mode)).forEach(x => { const i = Math.floor(x.T / 60000); if (i < 3) m[i]++; }); return m; }
  function tiers(log, mode) { const t = [0, 0, 0, 0, 0, 0]; log.filter(x => x.kind === 'reveal' && x.n.startsWith(mode)).forEach(x => t[+x.n.split(':')[1]]++); return t; }
  function eliteGaps(log) { const e = log.filter(x => x.kind === 'elite').map(x => x.T), g = []; for (let i = 1; i < e.length; i++) g.push([+(e[i - 1] / 1000).toFixed(0), +((e[i] - e[i - 1]) / 1000).toFixed(1)]); return { first: e.length ? +(e[0] / 1000).toFixed(1) : null, n: e.length, gaps: g, floors: log.filter(x => x.kind === 'elite').map(x => x.n).join('') }; }
  if (on('sim')) {
    for (const mode of ['haul', 'every']) {
      const p = await fresh('?mode=' + mode); await p.evaluate(() => { TOY.pause(true); TOY.test.mute(true); });
      for (let i = 0; i < 18; i++) await p.evaluate(() => TOY.advance(10000));
      const s = await st(p);
      console.log('SIM', mode, JSON.stringify({ T: s.T, kills: s.kills, revealsPerMinute: perMinute(s.log, mode), byTier: tiers(s.log, mode), elites: eliteGaps(s.log), hauls: s.log.filter(x => x.kind === 'haul').map(x => (x.T / 1000).toFixed(0) + 's:' + x.n), bundles: s.log.filter(x => x.kind === 'bundle').map(x => x.n).join(' ') }));
      await p.close();
    }
  }
  if (on('cold')) {
    const p = await fresh(''); const t0 = Date.now(); let lastF = (await st(p)).frames, lastT = t0; const fps = [];
    while (Date.now() - t0 < 180000) { await sleep(5000); const s = await st(p), now = Date.now(); fps.push(Math.round((s.frames - lastF) / ((now - lastT) / 1000))); lastF = s.frames; lastT = now; }
    const s = await st(p);
    console.log('COLD', JSON.stringify({ realSec: ((Date.now() - t0) / 1000).toFixed(0), T: s.T, kills: s.kills, killsPerSec: +(s.kills / (s.T / 1000)).toFixed(2), revealsPerMinute: perMinute(s.log, 'haul'), byTier: tiers(s.log, 'haul'), perMin: s.perMin, elites: eliteGaps(s.log), hauls: s.log.filter(x => x.kind === 'haul').map(x => (x.T / 1000).toFixed(0) + 's:' + x.n), wordsMax: s.wordsMax, minTextCssPx: s.minText, fpsMin: Math.min(...fps), fps: fps.join(','), engineErrors: await p.evaluate(() => TOY.errors()) }));
    await p.close();
  }
  if (on('every')) {
    const p = await fresh('?mode=every'); const t0 = Date.now(); let lastF = (await st(p)).frames, lastT = t0; const fps = [];
    while (Date.now() - t0 < 60000) { await sleep(5000); const s = await st(p), now = Date.now(); fps.push(Math.round((s.frames - lastF) / ((now - lastT) / 1000))); lastF = s.frames; lastT = now; }
    const s = await st(p); console.log('EVERY', JSON.stringify({ T: s.T, kills: s.kills, reveals: s.reveals.every, perMin: s.perMin.every, byTier: tiers(s.log, 'every'), wordsMax: s.wordsMax, minTextCssPx: s.minText, fpsMin: Math.min(...fps), fps: fps.join(',') }));
    await p.close();
  }
  if (on('clicks')) {
    const p = await fresh(''); let dead = 0, total = 0; const res = {};
    async function click(name, key) {
      const tg = await p.evaluate(() => TOY.targets()); const k = key || name; if (!tg[k]) { res[name] = (res[name] || '') + ' [no target]'; return; }
      const L0 = (await st(p)).log.length; await p.mouse.click(tg[k][0], tg[k][1]); await sleep(250); total++;
      const got = (await st(p)).log.slice(L0).filter(x => x.kind === 'tap');
      if (!got.length) { dead++; res[name] = (res[name] || '') + ' DEAD'; } else res[name] = (res[name] || '') + ' ' + got[0].n.split(':').slice(1).join(':');
    }
    for (let i = 0; i < 3; i++) { for (const n of ['style', 'weapon', 'fruit', 'ult', 'book']) await click(n); await sleep(700); }
    await click('switch'); await sleep(1500);                                              // to EVERY KILL
    let s = await st(p), tries = 0; while (tries++ < 60) { const tg = await p.evaluate(() => TOY.targets()); const dk = Object.keys(tg).find(k => k.startsWith('drop:')); if (dk) { await click('column drop', dk); break; } await sleep(50); }
    await click('switch');                                                                 // back to HAUL
    await p.evaluate(() => { TOY.test.pile([[1, 1], [1, 2], [2, 2], [3, 4]]); TOY.test.haul(); });
    s = await st(p); while (!s.inHaul) { await sleep(100); s = await st(p); }
    await sleep(500); let tg = await p.evaluate(() => TOY.targets()); let ks = Object.keys(tg).filter(k => k.startsWith('drop:')); if (ks.length) await click('waiting bundle', ks[ks.length - 1]);
    for (let i = 0; i < 80; i++) { const on = await p.evaluate(() => { const T = TOY.state().T; const d = TOY.test.drops().find(d => d.haul && T - d.T0 > d.cs + 30 && T - d.T0 < d.tOpen - 150); return d ? 'drop:' + d.id : null; }); if (on) { await click('bundle on stage', on); break; } await sleep(40); }
    for (const n of ['style', 'ult']) await click(n + '(haul)', n);
    s = await st(p); while (s.inHaul) { await sleep(200); s = await st(p); }
    console.log('CLICKS dead', dead, 'of', total, JSON.stringify(res), 'hauls', s.hauls, 'reveals', JSON.stringify(s.reveals), 'mode', s.glow);
    await p.close();
  }
  console.log('PAGE ERRORS', errs.length, errs.slice(0, 5));
  await b.close();
})();

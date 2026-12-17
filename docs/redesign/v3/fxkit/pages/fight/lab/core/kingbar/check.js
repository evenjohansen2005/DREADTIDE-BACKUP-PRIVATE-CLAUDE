/* Brief 032 check for the KING BAR toy. Run from the repo root:  node docs/redesign/v3/fxkit/pages/fight/lab/core/kingbar/check.js [cold] [clicks]
   cold:   844 x 390, a cold start left alone for 180 s of REAL time: kills, bar fills (when, who tipped it), raids, crew strikes, page errors,
           fps (rAF frames / seconds, 5 s windows), most words on screen in one frame, smallest text in CSS px, tap target sizes.
   clicks: real mouse clicks on every control (4 skills, the three switches, the HORN, the Sea King during the raid, skills during the raid,
           the treasure). Dead = no tap logged within 250 ms. */
const { chromium } = require('playwright');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core/kingbar/index.html';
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
  if (on('cold')) {
    const p = await fresh(); const t0 = Date.now(); let lastF = (await st(p)).frames, lastT = t0; const fps = [];
    while (Date.now() - t0 < 180000) { await sleep(5000); const s = await st(p), now = Date.now(); fps.push(Math.round((s.frames - lastF) / ((now - lastT) / 1000))); lastF = s.frames; lastT = now; }
    const s = await st(p), secs = (Date.now() - t0) / 1000, ev = k => s.log.filter(x => x.kind === k).map(x => (x.T / 1000).toFixed(1) + 's' + (x.n !== undefined ? ':' + x.n : ''));
    const tg = await p.evaluate(() => TOY.targets());
    console.log('COLD', JSON.stringify({ realSeconds: +secs.toFixed(1), gameT: s.T, kills: s.kills, killsPerSec: +(s.log.filter(x => x.kind === 'kill' && x.T < 60000).length / 60).toFixed(2), barfull: ev('barfull'), raids: ev('raid'), named: ev('named'), crewCuts: ev('crewcut').length, raidWin: ev('raidwin'), paid: ev('paid'), flares: ev('flare').length, coins: s.coins, wordsMax: s.wordsMax, wordsMaxList: s.wordsMaxList, minTextCssPx: s.minText, tapSizesCssPx: tg.tapSize, fps, fpsMin: Math.min(...fps), engineErrors: await p.evaluate(() => TOY.errors()) }));
    await p.close();
  }
  if (on('clicks')) {
    const p = await fresh(); let dead = 0, total = 0; const res = {};
    async function click(name, key) {
      const tg = await p.evaluate(() => TOY.targets()); const k = key || name; if (!tg[k]) { res[name] = (res[name] || '') + ' [no target]'; return; }
      const L0 = (await st(p)).log.length; await p.mouse.click(tg[k][0], tg[k][1]); await sleep(250);
      const got = (await st(p)).log.slice(L0).filter(x => x.kind === 'tap'); total++;
      if (!got.length) { dead++; res[name] = (res[name] || '') + ' DEAD'; } else res[name] = (res[name] || '') + ' ' + got[0].n.split(':').slice(1).join(':');
    }
    for (let i = 0; i < 2; i++) { for (const n of ['style', 'weapon', 'fruit', 'ult', 'v1', 'v2', 'v3']) await click(n); await sleep(500); }
    await click('v1');
    await click('horn'); let s = await st(p);
    while (!(s.raid && s.raid.fight)) { await click('horn(raid)', 'horn'); await sleep(300); s = await st(p); }
    const tS = Date.now(); while (Date.now() - tS < 4000 && !(await st(p)).raid.dead) await click('king', 'raid');
    await click('ult(raid)', 'ult'); await click('style(raid)', 'style');
    s = await st(p); while (s.raid && !s.raid.dead) { await click('king', 'raid'); s = await st(p); }
    while ((s = await st(p)).raid && !s.raid.chest) { await click('treasure', 'raid'); }
    s = await st(p);
    console.log('CLICKS dead', dead, 'of', total, JSON.stringify(res), 'raid', JSON.stringify(s.log.filter(x => /raid|named|crewcut|paid|horn/.test(x.kind)).map(x => x.kind + '@' + (x.T / 1000).toFixed(1) + (x.n !== undefined ? ':' + x.n : ''))));
    await p.close();
  }
  if (on('big')) {   // 1600 x 900: smallest text and fps over 20 s with a forced raid
    const p = await fresh(1600, 900); await p.evaluate(() => TOY.test.raid(2)); const f0 = (await st(p)).frames, t0 = Date.now(); await sleep(20000); const s = await st(p);
    console.log('BIG', JSON.stringify({ fps: Math.round((s.frames - f0) / ((Date.now() - t0) / 1000)), minTextCssPx: s.minText, wordsMax: s.wordsMax, tap: (await p.evaluate(() => TOY.targets())).tapSize }));
    await p.close();
  }
  console.log('PAGE ERRORS', errs.length, errs.slice(0, 5));
  await b.close();
})();

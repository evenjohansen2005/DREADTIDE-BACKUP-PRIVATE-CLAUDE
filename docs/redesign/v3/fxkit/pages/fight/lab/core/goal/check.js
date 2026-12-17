/* Brief 046 check for THE GOAL. Run from the repo root:  node docs/redesign/v3/fxkit/pages/fight/lab/core/goal/check.js [cold] [clicks] [big]
   cold:   844 x 390 (switcher bar hidden, ?bare=1), left alone for 92 s of REAL time: ships sunk and when, boss, page errors,
           fps per 5 s, most words in one frame, smallest text in CSS px.
   clicks: 844 x 390 WITH the switcher bar: real mouse clicks on the four goal buttons (each twice), the motion switch (x2), each skill
           x3, each skill the moment it turns ready (must fire), a hanging drop, the roll chest x4. Dead = no response within 250 ms.
   big:    1600 x 900, 30 s: fps and smallest text. */
const { chromium } = require('playwright');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core/goal/index.html';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const want = process.argv.slice(2), on = k => !want.length || want.includes(k);
  const b = await chromium.launch(), errs = [];
  async function page(w, h, q) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    await p.goto(URL + q); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 }); return p;
  }
  const st = p => p.evaluate(() => TOY.state());
  if (on('cold')) {
    const p = await page(844, 390, '?bare=1&motion=on&g=1'); const t0 = Date.now(); let lf = (await st(p)).frames, lt = t0; const fps = [];
    while (Date.now() - t0 < 92000) { await sleep(5000); const s = await st(p), now = Date.now(); fps.push(Math.round((s.frames - lf) / ((now - lt) / 1000))); lf = s.frames; lt = now; }
    const s = await st(p), at = k => { const l = s.log.find(x => x.kind === k); return l ? (l.T / 1000).toFixed(1) + 's' : 'never'; };
    console.log('COLD', JSON.stringify({ realSeconds: ((Date.now() - t0) / 1000).toFixed(1), gameT: s.T, kills: s.kills, sunk: s.sunk, sinks: s.log.filter(x => x.kind === 'sink').map(x => (x.T / 1000).toFixed(1)), roll: at('roll'), vs: at('vs'), bossWin: at('bosswin'), done: at('done'), raid: at('raid'), mode: s.mode, taught: s.taught, wordsMax: s.wordsMax, minTextCssPx: s.minText, fps, fpsMin: Math.min(...fps), engineErrors: await p.evaluate(() => TOY.errors()) }));
    await p.close();
  }
  if (on('clicks')) {
    const p = await page(844, 390, '?motion=on&g=1'); let dead = 0, total = 0; const res = {};
    async function dom(sel, check) { const box = await (await p.$(sel)).boundingBox(); const before = await check(); await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await sleep(250); const after = await check(); total++; if (before === after) dead++; return after; }
    for (const g of [2, 3, 4, 1, 3, 2, 4, 1]) res['goal' + g] = (res['goal' + g] || '') + ' ' + await dom(`#bar button[data-g="${g}"]`, () => p.evaluate(() => TOY.goal()));
    for (let i = 0; i < 2; i++) res.motion = (res.motion || '') + ' ' + await dom('#still', () => p.evaluate(() => TOY.motion()));
    async function click(name, key) {
      const tg = await p.evaluate(() => TOY.targets()); const k = key || name; if (!tg[k]) { res[name] = (res[name] || '') + ' [no target]'; return; }
      const L0 = (await st(p)).log.length; await p.mouse.click(tg[k][0], tg[k][1]); await sleep(250);
      const got = (await st(p)).log.slice(L0).filter(x => x.kind === 'tap'); total++;
      if (!got.length) { dead++; res[name] = (res[name] || '') + ' DEAD'; } else res[name] = (res[name] || '') + ' ' + got[0].n.split(':').slice(1).join(':');
    }
    for (let i = 0; i < 3; i++) { for (const n of ['style', 'weapon', 'fruit', 'ult']) await click(n); await sleep(700); }
    const fired = {};
    for (let i = 0; i < 4; i++) { const n = ['style', 'weapon', 'fruit', 'ult'][i]; const tA = Date.now(); fired[n] = 'never ready';
      while (Date.now() - tA < 25000) { const s0 = await st(p); if (s0.ready[i] && s0.mode === 'farm') { const t = await p.evaluate(() => TOY.targets()); const L0 = s0.log.length, c0 = Date.now(); await p.mouse.click(t[n][0], t[n][1]); total++;
        let hit = null; while (Date.now() - c0 < 1500) { hit = (await st(p)).log.slice(L0).find(x => x.kind === 'skill'); if (hit) break; await sleep(20); }
        const tp = (await st(p)).log.slice(L0).find(x => x.kind === 'tap'); if (!tp) dead++; fired[n] = hit ? 'fired ' + hit.n + ' in ' + (Date.now() - c0) + 'ms' : 'tap=' + (tp && tp.n); break; } await sleep(15); } }
    console.log('FIRE ON READY', JSON.stringify(fired));
    await p.evaluate(() => TOY.test.drop(3, 0)); await sleep(150); const tg = await p.evaluate(() => TOY.targets()); const dk = Object.keys(tg).find(k => k.startsWith('drop:')); await click('drop', dk);
    await p.evaluate(() => TOY.test.roll()); let s = await st(p); const tw = Date.now(); while (s.mode !== 'roll' && Date.now() - tw < 20000) { await sleep(100); s = await st(p); }
    for (let i = 0; i < 4; i++) { await click('chest'); await sleep(100); }
    s = await st(p);
    console.log('CLICKS dead', dead, 'of', total, JSON.stringify(res), 'minTextCssPx', s.minText);
    await p.close();
  }
  if (on('big')) {
    const p = await page(1600, 900, '?bare=1&motion=on&g=2'); const fps = []; let lf = (await st(p)).frames, lt = Date.now();
    for (let i = 0; i < 6; i++) { await sleep(5000); const s = await st(p), now = Date.now(); fps.push(Math.round((s.frames - lf) / ((now - lt) / 1000))); lf = s.frames; lt = now; }
    const s = await st(p); console.log('BIG 1600x900', JSON.stringify({ fps, sunk: s.sunk, minTextCssPx: s.minText })); await p.close();
  }
  console.log('PAGE ERRORS', errs.length, errs.slice(0, 5));
  await b.close();
})();

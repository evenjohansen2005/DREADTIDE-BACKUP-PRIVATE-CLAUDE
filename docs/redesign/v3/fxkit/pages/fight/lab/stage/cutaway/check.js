/* Brief 038 check for THE CUTAWAY SHIP. Run from the repo root:  node docs/redesign/v3/fxkit/pages/fight/lab/stage/cutaway/check.js [cold] [big] [clicks]
   cold:   844 x 390, a cold start left alone for 92 s of REAL time: kills, drops, roll, boss, brig, raid, hold, page errors, fps per 5 s, words, smallest text.
   big:    1600 x 900 for 30 s real time, the camera moved through all three views (fps per 5 s in each).
   clicks: real mouse clicks on every control (4 skills, 3 view buttons, a hanging drop, the roll chest, the Sea King, the raid chest). Dead = no tap logged within 250 ms. */
const { chromium } = require('playwright');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/stage/cutaway/index.html';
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
  async function fpsFor(p, secs) { const out = []; let s0 = await st(p), t0 = Date.now(); for (let i = 0; i < secs / 5; i++) { await sleep(5000); const s = await st(p), now = Date.now(); out.push(Math.round((s.frames - s0.frames) / ((now - t0) / 1000))); s0 = s; t0 = now; } return out; }
  if (on('cold')) {
    const p = await fresh(); const t0 = Date.now(); const fps = await fpsFor(p, 90); await sleep(2000);
    const s = await st(p), secs = (Date.now() - t0) / 1000, at = k => { const l = s.log.find(x => x.kind === k); return l ? (l.T / 1000).toFixed(1) + 's' : 'never'; };
    const drops = {}; s.log.filter(x => x.kind === 'drop').forEach(x => { const [t, f] = String(x.n).split(':'); const nm = ['', 'uncommon', 'rare', 'epic', 'legendary', 'MYTHICAL'][+t] + (f ? '+' + f : ''); drops[nm] = (drops[nm] || 0) + 1; });
    console.log('COLD', JSON.stringify({ realSeconds: +secs.toFixed(1), kills: s.kills, killsPerSecFirst38s: +(s.log.filter(x => x.kind === 'kill' && x.T <= 38000).length / 38).toFixed(2), coins: s.coins, pile: s.pile, holdItems: s.hold, drops, roll: at('roll'), vs: at('vs'), bossWin: at('bosswin'), brig: at('brig'), raid: at('raid'), autoView: (s.log.find(x => x.kind === 'view') || {}).n, crewCuts: s.log.filter(x => x.kind === 'crewcut').length, raidWin: at('raidwin'), raidChest: at('raidchest'), raidDone: at('raiddone'), viewNow: s.view, wordsMax: s.wordsMax, minTextCssPx: s.minText, fps, fpsMin: Math.min(...fps), engineErrors: await p.evaluate(() => TOY.errors()) }));
    await p.close();
  }
  if (on('big')) {
    const p = await fresh(1600, 900), res = {};
    await sleep(4000); for (const v of ['sea', 'ship', 'deck']) { await p.evaluate(v => TOY.view(v), v); await sleep(800); res[v] = await fpsFor(p, 10); }
    await p.evaluate(() => TOY.test.jump(78500 - TOY.state().T)); await sleep(3000); res.raidSea = await fpsFor(p, 10);
    console.log('BIG 1600x900 fps', JSON.stringify(res), 'minText', (await st(p)).minText);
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
    for (const v of ['view:deck', 'view:sea', 'view:ship', 'view:deck']) { await click(v); await sleep(900); }
    for (let i = 0; i < 3; i++) { for (const n of ['style', 'weapon', 'fruit', 'ult']) await click(n); await sleep(600); }
    await click('view:ship'); await sleep(900);
    for (const n of ['style', 'weapon', 'fruit', 'ult']) await click(n + '(ship)', n);
    const fired = {};
    for (let i = 0; i < 4; i++) { const n = ['style', 'weapon', 'fruit', 'ult'][i]; const tA = Date.now(); fired[n] = 'never ready';
      while (Date.now() - tA < 25000) { const s0 = await st(p); if (s0.ready[i] && s0.mode === 'farm') { const t = await p.evaluate(() => TOY.targets()); const L0 = s0.log.length, c0 = Date.now(); await p.mouse.click(t[n][0], t[n][1]); total++;
        let hit = null; while (Date.now() - c0 < 700) { hit = (await st(p)).log.slice(L0).find(x => x.kind === 'skill'); if (hit) break; await sleep(20); }
        const tp = (await st(p)).log.slice(L0).find(x => x.kind === 'tap'); if (!tp) dead++; fired[n] = hit ? 'fired ' + hit.n + ' in ' + (Date.now() - c0) + 'ms' : 'tap=' + (tp && tp.n); break; } await sleep(15); } }
    console.log('FIRE ON READY (ship view)', JSON.stringify(fired));
    await p.evaluate(() => TOY.test.drop(3, 0)); await sleep(150); let tg = await p.evaluate(() => TOY.targets()); let dk = Object.keys(tg).find(k => k.startsWith('drop:')); await click('drop(ship)', dk);
    await click('view:deck'); await sleep(900);
    await p.evaluate(() => TOY.test.drop(2, 0)); await sleep(150); tg = await p.evaluate(() => TOY.targets()); dk = Object.keys(tg).find(k => k.startsWith('drop:')); await click('drop(deck)', dk);
    await p.evaluate(() => TOY.test.roll()); let s = await st(p); while (s.mode !== 'roll') { await sleep(100); s = await st(p); }
    for (let i = 0; i < 4; i++) { await click('chest'); await sleep(100); }
    for (const n of ['style', 'ult']) await click(n + '(roll)', n);
    s = await st(p); while (s.mode !== 'farm') { await sleep(100); s = await st(p); }
    await p.evaluate(() => TOY.test.raid()); s = await st(p); while (!(s.raid && s.raid.fight)) { await sleep(100); s = await st(p); }
    await click('view:ship(raid)', 'view:ship'); await sleep(900); await click('view:sea(raid)', 'view:sea'); await sleep(900);
    const tStart = Date.now(); while (Date.now() - tStart < 4000 && (await st(p)).raid && !(await st(p)).raid.dead) await click('raid');
    await click('ult(raid)', 'ult');
    s = await st(p); while (s.raid && !(s.raid.dead)) { await click('raid'); s = await st(p); }
    while ((s = await st(p)).raid && s.log.filter(x => x.kind === 'raidchest').length === 0) { const t2 = await p.evaluate(() => TOY.targets()); if (t2.raid) { await click('raidchest', 'raid'); } else await sleep(100); }
    s = await st(p); while (s.raid) { await sleep(200); s = await st(p); }
    console.log('CLICKS dead', dead, 'of', total, JSON.stringify(res), 'raidTaps', s.log.filter(x => x.kind === 'tap' && /^raid/.test(x.n)).length, 'crewCuts', s.log.filter(x => x.kind === 'crewcut').length, 'view after raid', s.view, 'minTextCssPx', s.minText);
    await p.close();
  }
  console.log('PAGE ERRORS', errs.length, errs.slice(0, 5));
  await b.close();
})();

/* Brief 054 GATE for FIGHT v4 (the playable voyage). Run from the repo root:  node docs/redesign/v3/fxkit/pages/fight/lab/v4/check.js [cold] [clicks] [maw] [secs=180]
   cold:   844 x 390 AND 1600 x 900, a cold start left alone for N s of REAL time each: the opening's times, kills, ships, every buy (room+level @ s), the most coins
           held with nothing affordable, the finale (pull-back, rise, fight, attacks, dead, chest, voyage 2), page errors, fps per 5 s, words, smallest text.
   clicks: at both sizes, real mouse clicks: the barrel, the four skills, HIRE, its price plate, VIEW (not on the phone: no DECK view there), and EVERY room
           (tapped in the SHIP view, each must be logged as a tap of that room); then "fire on ready" for each skill. Each tap must be logged within 250 ms.
   maw:    at both sizes: run fast (speed 6) to the Sea King, then a real click on the scene while the lure swings: it must be logged as a dodge. */
const { chromium } = require('playwright');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/v4/index.html';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const args = process.argv.slice(2), want = args.filter(a => !a.includes('=')), on = k => !want.length || want.includes(k);
  const SECS = +((args.find(a => a.startsWith('secs=')) || 'secs=300').split('=')[1]);
  const b = await chromium.launch(), errs = [];
  async function fresh(w, h) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => errs.push(w + 'x' + h + ' ' + String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    await p.goto(URL); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 }); return p;
  }
  const st = p => p.evaluate(() => TOY.state());
  async function fpsFor(p, secs) { const out = [], coinsMax = { v: 0, at: 0 }; let s0 = await st(p), t0 = Date.now(); for (let i = 0; i < secs / 5; i++) { await sleep(5000); const s = await st(p), now = Date.now(); out.push(Math.round((s.frames - s0.frames) / ((now - t0) / 1000))); s0 = s; t0 = now; } return out; }
  if (on('cold')) for (const [w, h] of [[844, 390], [1600, 900]]) {
    const p = await fresh(w, h); const t0 = Date.now(); const fps = await fpsFor(p, SECS);
    const s = await st(p), at = (k, n) => { const l = s.log.find(x => x.kind === k && (n === undefined || x.n === n)); return l ? +(l.T / 1000).toFixed(1) : null; }, cnt = k => s.log.filter(x => x.kind === k).length;
    console.log('COLD ' + w + 'x' + h, JSON.stringify({ realSeconds: +((Date.now() - t0) / 1000).toFixed(1), gameT: +(s.T / 1000).toFixed(1), boot: { mawBakeMs: s.mawBakeMs },
      opening: { barrel: at('barrel'), legendary: at('legendary'), fruitLand: at('fruitLand'), fruitFired: at('skill'), firstKill: at('kill'), openDone: at('openDone') },
      kills: s.kills, killsPerSec: +(s.kills / (s.T / 1000)).toFixed(2), shipsBeaten: s.ships, flagship: at('flagship'),
      sea2: at('voyage'), deep: s.log.filter(x => x.kind === 'maw' && x.n === 'rise').map(x => +(x.T / 1000).toFixed(1)), chest: s.log.filter(x => x.kind === 'chest' || x.kind === 'swap' || x.kind === 'stronger').map(x => x.n + '@' + (x.T / 1000).toFixed(1)), finale: { pullback: at('finale'), rise: at('maw', 'rise'), fight: at('maw', 'fight'), attacks: cnt('mawatk'), hits: s.log.filter(x => x.kind === 'mawhit').map(x => x.n), dead: at('maw', 'dead'), chestInHold: at('chest', 'hold'), voyage2: at('voyage') },
      voyage: s.voyage, buys: s.log.filter(x => x.kind === 'job').map(x => x.n + '@' + (x.T / 1000).toFixed(1)), lv: s.lv, coins: s.coins,
      bounties: cnt('bounty'), heals: cnt('heal'), gunShots: cnt('gun'), heroIdleMaxMs: s.heroIdleMax, readyShare: s.readyShare, skillsAuto: s.log.filter(x => x.kind === 'skill').length, wordsMax: s.wordsMax, minTextCssPx: s.minText, fps, fpsMin: Math.min(...fps), engineErrors: await p.evaluate(() => TOY.errors()) }));
    await p.close();
  }
  if (on('clicks')) for (const [w, h] of [[844, 390], [1600, 900]]) {
    const p = await fresh(w, h); let dead = 0, total = 0; const res = [];
    async function click(name) {
      const tg = await p.evaluate(() => TOY.targets()); if (!tg[name]) { res.push(name + ':[no target]'); return; }
      const L0 = (await st(p)).log.length; await p.mouse.click(tg[name][0], tg[name][1]); await sleep(250);
      const got = (await st(p)).log.slice(L0).filter(x => x.kind === 'tap'); total++;
      if (!got.length) { dead++; res.push(name + ':DEAD'); } else res.push(name + '=' + got[0].n);
      if (/^room:/.test(name) && !(got[0] && got[0].n.indexOf(name + ':') === 0)) { dead++; res.push(name + ':WRONG ROOM'); }   // the logged tap must be THIS room (the point is the room's sign or a point inside its rectangle that target() confirms)
    }
    await sleep(600); await click('barrel');
    for (let i = 0; i < 80; i++) { const s0 = await st(p); if (s0.ready[2]) break; await sleep(100); } await click('fruit');
    for (let i = 0; i < 5 && w > 1000; i++) { await click('cam'); await sleep(500); }
    for (let i = 0; i < 120; i++) { const s0 = await st(p); if (s0.coins >= 22) break; await sleep(250); }
    await click('buy'); await click('plate');
    for (let i = 0; i < 2; i++) { for (const n of ['style', 'weapon', 'fruit', 'ult']) await click(n); await sleep(400); }
    for (const rm of ['bunks', 'galley', 'brig', 'guns', 'hold']) { for (let k = 0; k < 60; k++) { const v = await st(p); if (v.view === 'ship') break; await sleep(150); } await click('room:' + rm); }
    const fired = {};
    for (let i = 0; i < 4; i++) { const n = ['style', 'weapon', 'fruit', 'ult'][i]; const tA = Date.now(); fired[n] = 'never ready';
      while (Date.now() - tA < 25000) { const s0 = await st(p); if (s0.ready[i]) { const t = await p.evaluate(() => TOY.targets()); const L0 = s0.log.length, c0 = Date.now(); await p.mouse.click(t[n][0], t[n][1]); total++;
        let hit = null; while (Date.now() - c0 < 1500) { hit = (await st(p)).log.slice(L0).find(x => x.kind === 'skill'); if (hit) break; await sleep(20); }
        const tp = (await st(p)).log.slice(L0).find(x => x.kind === 'tap'); if (!tp) dead++; fired[n] = hit ? 'fired ' + hit.n + ' in ' + (Date.now() - c0) + 'ms' : 'tap=' + (tp && tp.n); break; } await sleep(15); } }
    const s = await st(p);
    console.log('CLICKS ' + w + 'x' + h + ' dead', dead, 'of', total, JSON.stringify(res));
    console.log('  fire on ready', JSON.stringify(fired), 'sizes', JSON.stringify(await p.evaluate(() => TOY.sizes())), 'minText', s.minText);
    await p.close();
  }
  if (on('share')) for (const [w, h] of [[844, 390]]) {   // round 3: a player who taps one READY skill every 3 s for 120 s (and opens the barrel): how much of the time is a skill ready?
    const p = await fresh(w, h); let taps = 0; const t0 = Date.now();
    while (Date.now() - t0 < 120000) { await sleep(3000); const s0 = await st(p), tg = await p.evaluate(() => TOY.targets()); if (tg.barrel) { await p.mouse.click(tg.barrel[0], tg.barrel[1]); continue; }
      const i = s0.ready.findIndex(x => x); if (i >= 0) { const n = ['style', 'weapon', 'fruit', 'ult'][i]; await p.mouse.click(tg[n][0], tg[n][1]); taps++; } }
    const s = await st(p); console.log('SHARE ' + w + 'x' + h, JSON.stringify({ readyShare: s.readyShare, taps, skillsFired: s.log.filter(x => x.kind === 'skill').length, refused: s.log.filter(x => x.kind === 'tap' && /:deny$/.test(x.n)).length, kills: s.kills, ships: s.ships }));
    await p.close();
  }
  if (on('swap')) for (const [w, h] of [[844, 390], [1600, 900]]) {   // brief 057: run fast to the chest on the deck, then REAL clicks: the chest, a skill button in the choice (swap), the summary plate, the coin counter
    const p = await fresh(w, h); await p.evaluate(() => TOY.speed(6)); let s = await st(p), n = 0;
    while (!(s.chest === 'fly' || s.chest === 'deck') && n++ < 900) { await sleep(100); s = await st(p); }   // round 8: tap the chest while it is still flying: it must be remembered
    await p.evaluate(() => TOY.speed(1)); const res = []; let dead = 0;
    async function clickT(name) { const tg = await p.evaluate(() => TOY.targets()); if (!tg[name]) { res.push(name + ':[no target]'); dead++; return; } const L0 = (await st(p)).log.length; await p.mouse.click(tg[name][0], tg[name][1]); await sleep(250); const got = (await st(p)).log.slice(L0).filter(x => x.kind === 'tap'); if (!got.length) { dead++; res.push(name + ':DEAD'); } else res.push(name + '=' + got[0].n); }
    await clickT('chest'); for (let i = 0; i < 120; i++) { s = await st(p); if (s.choice) break; await sleep(100); }
    await clickT('weapon');   // round 8: an impatient tap in the plate's first second must be ignored (logged 'early')
    await sleep(1100);
    const live = await p.evaluate(() => { const t = TOY.targets(), o = {}; ['style', 'weapon', 'fruit', 'ult', 'keep'].forEach(n => { o[n] = t[n] ? TOY.test.targetAt(t[n][0], t[n][1]) : 'NO TARGET'; }); return o; }); res.push('choice targets ' + JSON.stringify(live)); if (Object.keys(live).some(n => live[n] !== n)) dead++;   // every swap button (and KEEP MINE) answers in the choice
    await clickT('weapon'); await clickT('confirm'); for (let i = 0; i < 40; i++) { s = await st(p); if (s.stronger) break; await sleep(100); }   // select, then CONFIRM
    await clickT('sail'); await sleep(600); await clickT('counter'); await clickT('goal');
    s = await st(p); console.log('SWAP ' + w + 'x' + h, 'dead', dead, JSON.stringify(res), JSON.stringify({ slots: s.slots, sea: s.sea, voyage: s.voyage, log: s.log.filter(x => /swap|roll|chest|voyage/.test(x.kind)).map(x => x.kind + ':' + x.n) }));
    await p.evaluate(() => TOY.speed(4)); n = 0; while (n++ < 300) { await sleep(100); s = await st(p); if (s.log.some(x => x.kind === 'skill' && /=snuff|=skyfire/.test(x.n))) break; const t = await p.evaluate(() => TOY.targets()); if (t.weapon && s.ready[1]) await p.mouse.click(t.weapon[0], t.weapon[1]); }
    console.log('  new skill fired in voyage 2:', JSON.stringify(s.log.filter(x => x.kind === 'skill' && /=/.test(x.n)).slice(0, 3).map(x => x.n)));
    await p.close();
  }
  if (on('maw')) for (const [w, h] of [[844, 390], [1600, 900]]) {
    const p = await fresh(w, h); await p.evaluate(() => TOY.speed(6)); let s = await st(p), n = 0;
    while (!(s.maw && s.maw.atk) && n++ < 400) { await sleep(100); s = await st(p); }
    await p.evaluate(() => TOY.speed(1)); const tg = await p.evaluate(() => TOY.targets()); const L0 = s.log.length;
    if (tg.dodge) await p.mouse.click(tg.dodge[0], tg.dodge[1]); await sleep(2600);
    const s2 = await st(p), lg = s2.log.slice(L0).filter(x => /tap|dodge|mawhit/.test(x.kind)).map(x => x.kind + ':' + x.n);
    await p.evaluate(() => TOY.speed(6)); let s3 = await st(p); n = 0; while (s3.voyage < 2 && n++ < 400) { await sleep(100); s3 = await st(p); }
    console.log('MAW ' + w + 'x' + h, JSON.stringify({ target: !!tg.dodge, log: lg, voyage: s3.voyage, coins: s3.coins }));
    await p.close();
  }
  console.log('PAGE ERRORS', errs.length, errs.slice(0, 5));
  if (errs.length) { console.log('FAIL: page errors (any pageerror fails the gate)'); process.exitCode = 1; }
  await b.close();
})();

/* Brief 032 check for SECOND FIVE. Run from the repo root:  node docs/redesign/v3/fxkit/pages/fight/lab/core/second5/check.js [cold] [clicks] [big]
   cold:   844 x 390, cold start left alone for 180 s of REAL time: the beat times of the first minute, kills, hauls (glow > truth per bundle),
           elite gaps, words in the first minute (distinct), most words in one frame, smallest text (CSS px), fps per 5 s, page/engine errors.
   clicks: real mouse clicks on every control: barrel before it glows (deny), with the hand (open), while opening; the fruit with the hand
           (surrounded), a haul orb, the bag, the fruit in the farm, the used barrel, the King raid (forced with TOY.test.raid) taps and chest. Dead = no tap logged within 250 ms.
           Waits run the toy at speed 4; every click is made at speed 1.
   big:    1600 x 900 at 0:52 (strips/big.png) and its smallest text. */
const { chromium } = require('playwright'); const path = require('path');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core/second5/index.html';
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
    const p = await fresh(); const t0 = Date.now(); const fpsS = []; let lastF = (await st(p)).frames, lastT = t0;
    while (Date.now() - t0 < 180000) { await sleep(5000); const s = await st(p), now = Date.now(); fpsS.push(Math.round((s.frames - lastF) / ((now - lastT) / 1000))); lastF = s.frames; lastT = now; }
    const s = await st(p), at = (k, n) => { const l = s.log.find(x => x.kind === k && (n === undefined || String(x.n) === n)); return l ? +(l.T / 1000).toFixed(1) : null; };
    const elites = s.log.filter(x => x.kind === 'elite').map(x => +(x.T / 1000).toFixed(1)), gaps = elites.slice(1).map((t, i) => +(t - elites[i]).toFixed(1));
    console.log('COLD', JSON.stringify({ realSeconds: +((Date.now() - t0) / 1000).toFixed(1), gameT: s.T, kills: s.kills, killsPerSec: +(s.kills / (s.T / 1000)).toFixed(2), coins: s.coins,
      beats: { barrelReady: at('barrelready'), barrelOpen: at('barrel'), legendaryFruitInBar: at('newskill'), surround: at('surround'), stormAll: at('stormall'), cleared: at('cleared'), elite1: elites[0], pile3: at('pile', '3'), haul1: at('haul'), book: at('book'), kingGrey: at('kinggrey'), kingBar: at('kingbar'), raid: at('raid'), raidWin: at('raidwin') },
      elites, eliteGaps: gaps, hauls: s.log.filter(x => x.kind === 'haul').map(x => +(x.T / 1000).toFixed(1) + 's x' + x.n), haulItems: s.log.filter(x => x.kind === 'haulitem').map(x => x.n),
      skills: s.log.filter(x => x.kind === 'skill').length, words60: s.words60, wordsMaxOneFrame: s.wordsMax, minTextCssPx: s.minText, fps: fpsS, fpsMin: Math.min(...fpsS), king: s.king, engineErrors: await p.evaluate(() => TOY.errors()) }));
    await p.close();
  }
  if (on('clicks')) {
    const p = await fresh(); let dead = 0, total = 0; const res = []; const sp = x => p.evaluate(v => TOY.speed(v), x);
    async function click(name, key) {
      const tg = await p.evaluate(() => TOY.targets()); const k = key || name; if (!tg[k]) { res.push(name + ':[no target]'); return null; }
      const L0 = (await st(p)).log.length; await p.mouse.click(tg[k][0], tg[k][1]); await sleep(250);
      const got = (await st(p)).log.slice(L0).filter(x => x.kind === 'tap'); total++;
      if (!got.length) { dead++; res.push(name + ':DEAD'); return null; } const r = got[0].n.split(':').slice(1).join(':'); res.push(name + ':' + r); return r;
    }
    async function until(fn, speed) { await sp(speed || 4); for (let i = 0; i < 3000; i++) { const s = await st(p); if (fn(s)) { await sp(1); return s; } await sleep(20); } await sp(1); throw new Error('timeout'); }
    await until(s => s.barrel === 'grey', 1); await click('barrel (not yet)', 'barrel');
    let s = await until(s => s.hint === 'barrel', 1); const hb = s.T; await click('barrel (hand)', 'barrel'); const barrelTapT = hb;
    await click('barrel (opening)', 'barrel');
    s = await until(s => s.hint === 'fruit', 1); const c0 = Date.now(), L0 = s.log.length; await click('fruit (hand, surrounded)', 'fruit');
    let fired = null; while (Date.now() - c0 < 2000) { const l = (await st(p)).log.slice(L0).find(x => x.kind === 'skill' && x.n === 'storm'); if (l) { fired = Date.now() - c0; break; } await sleep(20); }
    s = await until(s => s.log.some(x => x.kind === 'haul')); await sleep(400);
    let tg = await p.evaluate(() => TOY.targets()); const dk = Object.keys(tg).find(k => k.startsWith('drop:')); if (dk) await click('haul orb', dk); else res.push('haul orb:[none hanging]');
    await until(s => s.log.some(x => x.kind === 'book')); await click('bag', 'book');
    await until(s => s.ready[3] && s.mode === 'farm'); await click('fruit (farm)', 'fruit');
    await click('barrel (used)', 'barrel');
    await until(s => s.king && s.king.on); await click('fruit (cooling or ready)', 'fruit');
    await p.evaluate(() => TOY.test.raid()); s = await until(s => s.raid && s.raid.fight);
    for (let i = 0; i < 8; i++) await click('raid tap', 'raid'); await click('fruit (raid)', 'fruit');
    s = await until(s => s.raid && s.raid.dead, 1); while (s.raid && s.raid.dead && !s.raid.chest) { await click('raid chest', 'raid'); s = await st(p); }
    console.log('CLICKS dead', dead, 'of', total, 'barrelHandAt', barrelTapT, 'fruitTapToFireMs', fired, JSON.stringify(res), 'minTextCssPx', (await st(p)).minText);
    await p.close();
  }
  if (on('big')) {
    const p = await fresh(1600, 900); await p.evaluate(() => { TOY.pause(true); TOY.test.mute(true); TOY.resetMinText(); });
    for (let i = 0; i < 52; i++) await p.evaluate(() => TOY.advance(1000));
    await p.screenshot({ path: path.join(__dirname, 'strips', 'big.png') }); const s = await st(p);
    console.log('BIG 1600x900 at', (s.T / 1000).toFixed(1), 's minTextCssPx', s.minText, 'W', s.W, 'KD', s.KD); await p.close();
  }
  console.log('PAGE ERRORS', errs.length, errs.slice(0, 5));
  await b.close();
})();

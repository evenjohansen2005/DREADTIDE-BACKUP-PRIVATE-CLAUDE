// CHECK (brief 029): cold start to 90 s untouched at 844 x 390 (real time), then real mouse clicks on every control.
// Run from the project root: node docs/redesign/v3/fxkit/pages/fight/lab/cast/sail/check.js [seconds=92]
// Needs the preview server: cd "docs/redesign/v3" && python3 -m http.server 8765 --bind 127.0.0.1
const { chromium } = require('playwright');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/cast/sail/index.html';
(async () => {
  const secs = +process.argv[2] || 92;
  const b = await chromium.launch();
  const out = {};
  // ---------------------------------------------------------------- 1. untouched, real time
  {
    const p = await b.newPage({ viewport: { width: 844, height: 390 } });
    const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(URL); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
    const fps = [], words = [], sizes = []; let maxWords = 0, maxWordsAt = null;
    const t0 = Date.now();
    while (Date.now() - t0 < secs * 1000) {
      await p.waitForTimeout(250);
      const r = await p.evaluate(() => ({ M: TOY.state().M, w: TOY.words(), s: TOY.textSizes(), f: TOY.fps() }));
      if (r.w.length > maxWords) { maxWords = r.w.length; maxWordsAt = { M: r.M, w: r.w }; }
      r.s.forEach(x => sizes.push(x));
      if (Math.round(r.M * 4) % 4 === 0) fps.push(r.f);
    }
    const st = await p.evaluate(() => TOY.state());
    const L = st.log, at = k => { const e = L.find(x => x.kind === k); return e ? e.M : null; };
    const kills = L.filter(x => x.kind === 'kill');
    const farmKills = kills.filter(x => x.M < 38).length, firstKill = kills.length ? kills[0].M : null;
    const byRar = {}; st.drops.forEach(d => { const n = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL'][d.rar]; byRar[n] = (byRar[n] || 0) + 1; });
    let gap = 0, gapAt = 0; const evs = L.filter(x => ['kill', 'skill', 'cue', 'open', 'luck', 'lock', 'chain', 'cutin', 'bosswin', 'raid', 'roll'].includes(x.kind)).map(x => x.M);
    for (let i = 1; i < evs.length; i++) if (evs[i] - evs[i - 1] > gap) { gap = evs[i] - evs[i - 1]; gapAt = evs[i - 1]; }
    const minSize = sizes.reduce((m, x) => x.cssPx < m.cssPx ? x : m, { cssPx: 999 });
    out.untouched = {
      seconds: secs, kills: kills.length, killsPerSecFarm0to38: +(farmKills / (38 - firstKill)).toFixed(2), killsPerSecWhole: +(kills.length / st.M).toFixed(2),
      drops: st.drops.map(d => `${d.M}s ${['C', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL'][d.rar]}${d.luck ? '+' + d.luck.toUpperCase() : ''} (${d.src})`), dropsByRarity: byRar,
      skills: L.filter(x => x.kind === 'skill').length, ultCutins: L.filter(x => x.kind === 'cutin').length,
      roll: at('roll'), rollOpen: at('rollOpen'), rollDone: at('rollDone'), stormFirstUse: at('stormFirst'),
      panel: at('panel'), boss: at('boss'), bossWon: at('bosswin'), raid: at('raid'), chains: L.filter(x => x.kind === 'chain').length, raidWon: at('raidwin'), raidChest: at('raidchest'),
      variantsMet: st.book.filter(k => /\*$/.test(k)).length, bookEntries: st.book.length, coins: st.coins,
      longestNothingNew_s: +gap.toFixed(2), at: +gapAt.toFixed(1),
      fpsMedian: fps.sort((a, c) => a - c)[Math.floor(fps.length / 2)], fpsMin: fps[0],
      maxWordsOnScreen: maxWords, maxWordsAt, smallestTextCssPx: minSize, pageErrors: errs.length, errors: errs.slice(0, 5)
    };
    await p.close();
  }
  // ---------------------------------------------------------------- 2. real clicks on every control (844 x 390)
  {
    const p = await b.newPage({ viewport: { width: 844, height: 390 } });
    const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto(URL); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
    const clicks = []; let dead = 0;
    async function click(name, note) {
      const t = await p.evaluate(() => TOY.targets()); if (!t[name]) { clicks.push({ name, res: 'no target' }); return; }
      const n0 = await p.evaluate(() => TOY.state().log.filter(x => x.kind === 'tap').length);
      await p.mouse.click(t[name][0], t[name][1]); await p.waitForTimeout(120);
      const taps = await p.evaluate(() => TOY.state().log.filter(x => x.kind === 'tap'));
      const res = taps.length > n0 ? taps[taps.length - 1].n : null; if (!res || /:null$/.test(res)) dead++;
      clicks.push({ name, res, note });
    }
    await p.waitForTimeout(1500);
    for (let r = 0; r < 6; r++) { for (const n of ['style', 'weapon', 'fruit', 'ult']) await click(n); await click('book'); await p.waitForTimeout(700); }
    const iconPx = (await p.evaluate(() => TOY.targets())).iconSize;
    // the roll: jump the script to the chest boat, click the chest while it opens
    await p.evaluate(() => TOY.test.jump(38.2));
    await p.waitForFunction(() => TOY.state().roll, null, { timeout: 30000 });
    await p.waitForTimeout(1300); await click('chest', 'skip to the open'); await p.waitForTimeout(400); await click('chest', 'skip to the fly');
    // a drop: click the item while it is shown
    await p.waitForFunction(() => !TOY.state().roll, null, { timeout: 20000 });
    await p.evaluate(() => TOY.test.drop(3, 'golden', 'relic'));
    await p.waitForFunction(() => { const r = TOY.state().rv; return r && r.a > r.ph.haul + 100; }, null, { timeout: 20000 });
    await click('drop', 'skip to the book');
    // the raid: tap the King
    await p.evaluate(() => TOY.test.jump(79.5));
    await p.waitForFunction(() => { const s = TOY.state(); return s.raid && s.raid.age > 2600; }, null, { timeout: 40000 });
    for (let i = 0; i < 6; i++) { await click('king'); await p.waitForTimeout(150); }
    for (const n of ['style', 'weapon', 'fruit', 'ult']) await click(n, 'in the raid');
    const st = await p.evaluate(() => TOY.state());
    out.clicks = { total: clicks.length, dead, iconSizeCssPx: iconPx, results: clicks.reduce((o, c) => { const k = c.name + ':' + (c.res || 'DEAD').split(':').pop(); o[k] = (o[k] || 0) + 1; return o; }, {}), chainsAfter: st.raid && st.raid.chains, pageErrors: errs.length };
    await p.close();
  }
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();

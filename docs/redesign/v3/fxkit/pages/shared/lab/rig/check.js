/* check.js: the robot test of the dressing room. Run: node check.js  (server on 127.0.0.1:8765, root docs/redesign/v3). Must print: errors [] */
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch(), errs = [], URL = 'http://127.0.0.1:8765/fxkit/pages/shared/lab/rig/index.html';
  let clicks = 0, t0;
  for (let load = 0; load < 3; load++) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e)));
    await p.goto(URL); await p.waitForFunction(() => window.ROOM && document.querySelectorAll('#tiles .t').length > 0);
    if (load === 0) {
      /* every tab, every tile, by real mouse clicks; an animation after every change */
      const tabs = await p.$$eval('#tabs .b', e => e.map(x => x.dataset.tab));
      for (const tab of tabs) { await p.click(`#tabs .b[data-tab="${tab}"]`); clicks++; const ids = await p.$$eval('#tiles .t', e => e.map(x => x.dataset.id)); for (const id of ids) { await p.click(`#tiles .t[data-id="${id}"]`); clicks++; await p.evaluate(() => ROOM.tick(3)); } }
      /* every animation button after every other one */
      const an = await p.$$eval('#anims .b', e => e.map(x => x.dataset.anim));
      for (const a of an) for (const c of an) { await p.click(`#anims .b[data-anim="${a}"]`); await p.evaluate(() => ROOM.tick(2)); await p.click(`#anims .b[data-anim="${c}"]`); await p.evaluate(() => ROOM.tick(14)); clicks += 2; }
      /* every foe: attack it until it falls (the boss must change phase), in every animation */
      for (let i = 0; i < 8; i++) { await p.click('#foe'); clicks++; for (let k = 0; k < 6; k++) { await p.click('#anims .b[data-anim="attack"]'); await p.evaluate(() => ROOM.tick(22)); } }
      const phase = await p.evaluate(() => { ROOM.foe('boss'); for (let k = 0; k < 8; k++) { ROOM.play('attack'); ROOM.tick(30); } return ROOM.foeState.id; }); if (phase !== 'boss2') errs.push('boss did not reach phase 2: ' + phase);
      /* time from the first tap to the changed figure */
      t0 = await p.evaluate(() => { const a = performance.now(); ROOM.set('hat', 'kraken'); ROOM.tick(1); return performance.now() - a; });
    } else if (load === 1) {
      /* random fuzz: 200 real clicks on anything clickable */
      let seed = 99; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
      for (let i = 0; i < 200; i++) { const els = await p.$$('.b, .t'); const e = els[Math.floor(rnd() * els.length)]; try { await e.click({ timeout: 2000 }); clicks++; } catch (x) { } if (i % 5 === 0) await p.evaluate(() => ROOM.tick(4)); }
    } else {
      /* every frame of every animation of every foe and of six full outfits renders */
      const n = await p.evaluate(() => { let n = 0; const R = RIG, all = R.FOES.map(id => R.make(id)).concat(R.FULL.map(g => R.hero(g)), ['brawler', 'heavy'].map(s => R.hero(R.FULL[3], { style: s })), ['seaborn', 'giant', 'beast'].map(s => R.hero(R.FULL[5], { race: s }))); all.forEach(ch => R.ANIMS.forEach(a => { const A = (ch.anims && ch.anims[a]) || R.anims[ch.animSet][a] || R.anims.human[a]; for (let f = 0; f < A.n; f++) { R.frame(ch, a, f, f); n++; } })); return n; });
      console.log('frames rendered', n);
    }
    const pe = await p.evaluate(() => ROOM.errors); pe.forEach(e => errs.push(e));
    if (load === 2) { await p.evaluate(() => { ROOM.foe('boss'); ROOM.set('hat', 'tricorn'); ROOM.tick(4); }); await p.screenshot({ path: __dirname + '/final.png' }); }
    await p.close();
  }
  console.log('clicks', clicks, '| first tap to changed figure (ms)', Math.round(t0));
  console.log('errors', JSON.stringify(errs.slice(0, 10)));
  await b.close();
})();

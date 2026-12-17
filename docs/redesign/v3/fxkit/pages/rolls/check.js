/* Robot check + stills of ROLLS. Run from /home/user/Ny mappe (server on 8765):  node docs/redesign/v3/fxkit/pages/rolls/check.js   [PORT=8796 for another server]
   Real mouse clicks on the page's own hit boxes (PAGE_ROLLS.test.rects()). Stills of the show are taken with test.roll(tab, n, forcedId) + test.seek(ms):
   the forced id is a TEST hook only; the buttons on the page always roll by the printed odds. Writes shots/*.png; must end with fails [] and errors []. */
let PW; try { PW = require('playwright'); } catch (e) { PW = require('/opt/node-tools/node_modules/playwright'); }
const path = require('path'), OUT = path.join(__dirname, 'shots'), U = 'http://127.0.0.1:' + (process.env.PORT || 8765) + '/fxkit/pages/rolls/index.html';
(async () => {
  const b = await PW.chromium.launch(), errors = [], fails = [], log = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => errors.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errors.push('CON ' + m.text()); });
  const st = () => p.evaluate(() => PAGE_ROLLS.test.state());
  const ok = (c, m) => { if (!c) fails.push(m); else log.push('ok ' + m); };
  async function load(q) { q = q || ''; if (!/gems=/.test(q)) q += (q ? '&' : '?') + 'gems=1200';   /* brief 281 P2: the page has no mock purse of its own any more; the robot brings one */ await p.goto(U + q); await p.waitForFunction(() => window.READY, null, { timeout: 20000 }); await p.evaluate(() => { if (window.SHELL && SHELL.test) SHELL.test.noNav = true; }); await p.waitForTimeout(600); }
  async function click(id) { const r = await p.evaluate(() => PAGE_ROLLS.test.rects()); if (!r[id]) { fails.push('no hit box ' + id); return false; } await p.mouse.click(r[id][0], r[id][1]); await p.waitForTimeout(120); return true; }
  const shot = n => p.screenshot({ path: path.join(OUT, n + '.png') });
  async function toReveal() { await p.waitForTimeout(1300); await p.mouse.click(400, 300); await p.waitForTimeout(2600); }
  /* a still of the show: forced result, frozen at a named moment ("seg:index:0..1" or "R<ms after the reveal>") */
  async function still(name, tab, n, id, at, wait) { await load(tab === 'crew' ? '?tab=crew' : ''); await p.evaluate(a => PAGE_ROLLS.test.roll(a[0], a[1], a[2]), [tab, n, id]);
    const ms = await p.evaluate(at => { const sg = PAGE_ROLLS.test.segs(), tR = PAGE_ROLLS.test.state().show.tR; if (at[0] === 'R') return tR + (+at.slice(1)); const a = at.split(':'), l = sg.filter(x => x[0] === a[0]), s = l[+a[1] < 0 ? l.length + (+a[1]) : +a[1]]; return s[1] + (+a[2]) * s[2]; }, at);
    await p.evaluate(ms => PAGE_ROLLS.test.seek(ms), ms); await p.waitForTimeout(wait || 800); await shot(name); }

  /* 1. the page as it opens */
  await load(); let s = await st(); ok(s.tab === 'fruit' && !s.show, 'opens on FRUITS, nothing rolling'); ok(s.odds.fruit === 100 && s.odds.crew === 100, 'the odds add to exactly 100 (fruit ' + s.odds.fruit + ', crew ' + s.odds.crew + ')'); await shot('fruits_idle');
  /* 2. everything answers a tap */
  for (const id of ['gulls', 'salt', 'undertow', 'lantern', 'moonfall']) { await click('odds_' + id); await p.waitForTimeout(350); s = await st(); ok(s.pop === id, 'the ' + id + ' tile opens its card'); if (id === 'lantern') await shot('fruit_card'); await click('popx'); s = await st(); ok(!s.pop, 'X closes it'); }
  await click('myfruit'); s = await st(); ok(s.pop === 'gulls', 'YOUR FRUIT opens its card'); await p.mouse.click(30, 400); await p.waitForTimeout(100); s = await st(); ok(!s.pop, 'a click beside the card closes it');
  for (const [id, re] of [['tree', /DREAD TREE/], ['slot0', /EMPTY/], ['slot1', /ROBUX/], ['pity', /MOONFALL/]]) { await click(id); s = await st(); ok(re.test(s.said || ''), id + ' answers: ' + s.said); }
  await click('captain'); await p.waitForTimeout(300); await shot('captain_cheer');
  /* 3. the free roll, by a real click: no gems taken, the show runs, a tap skips it after 1 s, the result waits for a choice */
  let g0 = s.gems; await click('roll1'); await p.waitForTimeout(300); s = await st(); ok(!!s.show && s.free.fruit === 0 && s.gems === g0, 'FREE ROLL starts the show and costs nothing'); ok(s.pity.fruit === 211, 'the pity counter went down by one');
  await p.mouse.click(400, 300); await p.waitForTimeout(200); s = await st(); ok(s.show && s.show.seg !== 'reveal', 'a tap in the first second does not skip'); await toReveal(); s = await st(); ok(s.show && s.show.seg === 'reveal', 'a tap after 1 s skips to the result (' + s.show.ids[0] + ')');
  let r = await p.evaluate(() => PAGE_ROLLS.test.rects()); ok(!r.roll1 && !r.roll10, 'no buy button on the result (REVEAL-BIBLE: a reveal is never a sales moment)'); ok(!!(r.act_ok || r.act_eat), 'the result offers a choice');
  await click(r.act_ok ? 'act_ok' : 'act_keep'); s = await st(); ok(!s.show, 'the choice ends the show');
  /* 4. a paid roll takes exactly the price; EAT IT replaces, STORE keeps the old one */
  g0 = s.gems; await click('roll1'); await p.waitForTimeout(200); s = await st(); ok(s.gems === g0 - 40, 'ROLL 1 takes 40 gems'); await p.evaluate(() => PAGE_ROLLS.test.end());
  await p.evaluate(() => PAGE_ROLLS.test.roll('fruit', 1, 'salt')); await toReveal(); await click('act_store'); s = await st(); ok(s.fruit === 'salt' && s.store === 'gulls', 'EAT IT + STORE: you hold SALT STATUES, GULLS is in storage'); await p.waitForTimeout(400); await shot('fruits_stored');
  await click('slot0'); s = await st(); ok(s.fruit === 'gulls' && s.store === 'salt', 'the storage slot swaps the two');
  await p.evaluate(() => PAGE_ROLLS.test.roll('fruit', 1, 'undertow')); await toReveal(); r = await p.evaluate(() => PAGE_ROLLS.test.rects()); ok(!r.act_store, 'storage full: no STORE button'); await click('act_eat'); s = await st(); ok(s.fruit === 'undertow' && s.store === 'salt', 'EAT IT replaces your fruit');
  await p.evaluate(() => PAGE_ROLLS.test.roll('fruit', 1, 'undertow')); await toReveal(); await click('act_ok'); s = await st(); ok(s.stars === 2, 'the same fruit again: +1 star');
  /* 5. ROLL 10 by a real click, pick another fruit in the tray */
  g0 = s.gems; await click('roll10'); await p.waitForTimeout(200); s = await st(); ok(s.gems === g0 - 360 && s.show.n === 10, 'ROLL 10 takes 360 gems and rolls ten'); await toReveal(); await p.waitForTimeout(1500); await click('tray3'); s = await st(); ok(s.show.sel === 3, 'a tray tile picks that fruit'); await click('act_keep'); s = await st(); ok(!s.show && s.fruit === 'undertow', 'KEEP keeps yours');
  /* 6. not enough gems: nothing happens but the sign */
  await load('?gems=10'); await p.evaluate(() => PAGE_ROLLS.test.set({ free: 0 })); await p.waitForTimeout(100); await click('roll1'); s = await st(); ok(!s.show && s.gems === 10 && /NOT ENOUGH/.test(s.said), 'not enough gems: ' + s.said);
  /* 7. HONESTY: across a whole show the level never passes the result, and the failed step never rises past 33% */
  await load(); for (const [tab, id, Rv] of [['fruit', 'gulls', 2], ['fruit', 'undertow', 4], ['crew', 'vesper', 3], ['crew', 'kuroshio', 4]]) { const o = await p.evaluate(async a => { PAGE_ROLLS.test.roll(a[0], 1, a[1]); const sh = PAGE_ROLLS.test.state().show; let mx = 0, fMax = 0, last = -1, mono = true;
      for (let ms = 0; ms < sh.tR; ms += 25) { PAGE_ROLLS.test.seek(ms); const q = PAGE_ROLLS.test.state().show; mx = Math.max(mx, q.lvl); if (q.lvl < last) mono = false; last = q.lvl; if (q.att === a[2] + 1) fMax = Math.max(fMax, q.f); } PAGE_ROLLS.test.end(); return { mx, fMax, mono, tR: sh.tR }; }, [tab, id, Rv]);
    ok(o.mx === Rv && o.mono && o.fMax <= 0.33, tab + ' ' + id + ': never shows a level above the result (max ' + o.mx + '), failed step peaks at ' + o.fMax + ', show ' + (o.tR / 1000).toFixed(1) + ' s'); }
  /* 8. the odds are what is printed: 20,000 rolls per tab by the page's own roll function */
  const tally = await p.evaluate(() => { PAGE_ROLLS.test.fast = true; const out = {}; for (const tab of ['fruit', 'crew']) { const c = {}; for (let i = 0; i < 2000; i++) { PAGE_ROLLS.test.roll(tab, 10); PAGE_ROLLS.test.state().show.ids.forEach(id => c[id] = (c[id] || 0) + 1); PAGE_ROLLS.test.end(); if (window.PLAYER) PLAYER.gems = 1e6; } out[tab] = c; } PAGE_ROLLS.test.fast = false; return out; });
  log.push('20,000 rolls (percent; includes the pity roll): ' + JSON.stringify(Object.fromEntries(Object.entries(tally).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([i, n]) => [i, +(n / 200).toFixed(2)]))]))));
  ok(Math.abs(tally.fruit.gulls / 200 - 60) < 2 && Math.abs(tally.crew.knox / 200 - 55) < 2, 'rolled shares match the printed odds (GULLS ' + (tally.fruit.gulls / 200).toFixed(1) + '%, KNOX ' + (tally.crew.knox / 200).toFixed(1) + '%)');
  /* 9. CREW: tab by a real click, banner, mates, a free roll */
  await load(); await click('tab_crew'); await p.waitForTimeout(700); s = await st(); ok(s.tab === 'crew', 'the CREW tab'); await shot('crew_idle');
  await click('banner'); await p.waitForTimeout(400); s = await st(); ok(s.pop === 'kuroshio', 'the banner opens KUROSHIO'); await shot('mate_card'); await click('popx');
  for (const id of ['knox', 'biscuit']) { await click('odds_' + id); s = await st(); ok(s.pop === id, 'the ' + id + ' tile opens the card'); await click('popx'); }
  await click('mate_knox'); s = await st(); ok(s.pop === 'knox', 'a mate on the pier opens his card'); await click('popx'); await click('lantern'); s = await st(); ok(/LANTERN/.test(s.said), 'the lantern answers');
  await click('roll1'); await toReveal(); s = await st(); const got = s.show.ids[0], before = s.mates[got] || 0; await click('act_ok'); s = await st(); ok(!s.show && s.mates[got] === Math.min(5, before + 1), 'the free crew roll: ' + got + ' joined (' + s.mates[got] + ' star)');
  await click('roll10'); await toReveal(); await p.waitForTimeout(1500); await click('tray5'); s = await st(); ok(s.show.sel === 5, 'the crew tray shows another mate'); await click('act_ok'); s = await st(); ok(!s.show, 'ALL ABOARD');
  /* 10. fuzz: 200 real clicks anywhere in the body */
  for (let i = 0; i < 200; i++) { await p.mouse.click(10 + Math.random() * 1260, 62 + Math.random() * 576); if (i % 10 === 0) await p.waitForTimeout(50); }
  await p.waitForTimeout(400); s = await st(); errors.push(...s.errors);
  /* 11. frame rate during a show, 2 s */
  await load(); await p.evaluate(() => PAGE_ROLLS.test.roll('fruit', 1, 'moonfall')); const fps = await p.evaluate(() => new Promise(done => { let n = 0, t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else done(Math.round(n / 2)); })(); })); log.push('fps ' + fps);
  /* 12. THE FILM, as stills (forced results; see the top of this file) */
  await still('fruit_1_shake', 'fruit', 1, 'lantern', 'shake:0:0.5', 300);
  await still('fruit_2_rise33', 'fruit', 1, 'lantern', 'breath:3:0.95');
  await still('fruit_3_step_up', 'fruit', 1, 'lantern', 'hold:3:0.12', 300);
  await still('fruit_4_dark_breath', 'fruit', 1, 'moonfall', 'breath:5:0.95');
  await still('fruit_5_falls_back', 'fruit', 1, 'undertow', 'fall:0:0.5');
  await still('fruit_6_drop', 'fruit', 1, 'lantern', 'drop:0:0.55', 300);
  await still('fruit_result_rare', 'fruit', 1, 'gulls', 'R2600', 900);
  await still('fruit_result_epic', 'fruit', 1, 'salt', 'R2800', 900);
  await still('fruit_result_legendary', 'fruit', 1, 'undertow', 'R3000', 900);
  await still('fruit_result_mythical', 'fruit', 1, 'lantern', 'R3200', 900);
  await still('fruit_result_calamity_1', 'fruit', 1, 'moonfall', 'R1250', 400);
  await still('fruit_result_calamity_2', 'fruit', 1, 'moonfall', 'R3600', 900);
  await still('fruit_10_result', 'fruit', 10, 'undertow', 'R4000', 900);
  await still('crew_1_rise33', 'crew', 1, 'biscuit', 'breath:2:0.95');
  await still('crew_2_falls_back', 'crew', 1, 'vesper', 'fall:0:0.4');
  await still('crew_3_shape', 'crew', 1, 'kuroshio', 'drop:0:0.7', 300);
  await still('crew_4_on_the_moon', 'crew', 1, 'kuroshio', 'crack:0:0.8', 300);
  await still('crew_result_rare', 'crew', 1, 'knox', 'R2600', 900);
  await still('crew_result_epic', 'crew', 1, 'fathom', 'R2800', 900);
  await still('crew_result_legendary', 'crew', 1, 'kuroshio', 'R3000', 900);
  await still('crew_result_mythical', 'crew', 1, 'biscuit', 'R3200', 900);
  await still('crew_10_result', 'crew', 10, 'marrow', 'R4000', 900);
  console.log(log.join('\n')); console.log('fails', JSON.stringify(fails)); console.log('errors', JSON.stringify(errors));
  await b.close();
})();

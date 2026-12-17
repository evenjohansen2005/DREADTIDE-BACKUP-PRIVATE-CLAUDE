/* THE ROBOT TEST of the Daily page, ROUND 2 (updated ROUND 4: the prize strings, the longer claim, section 9 the prizes) (inside the game shell, seven stations). Run from /home/user/Ny mappe:  node docs/redesign/v3/fxkit/pages/daily/check.js
   (needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1). Real mouse clicks for play; test hooks only to set a day, to speed the
   clock and to read state. Must end with:  errors []     (errors [] proves no crash and that the labels say the right thing; it does NOT prove a stranger understands) */
let PW; try { PW = require('playwright'); } catch (e) { PW = require('/opt/node-tools/node_modules/playwright'); }
const U = 'http://127.0.0.1:8765/fxkit/pages/daily/index.html';
(async () => {
  const b = await PW.chromium.launch(), errors = [], fails = [], out = {};
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => errors.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errors.push('CON ' + m.text()); });
  const st = () => p.evaluate(() => PAGE_DAILY.test.state());
  const rects = () => p.evaluate(() => PAGE_DAILY.test.rects());
  const ok = (c, msg) => { if (!c) fails.push(msg); };
  async function load(q) { await p.goto(U + (q || '?mute=1') + '&fresh=1'); await p.waitForFunction(() => window.READY, null, { timeout: 20000 }); await p.evaluate(() => { if (window.SHELL && SHELL.test) SHELL.test.noNav = true; }); await p.waitForTimeout(250); }
  async function click(k) { const r = await rects(); if (!r[k]) return false; await p.mouse.click(r[k][0], r[k][1]); return true; }
  async function until(fn, ms, what) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(fn)) return true; await p.waitForTimeout(40); } fails.push('TIMEOUT ' + what); return false; }
  const idle = (ms, what) => until(() => !PAGE_DAILY.test.state().busy, ms || 25000, what || 'not idle');
  const picking = (ms, what) => until(() => PAGE_DAILY.test.state().picking, ms || 25000, what || 'no shells');
  async function fresh(o) { await p.evaluate(o => { PLAYER.daily.crabDay = -1; PAGE_DAILY.test.force({ grade: null, near: null, mystery: null }); if (window.SHELL && SHELL.test) SHELL.test.fast = (o.speed || 1) > 1; PAGE_DAILY.test.set(o); PAGE_DAILY.test.speed(o.speed || 1); }, o); await p.waitForTimeout(60); }
  const counter = () => p.evaluate(() => { var e = document.querySelector('.sh-c[data-k="beli"] span'); return e ? [e.textContent, SHELL.fmt(PLAYER.beli)] : null; });

  /* 1. three fresh loads at real speed with real clicks, a different shell each time. What the page SAYS is checked before and after. */
  out.loads = [];
  for (let i = 0; i < 3; i++) {
    await load(); let s = await st();
    ok(s.shell, 'the shell is not mounted'); ok(s.ready && s.day === 3 && s.hint === 'TAP TO CLAIM', 'load ' + i + ' first state ' + JSON.stringify([s.ready, s.day, s.hint]));
    ok(s.stations.join() === 'done,done,today,next,later,later,later', 'load ' + i + ' stations ' + s.stations); ok(s.streakText === 'STREAK: 2 DAYS IN A ROW', 'streak text ' + s.streakText);
    ok(/^DAY 3 OF 30/.test(s.goal) && /KRAKEN'S CHEST/.test(s.goal) && /DEEP-SEA CHEST/.test(s.goal), 'goal ' + s.goal); ok(s.tomorrow === 'TOMORROW', 'tomorrow tag ' + s.tomorrow); ok(s.hand === true, 'first visit: no hand'); ok(/PAYS MORE/.test(s.rule) && /STREAK IS SAVED ONCE/.test(s.rule) && /DICE REROLL YOUR FRUIT OR WEAPON/.test(s.rule), 'rule ' + s.rule);
    const pl = await p.evaluate(() => Array.from(document.querySelectorAll('.dl-st')).map(e => e.textContent)); ok(pl[2] === 'TODAY: DAY 3250K3GOLD' && pl[3] === 'DAY 4400K4LUCK x1.5' && pl[0] === 'DAY 1 CLAIMED50K1REGULAR' && pl[6] === 'DAY 72.5M7RUBY', 'plaques ' + JSON.stringify(pl));
    const b0 = s.beli, t0 = Date.now(); await click('main'); await picking(30000, 'load ' + i + ' shells'); const tPick = Date.now() - t0; await click('pick' + i); await idle(25000, 'load ' + i + ' end'); await p.waitForTimeout(1600);
    s = await st(); ok(!s.ready && s.streak === 3 && s.stations[2] === 'done' && s.stations[3] === 'next', 'load ' + i + ' after claim ' + JSON.stringify([s.ready, s.streak, s.stations]));
    ok(/^COME BACK IN \d+H \d\dM FORDAY 4:LUCK x1.5$/.test(s.comeBack), 'load ' + i + ' come back plate: ' + s.comeBack); ok(s.streakText === 'STREAK: 3 DAYS IN A ROW', 'streak after ' + s.streakText); ok(s.hand === false && s.hint === '', 'hand or hint still there');
    ok(s.paid.length === 2 && s.paid[0].from === 'streak' && s.paid[1].shell === i && s.beli > b0 && s.res.near === false, 'load ' + i + ' pay ' + JSON.stringify(s.paid));
    const c = await counter(); ok(c && c[0] === c[1], 'load ' + i + ' shell counter shows ' + JSON.stringify(c));
    out.loads.push({ grade: s.res.grade, near: s.res.near, firstRewardMs: s.firstMs, toShellsMs: tPick, loopMs: s.loops[0] });
  }
  /* 2. every day of the week, the 30th, and the two kinds of missed day */
  out.days = [];
  const cases = [1, 2, 3, 4, 5, 6, 7].map(d => ({ day: d })).concat([{ day: 2, total: 29 }, { day: 7, total: 59 }, { day: 4, missed: 1 }, { day: 5, missed: 2 }, { day: 3, streak: 23 }]);
  for (const c of cases) {
    await fresh(Object.assign({ speed: 8 }, c)); let s = await st(); const want = c.total === 29 || c.total === 59 ? 'island' : c.missed === 2 ? 0 : c.day === 7 ? 'whale' : c.day - 1, day = c.missed === 2 ? 1 : c.day;
    ok(s.kind === want && s.ready, 'case ' + JSON.stringify(c) + ' kind ' + s.kind); ok(s.late === (c.missed === 1 ? 'kept' : c.missed === 2 ? 'restart' : 'ok'), 'case late ' + s.late);
    ok(s.stations[day - 1] === 'today' && s.stations.filter(x => x === 'today').length === 1 && s.stations.filter(x => x === 'done').length === day - 1, 'case stations ' + JSON.stringify([c, s.stations]));
    ok(want === 'island' ? /TAP THE KRAKEN'S CHEST/.test(s.hint) : s.hint === 'TAP TO CLAIM', 'case hint ' + s.hint);
    if (c.missed === 1) ok(/STREAK SAVED THIS ONCE/.test(s.rule), 'kept rule ' + s.rule); if (c.missed === 2) ok(/BACK TO DAY 1/.test(s.rule) && /DAY 30 IS KEPT/.test(s.rule) && s.streakText === 'STREAK: 0 DAYS IN A ROW', 'restart rule ' + s.rule + s.streakText);
    const r0 = s.rolls, tot0 = s.total; await click('main'); await picking(25000, 'case shells ' + JSON.stringify(c)); await click('pick1'); await idle(25000, 'case end ' + JSON.stringify(c)); s = await st();
    ok(s.rolls === r0 + day + 2, 'case rolls ' + JSON.stringify(c) + ' ' + r0 + '>' + s.rolls); ok(s.total === tot0 + 1 && s.day === day && s.stations.filter(x => x === 'done').length === day && s.stations.indexOf('today') < 0, 'case end state ' + JSON.stringify([c, s.total, s.day, s.stations]));
    ok(/^COME BACK IN /.test(s.comeBack) && (day === 7 ? /NEW WEEK, DAY 1/.test(s.comeBack) : s.comeBack.indexOf('DAY ' + (day + 1) + ':') > 0 || /KRAKEN'S CHEST/.test(s.comeBack)), 'case come back ' + s.comeBack);
    if (want === 'island') ok(s.res.prize && s.res.prize.chest === 'kraken', 'island brings the KRAKEN\'S CHEST'); if (want === 'whale') ok(s.res.prize && s.res.prize.chest === 'ruby', 'whale brings the RUBY CHEST'); if (c.missed === 2) ok((s.res.prize.chest || s.res.grade >= 1) && s.streak === 1, 'welcome back');
    if (c.missed === 1) ok(s.streak === 4, 'kept streak ' + s.streak); ok(s.res.near === false, 'a near miss was shown');
    out.days.push([JSON.stringify(c), String(want), s.res.grade, s.loops[0]]);
  }
  await fresh({ day: 5, streak: 5, total: 29, claimed: true }); let s = await st(); ok(/DAY 30:KRAKEN'S CHEST/.test(s.comeBack), 'day before 30 plate ' + s.comeBack);
  /* 3. every tappable or tempting thing after every other, each pair from a fresh day; nothing may get stuck, nothing else may claim */
  const things = ['main', 'crab', 'blank', 'later', 'done', 'sign', 'dockedge'];
  async function tap(k) { if (k === 'blank') return p.mouse.click(640, 300); if (k === 'later') return p.mouse.click(1150, 500); if (k === 'done') return p.mouse.click(84, 600); if (k === 'sign') return p.mouse.click(160, 100); if (k === 'dockedge') return p.mouse.click(588, 640); return click(k); }
  let pairs = 0;
  for (const a of things) for (const c of things) {
    await fresh({ day: 4, speed: 6 }); await tap(a); await p.waitForTimeout(40); if (a !== 'main') { const s0 = await st(); ok(!s0.busy && s0.ready, 'tapping ' + a + ' claimed'); } await tap(c); await p.waitForTimeout(40); pairs++;
    let s = await st(); if (s.ready && !s.busy) await click('main'); if (!(await st()).busy && (await st()).ready) fails.push('pair ' + a + '>' + c + ' main dead');
    await picking(15000, 'pair ' + a + '>' + c + ' shells'); await tap(c === 'main' ? 'blank' : c); await p.waitForTimeout(30); await click('pick2'); await idle(15000, 'pair ' + a + '>' + c + ' end');
    s = await st(); ok(!s.ready && s.streak === 4 && !s.pending, 'pair ' + a + '>' + c + ' end ' + JSON.stringify([s.ready, s.streak, s.pending]));
  }
  out.pairs = pairs;
  /* 4. the shells take themselves; the self-opening knob still works when it is turned on (it is OFF by default: a page that claims itself teaches nothing) */
  ok((await p.evaluate(() => PAGE_DAILY.test.KNOB.autoOpenMs)) === 0 && (await p.evaluate(() => PAGE_DAILY.test.KNOB.nearMiss)) === 0, 'knobs: autoOpenMs and nearMiss must be 0');
  await fresh({ day: 2, speed: 6 }); await p.waitForTimeout(2500); s = await st(); ok(s.ready && !s.busy, 'it opened itself with the knob off');
  await p.evaluate(() => { PAGE_DAILY.test.KNOB.autoOpenMs = 3000; }); await until(() => PAGE_DAILY.test.state().busy, 6000, 'auto open'); await idle(30000, 'auto pick'); s = await st();
  ok(s.paid.length === 2 && s.paid[0].how === 'auto' && s.paid[1].how === 'auto', 'auto ' + JSON.stringify(s.paid.map(x => x.how))); await p.evaluate(() => { PAGE_DAILY.test.KNOB.autoOpenMs = 0; });
  /* 5. closing in the middle loses nothing; opening again shows the claimed day */
  await load(); const before = await p.evaluate(() => PLAYER.beli); await click('main'); await p.waitForTimeout(700);
  const mid = await p.evaluate(() => { PAGE_DAILY.close(); return { beli: PLAYER.beli, streak: PLAYER.daily.streak, kids: document.querySelectorAll('.dl-root').length }; });
  ok(mid.beli >= before + 250000 + 125000 && mid.streak === 3 && mid.kids === 0, 'close mid show ' + JSON.stringify([before, mid]));
  await p.evaluate(() => PAGE_DAILY.open(document.getElementById('stage'), { persist: false })); s = await st(); ok(!s.ready && s.day === 3 && s.stations[2] === 'done' && /^COME BACK/.test(s.comeBack), 'reopen ' + JSON.stringify([s.ready, s.day, s.comeBack]));
  await p.waitForTimeout(1200); const c5 = await counter(); ok(c5 && c5[0] === c5[1], 'counter after reopen ' + JSON.stringify(c5));
  /* 6. days passing: next day, then away once (forgiven), then away again (day 1, the road to 30 kept) */
  await p.evaluate(() => { PAGE_DAILY.test.speed(8); SHELL.test.fast = true; }); s = await p.evaluate(() => PAGE_DAILY.test.skipDays(1)); ok(s.ready && s.day === 4 && s.late === 'ok' && s.stations[3] === 'today', 'next day ' + JSON.stringify([s.day, s.late]));
  await click('main'); await picking(); await click('pick0'); await idle();
  s = await p.evaluate(() => PAGE_DAILY.test.skipDays(3)); ok(s.ready && s.day === 5 && s.late === 'kept' && /SAVED THIS ONCE/.test(s.rule), 'kept ' + JSON.stringify([s.day, s.late, s.rule]));
  await click('main'); await picking(); await click('pick0'); await idle(); s = await st(); ok(s.streak === 5, 'kept streak');
  s = await p.evaluate(() => PAGE_DAILY.test.skipDays(3)); ok(s.ready && s.day === 1 && s.late === 'restart' && /BACK TO DAY 1/.test(s.rule), 'restart ' + JSON.stringify([s.day, s.late, s.rule]));
  await click('main'); await picking(); await click('pick0'); await idle(); s = await st(); ok(s.streak === 1 && s.total === 6 && /^DAY 6 OF 30/.test(s.goal), 'restart keeps total ' + JSON.stringify([s.streak, s.total, s.goal]));
  /* 7. a random-click fuzz: 220 actions with real clicks anywhere on the stage (the dock too: navigation is caught, not followed), days skipped, close and open */
  await load('?mute=1&auto=2500'); await p.evaluate(() => PAGE_DAILY.test.speed(4)); let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  let acts = 0, claims0 = (await st()).total;
  for (; acts < 220; acts++) {
    const r = rnd(), R = await rects(), keys = Object.keys(R);
    if (r < .55 && keys.length) { const k = keys[Math.floor(rnd() * keys.length)]; await p.mouse.click(R[k][0] + Math.round((rnd() - .5) * 20), R[k][1] + Math.round((rnd() - .5) * 20)); }
    else if (r < .9) await p.mouse.click(Math.round(rnd() * 1279), Math.round(rnd() * 719));
    else if (r < .96) await p.evaluate(n => PAGE_DAILY.test.skipDays(n), 1 + Math.floor(rnd() * 3));
    else await p.evaluate(() => { PAGE_DAILY.close(); PAGE_DAILY.open(document.getElementById('stage'), { persist: false }); PAGE_DAILY.test.speed(4); SHELL.test.noNav = true; });
    await p.evaluate(() => { if (SHELL.more) SHELL.more(false); if (SHELL.settings) SHELL.settings(false); }); await p.waitForTimeout(25);
  }
  await p.evaluate(() => { PAGE_DAILY.test.KNOB.autoOpenMs = 0; }); await p.waitForTimeout(400); if ((await st()).picking) await click('pick0'); await idle(40000, 'fuzz end'); s = await st();
  ok(s.open && !s.busy && !s.pending && s.parts < 900, 'fuzz end state ' + JSON.stringify([s.open, s.busy, s.pending, s.parts])); out.fuzz = { actions: acts, claims: s.total - claims0 };
  /* 8. measures: smallest text, nothing to press in the dock's 8 px, no page text under the shell's strips, the stand-in when there is no shell */
  await load(); await p.waitForTimeout(600);
  out.measure = await p.evaluate(() => { var min = 99, where = '', low = [], under = []; document.querySelectorAll('.dl-root *').forEach(function (e) { var cs = getComputedStyle(e), r = e.getBoundingClientRect(); if (cs.display === 'none' || cs.visibility === 'hidden' || !r.width) return;
      var own = Array.from(e.childNodes).some(function (n) { return n.nodeType === 3 && n.textContent.trim(); }); if (own) { var f = parseFloat(cs.fontSize); if (f < min) { min = f; where = e.textContent.slice(0, 30); } if (r.top < 60 || r.bottom > 644) under.push(e.textContent.slice(0, 20)); }
      if (e.dataset && e.dataset.k && r.bottom > 636) low.push(e.dataset.k); }); return { smallestTextPx: min, smallestIs: where, hitsInDock8px: low, textUnderShell: under }; });
  ok(out.measure.smallestTextPx >= 20, 'text under 20 px: ' + out.measure.smallestIs); ok(!out.measure.hitsInDock8px.length, 'a button in the lowest 8 px ' + out.measure.hitsInDock8px); ok(!out.measure.textUnderShell.length, 'text under the shell ' + out.measure.textUnderShell);
  await load('?mute=1&noshell=1'); s = await st(); ok(!s.shell && (await p.evaluate(() => document.querySelectorAll('.dl-ph').length)) === 2, 'no stand-in without the shell');
  await p.evaluate(() => PAGE_DAILY.test.speed(6)); await click('main'); await picking(); await click('pick0'); await idle(); s = await st(); ok(s.shown.beli === Math.round(s.beli) && /^COME BACK/.test(s.comeBack), 'stand-in flow ' + JSON.stringify([s.shown.beli, s.beli]));
  /* 9. ROUND 4: the prizes are PAID at the tap: a chest goes to PLAYER.chests, a luck boost to PLAYER.luckBoost, day 15 of 30 adds a DEEP-SEA CHEST, day 30 a KRAKEN'S CHEST */
  for (const c of [{ day: 3, streak: 2, total: 2, want: { gold: 1 } }, { day: 4, streak: 3, total: 3, luck: 1.5 }, { day: 1, streak: 0, total: 14, want: { regular: 1, deepsea: 1 } }, { day: 2, streak: 1, total: 29, want: { kraken: 1 } }, { day: 7, streak: 6, total: 6, want: { ruby: 1 } }]) {
    await load(); await p.evaluate(() => { PLAYER.chests = {}; PLAYER.luckBoost = null; }); await fresh({ day: c.day, streak: c.streak, total: c.total, speed: 6 });
    await click('main'); const got = await p.evaluate(() => ({ chests: PLAYER.chests, luck: PLAYER.luckBoost })); await picking(40000, 'r4 shells ' + c.day); await click('pick0'); await idle(40000, 'r4 idle ' + c.day);
    if (c.want) ok(JSON.stringify(got.chests) === JSON.stringify(c.want), 'r4 chests ' + JSON.stringify([c, got]));
    if (c.luck) ok(got.luck && got.luck.x === c.luck && got.luck.chests === 20, 'r4 luck ' + JSON.stringify(got));
    const s9 = await st(); ok(!s9.busy && /^COME BACK/.test(s9.comeBack), 'r4 end ' + c.day + ' ' + s9.comeBack); (out.r4 = out.r4 || []).push([c.day, c.total, got, s9.loops]);
  }
  console.log(JSON.stringify(out, null, 1)); console.log('fails', JSON.stringify(fails)); console.log('errors', JSON.stringify(errors.concat(fails)));
  await b.close(); process.exit(errors.length + fails.length ? 1 : 0);
})();

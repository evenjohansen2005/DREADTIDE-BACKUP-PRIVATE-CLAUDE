/* THE ROBOT TEST of the Daily page. Run:  node check.js   (needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1)
   Real mouse clicks only for play; test hooks only to set a day, to speed the clock and to read state. Must end with:  errors []  */
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const U = 'http://127.0.0.1:8765/fxkit/pages/daily/index.html';
(async () => {
  const b = await chromium.launch(), errors = [], fails = [], out = {};
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => errors.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errors.push('CON ' + m.text()); });
  const st = () => p.evaluate(() => PAGE_DAILY.test.state());
  const rects = () => p.evaluate(() => PAGE_DAILY.test.rects());
  const ok = (c, msg) => { if (!c) fails.push(msg); };
  async function load(q) { await p.goto(U + (q || '?mute=1&auto=0')); await p.waitForFunction(() => window.READY, null, { timeout: 20000 }); await p.waitForTimeout(250); }
  async function click(k) { const r = await rects(); if (!r[k]) return false; await p.mouse.click(r[k][0], r[k][1]); return true; }
  async function until(fn, ms, what) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(fn)) return true; await p.waitForTimeout(40); } fails.push('TIMEOUT ' + what); return false; }
  const idle = (ms, what) => until(() => !PAGE_DAILY.test.state().busy, ms || 20000, what || 'not idle');
  const picking = (ms, what) => until(() => PAGE_DAILY.test.state().picking, ms || 20000, what || 'no shells');
  async function fresh(o) { await p.evaluate(o => { var D = PLAYER.daily; D.tasks.forEach((t, i) => { t.got = false; t.have = [2, 9, 10, 0, 1][i]; }); D.crabDay = -1; D.playGot = [true, false, false, false]; PAGE_DAILY.test.force({ grade: null, near: null, mystery: null }); PAGE_DAILY.test.speed(o.speed || 1); PAGE_DAILY.test.set(o); }, o); await p.waitForTimeout(60); }

  /* 1. three fresh loads, played at real speed with real clicks, a different shell each time */
  out.loads = [];
  for (let i = 0; i < 3; i++) {
    await load(); let s = await st(); ok(s.ready && s.day === 3 && s.hint === 'TAP THE CLAM', 'load ' + i + ' first state ' + JSON.stringify([s.ready, s.day, s.hint]));
    const b0 = s.beli, t0 = Date.now(); await click('main'); await picking(12000, 'load ' + i + ' shells'); const tPick = Date.now() - t0; await click('pick' + i); await idle(15000, 'load ' + i + ' end');
    s = await st(); ok(!s.ready && s.streak === 3 && s.lit === 3 && /^NEXT TIDE/.test(s.hint), 'load ' + i + ' after claim ' + JSON.stringify([s.ready, s.streak, s.lit, s.hint]));
    ok(s.paid.length === 2 && s.paid[0].from === 'streak' && s.paid[1].shell === i && s.beli > b0, 'load ' + i + ' pay ' + JSON.stringify(s.paid)); ok(s.shown.beli === Math.round(s.beli), 'load ' + i + ' counter shows ' + s.shown.beli + ' has ' + s.beli);
    out.loads.push({ grade: s.res.grade, near: s.res.near, firstRewardMs: s.firstMs, toShellsMs: tPick, loopMs: s.loops[0] });
  }
  /* 2. every day of the week, the 30th, and the two kinds of missed day */
  out.days = [];
  const cases = [1, 2, 3, 4, 5, 6, 7].map(d => ({ day: d })).concat([{ day: 2, total: 29 }, { day: 7, total: 59 }, { day: 4, missed: 1 }, { day: 5, missed: 2 }, { day: 3, streak: 23 }]);
  for (const c of cases) {
    await fresh(Object.assign({ speed: 8 }, c)); let s = await st(); const want = c.total === 29 || c.total === 59 ? 'island' : c.missed === 2 ? 0 : c.day === 7 ? 'whale' : c.day - 1;
    ok(s.kind === want && s.ready, 'case ' + JSON.stringify(c) + ' kind ' + s.kind); ok(s.late === (c.missed === 1 ? 'kept' : c.missed === 2 ? 'restart' : 'ok'), 'case late ' + s.late);
    const r0 = s.rolls, tot0 = s.total; await click('main'); await picking(15000, 'case shells ' + JSON.stringify(c)); await click('pick1'); await idle(15000, 'case end ' + JSON.stringify(c)); s = await st();
    const day = c.missed === 2 ? 1 : c.day; ok(s.rolls === r0 + day + 2, 'case rolls ' + JSON.stringify(c) + ' ' + r0 + '>' + s.rolls); ok(s.total === tot0 + 1 && s.lit === day && s.day === day, 'case end state ' + JSON.stringify([c, s.total, s.lit, s.day]));
    if (want === 'island') ok(s.res.grade === 4 && s.gems >= 30, 'island pays legendary'); if (want === 'whale') ok(s.res.grade >= 2, 'whale at least rare'); if (c.missed === 2) ok(s.res.grade >= 1 && s.streak === 1, 'welcome back');
    if (c.missed === 1) ok(s.streak === 4, 'kept streak ' + s.streak);
    out.days.push([JSON.stringify(c), String(want), s.res.grade, s.loops[0]]);
  }
  /* 3. every tappable thing after every other (36 ordered pairs and more), each pair from a fresh day; nothing may get stuck */
  const things = ['main', 'task0', 'task1', 'task4', 'glass', 'crab', 'blank', 'go'];
  async function tap(k) { if (k === 'blank') return p.mouse.click(640, 250); if (k === 'go') { await click('task1'); await p.waitForTimeout(30); return click('go'); } return click(k); }
  let pairs = 0;
  for (const a of things) for (const c of things) {
    await fresh({ day: 4, speed: 6 }); await tap(a); await p.waitForTimeout(50); await tap(c); await p.waitForTimeout(50); pairs++;
    let s = await st(); if (s.ready && !s.busy) await click('main'); if (!(await st()).busy && (await st()).ready) fails.push('pair ' + a + '>' + c + ' main dead');
    await picking(12000, 'pair ' + a + '>' + c + ' shells'); await tap(c === 'main' ? 'blank' : c); await p.waitForTimeout(30); await click('pick2'); await idle(12000, 'pair ' + a + '>' + c + ' end');
    s = await st(); ok(!s.ready && s.streak === 4 && !s.pending, 'pair ' + a + '>' + c + ' end ' + JSON.stringify([s.ready, s.streak, s.pending]));
  }
  out.pairs = pairs; out.went = await p.evaluate(() => WENT.length);
  ok(out.went > 0, 'GO never called api.go');
  /* 4. the shells take themselves, and the tide opens the thing by itself */
  await fresh({ day: 2, speed: 6 }); await p.evaluate(() => { PAGE_DAILY.test.KNOB.autoOpenMs = 3000; }); await idle(1000); await until(() => PAGE_DAILY.test.state().busy, 6000, 'auto open'); await idle(25000, 'auto pick'); let s = await st();
  ok(s.paid.length === 2 && s.paid[0].how === 'auto' && s.paid[1].how === 'auto', 'auto ' + JSON.stringify(s.paid.map(x => x.how))); await p.evaluate(() => { PAGE_DAILY.test.KNOB.autoOpenMs = 0; });
  /* 5. closing in the middle loses nothing; opening again shows the claimed day */
  await load(); const before = await p.evaluate(() => PLAYER.beli); await click('main'); await p.waitForTimeout(700);
  const mid = await p.evaluate(() => { PAGE_DAILY.close(); return { beli: PLAYER.beli, streak: PLAYER.daily.streak, kids: document.getElementById('stage').children.length }; });
  ok(mid.beli >= before + 250000 + 125000 && mid.streak === 3 && mid.kids === 0, 'close mid show ' + JSON.stringify([before, mid]));
  await p.evaluate(() => PAGE_DAILY.open(document.getElementById('stage'), {})); s = await st(); ok(!s.ready && s.day === 3 && s.shown.beli === Math.round(mid.beli), 'reopen ' + JSON.stringify([s.ready, s.day, s.shown.beli]));
  /* 6. days passing: next day, then away once (kept), then away again (new route, the road to 30 kept) */
  await p.evaluate(() => PAGE_DAILY.test.speed(8)); s = await p.evaluate(() => PAGE_DAILY.test.skipDays(1)); ok(s.ready && s.day === 4 && s.late === 'ok', 'next day ' + JSON.stringify([s.day, s.late]));
  await click('main'); await picking(); await click('pick0'); await idle();
  s = await p.evaluate(() => PAGE_DAILY.test.skipDays(3)); ok(s.ready && s.day === 5 && s.late === 'kept' && /KEPT YOUR PLACE/.test(s.banner), 'kept ' + JSON.stringify([s.day, s.late, s.banner]));
  await click('main'); await picking(); await click('pick0'); await idle(); s = await st(); ok(s.streak === 5, 'kept streak');
  s = await p.evaluate(() => PAGE_DAILY.test.skipDays(3)); ok(s.ready && s.day === 1 && s.late === 'restart' && /WELCOME BACK/.test(s.banner), 'restart ' + JSON.stringify([s.day, s.late, s.banner]));
  await click('main'); await picking(); await click('pick0'); await idle(); s = await st(); ok(s.streak === 1 && s.total === 6, 'restart keeps total ' + JSON.stringify([s.streak, s.total]));
  /* 7. a random-click fuzz: 240 actions, real clicks, days skipped at random, the clock fast */
  await load('?mute=1&auto=2500'); await p.evaluate(() => PAGE_DAILY.test.speed(4)); let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  let acts = 0, claims0 = (await st()).total;
  for (; acts < 240; acts++) {
    const r = rnd(), R = await rects(), keys = Object.keys(R);
    if (r < .55 && keys.length) { const k = keys[Math.floor(rnd() * keys.length)]; await p.mouse.click(R[k][0] + Math.round((rnd() - .5) * 20), R[k][1] + Math.round((rnd() - .5) * 20)); }
    else if (r < .9) await p.mouse.click(Math.round(rnd() * 1279), Math.round(rnd() * 719));
    else if (r < .96) await p.evaluate(n => PAGE_DAILY.test.skipDays(n), 1 + Math.floor(rnd() * 3));
    else await p.evaluate(() => { PAGE_DAILY.close(); PAGE_DAILY.open(document.getElementById('stage'), { go: function (g) { WENT.push(g); } }); PAGE_DAILY.test.speed(4); });
    await p.waitForTimeout(rnd() < .2 ? 120 : 25);
  }
  await p.evaluate(() => { PAGE_DAILY.test.KNOB.autoOpenMs = 0; }); await idle(30000, 'fuzz end stuck'); s = await st(); out.fuzz = { actions: acts, claims: s.total - claims0, parts: s.parts, banner: s.banner };
  ok(!s.busy && !s.picking && !s.pending, 'fuzz left ' + JSON.stringify([s.busy, s.picking, s.pending]));
  if (s.ready) { await click('main'); await picking(15000, 'after fuzz shells'); await click('pick1'); await idle(15000, 'after fuzz end'); }
  /* 8. measures at rest: chrome share, smallest text, text on text; and the wait from tap to the first coin in the counter at real speed */
  async function measure(q) {
    await load(q); await p.waitForTimeout(1300);
    return p.evaluate(() => { var root = document.querySelector('.dl-root'), R = root.getBoundingClientRect(), chrome = 0, small = [], boxes = [], over = [], els = [];
      root.querySelectorAll('.dl-plate').forEach(e => { var r = e.getBoundingClientRect(); if (r.width && getComputedStyle(e).display !== 'none') chrome += r.width * r.height; });
      root.querySelectorAll('*').forEach(e => { if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return; var cs = getComputedStyle(e), r = e.getBoundingClientRect(); if (cs.display === 'none' || cs.visibility === 'hidden' || !r.width) return; var f = parseFloat(cs.fontSize); if (f < 20) small.push(f + ' ' + e.textContent); boxes.push([e.textContent.slice(0, 18), r.left, r.top, r.right, r.bottom, f]); els.push(e); if (!e.closest('.dl-plate')) chrome += r.width * r.height; });
      for (var i = 0; i < boxes.length; i++) for (var j = i + 1; j < boxes.length; j++) { var a = boxes[i], b = boxes[j]; if (a[1] < b[3] && b[1] < a[3] && a[2] < b[4] && b[2] < a[4] && !els[i].contains(els[j]) && !els[j].contains(els[i])) over.push(a[0] + ' / ' + b[0]); }
      return { chromePct: Math.round(chrome / (R.width * R.height) * 1000) / 10, smallestPx: Math.min.apply(null, boxes.map(b => b[5])), under20: small, overlaps: over, texts: boxes.length }; });
  }
  out.rest = await measure('?mute=1&auto=0'); out.restClaimed = await measure('?mute=1&auto=0&day=5&claimed=1'); out.restKept = await measure('?mute=1&auto=0&day=4&missed=1');
  [out.rest, out.restClaimed, out.restKept].forEach((m, i) => { ok(m.chromePct <= 18, 'chrome ' + i + ' ' + m.chromePct); ok(!m.under20.length, 'small text ' + m.under20); ok(!m.overlaps.length, 'text on text ' + i + ' ' + m.overlaps); });
  out.firstReward = {};
  for (const g of [0, 2, 4]) { await load('?mute=1&auto=0&grade=' + g + '&near=' + (g === 2 ? 1 : 0)); const t0 = Date.now(); await click('main'); await until(() => PAGE_DAILY.test.state().firstMs !== null, 9000, 'first reward g' + g); out.firstReward['grade' + g] = { realMs: Date.now() - t0, gameMs: (await st()).firstMs };
    /* text on text while the shells wait */ await picking(15000, 'm shells'); const ov = await p.evaluate(() => { var bx = []; document.querySelectorAll('.dl-root *').forEach(e => { if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return; var cs = getComputedStyle(e), r = e.getBoundingClientRect(); if (cs.display === 'none' || cs.visibility === 'hidden' || !r.width) return; bx.push([e.textContent.slice(0, 14), r.left, r.top, r.right, r.bottom]); }); var o = []; for (var i = 0; i < bx.length; i++) for (var j = i + 1; j < bx.length; j++) { var a = bx[i], b = bx[j]; if (a[1] < b[3] && b[1] < a[3] && a[2] < b[4] && b[2] < a[4]) o.push(a[0] + ' / ' + b[0]); } return o; }); ok(!ov.length, 'text on text at the shells ' + ov); }
  ok(out.firstReward.grade0.realMs <= 3000 && out.firstReward.grade4.realMs <= 3500, 'first reward too slow ' + JSON.stringify(out.firstReward));
  console.log(JSON.stringify(out, null, 1)); console.log('fails', JSON.stringify(fails)); console.log('errors', JSON.stringify(errors));
  await b.close(); process.exit(errors.length || fails.length ? 1 : 0);
})();

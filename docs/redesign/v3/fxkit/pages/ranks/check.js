/* Robot check + stills of RANKS. Run (server on 8765):  node docs/redesign/v3/fxkit/pages/ranks/check.js   [PORT=8790 to use another server]
   Real mouse clicks on the page's own hit boxes (PAGE_RANKS.test.rects()). Writes shots/*.png; must end with fails [] and errors []. */
let PW; try { PW = require('playwright'); } catch (e) { PW = require('/opt/node-tools/node_modules/playwright'); }
const path = require('path'), OUT = path.join(__dirname, 'shots'), U = 'http://127.0.0.1:' + (process.env.PORT || 8765) + '/fxkit/pages/ranks/index.html';
(async () => {
  const b = await PW.chromium.launch(), errors = [], fails = [], log = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => errors.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errors.push('CON ' + m.text()); });
  const st = () => p.evaluate(() => PAGE_RANKS.test.state());
  const ok = (c, m) => { if (!c) fails.push(m); else log.push('ok ' + m); };
  async function load(q) { await p.goto(U + (q || '')); await p.waitForFunction(() => window.READY, null, { timeout: 20000 }); await p.evaluate(() => { if (window.SHELL && SHELL.test) SHELL.test.noNav = true; }); }
  async function click(id) { const r = await p.evaluate(() => PAGE_RANKS.test.rects()); if (!r[id]) { fails.push('no hit box ' + id); return false; } await p.mouse.click(r[id][0], r[id][1]); return true; }
  const shot = n => p.screenshot({ path: path.join(OUT, n + '.png') });
  const settle = 2600;

  /* 1. the opening, filmed: rows slide in, 3rd then 2nd then 1st land */
  await load(); await p.waitForTimeout(430); await shot('open_1_slide'); await p.waitForTimeout(420); await shot('open_2_land'); await p.waitForTimeout(settle); let s = await st();
  ok(s.board === 'deep' && s.scope === 'global' && s.period === 'week', 'opens on DEEPEST / GLOBAL / THIS WEEK'); ok(s.n === 100 && s.sorted && s.unique, '100 rows, sorted, unique names');
  ok(!s.inside && s.pinned === '#100+' && /TO ENTER THE TOP 100/.test(s.gap), 'outside the top 100: pinned row says #100+ and the gap (' + s.gap + ')');
  ok(s.youVal + parseInt(s.gap.replace(/,/g, '')) - 1 === s.last, 'the gap is honest: your value + gap - 1 = the value of #100 (' + s.youVal + ' + ' + parseInt(s.gap) + ' vs ' + s.last + ')');
  await shot('main');
  /* 2. every board by a real click on its tab */
  for (const id of ['drop', 'hit', 'bounty', 'boss', 'catch', 'crew', 'deep']) { await click('tab_' + id); await p.waitForTimeout(settle); s = await st(); ok(s.board === id && s.sorted && s.unique && s.scroll === 0, 'tab ' + id + ' (top: ' + s.top[0] + ')'); await shot('board_' + id); }
  /* 3. scope + period toggles */
  for (const sc of ['server', 'friends', 'global']) { await click('scope_' + sc); await p.waitForTimeout(sc === 'global' ? 300 : settle); s = await st(); ok(s.scope === sc && (sc === 'global' ? s.n === 100 : s.n < 20 && s.inside), 'scope ' + sc + ': ' + s.n + ' rows, you ' + s.pinned); if (sc !== 'global') await shot('scope_' + sc); }
  await click('period_all'); await p.waitForTimeout(300); s = await st(); ok(s.period === 'all', 'ALL TIME'); await click('period_week'); await p.waitForTimeout(200);
  await click('f2p'); await p.waitForTimeout(settle); s = await st(); ok(s.f2p && s.inside && s.youRank === 61, 'FREE TO PLAY ONLY: you are #' + s.youRank); await shot('f2p'); await click('f2p'); await p.waitForTimeout(200);
  /* 4. inside the top 100: BIGGEST CATCH, ALL TIME; a click on the pinned row scrolls to your row, which lights up */
  await click('tab_catch'); await p.waitForTimeout(200); await click('period_all'); await p.waitForTimeout(settle); s = await st(); ok(s.inside && s.youRank === 37 && !s.youVisible && /TO PASS/.test(s.gap), 'inside: #' + s.youRank + ', ' + s.gap);
  await shot('you_inside_pinned'); await click('me'); await p.waitForTimeout(900); s = await st(); ok(s.youVisible && s.scroll > 0, 'the pinned row finds your row (scroll ' + s.scroll + ')'); await shot('you_inside_found');
  /* 5. scrolling: the wheel moves whole rows and stops at the ends */
  await p.mouse.move(900, 300); await p.mouse.wheel(0, 100000); await p.waitForTimeout(900); s = await st(); ok(s.scroll === s.max && s.max > 0, 'wheel to the end (' + s.scroll + ' of ' + s.max + ')'); await shot('scrolled_end');
  await p.mouse.wheel(0, -100000); await p.waitForTimeout(1600); s = await st(); ok(s.scroll === 0, 'wheel back to the top (' + s.scroll + ')');
  /* 6. you ON the podium (find a board where the mock puts you in a server's top three) */
  let pod = null; for (const id of ['deep', 'drop', 'hit', 'bounty', 'boss', 'catch']) { for (const sc of ['friends', 'server']) { for (const pe of ['week', 'all']) { if (pod) continue; await p.evaluate(o => PAGE_RANKS.test.set(o), { board: id, scope: sc, period: pe }); s = await st(); if (s.inside && s.youRank <= 3) pod = id + '/' + sc + '/' + pe; } } }
  if (pod) { await p.waitForTimeout(settle); await shot('you_on_podium'); log.push('ok you on the podium at ' + pod + ' (#' + s.youRank + ')'); } else log.push('note: the mock never puts you on a podium');
  /* 7. the captain's card: a row, a podium captain, the X, the shade */
  await p.evaluate(() => PAGE_RANKS.test.set({ board: 'drop', scope: 'global', period: 'all' })); await p.waitForTimeout(settle);
  await click('row5'); await p.waitForTimeout(500); s = await st(); ok(!!s.card, 'a row opens the captain\'s card (' + s.card + ')'); await shot('card_row'); await click('cardx'); await p.waitForTimeout(150); s = await st(); ok(!s.card, 'X closes it');
  await click('pod1'); await p.waitForTimeout(500); s = await st(); ok(!!s.card, 'the #1 captain opens a card'); await shot('card_first'); await p.mouse.click(40, 600); await p.waitForTimeout(150); s = await st(); ok(!s.card, 'a click beside the card closes it');
  /* 8. fuzz: 200 real clicks anywhere in the body */
  for (let i = 0; i < 200; i++) { await p.mouse.click(10 + Math.random() * 1260, 62 + Math.random() * 576); if (i % 10 === 0) await p.waitForTimeout(50); }
  await p.waitForTimeout(400); s = await st(); errors.push(...s.errors);
  /* 9. frame rate, 2 s */
  await load('?board=drop&period=all'); await p.waitForTimeout(1500); const fps = await p.evaluate(() => new Promise(done => { let n = 0, t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else done(Math.round(n / 2)); })(); })); log.push('fps ' + fps);
  console.log(log.join('\n')); console.log('fails', JSON.stringify(fails)); console.log('errors', JSON.stringify(errors));
  await b.close();
})();

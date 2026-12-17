/* Brief 074 check (round 2), desk only (1280x720). From /home/user/Ny mappe, preview server on 8765:
     node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-frame.js
   Real mouse clicks on MODES, every mode card, X / outside / Escape, PAUSE / PLAY, the STATS chip and its X, the captain chip, every swatch, DONE.
   Each click must show its own DOM/style change within 100 ms (else it is a dead click). Lets the fight run 30 s, then reads the stats.
   Writes run-frame.json and f4-rest.png, f3-stats.png, f3-paused.png, f3-modes.png, f3-custom.png, f3-boss-intent.png, f4-settings.png. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const HERE = __dirname, URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html';
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })).newPage();
  const bad = { pageerror: [], console: [], failed: [] };
  p.on('pageerror', e => bad.pageerror.push(String(e.message)));
  p.on('console', m => { if (m.type() === 'error') bad.console.push(m.text().slice(0, 300)); });
  p.on('requestfailed', r => bad.failed.push(r.url())); p.on('response', r => { if (r.status() >= 400) bad.failed.push(r.status() + ' ' + r.url()); });
  const ev = (f, a) => p.evaluate(f, a);
  const rep = { clicks: 0, dead: [], answers: [] };
  await p.goto(URL); await p.waitForFunction(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready && HUD.extra, null, { timeout: 15000 });
  await p.mouse.move(5, 300); await p.waitForTimeout(3000);
  await p.screenshot({ path: path.join(HERE, 'f4-rest.png') });
  const centre = sel => ev(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
  /* one click: name, where (selector or {x,y}), the visible answer to wait for (a page function) */
  const click = async (name, where, answer, arg) => {
    const at = typeof where === 'string' ? await centre(where) : where; rep.clicks++;
    const t0 = Date.now(); await p.mouse.click(at.x, at.y);
    let ok = true; try { await p.waitForFunction(answer, arg, { timeout: 100, polling: 'raf' }); } catch (e) { ok = false; }
    rep.answers.push({ name, ok, ms: Date.now() - t0 }); if (!ok) rep.dead.push(name); return ok; };
  const open = () => document.getElementById('hud').classList.contains('x-mopen');
  /* MODES */
  await click('MODES opens', '[data-k=modes]', open);
  await p.waitForTimeout(250); await p.screenshot({ path: path.join(HERE, 'f3-modes.png') });
  for (const k of ['story', 'horde', 'bossrush']) await click('mode ' + k + ' (locked)', '[data-k=mode-' + k + ']', kk => { const c = document.querySelector('[data-k=mode-' + kk + ']'); return c.classList.contains('shake') && c.querySelector('.x-mline').textContent === 'LOCKED'; }, k);
  rep.bestLine = await ev(() => document.querySelector('[data-k=mode-endless] .x-mline').textContent);
  await click('mode endless closes', '[data-k=mode-endless]', () => !document.getElementById('hud').classList.contains('x-mopen'));
  await click('MODES opens again', '[data-k=modes]', open);
  await click('X closes', '[data-k=modes-x]', () => !document.getElementById('hud').classList.contains('x-mopen'));
  await click('MODES opens again', '[data-k=modes]', open);
  await click('outside closes', { x: 200, y: 300 }, () => !document.getElementById('hud').classList.contains('x-mopen'));
  await click('MODES opens again', '[data-k=modes]', open);
  rep.clicks++; await p.keyboard.press('Escape'); rep.escapeCloses = await ev(() => !document.getElementById('hud').classList.contains('x-mopen'));
  if (!rep.escapeCloses) rep.dead.push('Escape');
  /* pause */
  const paused = () => document.getElementById('hud').classList.contains('x-paused');
  const t0 = await ev(() => SLICE.state().t);
  await click('PAUSE on', '[data-k=pause]', () => document.getElementById('hud').classList.contains('x-paused') && document.querySelector('.x-pause span').textContent === 'PLAY');
  await p.waitForTimeout(1000); await p.screenshot({ path: path.join(HERE, 'f3-paused.png') });
  rep.pauseFreezes = await ev(t => SLICE.state().t - t, t0); /* > 0.5 means the fight ran on under the veil */
  await click('PLAY (pause off)', '[data-k=pause]', () => !document.getElementById('hud').classList.contains('x-paused') && document.querySelector('.x-pause span').textContent === 'PAUSE');
  /* 30 s of fight, then the stats */
  await p.mouse.move(5, 300); await p.waitForTimeout(30000);
  rep.stats = await ev(() => HUD.extra.stats()); rep.chipText = await ev(() => document.querySelector('.x-stats b').textContent);
  await click('STATS opens', '[data-k=stats]', () => document.getElementById('hud').classList.contains('x-sopen'));
  await p.waitForTimeout(600); await p.screenshot({ path: path.join(HERE, 'f3-stats.png') });
  rep.statsPanel = await ev(() => Array.from(document.querySelectorAll('.x-srow')).map(r => r.textContent));
  await click('STATS X closes', '[data-k=stats-x]', () => !document.getElementById('hud').classList.contains('x-sopen'));
  await click('STATS opens again', '[data-k=stats]', () => document.getElementById('hud').classList.contains('x-sopen'));
  await click('STATS chip closes', '[data-k=stats]', () => !document.getElementById('hud').classList.contains('x-sopen'));
  rep.crewJobs = await ev(() => Array.from(document.querySelectorAll('.x-cjob')).map(e => e.textContent));
  /* sound + settings */
  await click('SETTINGS opens', '[data-k=settings]', () => document.getElementById('hud').classList.contains('x-setopen'));
  rep.settings = { before: await ev(() => Object.assign({}, window.SLICE_VOL, window.SLICE_OPTS)) };
  await ev(() => { window.__ev = []; ['slice-volume', 'slice-opts', 'slice-mute'].forEach(n => addEventListener(n, e => window.__ev.push(n))); });
  for (const [k, to] of [['master', 0.25], ['music', 0.9], ['sfx', 0.55]]) {
    const r = await ev(s => { const e = document.querySelector('[data-k=slider-' + s + ']').getBoundingClientRect(); return { x: e.left, y: e.top + e.height / 2, w: e.width }; }, k); rep.clicks++;
    const v0 = await ev(s => window.SLICE_VOL[s], k); await p.mouse.move(r.x + r.w * 0.5, r.y); await p.mouse.down(); await p.mouse.move(r.x + r.w * 0.7, r.y, { steps: 3 }); await p.mouse.move(r.x + r.w * to, r.y, { steps: 6 }); await p.mouse.up();
    let ok = true; try { await p.waitForFunction(([s, v]) => window.SLICE_VOL[s] !== v, [k, v0], { timeout: 100 }); } catch (e) { ok = false; } rep.answers.push({ name: 'drag ' + k, ok }); if (!ok) rep.dead.push('drag ' + k); }
  await click('mute on', '[data-k=mute]', () => window.SLICE_MUTED === true && document.querySelector('.x-mute').classList.contains('off'));
  await click('mute off', '[data-k=mute]', () => window.SLICE_MUTED === false && !document.querySelector('.x-mute').classList.contains('off'));
  await click('mute on again', '[data-k=mute]', () => window.SLICE_MUTED === true);
  for (const k of ['shake', 'numbers']) await click('switch ' + k, '[data-k=switch-' + k + ']', s => window.SLICE_OPTS[s] === false && document.querySelector('[data-k=switch-' + s + ']').textContent === 'OFF', k);
  /* a code: typed into the field (keys must not reach the fight: the gap keys 1/2/3 are typed too), then CLAIM */
  await click('code field focus', '[data-k=code]', () => document.activeElement === document.querySelector('[data-k=code]'));
  const gap0 = await ev(() => SLICE.state().gap); await p.keyboard.type('pirate123gold'); rep.codeValue = await ev(() => document.querySelector('[data-k=code]').value); rep.gapUnchangedByTyping = (await ev(() => SLICE.state().gap)) === gap0;
  await click('CLAIM', '[data-k=claim]', () => document.querySelector('.x-cmsg').textContent === 'CODE NOT FOUND' && document.querySelector('[data-k=code]').classList.contains('shake'));
  await p.waitForTimeout(120); await p.screenshot({ path: path.join(HERE, 'f4-settings.png') });
  await p.waitForTimeout(1600); rep.msgGone = await ev(() => document.querySelector('.x-cmsg').textContent === '');
  rep.settings.after = await ev(() => Object.assign({}, window.SLICE_VOL, window.SLICE_OPTS)); rep.settings.events = await ev(() => window.__ev.slice());
  await click('SETTINGS X closes', '[data-k=settings-x]', () => !document.getElementById('hud').classList.contains('x-setopen'));
  await click('SETTINGS opens again', '[data-k=settings]', () => document.getElementById('hud').classList.contains('x-setopen'));
  rep.clicks++; await p.keyboard.press('Escape'); if (await ev(() => document.getElementById('hud').classList.contains('x-setopen'))) rep.dead.push('Escape settings');
  /* customize */
  const copen = () => document.getElementById('hud').classList.contains('x-copen');
  await click('captain chip opens', '[data-k=captain]', copen);
  rep.rows = await ev(() => Array.from(document.querySelectorAll('.x-rl')).map(e => e.textContent)); rep.failedFamilies = await ev(() => HUD.extra.failed());
  rep.families = await ev(() => HUD.extra.families());
  const fightSig = () => ev(() => { const c = document.getElementById('fight'); return c.width + 'x' + c.height; });
  for (const f of rep.rows.map(r => r.toLowerCase())) for (const i of [1, 2, 3, 4, 5, 0]) {
    await click('swatch ' + f + ' ' + i, '[data-k=sw-' + f + '-' + i + ']', a => { const s = document.querySelector('[data-k=sw-' + a + ']'); return s.classList.contains('on') && s.classList.contains('pick'); }, f + '-' + i); }
  /* the look for the picture: blue hair, dark shirt... */
  for (const k of ['hair-4', 'shirt-2', 'scarf-2']) if (await ev(s => !!document.querySelector('[data-k=sw-' + s + ']'), k)) await click('swatch ' + k, '[data-k=sw-' + k + ']', a => document.querySelector('[data-k=sw-' + a + ']').classList.contains('on'), k);
  await p.waitForTimeout(300); await p.screenshot({ path: path.join(HERE, 'f3-custom.png') });
  rep.look = await ev(() => HUD.extra.look);
  await click('DONE closes', '[data-k=custom-done]', () => !document.getElementById('hud').classList.contains('x-copen'));
  /* boss intent: jump to the boss (test hook, read only) and, while the fight half has no boss.next yet, a MOCK of it: SLAM on the captain, 3 s, then ANCHOR on all, 2.4 s */
  await ev(() => SLICE.test.jump(5)); await p.waitForFunction(() => !!SLICE.state().boss, null, { timeout: 20000 });
  rep.realNext = await ev(() => !!SLICE.state().boss.next);
  await ev(() => { if (SLICE.state().boss.next) return; const real = SLICE.state, t0 = performance.now(), M = [['SLAM', 3000, 'captain'], ['ANCHOR', 2400, 'all'], ['HOOK', 2600, 'wren']];
    SLICE.state = function () { const s = real(); if (s.boss && !s.boss.next) { let e = (performance.now() - t0) % 8000, i = 0; while (e > M[i][1]) { e -= M[i][1]; i = (i + 1) % 3; } s.boss.next = { move: M[i][0], inMs: M[i][1] - e, total: M[i][1], target: M[i][2], mock: true }; } return s; }; });
  await p.waitForTimeout(1000); try { await p.waitForFunction(() => { const w = parseFloat(document.querySelector('.x-inbar u').style.width); return document.getElementById('hud').classList.contains('x-inon') && w > 30 && w < 80; }, null, { timeout: 15000, polling: 20 }); } catch (e) { rep.intentMid = 'not seen'; }
  await p.screenshot({ path: path.join(HERE, 'f3-boss-intent.png') });
  rep.intent = await ev(() => ({ on: document.getElementById('hud').classList.contains('x-inon'), name: document.querySelector('.x-inname').textContent, fill: document.querySelector('.x-inbar u').style.width }));
  rep.intentFlash = await ev(() => document.querySelector('.x-inbar u').style.background);
  /* nothing added may lie inside y 120-516 (open panels excepted); no two pieces of the frame may overlap */
  rep.geom = await ev(() => { const a = document.getElementById('hud').getBoundingClientRect(), R = n => { const r = n.getBoundingClientRect(); return { x: Math.round(r.left - a.left), y: Math.round(r.top - a.top), w: Math.round(r.width), h: Math.round(r.height) }; };
    const P = HUD.extra.pieces(), out = { pieces: {}, inBand: [], overlaps: [] }; for (const k in P) out.pieces[k] = R(P[k]);
    ['h-rib', 'h-warn'].forEach(c => { out.pieces[c] = R(document.querySelector('.' + c)); });
    for (const k of ['modes', 'intent', 'pause', 'stats', 'crew0', 'crew1', 'h-rib', 'h-warn']) { const r = out.pieces[k]; if (k === 'h-rib' || k === 'h-warn') { if (r.y < 120) out.inBand.push(k + ' starts at y ' + r.y); continue; } if (r.y < 516 && r.y + r.h > 120) out.inBand.push(k); }
    const solid = { modes: P.modes, intent: P.intent, gear: P.gear, pause: P.pause, stats: P.stats, crew0: P.crew0, crew1: P.crew1, plate: HUD.el.plate, chip: HUD.el.chip, goal: HUD.el.goal, auto: HUD.el.auto, spd: HUD.el.spd, coins: HUD.el.coins, gap: HUD.el.gap, hpl: HUD.el.hpl, bar: HUD.el.bar };
    HUD.el.cards.forEach((c, i) => { solid['card' + i] = c.el; }); document.querySelectorAll('.h-tf').forEach((t, i) => { solid['tab' + i] = t; });
    const ks = Object.keys(solid), rs = ks.map(k => R(solid[k]));
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) { const A = rs[i], B = rs[j]; const ox = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x), oy = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y); if (ox > 0 && oy > 0) out.overlaps.push(ks[i] + ' x ' + ks[j] + ' (' + ox + 'x' + oy + ')'); }
    out.cards = HUD.el.cards.map(c => R(c.el)); out.hp = R(HUD.el.hp); out.offStage = ks.filter((k, i) => rs[i].x < 0 || rs[i].x + rs[i].w > 1280); return out; });
  /* text cut off: any of our labels wider than its box */
  rep.clipped = await ev(() => Array.from(document.querySelectorAll('.x-gear span,.x-srow2 span,.x-claim,.x-shead,.x-inname,.x-scol b,.x-modes span,.x-pause span,.x-stats b,.x-srow,.x-cjob,.x-mname,.x-mline,.x-cname,.x-rl,.x-later,.x-done,.x-title,.h-card .nm,.h-hpl,.h-bar b')).filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > e.parentElement.getBoundingClientRect().right + 1).map(e => e.className + ': ' + e.textContent));
  rep.loopErrors = await ev(() => SLICE.test.errors());
  rep.bad = { pageerror: bad.pageerror.length, console: bad.console.length, failed: bad.failed.length, list: bad };
  fs.writeFileSync(path.join(HERE, 'run-frame.json'), JSON.stringify(rep, null, 1));
  console.log(JSON.stringify({ errors: rep.bad, clicks: rep.clicks, dead: rep.dead, settings: rep.settings, code: [rep.codeValue, rep.gapUnchangedByTyping, rep.msgGone], intent: rep.intent, realNext: rep.realNext, intentFlash: rep.intentFlash, pauseRanOn: rep.pauseFreezes, stats: rep.stats, chip: rep.chipText, panel: rep.statsPanel, crewJobs: rep.crewJobs, rows: rep.rows, failed: rep.failedFamilies, bestLine: rep.bestLine, inBand: rep.geom.inBand, overlaps: rep.geom.overlaps, offStage: rep.geom.offStage, clipped: rep.clipped, loopErrors: rep.loopErrors }, null, 1));
  await b.close();
})();

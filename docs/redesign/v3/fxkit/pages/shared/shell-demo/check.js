/* THE SHELL's robot. Run from inside "/home/user/Ny mappe":  node docs/redesign/v3/fxkit/pages/shared/shell-demo/check.js
   (server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1). Real mouse clicks. Must end with: errors [] */
const { chromium } = require('playwright');
const U = 'http://127.0.0.1:8765/fxkit/pages/shared/shell-demo/index.html';
(async () => {
  const b = await chromium.launch(), errors = [], fails = []; let n = 0;
  const ok = (c, what) => { n++; if (!c) fails.push(what); };
  async function open(q, vp) { const c = await b.newContext({ viewport: vp || { width: 1280, height: 720 } }), p = await c.newPage(); p.on('pageerror', e => errors.push(String(e))); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('requestfailed', r => { if (!(/\.webm$/.test(r.url()) && /ABORTED/.test((r.failure() || {}).errorText || ''))) errors.push('failed ' + r.url()); });   /* a click sound cut off by leaving the page is not a fault */
    p.on('request', r => { if (!/^http:\/\/127\.0\.0\.1:8765\/|^data:|^blob:/.test(r.url())) errors.push('outside request ' + r.url()); });
    await p.goto(U + (q || '')); await p.waitForFunction('window.DEMO_READY'); await p.evaluate(() => document.fonts.ready); return p; }
  const st = p => p.evaluate(() => SHELL.test.state());
  const tab = (p, id) => p.click('.sh-tab[data-p=' + id + ']'), tile = (p, id) => p.click('.sh-tile[data-p=' + id + ']');

  for (let load = 0; load < 3; load++) {                                   // three fresh loads
    const p = await open('?nonext'); let s = await st(p);
    ok(await p.evaluate(() => document.fonts.check("20px 'Jersey 25'")), 'pixel font loaded from the local file');
    ok(s.iconWarnings.length === 0, 'icon maps are square: ' + s.iconWarnings); ok(s.page === 'home' && s.lit.join() === 'home', 'HOME is the one lit tab');
    ok(s.text.name === 'K0RSAIR' && s.text.lv === 'LV 12' && s.text.title === 'HOME', 'name, level, title'); ok(s.text.beli === '2.5M' && s.text.gems === '40' && s.text.pearls === '60', 'counters read PLAYER: ' + JSON.stringify(s.text));
    ok(s.dock.y === 644 && s.dock.h === 76 && s.top.h === 60, 'dock 76 and strip 60'); ok(await p.evaluate(() => SHELL.safe.top === 60 && SHELL.safe.bottom === 76 && SHELL.safe.height === 584 && SHELL.body.offsetHeight === 584), 'safe area');
    ok(s.tabs.length === 6 && s.tabs.every(t => t.h >= 76), 'six tabs');
    // counters follow PLAYER.changed, and coins fly then land
    await p.click('#dSpend'); await p.waitForTimeout(700); s = await st(p); ok(s.shown.beli === 2499000, 'spend shows: ' + s.shown.beli);
    await p.click('#dBeli'); ok(await p.evaluate(() => PLAYER.beli) === 2504000, 'coins() adds to PLAYER at once'); s = await st(p); ok(s.flying > 0 && s.shown.beli < 2504000, 'coins are in the air and the counter waits');
    await p.click('#dGems'); await p.click('#dPearls'); await p.waitForFunction(() => SHELL.test.state().flying === 0, null, { timeout: 5000 }); await p.waitForTimeout(100); s = await st(p);
    ok(s.shown.beli === 2504000 && s.shown.gems === 43 && s.shown.pearls === 72, 'all landed: ' + JSON.stringify(s.shown)); ok(await p.evaluate(() => document.querySelectorAll('.sh-fx canvas').length) === 0, 'no coin left behind');
    ok(await p.evaluate(() => SHELL.coins(100, 300, 50, 'beli', { add: false }).then(() => PLAYER.beli)) === 2504000, 'add:false is only the picture');
    await p.click('#dLevel'); ok((await st(p)).text.lv === 'LV 13', 'level follows');
    // badges
    await p.click('#dTrain'); await p.click('#dDaily'); await p.click('#dDaily'); s = await st(p); ok(s.tabs.find(t => t.id === 'train').badge === '1' && s.tabs.find(t => t.id === 'more').badge === '2', 'badge on TRAIN, and DAILY counts on MORE');
    // unbuilt tab: a sign, no navigation
    await tab(p, 'jobs'); s = await st(p); ok(/JOBS IS COMING SOON/.test(s.sign) && s.navs.length === 0 && s.page === 'home', 'unbuilt page shows the coming sign');
    // the drawer
    await tab(p, 'more'); await p.waitForTimeout(300); s = await st(p); ok(s.drawer && s.lit.join() === 'more', 'MORE opens the map and is the lit tab'); ok(await p.evaluate(() => document.querySelectorAll('.sh-tile').length) === 18, '18 tiles');
    ok(s.tiles.includes('home:here') && s.tiles.includes('fishing:open') && s.tiles.includes('upgrades:open') && s.tiles.includes('daily:open') && s.tiles.includes('gear:coming') && s.tiles.includes('dungeon:locked') && s.tiles.includes('rebirth:locked') && s.tiles.includes('settings:open'), 'tile states: ' + s.tiles);
    ok(await p.evaluate(() => /beat 6 bosses/.test(SHELL.test.tile('dungeon').textContent) && /3 \/ 6/.test(SHELL.test.tile('dungeon').textContent) && SHELL.test.tile('daily').querySelector('.sh-bdg.on').textContent === '2'), 'locked tile is a goal; DAILY tile has its badge');
    ok(await p.evaluate(() => [...document.querySelectorAll('.sh *')].filter(e => e.children.length === 0 && e.textContent.trim() && e.offsetParent && parseFloat(getComputedStyle(e).fontSize) < 20).length) === 0, 'no text under 20 px');
    ok(await p.evaluate(() => { const g = document.querySelector('.sh-grid').getBoundingClientRect(), d = document.querySelector('.sh-drawer').getBoundingClientRect(); return g.bottom <= d.bottom && g.right <= d.right && [...document.querySelectorAll('.sh-tile')].every(t => { const r = t.getBoundingClientRect(); return [...t.querySelectorAll('b:not(.sh-bdg),em,.sh-tag')].every(e => { const q = e.getBoundingClientRect(); return e.scrollWidth <= e.clientWidth + 1 && q.right <= r.right && q.bottom <= r.bottom - 4; }); }); }), 'tiles fit and no text spills');
    await tile(p, 'dungeon'); s = await st(p); ok(/DUNGEON OPENS WHEN YOU BEAT 6 BOSSES/.test(s.sign) && s.drawer, 'locked tile says its goal'); await tile(p, 'crew'); ok(/CREW IS COMING SOON/.test((await st(p)).sign), 'coming tile');
    await p.keyboard.press('Escape'); await p.waitForTimeout(300); s = await st(p); ok(!s.drawer && s.lit.join() === 'home', 'Escape closes the map');
    // the unlock is live
    await p.click('#dBoss'); await p.click('#dBoss'); await p.click('#dBoss'); ok(await p.evaluate(() => SHELL.test.status('dungeon')) === 'coming', 'DUNGEON unlocks at 6 bosses (then: coming)');
    // NEXT: none by default, one when a rule is given
    ok((await st(p)).next === null, 'no NEXT without a rule'); await p.evaluate(() => SHELL.next(P => P.daily.last ? 'upgrades' : 'daily')); await tab(p, 'more'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => document.querySelectorAll('.sh-tile.next').length === 1 && SHELL.test.tile('daily').classList.contains('next')), 'exactly one NEXT (daily)'); await p.evaluate(() => { PLAYER.daily.last = 1; PLAYER.changed(); });
    ok(await p.evaluate(() => document.querySelectorAll('.sh-tile.next').length === 1 && SHELL.test.tile('upgrades').classList.contains('next')), 'NEXT moves with the rule');
    // settings is a pop-up
    await tile(p, 'settings'); s = await st(p); ok(s.settings && !s.drawer && s.page === 'home', 'SETTINGS is a pop-up'); await p.click('.sh-btn[data-s=sound]'); await p.click('.sh-btn[data-s=rollAway]'); ok(await p.evaluate(() => PLAYER.settings.sound === false && PLAYER.settings.rollAway === 'COMMON'), 'settings are kept on PLAYER');
    await p.fill('.sh-set input', 'yarr'); await p.click('.sh-btn[data-s=code]'); ok(/NO SUCH CODE: YARR/.test(await p.textContent('.sh-msg')), 'code box answers'); await p.click('.sh-set .sh-x'); ok(!(await st(p)).settings, 'settings closes');
    // routes: one table, a base that can be repointed
    const r = await p.evaluate(() => { const a = [SHELL.url('fishing'), SHELL.url('upgrades'), SHELL.url('daily'), SHELL.url('fight')]; const keep = SHELL.base; SHELL.base = 'http://x.test/a/b/'; a.push(SHELL.url('upgrades')); SHELL.base = keep; return a; });
    ok(/\/fxkit\/sea\/out\/index\.html\?full=1$/.test(r[0]) && /\/fxkit\/pages\/upgrades\/index\.html$/.test(r[1]) && /\/fxkit\/pages\/daily\/index\.html$/.test(r[2]) && /\/fxkit\/pages\/fight\/index\.html$/.test(r[3]) && r[4] === 'http://x.test/a/upgrades/index.html', 'routes: ' + r);
    for (const u of r.slice(0, 3)) ok((await p.request.get(u)).ok(), 'route exists: ' + u);
    // a navigation with the wipe held back
    await p.evaluate(() => { SHELL.test.noNav = true; }); await tab(p, 'more'); await p.waitForTimeout(250); await tile(p, 'upgrades'); await p.waitForTimeout(900); s = await st(p); ok(s.navs.length === 1 && /upgrades\/index\.html$/.test(s.navs[0]) && !s.drawer, 'tile navigates through the wipe');
    ok(await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.sh-wipe')).left) >= 1280), 'the wipe has left the stage');
    await p.context().close();
  }
  // a real navigation (the route really changes the location), and a page that lives inside MORE
  { const p = await open('?nonext'); await tab(p, 'more'); await p.waitForTimeout(250); await Promise.all([p.waitForURL(/pages\/upgrades\/index\.html/, { timeout: 8000 }), tile(p, 'upgrades')]); ok(/upgrades/.test(p.url()), 'really went to upgrades'); await p.context().close(); errors.splice(0, errors.length, ...errors.filter(e => !/fonts\.g|outside request/.test(e) || !/fonts\.(googleapis|gstatic)/.test(e))); }
  { const p = await open('?page=upgrades&nonext'), s = await st(p); ok(s.lit.join() === 'more' && s.text.title === 'UPGRADES' && s.tiles.includes('upgrades:here'), 'a page inside MORE lights MORE and is named on top'); await p.context().close(); }
  { const p = await open('?keep'); await p.click('#dLevel'); await p.reload(); await p.waitForFunction('window.DEMO_READY'); ok((await st(p)).text.lv === 'LV 13', 'persist:true carries the player to the next page'); await p.evaluate(() => SHELL.forget()); await p.context().close(); }
  // the phone: tabs at least 44 css px tall
  { const p = await open('?nonext', { width: 844, height: 390 }), s = await st(p); ok(s.tabs.every(t => t.h >= 44 && t.w >= 44), 'phone 844x390 tabs: ' + s.tabs.map(t => t.h.toFixed(1))); await p.touchscreen; await p.mouse.click(s.tabs[5].x + 20, s.tabs[5].y + 2); await p.waitForTimeout(300); ok((await st(p)).drawer, 'the top 2 css px of a tab works on the phone'); await p.context().close(); }
  // fuzz: 220 random real clicks anywhere, drawer and pop-up included; nothing may throw or get stuck
  { const p = await open(); await p.evaluate(() => { SHELL.test.noNav = true; }); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 220; i++) { const y = rnd() < .45 ? 640 + rnd() * 78 : rnd() * 720; await p.mouse.click(4 + rnd() * 1272, y); if (i % 9 === 0) await p.keyboard.press('Escape'); if (i % 25 === 0) await p.waitForTimeout(350); }
    await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await p.waitForFunction(() => SHELL.test.state().flying === 0, null, { timeout: 6000 }); await p.waitForTimeout(1200); const s = await st(p);
    ok(!s.drawer && !s.settings && s.lit.join() === 'home', 'after the fuzz the shell is at rest'); ok(await p.evaluate(() => { const s = SHELL.test.state().shown; return s.beli === PLAYER.beli && s.gems === PLAYER.gems && s.pearls === PLAYER.pearls; }), 'after the fuzz the counters equal PLAYER');
    await tab(p, 'more'); await p.waitForTimeout(300); ok((await st(p)).drawer, 'still works after the fuzz'); await p.context().close(); }
  console.log('checks', n, 'failed', JSON.stringify(fails, null, 1)); console.log('errors', JSON.stringify(errors.concat(fails)));
  await b.close(); process.exit(errors.length + fails.length ? 1 : 0);
})();

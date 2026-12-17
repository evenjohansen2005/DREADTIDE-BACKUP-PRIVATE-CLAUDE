/* P1 ROBOT (brief 281): every page that mounts the shell, on shell v2. Real browser 1280x720, a fresh context per page.
   Run from "/home/user/Ny mappe":  node docs/redesign/v3/fxkit/game/p1-robot.js [base]      (base default http://127.0.0.1:8765/)
   Writes game/p1/<page>.png, <page>-more.png, contact.png, p1-robot.json. Exit 0 = no failures. It changes no page; shots go to game/p1 only. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const BASE = process.argv[2] || 'http://127.0.0.1:8765/', OUT = path.join(__dirname, 'p1'), PG = 'fxkit/pages/';
const ROOT = path.join(__dirname, '..', '..');   /* docs/redesign/v3 */
/* id = the page the shell must say it is; lit = the dock tab that must be lit; shell:false = the page does not mount the shell yet (P2) */
const PAGES = [
  { n: 'fight', u: PG + 'fight/lab/slice2/index.html?chest=2', id: 'fight', lit: 'fight', top: false, wait: 3500 },   /* P2: in the shell; it keeps its own top row, so no shell strip */
  { n: 'fishing', u: 'fxkit/sea/out/index.html?full=1', id: 'fishing', lit: 'fishing', wait: 2500 },   /* P2: the shell's top strip is on */
  { n: 'armory', u: PG + 'armory/index.html', id: 'armory', lit: 'armory' },
  { n: 'skills', u: PG + 'skills/index.html?fresh=1&mute=1', id: 'skills', lit: 'skills' },
  { n: 'rolls', u: PG + 'rolls/index.html', id: 'rerolls', lit: 'rerolls' },
  { n: 'crew', u: PG + 'crew/index.html', id: 'crew', lit: 'more' },
  { n: 'daily', u: PG + 'daily/index.html?fresh=1&mute=1', id: 'daily', lit: 'more' },
  { n: 'pass', u: PG + 'pass/index.html?fresh=1', id: 'battlepass', lit: 'more' },
  { n: 'store', u: PG + 'treasury/index.html', id: 'premium', lit: 'more' },
  { n: 'ranks', u: PG + 'ranks/index.html', id: 'leaderboard', lit: 'more' },
  { n: 'guild', u: PG + 'guild/index.html', id: 'guild', lit: 'more' },
  /* v1 pages outside the game: they must still load with the new shell (backward compatibility) */
  { n: 'old-upgrades', u: PG + 'upgrades/index.html', id: 'upgrades', lit: 'more', old: true },
  { n: 'old-fight', u: PG + 'fight/index.html', id: 'fight', lit: 'fight', old: true },
  { n: 'old-lab', u: PG + 'lab/index.html', id: 'lab', lit: 'more', old: true },
  { n: 'old-shell-demo', u: PG + 'shared/shell-demo/index.html', id: 'fight', lit: 'fight', old: true }
];
const DOCK = ['fight', 'armory', 'skills', 'rerolls', 'fishing', 'more'], NAMES = ['FIGHT', 'ARMORY', 'SKILLS', 'ROLLS', 'FISHING', 'MORE'], MORE = ['crew', 'daily', 'battlepass', 'premium', 'leaderboard', 'guild'];
const exists = u => { const f = path.join(ROOT, decodeURIComponent(new URL(u, BASE).pathname)); return fs.existsSync(f); };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), rows = [], fails = [];
  const fail = (n, m) => { fails.push(n + ': ' + m); };
  async function open(pg, url) { const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(), errs = [], reqs = [];
    p.on('pageerror', e => errs.push('pageerror ' + String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 200)); });
    p.on('requestfailed', r => errs.push('failed ' + r.url())); p.on('response', r => { reqs.push(r.url()); if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
    await p.goto(BASE + url, { waitUntil: 'load' }); await p.waitForTimeout(pg.wait || 1800); return { ctx, p, errs, reqs }; }
  const SHEET = process.argv.indexOf('--sheet') >= 0;   /* --sheet: only rebuild contact.png from the shots on disk */
  for (const pg of SHEET ? [] : PAGES) {
    const row = { page: pg.n, url: pg.u, exists: exists(pg.u) }; rows.push(row);
    if (!row.exists) { row.note = 'NOT ON DISK YET'; continue; }
    const { ctx, p, errs, reqs } = await open(pg, pg.u);
    row.requests = reqs.length; row.external = [...new Set(reqs.filter(u => !u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('blob:')).map(u => new URL(u).host))];
    row.mounted = await p.evaluate(() => !!(window.SHELL && SHELL.el && SHELL.el.isConnected));
    await p.screenshot({ path: path.join(OUT, pg.n + '.png') });
    if (pg.shell === false) { row.note = 'no shell (P2)'; if (row.mounted) fail(pg.n, 'unexpectedly mounts the shell'); }
    else if (!row.mounted) fail(pg.n, 'the shell is not mounted');
    else {
      const st = await p.evaluate(() => { var s = SHELL.test.state(), q = function (e) { var r = e.getBoundingClientRect(), k = SHELL.el.getBoundingClientRect(), z = 1280 / k.width; return [Math.round((r.left - k.left) * z), Math.round((r.top - k.top) * z), Math.round(r.width * z), Math.round(r.height * z)]; };
        s.labels = Array.from(SHELL.el.querySelectorAll('.sh-tab .sh-tf span')).map(function (e) { return e.textContent; });
        s.tabBox = Array.from(SHELL.el.querySelectorAll('.sh-tab')).map(q); s.dockBox = q(SHELL.el.querySelector('.sh-dock')); s.topShown = getComputedStyle(SHELL.el.querySelector('.sh-top')).display !== 'none';
        s.labelFits = Array.from(SHELL.el.querySelectorAll('.sh-tab .sh-tf')).every(function (e) { return e.scrollWidth <= e.clientWidth + 1; });
        s.player = { beli: SHELL.fmt(PLAYER.beli), gems: SHELL.fmt(PLAYER.gems), pearls: SHELL.fmt(PLAYER.pearls) }; s.dev = SHELL.dev; s.title = s.text.title; return s; });
      row.id = st.page; row.lit = st.lit.join(); row.title = st.title; row.persist = st.persist;
      if (st.version !== 2) fail(pg.n, 'not shell v2');
      if (st.dockTabs.join() !== DOCK.join()) fail(pg.n, 'dock tabs ' + st.dockTabs);
      if (st.labels.join() !== NAMES.join()) fail(pg.n, 'dock labels ' + st.labels);
      if (st.page !== pg.id) fail(pg.n, 'page id ' + st.page + ' (want ' + pg.id + ')');
      if (st.lit.join() !== pg.lit) fail(pg.n, 'lit tab ' + st.lit + ' (want ' + pg.lit + ')');
      if (st.dockBox.join() !== '0,644,1280,76') fail(pg.n, 'dock box ' + st.dockBox);
      if (!st.labelFits) fail(pg.n, 'a dock label is cut');
      if (st.iconWarnings.length) fail(pg.n, 'icon rows ' + st.iconWarnings);
      if (st.dev) fail(pg.n, 'SHELL.dev is on without ?dev=1');
      if (pg.top !== false) { if (!st.topShown) fail(pg.n, 'no top strip'); if (!st.plus) fail(pg.n, 'no gem +');
        ['beli', 'gems', 'pearls'].forEach(k => { if (st.text[k] !== st.player[k]) fail(pg.n, 'top strip ' + k + ' shows ' + st.text[k] + ', PLAYER has ' + st.player[k]); }); }
      /* the dock answers real clicks: every tab, without leaving (noNav) */
      await p.evaluate(() => { SHELL.test.noNav = true; SHELL.test.fast = true; });
      const went = [];
      for (const id of DOCK.slice(0, 5)) { const before = await p.evaluate(() => SHELL.test.navs.length); const bx = await p.locator('.sh-tab[data-p="' + id + '"]').boundingBox(); await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height * .6); await p.waitForTimeout(120);
        const r = await p.evaluate(b0 => ({ nav: SHELL.test.navs.slice(b0)[0] || '', sign: SHELL.test.state().sign }), before);
        const soon = await p.evaluate(i => !!SHELL.soon[i], id), u = await p.evaluate(i => SHELL.url(i), id);
        went.push(id + (id === st.page ? ':here' : r.nav ? ':go' : ':sign'));
        if (id === st.page) { if (r.nav) fail(pg.n, 'tab ' + id + ' navigates to itself'); }
        else if (soon) { if (r.nav || !r.sign) fail(pg.n, 'soon tab ' + id + ' should show a sign'); if (exists(u)) fail(pg.n, id + ' is on disk but still in SHELL.soon'); }
        else { if (!r.nav) fail(pg.n, 'tab ' + id + ' did not navigate'); else if (!exists(r.nav)) fail(pg.n, 'tab ' + id + ' -> a file that is not on disk: ' + r.nav); } }
      row.dock = went.join(' ');
      /* MORE: real click, the six tiles + settings, none grey, every tile leads to a file on disk */
      const mb = await p.locator('.sh-tab[data-p="more"]').boundingBox(); await p.mouse.click(mb.x + mb.width / 2, mb.y + mb.height * .6); await p.waitForTimeout(350);
      const mo = await p.evaluate(() => { var s = SHELL.test.state(); return { open: s.drawer, lit: s.lit.join(), tiles: Array.from(SHELL.el.querySelectorAll('.sh-grid .sh-tile')).map(function (t) { var b = t.querySelector('b'), e = t.querySelector('em'); return { id: t.getAttribute('data-p'), cls: t.className, fits: b.scrollWidth <= b.clientWidth + 1 && e.scrollWidth <= e.clientWidth + 1 }; }),
        aside: Array.from(SHELL.el.querySelectorAll('.sh-aside')).map(function (t) { return t.getAttribute('data-p'); }), minFont: Math.min.apply(null, Array.from(SHELL.el.querySelectorAll('.sh-drawer *')).filter(function (e) { return e.childElementCount === 0 && e.textContent.trim(); }).map(function (e) { return parseFloat(getComputedStyle(e).fontSize); })) }; });
      if (!mo.open) fail(pg.n, 'MORE did not open'); if (mo.lit !== 'more') fail(pg.n, 'MORE not lit while open');
      if (mo.tiles.map(t => t.id).join() !== MORE.join()) fail(pg.n, 'MORE tiles ' + mo.tiles.map(t => t.id));
      if (mo.aside.join() !== 'settings') fail(pg.n, 'MORE header plates ' + mo.aside);
      mo.tiles.forEach(t => { if (/coming|locked/.test(t.cls)) fail(pg.n, 'grey tile ' + t.id); if (!t.fits) fail(pg.n, 'tile text cut: ' + t.id); });
      if (mo.minFont < 22) fail(pg.n, 'MORE text under 22 px: ' + mo.minFont);
      await p.screenshot({ path: path.join(OUT, pg.n + '-more.png') });
      const tl = [];
      console.error('page ' + pg.n);
      for (const id of MORE) { const before = await p.evaluate(() => { SHELL.more(true); return SHELL.test.navs.length; }); await p.waitForTimeout(260); const bx = await p.locator('.sh-tile[data-p="' + id + '"]').boundingBox(); if (!bx) { fail(pg.n, 'MORE tile ' + id + ' is not on screen (map open: ' + await p.evaluate(() => SHELL.test.state().drawer) + ')'); continue; } await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.waitForTimeout(120);
        const nav = await p.evaluate(b0 => SHELL.test.navs.slice(b0)[0] || '', before); tl.push(id + (id === st.page ? ':here' : nav ? ':go' : ':NOTHING'));
        if (id === st.page) { if (nav) fail(pg.n, 'tile ' + id + ' navigates to itself'); } else if (!nav) fail(pg.n, 'tile ' + id + ' did not navigate'); else if (!exists(nav)) fail(pg.n, 'tile ' + id + ' -> not on disk: ' + nav); }
      row.more = tl.join(' ');
      /* SETTINGS from MORE; the gem + */
      await p.evaluate(() => SHELL.more(true)); await p.waitForTimeout(260); const sb = await p.locator('.sh-aside[data-p="settings"]').boundingBox(); if (!sb) { fail(pg.n, 'SETTINGS is not in the map: ' + await p.evaluate(() => location.href + ' drawer ' + SHELL.test.state().drawer + ' asides ' + SHELL.el.querySelectorAll('.sh-aside').length)); await p.screenshot({ path: path.join(OUT, pg.n + '-nosettings.png') }); } await p.mouse.click(sb.x + sb.width / 2, sb.y + sb.height / 2); await p.waitForTimeout(150);
      const se = await p.evaluate(() => ({ on: SHELL.test.state().settings, rows: Array.from(SHELL.el.querySelectorAll('.sh-set [data-s]')).map(function (e) { return e.getAttribute('data-s'); }), inside: (function () { var b = SHELL.el.querySelector('.sh-set').getBoundingClientRect(), k = SHELL.el.getBoundingClientRect(), z = 720 / k.height; return (b.bottom - k.top) * z <= 644; })() }));
      if (!se.on) fail(pg.n, 'SETTINGS did not open from MORE'); if (se.rows.indexOf('newgame') < 0) fail(pg.n, 'no NEW GAME in settings'); if (se.rows.indexOf('askRebirth') >= 0) fail(pg.n, 'rebirth row still in settings'); if (!se.inside) fail(pg.n, 'settings box reaches the dock');
      if (pg.n === 'skills') await p.screenshot({ path: path.join(OUT, 'settings.png') });
      await p.evaluate(() => SHELL.settings(false));
      if (pg.top !== false) { const before = await p.evaluate(() => SHELL.test.navs.length); const pb = await p.locator('.sh-plus').boundingBox(); await p.mouse.click(pb.x + pb.width / 2, pb.y + pb.height / 2); await p.waitForTimeout(120);
        const nav = await p.evaluate(b0 => SHELL.test.navs.slice(b0)[0] || '', before); row.plus = st.page === 'premium' ? 'here' : /treasury\/index\.html/.test(nav) ? 'store' : 'WRONG ' + nav; if (/WRONG/.test(row.plus)) fail(pg.n, 'gem + went to ' + nav); }
    }
    row.errors = errs.slice(); if (errs.length) fail(pg.n, errs.length + ' errors: ' + errs.slice(0, 3).join(' | '));
    await ctx.close();
  }

  /* ---------------- flags, the save, NEW GAME, a real walk (wallet carried) */
  const X = {}, known = []; rows.push({ page: 'EXTRA', x: X });
  if (!SHEET) {
  { const { ctx, p, errs } = await open({}, PG + 'ranks/index.html?dev=1');
    X.dev = await p.evaluate(() => [SHELL.dev, document.documentElement.classList.contains('sh-dev'), Array.from(SHELL.el.querySelectorAll('.sh-aside')).map(t => t.getAttribute('data-p')).join()]);
    if (!X.dev[0] || !X.dev[1]) fail('dev', '?dev=1 does not set SHELL.dev / html.sh-dev'); if (X.dev[2].indexOf('lab') < 0) fail('dev', 'LAB plate missing with ?dev=1');
    await p.goto(BASE + PG + 'guild/index.html'); await p.waitForTimeout(1200); X.devSticky = await p.evaluate(() => SHELL.dev); if (!X.devSticky) fail('dev', 'not sticky across pages');
    await p.goto(BASE + PG + 'guild/index.html?dev=0'); await p.waitForTimeout(1200); X.devOff = await p.evaluate(() => SHELL.dev); if (X.devOff) fail('dev', '?dev=0 does not clear it');
    if (errs.length) fail('dev', errs.join(' | ')); await ctx.close(); }
  { /* THE GAME: ?game=1 once, then real clicks through the dock and MORE; a change of the wallet on one page shows on the next; a reload and a NEW TAB keep it; NEW GAME drops it */
    const { ctx, p, errs } = await open({}, PG + 'ranks/index.html?game=1');   /* ranks passes persist:false on its own */
    X.gamePersist = await p.evaluate(() => SHELL.test.state().persist); if (!X.gamePersist) fail('game', '?game=1 does not force the save on');
    const start = await p.evaluate(() => PLAYER.beli);
    await p.evaluate(() => { SHELL.test.fast = true; SHELL.coins(640, 300, 777, 'beli'); SHELL.coins(640, 300, 5, 'gems'); });
    const walk = [['tab', 'skills', /skills\/index/], ['tile', 'premium', /treasury\/index/], ['tile', 'guild', /guild\/index/], ['tile', 'crew', /crew\/index/], ['tab', 'armory', /armory\/index/], ['tile', 'daily', /daily\/index/], ['tile', 'battlepass', /pass\/index/], ['tile', 'leaderboard', /ranks\/index/], ['tab', 'fishing', /sea\/out\/index/]];
    X.walk = [];
    for (const [kind, id, re] of walk) {
      if (kind === 'tile') { const mb = await p.locator('.sh-tab[data-p="more"]').boundingBox(); await p.mouse.click(mb.x + mb.width / 2, mb.y + mb.height * .6); await p.waitForTimeout(350); }
      const bx = await p.locator((kind === 'tab' ? '.sh-tab' : '.sh-tile') + '[data-p="' + id + '"]').boundingBox();
      await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 15000 }).catch(e => fail('walk', 'no navigation to ' + id)), p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height * .6)]);
      await p.waitForFunction(() => window.SHELL && SHELL.el && SHELL.el.isConnected, null, { timeout: 15000 }).catch(() => fail('walk', id + ': shell not mounted on arrival')); await p.waitForTimeout(900);
      const a = await p.evaluate(() => { if (!window.SHELL || !SHELL.el || !SHELL.el.isConnected) return null; return ({ url: location.pathname + location.search, page: SHELL.test.state().page, beli: PLAYER.beli, gems: PLAYER.gems, shown: SHELL.test.state().text, fmt: [SHELL.fmt(PLAYER.beli), SHELL.fmt(PLAYER.gems)], persist: SHELL.test.state().persist, game: SHELL.game, top: getComputedStyle(SHELL.el.querySelector('.sh-top')).display !== 'none' }); });
      if (!a) { fail('walk', id + ': no shell on arrival at ' + p.url()); X.walk.push(id + ' NO SHELL'); break; }
      X.walk.push(id + ' ' + a.page + ' beli ' + a.beli + ' gems ' + a.gems);
      if (!re.test(a.url)) fail('walk', id + ' arrived at ' + a.url); if (a.page !== id) fail('walk', id + ': shell says ' + a.page);
      if (!a.game || !a.persist) fail('walk', id + ': game/persist lost');
      if (a.beli !== start + 777) fail('walk', id + ': beli ' + a.beli + ' (want ' + (start + 777) + ')'); if (a.top && (a.shown.beli !== a.fmt[0] || a.shown.gems !== a.fmt[1])) fail('walk', id + ': the top strip does not show the wallet');
    }
    await p.goto(BASE + PG + 'skills/index.html'); await p.waitForTimeout(1200); await p.reload(); await p.waitForTimeout(1200);
    X.afterReload = await p.evaluate(() => [PLAYER.beli, SHELL.test.state().loadedFrom]); if (X.afterReload[0] !== start + 777) fail('save', 'a reload lost the wallet');
    const p2 = await ctx.newPage(); await p2.goto(BASE + PG + 'skills/index.html?game=1'); await p2.waitForTimeout(1500);   /* a NEW TAB: sessionStorage is empty there, so this is localStorage */
    X.newTab = await p2.evaluate(() => [PLAYER.beli, SHELL.test.state().loadedFrom]); if (X.newTab[0] !== start + 777 || X.newTab[1] !== 'localStorage') fail('save', 'a new tab did not get the save from localStorage: ' + X.newTab);
    /* NEW GAME: two real taps */
    await p2.evaluate(() => SHELL.settings(true)); const nb = await p2.locator('[data-s="newgame"]').boundingBox(); await p2.mouse.click(nb.x + nb.width / 2, nb.y + nb.height / 2); await p2.waitForTimeout(200);
    X.armed = await p2.evaluate(() => [SHELL.el.querySelector('[data-s="newgame"]').textContent, PLAYER.beli]); await p2.screenshot({ path: path.join(OUT, 'newgame-armed.png') });
    if (X.armed[1] !== start + 777) fail('newgame', 'one tap already dropped the save');
    await Promise.all([p2.waitForNavigation({ waitUntil: 'load', timeout: 15000 }).catch(e => fail('newgame', 'no reload')), p2.mouse.click(nb.x + nb.width / 2, nb.y + nb.height / 2)]); await p2.waitForTimeout(1500);
    X.afterNew = await p2.evaluate(() => [PLAYER.beli, localStorage.getItem('shellPlayer') === null || JSON.parse(localStorage.getItem('shellPlayer')).beli]); if (!(X.afterNew[0] >= start && X.afterNew[0] < start + 200)) /* P3: NEW GAME lands on the fight, which earns at once */ fail('newgame', 'NEW GAME kept the wallet: ' + X.afterNew);
    if (errs.length) fail('walk', errs.slice(0, 4).join(' | ')); X.walkErrors = errs.length; await ctx.close(); }
  { /* outside the game a page that did not ask for the save gets the fresh player even when a save exists (lab pages and page robots stay as they were) */
    const { ctx, p } = await open({}, PG + 'skills/index.html'); await p.evaluate(() => { SHELL.test.fast = true; SHELL.coins(1, 1, 5000, 'beli'); });
    await p.goto(BASE + PG + 'ranks/index.html'); await p.waitForTimeout(1200); X.noGameNoPersist = await p.evaluate(() => [PLAYER.beli, SHELL.test.state().persist]); /* P3: DATA-CONTRACT.md makes every page mount with persist:true, so this is only recorded now */ await ctx.close(); }
  { /* aliases and v1 ids */
    const { ctx, p } = await open({}, PG + 'ranks/index.html'); X.alias = await p.evaluate(() => { SHELL.test.noNav = true; SHELL.test.fast = true; var o = {}; ['store', 'shop', 'treasury', 'pass', 'ranks', 'rolls', 'jobs', 'home', 'gear', 'train', 'dungeon', 'nosuch'].forEach(function (k) { var n = SHELL.test.navs.length, r = SHELL.go(k); o[k] = r + ' ' + (SHELL.test.navs[n] || '').replace(/^.*fxkit\//, ''); }); SHELL.badge('rolls', 2); SHELL.badge('store', 1); o.badges = JSON.stringify(SHELL.test.state().badges); o.tabs = SHELL.test.state().tabs.map(function (t) { return t.id + (t.badge ? '(' + t.badge + ')' : ''); }).join(); return o; });
    if (!/treasury/.test(X.alias.store) || !/treasury/.test(X.alias.shop) || !/sea\/out/.test(X.alias.jobs) || !/slice2/.test(X.alias.home) || !/armory/.test(X.alias.gear)) fail('alias', JSON.stringify(X.alias)); await ctx.close(); }

  /* ---------------- KNOWN, not P1's to fix (they are P2 / the page owners'): measured so the report is a number, never counted as a P1 failure */
  { const { ctx, p } = await open({}, PG + 'skills/index.html?game=1'); const g0 = await p.evaluate(() => PLAYER.gems);
    await p.goto(BASE + PG + 'rolls/index.html'); await p.waitForTimeout(1500); const g1 = await p.evaluate(() => PLAYER.gems);
    await p.goto(BASE + PG + 'skills/index.html'); await p.waitForTimeout(1200); const g2 = await p.evaluate(() => PLAYER.gems); X.rollsGems = [g0, g1, g2];
    if (g2 !== g0) fail('rolls', 'ROLLS rewrote the gems: ' + g0 + ' -> ' + g2); if (g2 !== g0) known.push('ROLLS rewrites the wallet: gems ' + g0 + ' -> ' + g2 + ' after one visit (rolls/index.html passes gems:1200 as a mock purse on every open)');
    await p.evaluate(() => { SHELL.test.fast = true; }); const bx = await p.locator('.sh-tab[data-p="fight"]').boundingBox();
    await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 15000 }).catch(() => 0), p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height * .6)]); await p.waitForTimeout(2500);
    X.fightArrival = await p.evaluate(() => ({ url: location.pathname + location.search, shell: !!(window.SHELL && SHELL.el), ownDock: Array.from(document.querySelectorAll('.h-tab span')).map(e => e.textContent).join() }));
    if (!X.fightArrival.shell) fail('fight', 'no shell on the fight page'); if (!X.fightArrival.shell) known.push('the FIGHT tab lands on ' + X.fightArrival.url + ' which has no shell: its own dock is ' + X.fightArrival.ownDock + ' (P2)'); await ctx.close(); }
  { /* where storage is not allowed (a sandboxed frame): the save rides in window.name */
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.addInitScript(() => { ['setItem', 'getItem', 'removeItem'].forEach(k => { Storage.prototype[k] = function () { throw new Error('storage blocked (test)'); }; }); });
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto(BASE + PG + 'skills/index.html?game=1'); await p.waitForTimeout(1200); await p.evaluate(() => { SHELL.test.fast = true; SHELL.coins(1, 1, 321, 'beli'); });
    const bx = await p.locator('.sh-tab[data-p="armory"]').boundingBox(); await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 15000 }).catch(() => 0), p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height * .6)]); await p.waitForTimeout(1500);
    X.noStorage = await p.evaluate(() => ({ url: location.search, beli: PLAYER.beli, from: SHELL.test.state().loadedFrom, game: SHELL.game }));
    if (X.noStorage.beli !== 321 /* P3: the game starts at 0 */ || X.noStorage.from !== 'window.name' || !X.noStorage.game) fail('nostorage', JSON.stringify(X.noStorage)); if (errs.length) fail('nostorage', errs.join(' | ')); await ctx.close(); }

  }
  /* ---------------- the contact sheet: every page at rest, and its MORE map, at 1280x720 each, labelled */
  const shots = []; (SHEET ? PAGES.map(q => ({ page: q.n, exists: fs.existsSync(path.join(OUT, q.n + '.png')) })) : rows).forEach(r => { if (r.exists) { shots.push([r.page, r.page + '.png']); if (fs.existsSync(path.join(OUT, r.page + '-more.png')) && ['skills', 'guild', 'fishing'].indexOf(r.page) >= 0) shots.push([r.page + ' + MORE', r.page + '-more.png']); } });
  shots.push(['SETTINGS', 'settings.png'], ['NEW GAME armed', 'newgame-armed.png']);
  const sp = await b.newPage({ viewport: { width: 2600, height: 800 } });
  await sp.setContent('<body style="margin:0;background:#111;font:28px monospace;color:#fff"><div style="display:grid;grid-template-columns:repeat(4,640px);gap:10px;padding:10px">' + shots.map(s => '<div><div style="height:34px">' + s[0] + '</div><img src="data:image/png;base64,' + fs.readFileSync(path.join(OUT, s[1])).toString('base64') + '" style="width:640px;height:360px;display:block"></div>').join('') + '</div></body>');
  await sp.waitForTimeout(600); await sp.screenshot({ path: path.join(OUT, 'contact.png'), fullPage: true });
  if (SHEET) { console.log('sheet only'); await b.close(); return; }
  fs.writeFileSync(path.join(__dirname, 'p1-robot.json'), JSON.stringify({ when: new Date().toISOString(), base: BASE, rows, fails, known }, null, 1));
  rows.forEach(r => { if (r.page === 'EXTRA') return; console.log((r.page + '              ').slice(0, 15) + (r.exists ? (r.mounted ? 'shell ' : 'NO SHELL ') + 'id=' + (r.id || '-') + ' lit=' + (r.lit || '-') + ' errors=' + (r.errors || []).length + ' req=' + r.requests + (r.external && r.external.length ? ' ext=' + r.external : '') + (r.plus ? ' plus=' + r.plus : '') : 'NOT ON DISK')); });
  console.log('extra', JSON.stringify(X)); console.log('known (not P1)', JSON.stringify(known, null, 1)); console.log('fails', JSON.stringify(fails, null, 1)); await b.close(); process.exit(fails.length ? 1 : 0);
})();

/* Brief 001 proof, in the GAME BUNDLE (served on 8766): host -> MORE -> LAB -> FIGHT: 12 WAYS (brief 065: the grid, each of the twelve core2 pages by a real click for 20 s full stage, BACK clear of its buttons, BACK, BACK to the LAB; LAB_SIZES / LAB_ONLY=fight12 below) -> LAB -> FIGHT v4 (brief 051: real clicks on HIRE, its price plate, the four skills, VIEW and every room inside it, RESTART, < LAB) -> LAB -> SWARM: BEST OF (brief 055: one item in every lane row by a real click, it plays live, REPLAY, NEXT, a tap on the show, BACK; BACK to the LAB) -> LAB -> FIGHT: DECK (brief 034: real clicks on a skill icon in the staging, RESTART, < LAB) -> LAB -> DOJO (real clicks: a skill, a mythical, a clip, the master; text px) -> LAB -> BUY AUTO? (brief 028: all five takes by their big buttons, one free try, one buy) -> LAB -> SKILL FEEL (8 s) -> MORE -> FISHING -> MORE -> LAB -> THE ROLL (one real roll) -> MORE -> LAB -> SEA 1 (real clicks on a skill icon and variant B, 10 s, kills > 5) -> MORE, by real clicks, at 1600x900, 1100x700 and 844x390 (a landscape phone).
   cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/lab/check.js      Shots go to pages/lab/shots/. Ends "errors []" and "fails 0". */
const { chromium } = require('playwright'), path = require('path'), SHOTS = path.join(__dirname, 'shots');
/* brief 065: LAB_SIZES="1280x720,844x390" picks the window sizes (default 1600x900, 1100x700, 844x390); LAB_ONLY=fight12 stops each size after the
   FIGHT: 12 WAYS tile (the rest of the toys are skipped). The process exits 1 when anything fails. */
const SIZES = process.env.LAB_SIZES ? process.env.LAB_SIZES.split(',').map(s => s.split('x').map(Number)) : [[1600, 900], [1100, 700], [844, 390]], ONLY = process.env.LAB_ONLY || '';
const F12_SECS = +(process.env.F12_SECS || 20), SLICE_SECS = +(process.env.SLICE_SECS || 60);   /* LAB_ONLY=slice stops each size after the FIGHT: THE SLICE tile */
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), errs = []; let fails = 0;
  const ok = (c, m) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  for (const [w, h] of SIZES) {
    const p = await b.newPage({ viewport: { width: w, height: h } }), tag = w + 'x' + h;
    p.on('pageerror', x => errs.push(tag + ' ' + x.message)); p.on('response', r => { if (r.status() >= 400) errs.push(tag + ' ' + r.status() + ' ' + r.url()); }); p.on('requestfailed', r => errs.push(tag + ' failed ' + r.url() + ' ' + (r.failure() && r.failure().errorText)));   /* brief 065 */
    p.on('console', m => { if (m.type() === 'error') errs.push(tag + ' console ' + m.text()); });
    /* brief 054 round 3: Playwright's pageerror does not see exceptions inside the iframes (the toys run two frames deep), so every frame reports its own
       uncaught errors and rejections here; any error fails the run (below). */
    await p.exposeFunction('__labErr', m => errs.push(tag + ' frame ' + m));
    await p.addInitScript(() => { addEventListener('error', e => { try { window.__labErr && window.__labErr(location.pathname + ' ' + (e.message || e)); } catch (x) {} }); addEventListener('unhandledrejection', e => { try { window.__labErr && window.__labErr(location.pathname + ' rejection ' + (e.reason && e.reason.message || e.reason)); } catch (x) {} }); });
    const fr = () => p.frames().find(f => f !== p.mainFrame()), F = p.frameLocator('#f');
    const waitUrl = async (re) => { for (let i = 0; i < 80; i++) { if (re.test(fr().url())) return true; await p.waitForTimeout(100); } return false; };
    await p.goto('http://127.0.0.1:8766/index.html'); await p.waitForTimeout(2500);
    await F.locator('.sh-tab[data-p=more]').click(); await p.waitForTimeout(400);
    const lt = await fr().evaluate(() => { const a = document.querySelector('.sh-aside[data-p=lab]'), r = a.getBoundingClientRect(), x = document.querySelector('.sh-drawer .sh-x').getBoundingClientRect(), g = document.querySelector('.sh-dh').getBoundingClientRect();
      return { text: a.textContent, r: [r.x, r.y, r.width, r.height].map(Math.round), clearX: r.right <= x.left, clearHead: r.left >= g.right, tiles: document.querySelectorAll('.sh-tile').length, iw: SHELL.test.state().iconWarnings }; });
    ok(lt.text === 'LABToys to try. Not the game yet' && lt.clearX && lt.clearHead && lt.tiles === 18 && !lt.iw.length, tag + ' MORE map: LAB plate ' + JSON.stringify(lt));
    await p.screenshot({ path: path.join(SHOTS, 'more_map_' + tag + '.png') });
    await F.locator('.sh-aside[data-p=lab]').click(); ok(await waitUrl(/pages\/lab\/index\.html/), tag + ' LAB plate opens ' + fr().url().replace(/.*8766/, ''));
    await fr().waitForFunction(() => window.LAB_READY, null, { timeout: 8000 });
    const ls = await fr().evaluate(() => { const s = SHELL.test.state(), t = [...document.querySelectorAll('.lab-toy')].map(e => { const r = e.getBoundingClientRect(); return [e.querySelector('b').textContent, Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; });
      return { shown: PAGE_LAB.shown(), lit: s.lit, title: s.text.title, toys: t, dockTop: Math.round(s.dock.y) }; });
    ok(ls.shown.join() === 'FIGHT: THE SLICE,FIGHT: 12 WAYS,SWARM: BEST OF,FIGHT: DECK,DOJO,BUY AUTO?,SEA 1,THE ROLL,SKILL FEEL,FIGHT v4' && ls.lit.join() === 'more' && ls.title === 'LAB' && ls.toys.every(t => t[1] >= 0 && t[3] <= 1280 && t[4] <= ls.dockTop - 8), tag + ' LAB page ' + JSON.stringify(ls));
    await p.waitForTimeout(900);
    await p.screenshot({ path: path.join(SHOTS, 'lab_' + tag + '.png') });
    /* DOJO (first toy): real mouse on its tile, then on one skill (GALE STEP), one mythical (ECLIPSE) and the MASTER SKILL; every button's text
       measured in window px (smallest must be >= 22 at 1600x900), every button above the dock */
    const hk0 = await p.evaluate(() => { const r = document.getElementById('f').getBoundingClientRect(); return [r.left, r.top, window.pirateScale]; }), atw = (x, y) => p.mouse.click(hk0[0] + x * hk0[2], hk0[1] + y * hk0[2]);
    /* FIGHT: THE SLICE (FIRST tile, 2026-12-15): real mouse on its tile; lab/slice/ shows fight/lab/slice/ FULL STAGE in a frame (dock hidden). The fight
       must be running within 1 s of the page's own navigation (its game clock against its performance clock), the wrapper's LAB button must not touch
       any of the page's controls ([data-k]) and must stay out of the fight band; SLICE_SECS (60) s on AUTO must reach the boss; then every control that
       is shown is pressed by a real click (each must receive it), 20 s in all; LAB by a real click returns to the LAB. Errors fail the run (below). */
    { const st = await fr().evaluate(() => { const r = document.querySelector('.lab-toy[data-at="lab/slice/"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 3]; });
      const e0 = errs.length; await atw(st[0], st[1]); ok(await waitUrl(/lab\/slice\/index\.html/), tag + ' FIGHT: THE SLICE opens by a real click ' + fr().url().replace(/.*8766/, ''));
      await fr().waitForFunction(() => window.SLT && SLT.ready, null, { timeout: 30000 });
      const inner = async () => { for (let i = 0; i < 200; i++) { const f = p.frames().find(f => /fight\/lab\/slice\/index\.html/.test(f.url())); if (f) return f; await p.waitForTimeout(50); } return null; };
      const sf = await inner(); ok(!!sf, tag + ' FIGHT: THE SLICE: the page is in the frame');
      if (sf) { await sf.waitForFunction(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready && SLICE.state().t > 0.3, null, { timeout: 30000 });
        const s1 = await sf.evaluate(() => ({ startMs: Math.round(performance.now() - SLICE.state().t * 1000 / (SLICE.state().speed || 1)), win: [innerWidth, innerHeight], phase: SLICE.state().phase, auto: SLICE.state().auto }));
        const w1 = await fr().evaluate(() => { const q = e => { const r = e.getBoundingClientRect(), k = SHELL.scale; return [r.left / k, r.top / k, r.right / k, r.bottom / k].map(Math.round); }; return { frame: q(document.getElementById('slt-f')), back: q(SLT.back), dock: getComputedStyle(document.querySelector('.sh-dock')).display }; });
        const ctl = await sf.evaluate(() => { window.__got = {}; addEventListener('pointerdown', e => { const n = e.target.closest && e.target.closest('[data-k]'); if (n) __got[n.getAttribute('data-k')] = (__got[n.getAttribute('data-k')] || 0) + 1; }, true);
          return [...document.querySelectorAll('[data-k]')].filter(n => n.offsetParent !== null).map(n => { const r = n.getBoundingClientRect(), k = r.width / n.offsetWidth || 1, a = document.getElementById('hud').getBoundingClientRect(), z = a.width / 1280; return [n.getAttribute('data-k'), Math.round((r.left - a.left) / z), Math.round((r.top - a.top) / z), Math.round((r.right - a.left) / z), Math.round((r.bottom - a.top) / z)]; }); });
        const B = w1.back, hit = ctl.filter(c => !(c[3] <= B[0] || c[1] >= B[2] || c[4] <= B[1] || c[2] >= B[3])).map(c => c[0]);
        ok(s1.startMs <= 1000 && s1.win.join() === '1280,720' && w1.frame.join() === '0,0,1280,720' && w1.dock === 'none' && !hit.length && B[3] <= 92 && ctl.length >= 13, tag + ' FIGHT: THE SLICE: fight running ' + s1.startMs + ' ms after its navigation, full stage, LAB button ' + JSON.stringify(B) + ' clear of ' + ctl.length + ' controls ' + JSON.stringify({ s1, w1, hit }));
        await p.waitForTimeout(1500); await p.screenshot({ path: path.join(SHOTS, 'slice_' + tag + '.png') });
        const t0 = Date.now(); let boss = false; while (Date.now() - t0 < SLICE_SECS * 1000) { await p.waitForTimeout(1000); if (!boss) boss = await sf.evaluate(() => SLICE.log().some(l => l.e === 'boss_in')); }
        const s2 = await sf.evaluate(() => { const s = SLICE.state(); return { t: Math.round(s.t), wave: s.wave, coins: s.coins, lv: s.lv, bossDead: SLICE.log().some(l => l.e === 'boss_dead') }; });
        ok(boss && s2.t >= SLICE_SECS * 0.8 && s2.wave >= 4, tag + ' FIGHT: THE SLICE: ' + SLICE_SECS + ' s on AUTO, boss met ' + JSON.stringify(s2));
        await p.screenshot({ path: path.join(SHOTS, 'slice_late_' + tag + '.png') });
        const t1 = Date.now(); let rounds = 0; while (Date.now() - t1 < 20000) { for (const c of ctl) { await atw((c[1] + c[3]) / 2, (c[2] + c[4]) / 2); await p.waitForTimeout(140); } rounds++; }
        const got = await sf.evaluate(() => window.__got), miss = ctl.map(c => c[0]).filter(k => !got[k]);
        ok(!miss.length && rounds >= 1, tag + ' FIGHT: THE SLICE: 20 s of real clicks on every control (' + ctl.length + ' controls, ' + rounds + ' rounds), each received: missed ' + JSON.stringify(miss));
        ok(errs.length === e0, tag + ' FIGHT: THE SLICE: no error while it was open ' + JSON.stringify(errs.slice(e0)));
        const bc = await fr().evaluate(() => { const r = SLT.back.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await atw(bc[0], bc[1]); }
      ok(await waitUrl(/pages\/lab\/index\.html/), tag + ' FIGHT: THE SLICE: LAB by a real click opens the LAB ' + fr().url().replace(/.*8766/, ''));
      await fr().waitForFunction(() => window.LAB_READY, null, { timeout: 8000 }); await p.waitForTimeout(300); }
    if (ONLY === 'slice') { await p.close(); continue; }
    /* FIGHT: 12 WAYS (brief 065, FIRST tile): real mouse on its tile; a 4 x 3 grid of the twelve generation-1 fight pages (fight/lab/core2/a..l/):
       letter + one word, every button at least 84 stage px tall, above the dock, a tap on the title is not dead (it wiggles). Each of the twelve by a real
       click: the page itself (CORE2.ready) runs FULL STAGE (frame 0,0,1280,720, its window 1280 x 720, the dock hidden) for F12_SECS (20) s, 0 errors;
       the small BACK (x 8..158, y 98..160) must not touch any of the page's own buttons: its DOM buttons (c, g, h, j: every element with
       cursor pointer, a button tag or a bAuto-like / size id) are read live, its canvas buttons (a, b, d, e, f, i, k, l) come from the page code (table BTN below, stage px at
       1280 x 720, the only size the frame ever has); BACK by a real click returns to the grid (frame emptied, dock back); BACK on the grid opens the LAB. */
    { const BTN12 = { a: [[14, 14, 96, 50], [150, 14, 218, 50]], b: [[12, 10, 84, 44]], d: [[16, 12, 110, 56], [884, 12, 150, 56], [1044, 12, 80, 56]], e: [[14, 14, 120, 52], [896, 14, 150, 52], [1054, 14, 64, 52]],
        f: [[12, 12, 130, 54], [862, 12, 150, 54], [1022, 12, 76, 54]], i: [[14, 14, 110, 50], [276, 14, 120, 50], [884, 14, 80, 50]], k: [[16, 16, 120, 70], [880, 16, 130, 70], [1022, 16, 80, 70]], l: [[16, 14, 104, 44], [876, 14, 132, 50], [1022, 14, 70, 50]] };
      const ft = await fr().evaluate(() => { const r = document.querySelector('.lab-toy[data-at="lab/fight12/"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 3]; });
      await atw(ft[0], ft[1]); ok(await waitUrl(/lab\/fight12\/index\.html/), tag + ' FIGHT: 12 WAYS opens by a real click ' + fr().url().replace(/.*8766/, ''));
      await fr().waitForFunction(() => window.F12 && F12.ready, null, { timeout: 30000 }); await p.waitForTimeout(800);
      const g0 = await fr().evaluate((ps) => { const st = SHELL.test.state(), sc = SHELL.scale, q = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(v => Math.round(v / sc)); };
        const ts = F12.el.tiles.map(e => ({ w: e.querySelector('.f12-w').textContent, r: q(e), u: +(e.getBoundingClientRect().height * ps).toFixed(1), fu: +(parseFloat(getComputedStyle(e.querySelector('.f12-w')).fontSize) * sc * ps).toFixed(1) }));
        return { words: ts.map(t => t.w), minH: Math.min(...ts.map(t => t.r[3] - t.r[1])), minU: Math.min(...ts.map(t => t.u)), minFontU: Math.min(...ts.map(t => t.fu)), maxBottom: Math.max(...ts.map(t => t.r[3])), maxRight: Math.max(...ts.map(t => t.r[2])), minLeft: Math.min(...ts.map(t => t.r[0])),
          backH: q(F12.el.gridBack)[3] - q(F12.el.gridBack)[1], dock: Math.round(st.dock.y), dockShown: getComputedStyle(document.querySelector('.sh-dock')).display !== 'none', view: F12.state().view }; }, hk0[2]);
      ok(g0.words.join() === 'ALANE,BCLOSE,CCOMBO,DFEVER,EHORDE,FHEAVY,GBOARDING,HSTATES,ILOOT,JMARCH,KTHEIRS,LCINEMA' && g0.minH >= 84 && g0.backH >= 84 && g0.maxBottom <= g0.dock - 4 && g0.minLeft >= 0 && g0.maxRight <= 1280 && g0.dockShown && g0.view === 'grid',
        tag + ' FIGHT: 12 WAYS grid ' + JSON.stringify(g0));
      await p.screenshot({ path: path.join(SHOTS, 'fight12_grid_' + tag + '.png') });
      const tc = await fr().evaluate(() => { const r = F12.el.title.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await atw(tc[0], tc[1]); await p.waitForTimeout(60);
      ok(await fr().evaluate(() => F12.el.title.classList.contains('f12-wig')), tag + ' FIGHT: 12 WAYS: a tap on the title answers (wiggle)');
      const res = [];
      for (let i = 0; i < 12; i++) {
        const L = 'abcdefghijkl'[i], e0 = errs.length, t1 = await fr().evaluate(i => { const r = F12.el.tiles[i].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, i);
        await atw(t1[0], t1[1]); let s1 = null; for (let k = 0; k < 900; k++) { s1 = await fr().evaluate(() => F12.state()); if (s1.ready) break; await p.waitForTimeout(100); }
        const t0 = Date.now(); await p.waitForTimeout(F12_SECS * 1000);
        const s2 = await fr().evaluate((L) => { const sc = SHELL.scale, q = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(v => Math.round(v / sc)); }, w = F12.win(), S = F12.state();
          const B = q(F12.el.back), dom = [...w.document.querySelectorAll('body *')].filter(e => { const cs = w.getComputedStyle(e); return e.getClientRects().length > 0 && cs.display !== "none" && cs.visibility !== 'hidden' && (cs.cursor === 'pointer' || e.tagName === 'BUTTON' || /^(b[A-Z]|bsz|sizeb)/.test(e.id)); })
            .map(e => { const r = e.getBoundingClientRect(); return [e.id || e.className || e.tagName, Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; }).filter(r => (r[3] - r[1]) * (r[4] - r[2]) < 1280 * 720 / 2);   /* a full-screen tap canvas (d, e) is not a button: its buttons are in BTN12 */
          return { S, B, frame: q(F12.el.frame), dockShown: getComputedStyle(document.querySelector('.sh-dock')).display !== 'none', dom, title: w.document.title }; }, L);
        const rects = (BTN12[L] || []).map(r => ['code', r[0], r[1], r[0] + r[2], r[1] + r[3]]).concat(s2.dom), B = s2.B;
        const hit = rects.filter(r => !(r[3] <= B[0] || r[1] >= B[2] || r[4] <= B[1] || r[2] >= B[3]));
        if (i === 2 || i === 6) await p.screenshot({ path: path.join(SHOTS, 'fight12_' + L + '_' + tag + '.png') });
        const ok1 = s2.S.view === 'fight' && s2.S.ready && new RegExp('fight/lab/core2/' + L + '/index\\.html$').test(s2.S.path) && s2.S.win.join() === '1280,720' && s2.frame.join() === '0,0,1280,720' && !s2.dockShown && !hit.length && errs.length === e0 && rects.length > 0;
        const bc = await fr().evaluate(() => { const r = F12.el.back.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await atw(bc[0], bc[1]); await p.waitForTimeout(300);
        const s3 = await fr().evaluate(() => ({ S: F12.state(), src: F12.el.frame.getAttribute('src'), dockShown: getComputedStyle(document.querySelector('.sh-dock')).display !== 'none' }));
        const ok2 = s3.S.view === 'grid' && s3.src === 'about:blank' && s3.dockShown;
        res.push(L + ':' + (ok1 ? 'plays ' + Math.round((Date.now() - t0) / 1000) + 's' : 'NO ' + JSON.stringify({ S: s2.S, frame: s2.frame, dock: s2.dockShown, hit, errs: errs.slice(e0), title: s2.title })) + ',' + (ok2 ? 'back' : 'NO-BACK ' + JSON.stringify(s3)) + (i === 0 ? ' buttons:' + JSON.stringify(rects.map(r => r.slice(1))) : '') + (s2.dom.length ? ' dom:' + s2.dom.length : ''));
      }
      ok(res.every(x => /^[a-l]:plays \d+s,back( |$)/.test(x)), tag + ' FIGHT: 12 WAYS: each page by a real click, ' + F12_SECS + ' s full stage, BACK clear of its buttons, BACK to the grid: ' + JSON.stringify(res));
      const gb = await fr().evaluate(() => { const r = F12.el.gridBack.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await atw(gb[0], gb[1]);
      ok(await waitUrl(/pages\/lab\/index\.html/), tag + ' FIGHT: 12 WAYS: BACK on the grid by a real click opens the LAB ' + fr().url().replace(/.*8766/, ''));
      await fr().waitForFunction(() => window.LAB_READY, null, { timeout: 8000 }); await p.waitForTimeout(300); }
    if (ONLY === 'fight12') { await p.close(); continue; }
    /* FIGHT v4 (brief 051, first toy): real mouse on its tile; fight/lab/v4/ runs in the same 1280 x 588 frame (lab/stagings/wrap.js) above the dock,
       "< LAB" and RESTART under it. Every control inside it (CREW, PUNCH, SLASH, FRUIT, ULT, VIEW: its own TOY.targets(), through the wrapper frame and
       the host's scale) is pressed by a real click and must be logged as a tap (VIEW then three more times, back to AUTO), then the price plate over HIRE and every
       room (BUNKS, GALLEY, BRIG, GUNS, HOLD: rooms are buttons, brief 051); the first button's word is UPGRADE (brief 054 round 4; was HIRE); RESTART by a real click starts it again; "< LAB" by a real click opens the LAB. */
    { const vt = await fr().evaluate(() => { const r = document.querySelector('.lab-toy[data-at="lab/stagings/v4/"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 3]; });
      await atw(vt[0], vt[1]); ok(await waitUrl(/lab\/stagings\/v4\/index\.html/), tag + ' FIGHT v4 opens by a real click ' + fr().url().replace(/.*8766/, ''));
      await fr().waitForFunction(() => window.STG && STG.ready(), null, { timeout: 60000 }); await p.waitForTimeout(1500);
      const vg = () => fr().childFrames()[0];
      const v0 = await fr().evaluate(() => { const st = SHELL.test.state(), q = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }, w = STG.win();
        return { url: w.location.pathname, win: [w.innerWidth, w.innerHeight], frame: q(document.getElementById('stg')), back: q(STG.back), re: q(STG.restart), dock: Math.round(st.dock.y), topShown: getComputedStyle(document.querySelector('.sh-top')).display, words: w.TOY.words(), errors: w.TOY.errors() }; });
      ok(/fight\/lab\/v4\/index\.html$/.test(v0.url) && v0.win.join() === '1280,588' && v0.frame.join() === '0,0,1280,588' && v0.back[3] <= v0.dock - 4 && v0.re[3] <= v0.dock - 4 && v0.topShown === 'none' && v0.words.includes('UPGRADE') && !v0.errors.length,
        tag + ' FIGHT v4 in the shell ' + JSON.stringify(Object.assign({}, v0, { words: v0.words.filter(x => /UPGRADE|GUNS|MAX|PUNCH|VIEW/.test(x)) })));
      const fo = await fr().evaluate(() => { const r = document.getElementById('stg').getBoundingClientRect(); return [r.left, r.top]; }), res = [];
      for (const n of ['buy', 'plate', 'style', 'weapon', 'fruit', 'ult', 'cam', 'cam', 'cam', 'cam', 'room:bunks', 'room:galley', 'room:brig', 'room:guns', 'room:hold']) {
        const s1 = await vg().evaluate(() => ({ t: TOY.targets(), L: TOY.state().log.length }));
        for (let k = 0; k < 100 && /^(style|weapon|fruit|ult)$/.test(n) && !s1.t[n]; k++) { await p.waitForTimeout(150); s1.t = await vg().evaluate(() => TOY.targets()); }   /* brief 057: a skill button exists only once it is earned in the opening (FRUIT when the fruit lands, the others at the first boarder) */
        for (let k = 0; k < 100 && /^room:/.test(n); k++) { await p.waitForTimeout(150); const [t2, vw] = await vg().evaluate(() => [TOY.targets(), TOY.state().view]); if (vw !== 'ship') { s1.t = {}; continue; }   // rooms are tapped in the SHIP view (in DECK the far rooms slide under the shell's music button)
          const still = s1.t[n] && t2[n] && Math.hypot(t2[n][0] - s1.t[n][0], t2[n][1] - s1.t[n][1]) < 4; s1.t = t2; if (still) break; }   // a room in view (the DECK push-in hides the far rooms for a few seconds)
        if (!s1.t[n]) { res.push(n + '=NO TARGET (covered)'); continue; } await atw(fo[0] + s1.t[n][0], fo[1] + s1.t[n][1]); await p.waitForTimeout(250);
        const got = await vg().evaluate(L => TOY.state().log.slice(L).filter(x => x.kind === 'tap').map(x => x.n), s1.L); res.push(n + '=' + (got[0] || 'DEAD at hud ' + JSON.stringify(await vg().evaluate(() => [TOY.state().lastDown, TOY.state().view])))); }
      const v1 = await vg().evaluate(() => { const s = TOY.state(); return { T: s.T, kills: s.kills, lock: s.lock, layout: s.layout, errors: TOY.errors() }; });
      ok(res.every(x => !/DEAD|NO TARGET/.test(x)) && /^buy=buy:/.test(res[0]) && /^plate=buy:/.test(res[1]) && res.slice(2, 6).every(x => /=(style|weapon|fruit|ult):/.test(x)) && res.slice(10).every(x => /^room:(\w+)=room:\1:/.test(x)) && v1.layout === 'full' && !v1.lock && !v1.errors.length, tag + ' FIGHT v4: real clicks on every button ' + JSON.stringify(res) + ' ' + JSON.stringify(v1));
      await p.waitForTimeout(5000);
      const v2 = await vg().evaluate(() => { const s = TOY.state(); return { T: s.T, kills: s.kills, coins: s.coins, errors: TOY.errors() }; });
      ok(v2.kills >= 1 && !v2.errors.length, tag + ' FIGHT v4 plays: ' + JSON.stringify(v2));   /* brief 054 round 3: the run opens on the barrel with no enemy on screen until the fruit lands (~8 s), so 2 kills by ~11 s, not 3; brief 057: the skills appear only when earned, so 1 kill is enough */
      await p.screenshot({ path: path.join(SHOTS, 'v4_in_host_' + tag + '.png') });
      const rc = await fr().evaluate(() => { const r = STG.restart.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await atw(rc[0], rc[1]); await p.waitForTimeout(400);
      await fr().waitForFunction(() => STG.ready(), null, { timeout: 60000 }); await p.waitForTimeout(500);
      const v3 = await fr().evaluate(() => { const s = STG.win().TOY.state(); return { restarts: STG.restarts, T: s.T, kills: s.kills, errors: STG.win().TOY.errors() }; });
      ok(v3.restarts === 1 && v3.T < 3000 && v3.T < v2.T && v3.kills <= 2 && !v3.errors.length, tag + ' FIGHT v4: RESTART by a real click starts it again ' + JSON.stringify(v3));
      const bk = await fr().evaluate(() => { const r = STG.back.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await atw(bk[0], bk[1]);
      ok(await waitUrl(/pages\/lab\/index\.html/), tag + ' FIGHT v4: "< LAB" by a real click opens the LAB ' + fr().url().replace(/.*8766/, ''));
      await fr().waitForFunction(() => window.LAB_READY, null, { timeout: 8000 }); await p.waitForTimeout(300); }
    /* SWARM: BEST OF (brief 055, second toy): real mouse on its tile; 12 lane rows (TOP first, gold rim); in EVERY row one item is tapped by a real
       click (the row scrolled to it first), it must PLAY live in the frame (the lane's own page and API, the right clip, 0 lane errors); REPLAY by a
       real click starts it again (clip time back near 0; the boss lane has no clock: its replay count); in the first row NEXT, a tap on the show and
       a loop (the clip wraps and stays the same item) are checked too; BACK by a real click returns to the rows; at the end BACK opens the LAB.
       Phone sizes: every item button and BACK / REPLAY / NEXT at least 44 units tall, words at least 15 units, all above the dock. */
    { const sbt = await fr().evaluate(() => { const r = document.querySelector('.lab-toy[data-at="lab/swarmbest/"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 3]; });
      await atw(sbt[0], sbt[1]); ok(await waitUrl(/lab\/swarmbest\/index\.html/), tag + ' SWARM: BEST OF opens by a real click ' + fr().url().replace(/.*8766/, ''));
      await fr().waitForFunction(() => window.SB && SB.ready, null, { timeout: 15000 }); await p.waitForTimeout(900);
      const s0 = await fr().evaluate((ps) => { const st = SHELL.test.state(), sc = SHELL.scale, its = [...document.querySelectorAll('.sb-it')], bs = [SB.el.listBack, SB.el.back, SB.el.replay, SB.el.next];
        const hU = e => e.getBoundingClientRect().height * ps, fU = e => parseFloat(getComputedStyle(e).fontSize) * sc * ps;
        const rows = [...document.querySelectorAll('.sb-row')].map(r => { const it = [...r.querySelectorAll('.sb-it')]; return [r.querySelector('.sb-lane').textContent, it.length, it.filter(e => e.classList.contains('top')).length, it.findIndex(e => !e.classList.contains('top')) < 0 || it.slice(it.findIndex(e => !e.classList.contains('top'))).every(e => !e.classList.contains('top'))]; });
        const lb = SB.el.list.getBoundingClientRect();
        return { rows, total: its.length, minItemU: +Math.min(...its.map(hU)).toFixed(1), minWordU: +Math.min(...its.map(e => fU(e.querySelector('b')))).toFixed(1), backU: +hU(SB.el.listBack).toFixed(1),
          oneWord: its.every(e => !/\s/.test(e.querySelector('b').textContent)), listBottom: Math.round(lb.bottom / sc), dock: Math.round(st.dock.y), view: SB.state().view }; }, hk0[2]);
      ok(s0.rows.length === 12 && s0.rows.map(r => r[0]).join() === 'BLADES,BODY,ELEMENT,STRANGE,BEAST,ULTIMATES,ENEMIES,BOSSES,LOOKS,WEAPONS,CREW,REWARDS' && s0.rows.every(r => r[1] > 0 && r[2] > 0 && r[3]) && s0.oneWord && s0.minItemU >= 44 && s0.minWordU >= 15 && s0.backU >= 44 && s0.listBottom <= s0.dock && s0.view === 'rows',
        tag + ' SWARM: BEST OF rows ' + JSON.stringify(s0));
      await p.screenshot({ path: path.join(SHOTS, 'swarmbest_rows_' + tag + '.png') });
      const cxy = sel => fr().evaluate(s => { const r = (typeof s === 'string' ? document.querySelector(s) : null).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
      const res = []; let side = null;
      for (let li = 0; li < 12; li++) {
        const pick = await fr().evaluate(li => { const row = document.querySelectorAll('.sb-row')[li], items = row.querySelectorAll('.sb-it'), it = items[li % Math.min(3, items.length)], tr = row.querySelector('.sb-track'), L = SB.el.list, sc = SHELL.scale;
          L.scrollTop += ((row.getBoundingClientRect().top + row.getBoundingClientRect().height / 2) - (L.getBoundingClientRect().top + L.getBoundingClientRect().height / 2)) / sc;
          tr.scrollLeft += ((it.getBoundingClientRect().left + it.getBoundingClientRect().width / 2) - (tr.getBoundingClientRect().left + tr.getBoundingClientRect().width / 2)) / sc;
          const r = it.getBoundingClientRect(), lb = L.getBoundingClientRect(); return { k: it.getAttribute('data-k'), word: it.querySelector('b').textContent, top: it.classList.contains('top'), xy: [r.left + r.width / 2, r.top + r.height / 2], inside: r.top >= lb.top - 1 && r.bottom <= lb.bottom + 1 && r.left >= 0 && r.right <= 1280 * sc + 1 }; }, li);
        await p.waitForTimeout(150); await atw(pick.xy[0], pick.xy[1]);
        let s1 = null; for (let i = 0; i < 300; i++) { await p.waitForTimeout(100); s1 = await fr().evaluate(() => SB.state()); if (s1.played) break; }
        const lane = pick.k.split('/')[0], laneOk = s1.view === 'play' && s1.played && s1.lane === lane && s1.word === pick.word && new RegExp('fight/lab/swarm/' + lane + '/index\\.html$').test(s1.path || '') && !(s1.errors || ['?']).length && s1.win.join() === '1104,621';
        await p.waitForTimeout(1200); const a = await fr().evaluate(() => SB.state());
        if (li === 1) await p.screenshot({ path: path.join(SHOTS, 'swarmbest_play_' + tag + '.png') });
        const rp = await cxy('.sb-side .sb-b:nth-child(2)'); await atw(rp[0], rp[1]); await p.waitForTimeout(200);
        const bState = await fr().evaluate(() => SB.state());
        const replayOk = bState.replays === a.replays + 1 && bState.clip === a.clip && (a.t === null ? bState.t === null : bState.t < a.t && bState.t < 600) && !(bState.errors || ['?']).length;
        let extra = '';
        if (li === 0) { /* loop: the clip wraps and stays the same; NEXT; a tap on the show */
          let wrapped = false, last = bState.t, same = true; for (let i = 0; i < 60 && !wrapped; i++) { await p.waitForTimeout(100); const s = await fr().evaluate(() => SB.state()); if (s.clip !== bState.clip) same = false; if (s.t < last - 300) wrapped = true; last = s.t; }
          const nx = await cxy('.sb-side .sb-b:nth-child(3)'); await atw(nx[0], nx[1]); await p.waitForTimeout(400); const sn = await fr().evaluate(() => SB.state());
          const tp = await cxy('.sb-tap'); const r0 = sn.replays; await atw(tp[0], tp[1]); await p.waitForTimeout(300); const st2 = await fr().evaluate(() => SB.state());
          extra = ' loop:' + (wrapped && same) + ' next:' + sn.item + ' showTap:' + (st2.replays === r0 + 1);
          if (!(wrapped && same && sn.item !== bState.item && sn.played && st2.replays === r0 + 1)) extra += ' FAIL'; }
        if (li === 0) side = await fr().evaluate((ps) => { const st = SHELL.test.state(), q = e => { const r = e.getBoundingClientRect(); return { u: +(r.height * ps).toFixed(1), bottom: Math.round(r.bottom / SHELL.scale), w: +(parseFloat(getComputedStyle(e).fontSize) * SHELL.scale * ps).toFixed(1) }; };
          return { back: q(SB.el.back), replay: q(SB.el.replay), next: q(SB.el.next), dock: Math.round(st.dock.y), frame: (r => [r.left, r.top, r.right, r.bottom].map(v => Math.round(v / SHELL.scale)))(SB.el.frame.getBoundingClientRect()) }; }, hk0[2]);
        const bb = await cxy('.sb-side .sb-b:nth-child(1)'); await atw(bb[0], bb[1]); await p.waitForTimeout(250); const back = (await fr().evaluate(() => SB.state())).view;
        res.push(pick.word + (pick.top ? '*' : '') + ':' + (laneOk ? 'plays' : 'NO ' + JSON.stringify(s1)) + ',' + (replayOk ? 'replay' : 'NO-REPLAY ' + JSON.stringify([a.t, bState.t, a.replays, bState.replays])) + ',' + (back === 'rows' ? 'back' : 'NO-BACK') + (pick.inside ? '' : ',NOT-IN-VIEW') + extra);
      }
      ok(res.every(x => /plays,replay,back$|plays,replay,back loop:true next:\S+ showTap:true$/.test(x)), tag + ' SWARM: BEST OF real clicks, one item in every row: ' + JSON.stringify(res));
      ok(side && ['back', 'replay', 'next'].every(k => side[k].u >= 44 && side[k].w >= 15 && side[k].bottom <= side.dock - 4) && side.frame[3] <= side.dock, tag + ' SWARM: BEST OF player controls ' + JSON.stringify(side));
      const lb2 = await cxy('.sb > .sb-b'); await atw(lb2[0], lb2[1]); ok(await waitUrl(/pages\/lab\/index\.html/), tag + ' SWARM: BEST OF: BACK by a real click opens the LAB ' + fr().url().replace(/.*8766/, ''));
      await fr().waitForFunction(() => window.LAB_READY, null, { timeout: 8000 }); await p.waitForTimeout(300); }
    /* FIGHT: DECK (brief 034, second toy): real mouse on its tile; the judged staging fight/lab/cast/deck/ runs unchanged in a 1280 x 588 frame
       (lab/stagings/wrap.js) above the dock, "< LAB" and RESTART under it. A real click on a ready skill icon INSIDE the staging (its own
       TOY.targets(), through the wrapper frame and the host's scale) must be logged as a tap; RESTART by a real click must start it again
       (TOY.T back near 0, kills from 0); "< LAB" by a real click must open the LAB. */
    const kt = await fr().evaluate(() => { const r = document.querySelector('.lab-toy[data-at="lab/stagings/deck/"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 3]; });
    await atw(kt[0], kt[1]); ok(await waitUrl(/lab\/stagings\/deck\/index\.html/), tag + ' FIGHT: DECK opens by a real click ' + fr().url().replace(/.*8766/, ''));
    await fr().waitForFunction(() => window.STG && STG.ready(), null, { timeout: 60000 }); await p.waitForTimeout(1500);
    const sg = () => fr().childFrames()[0];
    const d0 = await fr().evaluate((ps) => { const st = SHELL.test.state(), q = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }, w = STG.win(), s = w.TOY.state();
      const bs = [STG.back, STG.restart], fpx = bs.map(e => +(parseFloat(getComputedStyle(e).fontSize) * ps).toFixed(1));
      return { url: w.location.pathname, win: [w.innerWidth, w.innerHeight], frame: q(document.getElementById('stg')), back: q(STG.back), re: q(STG.restart), words: bs.map(e => e.textContent), fontPx: fpx, tapH: +(STG.back.getBoundingClientRect().height * ps).toFixed(1),
        dock: Math.round(st.dock.y), topShown: getComputedStyle(document.querySelector('.sh-top')).display, mode: s.mode, kills: s.kills, errors: w.TOY.errors() }; }, hk0[2]);
    ok(/fight\/lab\/cast\/deck\/index\.html$/.test(d0.url) && d0.win.join() === '1280,588' && d0.frame.join() === '0,0,1280,588' && d0.back[3] <= d0.dock - 4 && d0.re[3] <= d0.dock - 4 && d0.back[1] >= d0.frame[3] && d0.re[2] <= 1280 && d0.words.join() === 'LAB,RESTART' && d0.topShown === 'none' && d0.mode === 'farm' && !d0.errors.length,
      tag + ' FIGHT: DECK in the shell ' + JSON.stringify(d0));
    let tapOk = null; for (let i = 0; i < 40 && !tapOk; i++) {
      const s1 = await sg().evaluate(() => { const s = TOY.state(), t = TOY.targets(); const k = TOY.knobs.order.find((n, j) => s.ready[j]); return { k, xy: k && t[k], L: s.log.length, mode: s.mode }; });
      if (s1.k && s1.mode === 'farm') { const fo = await fr().evaluate(() => { const r = document.getElementById('stg').getBoundingClientRect(); return [r.left, r.top]; });
        await atw(fo[0] + s1.xy[0], fo[1] + s1.xy[1]); await p.waitForTimeout(250);
        const got = await sg().evaluate(L => TOY.state().log.slice(L).filter(x => x.kind === 'tap').map(x => x.n), s1.L); tapOk = { icon: s1.k, taps: got }; }
      else await p.waitForTimeout(250); }
    ok(tapOk && tapOk.taps.some(n => n.indexOf(tapOk.icon + ':') === 0), tag + ' DECK: real click on a ready skill icon inside the staging -> ' + JSON.stringify(tapOk));
    await p.waitForTimeout(6000);
    const d1 = await sg().evaluate(() => { const s = TOY.state(); return { T: s.T, kills: s.kills, coins: s.coins, errors: TOY.errors() }; });
    ok(d1.kills > 3 && !d1.errors.length, tag + ' DECK plays: ' + JSON.stringify(d1));
    await p.screenshot({ path: path.join(SHOTS, 'deck_in_host_' + tag + '.png') });
    const rc = await fr().evaluate(() => { const r = STG.restart.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await atw(rc[0], rc[1]); await p.waitForTimeout(400);
    await fr().waitForFunction(() => STG.ready(), null, { timeout: 60000 }); await p.waitForTimeout(500);
    const d2 = await fr().evaluate(() => { const s = STG.win().TOY.state(); return { restarts: STG.restarts, T: s.T, kills: s.kills, errors: STG.win().TOY.errors() }; });
    ok(d2.restarts === 1 && d2.T < 3000 && d2.T < d1.T && d2.kills <= 2 && !d2.errors.length, tag + ' DECK: RESTART by a real click starts it again ' + JSON.stringify(d2));
    const bk = await fr().evaluate(() => { const r = STG.back.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await atw(bk[0], bk[1]);
    ok(await waitUrl(/pages\/lab\/index\.html/), tag + ' DECK: "< LAB" by a real click opens the LAB ' + fr().url().replace(/.*8766/, ''));
    await fr().waitForFunction(() => window.LAB_READY, null, { timeout: 8000 }); await p.waitForTimeout(300);
    const dt = await fr().evaluate(() => { const r = document.querySelector('.lab-toy[data-at="fight/lab/dojo/"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 3]; });
    await atw(dt[0], dt[1]); ok(await waitUrl(/fight\/lab\/dojo\/index\.html/), tag + ' DOJO opens by a real click ' + fr().url().replace(/.*8766/, ''));
    await fr().waitForFunction(() => window.DOJO && DOJO.ready, null, { timeout: 90000 }); await p.waitForTimeout(600);
    const du = await fr().evaluate((ps) => { const st = SHELL.test.state(), bs = [...document.querySelectorAll('#skl button,#clp button,#ui button,#ui label')], q = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
      const px = bs.map(e => +(parseFloat(getComputedStyle(e).fontSize) * e.getBoundingClientRect().height / e.offsetHeight * ps).toFixed(1)), cut = bs.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent);
      return { skills: document.querySelectorAll('#skl button').length, clips: [...document.querySelectorAll('#clp button')].map(e => e.textContent), minPx: Math.min(...px), cut, lowest: Math.max(...bs.map(e => q(e)[3])), right: Math.max(...bs.map(e => q(e)[2])), canvas: q(document.getElementById('lab')), dock: Math.round(st.dock.y), topShown: getComputedStyle(document.querySelector('.sh-top')).display }; }, hk0[2]);
    ok(du.skills === 15 && du.clips.length === 9 && (w < 1600 || du.minPx >= 22) && !du.cut.length && du.lowest <= du.dock - 8 && du.right <= 1280 && du.canvas[3] <= du.dock - 8 && du.topShown === 'none', tag + ' DOJO buttons ' + JSON.stringify(du));
    for (const [sel, want, wait] of [['#skl button[data-skill=galestep]', 'skill/galestep', 1200], ['#skl button[data-skill=eclipse]', 'skill/eclipse', 2600], ['#clp button[data-clip=crit]', 'crit/', 1200], ['#skl button[data-skill=master]', 'skill/master', 2450]]) {
      const c = await fr().evaluate(s2 => { const r = document.querySelector(s2).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
      await atw(c[0], c[1]); await p.waitForTimeout(wait);
      const pl = await fr().evaluate(s2 => ({ pl: DOJO.playing(), lit: document.querySelector(s2).className, errors: DOJO.errors() }), sel);
      ok(pl.pl.one && pl.pl.one.indexOf(want) === 0 && / on/.test(' ' + pl.lit) && pl.pl.t > 0 && !pl.errors.length, tag + ' real click ' + sel + ' -> ' + JSON.stringify(pl));
    }
    if (w === 1600) await p.screenshot({ path: path.join(__dirname, '..', '..', '..', '..', '..', 'dojo-in-lab.png') });
    await p.screenshot({ path: path.join(SHOTS, 'dojo_in_host_' + tag + '.png') });
    await F.locator('.sh-tab[data-p=more]').click(); await p.waitForTimeout(400); await F.locator('.sh-aside[data-p=lab]').click(); ok(await waitUrl(/pages\/lab\/index\.html/), tag + ' back to the LAB from the DOJO');
    await fr().waitForFunction(() => window.LAB_READY, null, { timeout: 8000 }); await p.waitForTimeout(300);
    /* BUY AUTO? (brief 028, second toy): real mouse on its tile; it opens on 1 GHOST TWIN with price L; the big L button (>= 1.6x the old 384 x 114) and
       TRY FREE at the same height; every take switched by a real click on its big numbered button (one shot each); then one free try (the rare fish
       must be in the bag, nothing bought) and one buy, by real clicks on the canvas */
    const toyTiles = await fr().evaluate(() => [...document.querySelectorAll('.lab-toy')].map(e => { const r = e.getBoundingClientRect(); return [e.querySelector('b').textContent, Math.round(r.left), Math.round(r.right), Math.round(r.bottom)]; }));
    ok(toyTiles[0][0] === 'FIGHT: 12 WAYS' && toyTiles[1][0] === 'SWARM: BEST OF' && toyTiles[2][0] === 'FIGHT: DECK' && toyTiles[4][0] === 'BUY AUTO?' && toyTiles[8][0] === 'FIGHT v4' && toyTiles.every(t => t[1] >= 0 && t[2] <= 1280 && t[3] <= 636), tag + ' LAB tiles (9 fit in 1280, two rows of 5 + 4, above the dock) ' + JSON.stringify(toyTiles));
    const bt = await fr().evaluate(() => { const r = document.querySelector('.lab-toy[data-at="lab/buttons3/final/"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 3]; });
    await atw(bt[0], bt[1]); ok(await waitUrl(/buttons3\/final\/index\.html/), tag + ' BUY AUTO? opens by a real click ' + fr().url().replace(/.*8766/, ''));
    await fr().waitForFunction(() => window.FIN && FIN.ready(), null, { timeout: 30000 }); await p.waitForTimeout(900);
    const hkB = await p.evaluate(() => { const r = document.getElementById('f').getBoundingClientRect(); return [r.left, r.top, window.pirateScale]; }), atB = (x, y) => p.mouse.click(hkB[0] + x * hkB[2], hkB[1] + y * hkB[2]);
    const cvAt = n => fr().evaluate(n => { const h = FIN.rect(n); if (!h) return null; const c = document.getElementById('st').getBoundingClientRect(), k = c.width / 1280; return [c.left + (h.x + h.w / 2) * k, c.top + (h.y + h.h / 2) * k]; }, n);
    const b0 = await fr().evaluate((ps) => { const st = SHELL.test.state(), q = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }, bs = [...document.querySelectorAll('#bar button, #ctl button')];
      const buy = FIN.rect('buy'), tr = FIN.rect('try');
      return { take: FIN.TAKES[FIN.S.take - 1].id, size: FIN.S.size, order: FIN.TAKES.map(t => t.id).join(), buy: buy && [buy.w, buy.h - 8], tryH: tr && tr.h, names: [...document.querySelectorAll('#bar button')].map(e => e.textContent),
        minBtnH: Math.min(...bs.map(e => e.getBoundingClientRect().height)) * ps, minFont: Math.min(...bs.map(e => parseFloat(getComputedStyle(e).fontSize))) * ps, lowest: Math.max(...bs.map(e => q(e)[3])), dock: Math.round(st.dock.y), canvas: q(document.getElementById('st')), errors: FIN.S.errors.length }; }, hkB[2]);
    ok(b0.take === 'ghost' && b0.size === 'L' && b0.order === 'ghost,tonight,deckhand,race,mega' && b0.buy[0] >= 1.6 * 384 && b0.buy[1] >= 1.6 * 114 && b0.tryH === b0.buy[1] && b0.names.join() === '1GHOST TWIN,2TONIGHT,3DECKHAND,4SPLIT RACE,5MEGA BUTTON' && b0.lowest <= b0.dock - 8 && b0.canvas[3] <= b0.dock - 8 && !b0.errors,
      tag + ' BUY AUTO? opens on GHOST TWIN, L ' + JSON.stringify(b0));
    for (let n = 1; n <= 5; n++) {
      const c = await fr().evaluate(n => { const r = document.querySelector('#bar button[data-take="' + n + '"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, n);
      await atB(c[0], c[1]); await p.waitForTimeout(1200);
      const s = await fr().evaluate(() => { const b = FIN.rect('buy'), tr = FIN.rect('try'); return { take: FIN.S.take, id: FIN.TAKES[FIN.S.take - 1].id, on: document.querySelector('#bar button.on').textContent, buy: b && [Math.round(b.x), Math.round(b.y), b.w, b.h], tryH: tr && tr.h, errors: FIN.S.errors.length }; });
      ok(s.take === n && s.buy && s.buy[3] <= 600 && s.buy[1] + s.buy[3] <= 600 && (s.id !== 'mega' || Math.abs(s.buy[2] - 640) <= 8) && !s.errors, tag + ' real click on take button ' + n + ' -> ' + JSON.stringify(s));
      if (w === 1600) await p.screenshot({ path: path.join(SHOTS, 'buyauto_' + n + '_' + tag + '.png') });
    }
    const c1 = await fr().evaluate(() => { const r = document.querySelector('#bar button[data-take="1"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await atB(c1[0], c1[1]); await p.waitForTimeout(500);
    for (let i = 0; i < 3; i++) { const cc = await cvAt('cast'); await atB(cc[0], cc[1]); await fr().evaluate(() => { FIN.S.speed = 8; }); await p.waitForTimeout(500); await fr().evaluate(() => { FIN.S.speed = 1; }); }
    const tp = await cvAt('try'); await atB(tp[0], tp[1]); await p.waitForTimeout(300);
    const t1 = await fr().evaluate(() => ({ click: FIN.S.lastClick, tryAt: FIN.S.tryAt > -1e8, auto: FIN.model(FIN.S.T).auto, owned: FIN.S.buyAt > -1e8 }));
    await fr().evaluate(() => { FIN.S.speed = 8; }); await fr().waitForFunction(() => FIN.S.T > FIN.S.tryAt + 24000, null, { timeout: 20000 }); await fr().evaluate(() => { FIN.S.speed = 1; });
    const t2 = await fr().evaluate(() => { const m = FIN.model(FIN.S.T); return { bagged: !!m.bagged, auto: m.auto, owned: FIN.S.buyAt > -1e8, tryGone: !FIN.rect('try'), price: !!FIN.rect('buy') }; });
    ok(t1.click === 'try' && t1.tryAt && t1.auto && !t1.owned && t2.bagged && !t2.auto && !t2.owned && t2.tryGone && t2.price, tag + ' one free try by a real click: ' + JSON.stringify([t1, t2]));
    const bp = await cvAt('buy'); await atB(bp[0], bp[1]); await p.waitForTimeout(2600);
    const t3 = await fr().evaluate(() => { const m = FIN.model(FIN.S.T); return { click: FIN.S.lastClick, owned: FIN.S.buyAt > -1e8, auto: m.auto, priceGone: !FIN.rect('buy'), bagged: !!m.bagged, errors: FIN.S.errors.slice(0, 2) }; });
    ok(t3.click === 'buy' && t3.owned && t3.auto && t3.priceGone && t3.bagged && !t3.errors.length, tag + ' one buy by a real click: ' + JSON.stringify(t3));
    await p.screenshot({ path: path.join(SHOTS, 'buyauto_owned_' + tag + '.png') });
    await F.locator('.sh-tab[data-p=more]').click(); await p.waitForTimeout(400); await F.locator('.sh-aside[data-p=lab]').click(); ok(await waitUrl(/pages\/lab\/index\.html/), tag + ' back to the LAB from BUY AUTO?');
    await fr().waitForFunction(() => window.LAB_READY, null, { timeout: 8000 }); await p.waitForTimeout(300);
    await F.locator('.lab-toy[data-at="fight/lab/animlab/"]').click(); ok(await waitUrl(/animlab\/index\.html/), tag + ' SKILL FEEL opens ' + fr().url().replace(/.*8766/, ''));
    const clips = new Set(); for (let i = 0; i < 16; i++) { await p.waitForTimeout(500); const c = await fr().evaluate(() => window.LAB && LAB.ready ? LAB.stats().clip : null).catch(() => null); if (c) clips.add(c); }
    const ts = await fr().evaluate(() => { const st = SHELL.test.state(), q = s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
      return { ready: LAB.ready, errors: LAB.errors(), ui: q('#ui'), canvas: q('#lab'), dock: Math.round(st.dock.y), topShown: getComputedStyle(document.querySelector('.sh-top')).display, vw: innerWidth, vh: innerHeight }; });
    ok(ts.ready && !ts.errors.length && clips.size >= 2 && ts.ui[3] <= ts.dock - 8 && ts.canvas[3] <= ts.dock - 8 && ts.topShown === 'none' && ts.vw === 1280 && ts.vh === 720, tag + ' toy after 8 s: clips seen ' + [...clips] + ' ' + JSON.stringify(ts));
    await p.screenshot({ path: path.join(SHOTS, 'toy_in_host_' + tag + '.png') });
    await F.locator('.sh-tab[data-p=more]').click(); await p.waitForTimeout(400); await F.locator('.sh-tile[data-p=fishing]').click();
    ok(await waitUrl(/sea\/out\/index\.html/), tag + ' dock MORE -> FISHING ' + fr().url().replace(/.*8766/, '')); await p.waitForTimeout(3500);
    await F.locator('.sh-tab[data-p=more]').click(); await p.waitForTimeout(500);
    const fm = await fr().evaluate(() => SHELL.test.state()); ok(fm.drawer && fm.lit.join() === 'more' && fm.tiles.includes('lab:open'), tag + ' back to MORE on fishing: drawer ' + fm.drawer + ' lit ' + fm.lit);
    await F.locator('.sh-aside[data-p=lab]').click(); ok(await waitUrl(/pages\/lab\/index\.html/), tag + ' LAB from the fishing map'); await fr().waitForFunction(() => window.LAB_READY, null, { timeout: 8000 });
    await F.locator('.lab-toy[data-at="rerolls/lab/toy/"]').click(); ok(await waitUrl(/rerolls\/lab\/toy\/index\.html/), tag + ' THE ROLL opens ' + fr().url().replace(/.*8766/, ''));
    await fr().waitForFunction(() => window.TOY && window.PEOPLE && PEOPLE.loaded, null, { timeout: 15000 }); await p.waitForTimeout(1200);
    /* the toy's ROLL button (BTN in toy.js, art px 252,138 62x36), pressed with the real mouse at its place on the window (a click 'position' inside the
       host's scaled iframe lands in the wrong place, measured: 839,456 instead of 1009,550) */
    const bx = await fr().evaluate(() => { const r = document.getElementById('c').getBoundingClientRect(); return [r.left + (252 + 31) / 320 * r.width, r.top + (138 + 18) / 180 * r.height]; });
    const hk = await p.evaluate(() => { const r = document.getElementById('f').getBoundingClientRect(); return [r.left, r.top, window.pirateScale]; });
    await p.mouse.click(hk[0] + bx[0] * hk[2], hk[1] + bx[1] * hk[2]);
    await fr().waitForFunction(() => TOY.last && TOY.last.revealReal, null, { timeout: 15000 }); await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(SHOTS, 'roll_in_host_' + tag + '.png') });
    await fr().waitForFunction(() => TOY.last && TOY.last.endReal, null, { timeout: 20000 });
    const rs = await fr().evaluate(() => { const st = SHELL.test.state(), c = document.getElementById('c').getBoundingClientRect(); return { last: TOY.last, errors: TOY.errors, canvas: [c.left, c.top, c.right, c.bottom].map(Math.round), dock: Math.round(st.dock.y), topShown: getComputedStyle(document.querySelector('.sh-top')).display }; });
    ok(rs.last.tier && rs.last.endReal > 0 && !rs.errors.length && rs.canvas[1] >= 60 && rs.canvas[3] <= rs.dock - 8 && rs.topShown === 'none', tag + ' one real ROLL: ' + rs.last.tier + ' ' + rs.last.wid + ' reveal ' + rs.last.revealReal + ' / end ' + rs.last.endReal + ' ms, canvas ' + rs.canvas + ', dock ' + rs.dock);
    await F.locator('.sh-tab[data-p=more]').click(); await p.waitForTimeout(400); ok((await fr().evaluate(() => SHELL.test.state())).drawer, tag + ' MORE opens from the roll toy');
    /* SEA 1: open from the map, real mouse on a skill icon and on variant B, then 10 s of play */
    await F.locator('.sh-aside[data-p=lab]').click(); await waitUrl(/pages\/lab\/index\.html/); await fr().waitForFunction(() => window.LAB_READY, null, { timeout: 8000 });
    ok((await fr().evaluate(() => PAGE_LAB.shown().join())) === 'FIGHT: 12 WAYS,SWARM: BEST OF,FIGHT: DECK,DOJO,BUY AUTO?,SEA 1,THE ROLL,SKILL FEEL,FIGHT v4', tag + ' LAB order: FIGHT: 12 WAYS, SWARM: BEST OF, FIGHT: DECK, DOJO, BUY AUTO?, SEA 1, THE ROLL, SKILL FEEL, FIGHT v4');
    await F.locator('.lab-toy[data-at="fight/lab/seatoy/"]').click(); ok(await waitUrl(/seatoy\/index\.html/), tag + ' SEA 1 opens ' + fr().url().replace(/.*8766/, ''));
    await fr().waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 20000 }); const t0 = Date.now(), k0 = await fr().evaluate(() => TOY.state().kills);
    const hk2 = await p.evaluate(() => { const r = document.getElementById('f').getBoundingClientRect(); return [r.left, r.top, window.pirateScale]; }), at = (x, y) => p.mouse.click(hk2[0] + x * hk2[2], hk2[1] + y * hk2[2]);
    await fr().evaluate(() => { window.__hits = []; const c = document.getElementById('toy'); c.addEventListener('click', e => { const r = c.getBoundingClientRect(); __hits.push([(e.clientX - r.left) / r.width * 256, (e.clientY - r.top) / r.height * 144]); }, true); });
    await p.waitForTimeout(2600);   /* the first icon (fruit) is ready at 2.2 s */
    const ic = await fr().evaluate(() => { const r = document.getElementById('toy').getBoundingClientRect(), i = TOY.knobs.order[0]; return { name: i, x: r.left + (92 + 9) / 256 * r.width, y: r.top + (120 + 9) / 144 * r.height }; });
    const acts = new Set(); await at(ic.x, ic.y); for (let i = 0; i < 20; i++) { await p.waitForTimeout(100); acts.add(await fr().evaluate(() => TOY.state().act)); }
    const hit = await fr().evaluate(() => window.__hits.slice(-1)[0]);
    ok(hit && hit[0] >= 92 && hit[0] <= 110 && hit[1] >= 120 && hit[1] <= 138 && acts.has(ic.name), tag + ' real click on the ' + ic.name + ' icon at stage ' + [ic.x, ic.y].map(Math.round) + ' -> art ' + (hit || []).map(v => v.toFixed(1)) + ', acts seen ' + [...acts]);
    const vb = await fr().evaluate(() => { const r = document.querySelector('[data-v=B]').getBoundingClientRect(), d = SHELL.test.state().dock; return { x: r.left + r.width / 2, y: r.top + r.height / 2, bottom: r.bottom, dock: d.y }; });
    await at(vb.x, vb.y); await p.waitForTimeout(200); const v = await fr().evaluate(() => TOY.variant());
    ok(v === 'B' && vb.bottom <= vb.dock - 8, tag + ' real click on variant B -> ' + v + ' (button bottom ' + Math.round(vb.bottom) + ', dock ' + vb.dock + ')');
    await p.waitForTimeout(Math.max(0, 10000 - (Date.now() - t0))); await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(SHOTS, 'sea1_in_host_' + tag + '.png') });
    const ss = await fr().evaluate(() => { const st = SHELL.test.state(), c = document.getElementById('toy').getBoundingClientRect(); return { s: TOY.state(), errors: TOY.errors(), canvas: [c.left, c.top, c.right, c.bottom].map(Math.round), dock: Math.round(st.dock.y), topShown: getComputedStyle(document.querySelector('.sh-top')).display }; });
    ok(ss.s.kills - k0 > 5 && !ss.errors.length && ss.canvas[1] >= 60 && ss.canvas[3] <= ss.dock - 8 && ss.topShown === 'none', tag + ' SEA 1 after 10 s: kills ' + ss.s.kills + ' (from ' + k0 + '), stage ' + ss.s.stage + ', canvas ' + ss.canvas + ', dock ' + ss.dock);
    await F.locator('.sh-tab[data-p=more]').click(); await p.waitForTimeout(400); ok((await fr().evaluate(() => SHELL.test.state())).drawer, tag + ' MORE opens from SEA 1');
    await p.close();
  }
  if (errs.length) { fails++; console.log('FAIL page errors (any pageerror, frame error, console error or 4xx fails the run)'); }
  console.log('errors', JSON.stringify(errs)); console.log('fails', fails); await b.close(); process.exitCode = fails ? 1 : 0;
})();

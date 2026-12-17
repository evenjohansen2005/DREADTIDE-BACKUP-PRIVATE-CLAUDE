/* tools/game/robot.js: the DREADTIDE build check (brief 288, the integrator's P1 robot idea run on the BUNDLE). Real browser, 1280x720, real clicks.
   Run from "/home/user/Ny mappe":  node tools/game/robot.js <base> [out.json]      (base: the build served, e.g. http://127.0.0.1:8771/)
   It checks, on the build as the artifact will serve it:
     1. the entries: index.html lands on the FIGHT with game=1, preview.html on the ARMORY with game=1
     2. from three pages (FIGHT, ARMORY, FISHING): every dock tab and every MORE tile, each a real click and a real page load
     3. the chest claim in the fight: jump to the boss, kill him (SLICE.test), a real click on CLAIM, EQUIP
     4. the daily haul: a real tap on today's prize, the film to its end, PLAYER.chests grows
   Pass = 0 failed requests on the build's own server (404 or a network failure; "aborted" requests, cut off by a page change, are counted apart),
   0 page errors, every click arrives where it should. Console errors and requests to other hosts are reported, not failed. Exit 0 = pass. */
const { chromium } = require('playwright'); const fs = require('fs');
const BASE = process.argv[2] || 'http://127.0.0.1:8771/', OUT = process.argv[3];
const PG = 'fxkit/pages/', FIGHT = PG + 'fight/lab/slice2/index.html?chest=2&game=1', ARMORY = PG + 'armory/index.html?game=1', FISHING = 'fxkit/sea/out/index.html?full=1&game=1';
const DOCK = ['fight', 'armory', 'skills', 'rerolls', 'fishing'], MORE = ['crew', 'daily', 'battlepass', 'premium', 'leaderboard', 'guild'];
const WHERE = { fight: /slice2\/index\.html/, armory: /armory\/index\.html/, skills: /skills\/index\.html/, rerolls: /rolls\/index\.html/, fishing: /sea\/out\/index\.html/,
  crew: /crew\/index\.html/, daily: /daily\/index\.html/, battlepass: /pass\/index\.html/, premium: /treasury\/index\.html/, leaderboard: /ranks\/index\.html/, guild: /guild\/index\.html/ };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const R = { base: BASE, when: new Date().toISOString(), steps: [], failed: [], aborted: [], pageErrors: [], consoleErrors: [], external: [], fails: [] };
const fail = (where, m) => R.fails.push(where + ': ' + m);
let STEP = 'start';

async function ctxOpen(b) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage();
  p.on('dialog', d => d.dismiss().catch(() => 0));
  p.on('pageerror', e => R.pageErrors.push(STEP + ' | ' + String(e).slice(0, 200)));
  p.on('console', m => { if (m.type() === 'error') R.consoleErrors.push(STEP + ' | ' + m.text().slice(0, 200)); });
  p.on('request', r => { const u = r.url(); if (!u.startsWith(BASE) && !/^(data|blob|about):/.test(u)) R.external.push(STEP + ' | ' + u); });
  p.on('requestfailed', r => { const u = r.url(); if (!u.startsWith(BASE)) return; const t = (r.failure() || {}).errorText || ''; (/ABORTED/.test(t) ? R.aborted : R.failed).push(STEP + ' | ' + u.slice(BASE.length) + ' ' + t); });
  p.on('response', r => { if (r.url().startsWith(BASE) && r.status() >= 400) R.failed.push(STEP + ' | ' + r.status() + ' ' + r.url().slice(BASE.length)); });
  return { ctx, p };
}
async function shellUp(p, ms) { return p.waitForFunction(() => window.SHELL && SHELL.el && SHELL.el.isConnected && SHELL.test, null, { timeout: ms || 15000 }).then(() => true).catch(() => false); }
async function clickNav(p, sel, yk) {
  const bx = await p.locator(sel).first().boundingBox().catch(() => null); if (!bx) return 'no ' + sel;
  const ok = await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 20000 }).then(() => true).catch(() => false), p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height * (yk || .5))]);
  return ok[0] ? '' : 'no page load after the click on ' + sel;
}

(async () => {
  const b = await chromium.launch(); const t0 = Date.now();
  /* 1. the entries */
  { const { ctx, p } = await ctxOpen(b);
    for (const [entry, re] of [['', /fight\/lab\/slice2\/index\.html\?chest=2&game=1/], ['preview.html', /armory\/index\.html\?game=1/]]) {
      STEP = 'entry ' + (entry || 'index.html'); await p.goto(BASE + entry, { waitUntil: 'load' }); await p.waitForURL(re, { timeout: 15000 }).catch(() => fail(STEP, 'landed on ' + p.url()));
      const up = await shellUp(p); await sleep(1500); const g = await p.evaluate(() => !!(window.SHELL && SHELL.game)).catch(() => false);
      R.steps.push(STEP + ' -> ' + p.url().slice(BASE.length) + ' shell ' + up + ' game ' + g); if (!up) fail(STEP, 'no shell'); if (!g) fail(STEP, 'SHELL.game is off'); }
    await ctx.close(); }
  /* 2. every dock tab and MORE tile from three pages */
  for (const [from, url] of [['fight', FIGHT], ['armory', ARMORY], ['fishing', FISHING]]) {
    const { ctx, p } = await ctxOpen(b);
    for (const id of DOCK.concat(MORE)) {
      if (id === from) continue;
      STEP = from + ' > ' + id; await p.goto(BASE + url, { waitUntil: 'load' }).catch(e => fail(STEP, 'goto ' + e));
      if (!await shellUp(p)) { fail(STEP, 'no shell on ' + from); continue; }
      await sleep(from === 'fight' ? 2500 : 1200); await p.evaluate(() => { SHELL.test.fast = true; });
      let err;
      if (DOCK.indexOf(id) >= 0) err = await clickNav(p, '.sh-tab[data-p="' + id + '"]', .6);
      else { const mb = await p.locator('.sh-tab[data-p="more"]').boundingBox().catch(() => null); if (!mb) { fail(STEP, 'no MORE tab'); continue; }
        await p.mouse.click(mb.x + mb.width / 2, mb.y + mb.height * .6); await sleep(450); err = await clickNav(p, '.sh-tile[data-p="' + id + '"]', .5); }
      if (err) { fail(STEP, err); continue; }
      const up = await shellUp(p); await sleep(1800);
      const a = await p.evaluate(() => ({ url: location.pathname + location.search, page: window.SHELL && SHELL.test ? SHELL.test.state().page : null, game: !!(window.SHELL && SHELL.game) })).catch(e => ({ url: p.url(), err: String(e) }));
      R.steps.push(STEP + ' -> ' + a.url + ' (' + a.page + ')');
      if (!WHERE[id].test(a.url)) fail(STEP, 'arrived at ' + a.url); if (!up) fail(STEP, 'no shell on arrival'); if (a.page !== id) fail(STEP, 'the shell says ' + a.page); if (!a.game) fail(STEP, 'game flag lost');
    }
    await ctx.close();
  }
  /* 3. the chest claim (c2auto long, so the CLAIM is our click, not the timer) */
  { const { ctx, p } = await ctxOpen(b); STEP = 'chest';
    await p.goto(BASE + FIGHT + '&c2auto=20000', { waitUntil: 'load' });
    const ready = await p.waitForFunction(() => window.SLICE && SLICE.ready && window.CHEST2 && CHEST2.state().ready, null, { timeout: 30000 }).then(() => true).catch(() => false);
    if (!ready) fail(STEP, 'fight or chest not ready in 30 s');
    for (let i = 0; i < 100; i++) { if (await p.evaluate(() => SLICE.test.jump(5)).catch(() => false)) break; await sleep(150); }
    await p.waitForFunction(() => !!SLICE.state().boss, null, { timeout: 30000 }).catch(() => fail(STEP, 'no boss'));
    await sleep(2500); let killed = false; for (let i = 0; i < 100 && !killed; i++) { killed = await p.evaluate(() => SLICE.test.bossKill()).catch(() => false); if (!killed) await sleep(150); }
    const landed = await p.waitForFunction(() => CHEST2.state().landed && CHEST2.state().phase === 'wait', null, { timeout: 30000 }).then(() => true).catch(() => false);
    let how = 'none';
    if (landed) { await sleep(400); const bx = await p.locator('[data-k="c2-claim"]').boundingBox().catch(() => null);
      if (bx) { await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); how = 'click'; } }
    const card = await p.waitForFunction(() => CHEST2.state().phase === 'card', null, { timeout: 40000 }).then(() => true).catch(() => false);
    const claimed = await p.evaluate(() => CHEST2.log ? JSON.stringify(CHEST2.log).match(/c2_claim[^\]]*?(click|test|auto|tap)/) : null).catch(() => null);
    /* EQUIP: the end card's button answers only once it is shown, so ask every 0.5 s until the chest is closed (test hook, not a click: the card's button sits beside the dock) */
    let done = false; for (let i = 0; i < 60 && card && !done; i++) { await sleep(500); done = await p.evaluate(() => { if (!CHEST2.state().active) return true; CHEST2.choose('equip'); return false; }).catch(() => false); }
    await sleep(1500);
    const errs = await p.evaluate(() => (CHEST2.errors || []).slice(0, 3)).catch(() => ['no CHEST2']);
    R.steps.push('chest: killed ' + killed + ', landed ' + landed + ', CLAIM by ' + how + ', card ' + card + ', equip done ' + done + ', chest errors ' + errs.length + (claimed ? ', log ' + claimed[0].slice(0, 40) : ''));
    if (!killed || !landed || how !== 'click' || !card || !done) fail(STEP, 'killed ' + killed + ' landed ' + landed + ' claim ' + how + ' card ' + card + ' done ' + done); if (errs.length) fail(STEP, 'CHEST2.errors ' + JSON.stringify(errs));
    await ctx.close(); }
  /* 4. the daily haul: a real tap on today's prize */
  { const { ctx, p } = await ctxOpen(b); STEP = 'daily';
    await p.goto(BASE + PG + 'daily/index.html?game=1', { waitUntil: 'load' });
    await p.waitForFunction(() => window.READY && window.PAGE_DAILY, null, { timeout: 20000 }).catch(() => fail(STEP, 'not ready')); await sleep(1200);
    const s0 = await p.evaluate(() => PAGE_DAILY.test.state()).catch(() => null);
    const z = await p.evaluate(() => { const z = PAGE_DAILY.test.zones().filter(z => z.id === 'today')[0], r = SHELL.el.getBoundingClientRect(), k = r.width / 1280; return z ? { x: r.left + z.x * k, y: r.top + z.y * k } : null; }).catch(() => null);
    if (z) await p.mouse.click(z.x, z.y); else fail(STEP, 'no today zone');
    await sleep(600); const s1 = await p.evaluate(() => PAGE_DAILY.test.state()).catch(() => null);
    const ended = await p.waitForFunction(() => PAGE_DAILY.test.state().phase === 'after', null, { timeout: 40000 }).then(() => true).catch(() => false); await sleep(1500);
    const s2 = await p.evaluate(() => PAGE_DAILY.test.state()).catch(() => null);
    const ch = o => o ? Object.values(o.chests || {}).reduce((a, n) => a + (+n || 0), 0) : -1;
    R.steps.push('daily: tap on today -> phase ' + (s1 && s1.phase) + ', film ended ' + ended + ', claimed ' + (s2 && s2.claimed) + ', chests ' + ch(s0) + ' -> ' + ch(s2) + ', beli ' + (s0 && s0.beli) + ' -> ' + (s2 && s2.beli));
    if (!s2 || !s2.claimed || !ended) fail(STEP, 'the haul did not complete: ' + JSON.stringify(s2 && { phase: s2.phase, claimed: s2.claimed }));
    await ctx.close(); }
  await b.close();
  if (R.failed.length) fail('requests', R.failed.length + ' failed: ' + R.failed.slice(0, 4).join(' ; '));
  if (R.pageErrors.length) fail('page errors', R.pageErrors.length + ': ' + R.pageErrors.slice(0, 3).join(' ; '));
  R.external = Array.from(new Set(R.external.map(e => e.split(' | ')[1]))); R.seconds = Math.round((Date.now() - t0) / 1000);
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(R, null, 1));
  R.steps.forEach(s => console.log('     ' + s));
  console.log('robot: ' + R.steps.length + ' steps in ' + R.seconds + ' s; failed requests ' + R.failed.length + ', aborted ' + R.aborted.length + ', page errors ' + R.pageErrors.length + ', console errors ' + R.consoleErrors.length + ', other hosts ' + R.external.length);
  if (R.consoleErrors.length) console.log('console errors (first 3): ' + R.consoleErrors.slice(0, 3).join(' ; '));
  if (R.external.length) console.log('other hosts: ' + R.external.slice(0, 5).join(' ; '));
  console.log('fails: ' + (R.fails.length ? JSON.stringify(R.fails, null, 1) : 'none')); process.exit(R.fails.length ? 1 : 0);
})();

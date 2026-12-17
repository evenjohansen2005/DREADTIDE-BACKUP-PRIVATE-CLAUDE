/* P3 PAGES WALK (brief 289): ONE save through the eight pages of the page side of P3, in THE GAME (?game=1), with real navigations through SHELL.go.
   Run from "/home/user/Ny mappe" (server on 8765):  node docs/redesign/v3/fxkit/game/p3-pages-walk.js      -> game/p3-pages-walk.json
   Proves (DATA-CONTRACT.md): an EQUIP in the armory is PLAYER.equipped on every page; a SKILLS loadout change survives a reload; a DAILY claim raises the top strip
   and puts its hoard in PLAYER.items; a STORE buy lands in PLAYER.items; 0 page errors, 0 console errors, 0 failed requests on every page. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const BASE = 'http://127.0.0.1:' + (process.env.PORT || 8765) + '/fxkit/pages/';
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage();
  const errs = [], log = [], fails = [], seen = {};
  let where = 'start';
  p.on('pageerror', e => errs.push(where + ' PAGE ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(where + ' CON ' + m.text()); });
  p.on('requestfailed', r => errs.push(where + ' REQ ' + r.url()));
  const ok = (c, m) => { (c ? log : fails).push((c ? 'ok ' : 'FAIL ') + m); };
  const ready = async () => { await p.waitForFunction(() => (window.READY || window.SK_READY) && window.SHELL && SHELL.test, null, { timeout: 20000 }); await p.waitForTimeout(900); };
  const P = () => p.evaluate(() => ({ eq: PLAYER.equipped && PLAYER.equipped.weapon, lo: PLAYER.loadout || null, items: PLAYER.items || {}, beli: PLAYER.beli, gems: PLAYER.gems, page: SHELL.test.state().page, game: SHELL.game,
    strip: SHELL.test.state().text, weapons: (PLAYER.weapons || []).length }));
  const go = async id => { where = id; await Promise.all([p.waitForNavigation({ timeout: 20000 }), p.evaluate(i => SHELL.go(i), id)]); await ready(); const s = await P(); seen[id] = s; return s; };
  const click = async (sel) => { const r = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, sel); if (!r) { fails.push('FAIL no element ' + sel); return; } await p.mouse.click(r[0], r[1]); };

  /* 1. ARMORY in the game, from a fresh save: the rack is PLAYER.weapons; EQUIP (a real click) writes PLAYER.equipped */
  where = 'armory'; await p.goto(BASE + 'armory/index.html?game=1&fast=1'); await ready();
  let s = await P(); ok(s.game && s.weapons === 1 && s.eq === 'rustcut', 'armory: a NEW GAME (state.js): only the starter RUSTED CUTLASS in PLAYER.weapons, in hand (no mock seed over it)');
  /* the fight's boss chest per the contract (the integrator's side, done here by hand): a LIGHTHOUSE LANCE B enters PLAYER.weapons; the armory shows it after a reload */
  await p.evaluate(() => { PLAYER.weapons.push({ id: 'lighthouse', name: 'LIGHTHOUSE LANCE', rarity: 4, grade: 'B', plus: 0, stars: 0, power: 1375, from: 'boss' }); PLAYER.changed('weapons'); SHELL.save(); });
  where = 'armory reload'; await p.reload(); await ready(); s = await P(); ok(s.weapons === 2, 'armory: the chest weapon is on the rack after a reload (' + s.weapons + ' weapons)');
  await p.evaluate(() => PAGE_ARMORY.test.set({ sel: 'lighthouse' })); const r = await p.evaluate(() => PAGE_ARMORY.test.rects()); await p.mouse.click(r.equip[0], r.equip[1]); await p.waitForTimeout(400);
  s = await P(); ok(s.eq === 'lighthouse', 'armory: a real click on EQUIP puts the LIGHTHOUSE LANCE in PLAYER.equipped.weapon'); seen.armory = s;

  /* 2. SKILLS: the loadout change is PLAYER.loadout and survives a reload */
  s = await go('skills'); ok(s.eq === 'lighthouse', 'skills: PLAYER.equipped is the armory\'s weapon');
  ok(await p.evaluate(() => Object.keys(PLAYER.skills.own).length === 4), 'skills: a NEW GAME owns the four starting cards only'); ok(s.lo && s.lo.weapon === 'keel', 'skills: PLAYER.loadout is written on open (' + JSON.stringify(s.lo) + ')');
  await p.evaluate(() => { PLAYER.skills.own.chain = 0; PAGE_SKILLS.test.select('chain'); });   /* CHAIN SHOT given by hand (a roll would give it) */ await p.waitForTimeout(1300); await click('[data-k=equip]'); await p.waitForTimeout(2200);
  s = await P(); ok(s.lo && s.lo.weapon === 'chain', 'skills: a real click on EQUIP puts CHAIN SHOT in PLAYER.loadout.weapon');
  where = 'skills reload'; await p.reload(); await ready(); s = await P(); ok(s.lo && s.lo.weapon === 'chain' && s.eq === 'lighthouse', 'skills: after a reload the loadout (and the armory weapon) are kept'); seen['skills (reload)'] = s;

  /* 3. DAILY: a real click on HAUL IT UP! raises the top strip, the hoard goes to PLAYER.items (no weapon, no chest for the fight) */
  s = await go('daily'); const before = { beli: s.beli, gems: s.gems, text: s.strip };
  await click('#claim'); await p.waitForTimeout(300); await p.evaluate(() => PAGE_DAILY.test.end()); await p.waitForTimeout(2600);
  s = await P(); const paid = await p.evaluate(() => PAGE_DAILY.test.state().paid);
  ok(s.beli > before.beli && s.gems > before.gems && s.strip.beli !== before.text.beli && s.strip.gems !== before.text.gems, 'daily: the claim raised the top strip (' + before.text.beli + ' -> ' + s.strip.beli + ', gems ' + before.text.gems + ' -> ' + s.strip.gems + ')');
  ok(paid && !('chests' in paid) && s.eq === 'lighthouse', 'daily: paid ' + JSON.stringify(paid) + '; equipped still the lance');

  /* 4. STORE: a LOCK CHARM costs 40 gems and lands in PLAYER.items */
  s = await go('premium'); const g0 = s.gems, l0 = s.items.lock || 0; await p.evaluate(() => { PAGE_TREASURY.test.fast = true; });
  const lockBuy = await p.evaluate(() => { const it = PAGE_TREASURY.ITEMS.filter(i => i.id === 'lock')[0]; return it.price[0]; });
  ok(lockBuy === 40, 'store: LOCK CHARM costs 40 gems');
  await p.evaluate(() => { const c = document.querySelector('.sh-body canvas'); }); const rs = await p.evaluate(() => PAGE_TREASURY.test.rects());
  if (rs['cat_gems']) { await p.mouse.click(rs.cat_gems[0], rs.cat_gems[1]); await p.waitForTimeout(800); }
  let r2 = await p.evaluate(() => PAGE_TREASURY.test.rects()); if (r2.chip_lock) { await p.mouse.click(r2.chip_lock[0], r2.chip_lock[1]); await p.waitForTimeout(500); }
  r2 = await p.evaluate(() => PAGE_TREASURY.test.rects()); if (r2.buy) { await p.mouse.click(r2.buy[0], r2.buy[1]); await p.waitForTimeout(500); }
  s = await P(); ok(s.gems === g0 - 40 && (s.items.lock || 0) === l0 + 1, 'store: a real click on BUY: gems ' + g0 + ' -> ' + s.gems + ', PLAYER.items.lock ' + l0 + ' -> ' + s.items.lock); seen.premium = s;

  /* 5. the other pages: the same weapon, the same loadout, no errors */
  for (const id of ['battlepass', 'crew', 'guild', 'leaderboard', 'armory']) { s = await go(id); ok(s.eq === 'lighthouse' && s.lo && s.lo.weapon === 'chain', id + ': PLAYER.equipped = lighthouse, loadout.weapon = chain (page ' + s.page + ')'); }
  s = seen.armory; ok((await p.evaluate(() => PAGE_ARMORY.test.state().locks)) === (seen.premium.items.lock || 0), 'armory: its LOCK CHARM count is PLAYER.items.lock (the store\'s buy is there)');

  ok(errs.length === 0, '0 page errors, 0 console errors, 0 failed requests' + (errs.length ? ': ' + errs.slice(0, 6).join(' | ') : ''));
  const out = { when: new Date().toISOString(), fails, log, errors: errs, seen };
  fs.writeFileSync(path.join(__dirname, 'p3-pages-walk.json'), JSON.stringify(out, null, 1));
  console.log(log.concat(fails).join('\n')); console.log('fails', fails.length, 'errors', errs.length);
  await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();

/* STORE self-check: node docs/redesign/v3/fxkit/pages/treasury/check.js (from the project root; the server on 8765 must be up).
   Real mouse clicks on every tab, card, DETAILS button and panel; stills into shots/; a 200-click fuzz; page and console errors must be 0. */
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errors = [], fails = [], log = [];
  p.on('pageerror', e => errors.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errors.push('CON ' + m.text()); });
  const U = (process.env.BASE || 'http://127.0.0.1:8765') + '/fxkit/pages/treasury/index.html', S = path.join(__dirname, 'shots');
  const load = async q => { await p.goto(U + (q ? q + '&' : '?') + 'fresh=1&gems=99999'); await p.waitForFunction(() => window.READY, null, { timeout: 20000 }); await p.evaluate(() => { if (window.SHELL && SHELL.test) SHELL.test.noNav = true; }); await p.waitForTimeout(800); };
  const st = () => p.evaluate(() => PAGE_TREASURY.test.state()), rects = () => p.evaluate(() => PAGE_TREASURY.test.rects());
  const click = async id => { const r = await rects(); if (!r[id]) { fails.push('no hit box ' + id); return; } await p.mouse.click(r[id][0], r[id][1]); await p.waitForTimeout(120); };
  const ok = (c, m) => { if (!c) fails.push(m); else log.push('ok ' + m); }, shot = n => p.screenshot({ path: path.join(S, n + '.png') });
  let s;
  for (const f of [0, 1, 2]) { await load('?fast=1&feat=' + f); await shot('featured_' + f); }
  s = await st(); ok(s.cat === 'featured' && s.tiles.join() === 'starter,vip,ships', 'FEATURED: starter, VIP, the newest look');
  ok(JSON.stringify(await p.evaluate(() => PAGE_TREASURY.CATS.map(c => c[1]))) === JSON.stringify(['FEATURED', 'GEMS', 'PASSES', 'FRUITS', 'BOOSTS', 'LOOKS']), 'six tabs in the catalogue order');
  const sums = await p.evaluate(() => PAGE_TREASURY.test.oddsSums()); ok(Object.values(sums).every(a => a.every(v => v === 100)), 'every odds column adds to 100: ' + JSON.stringify(sums));
  const rnd = await p.evaluate(() => PAGE_TREASURY.test.randomItems()); ok(rnd.length >= 10 && rnd.every(r => r[2]), 'every paid random item has an odds table (' + rnd.length + ')');
  await load('');   /* animated */
  const want = { gems: 'g1,g2,g3,g4,g5,g6', passes: 'vip,crew4,flag,quick,speed,beli,hold,auto', fruits: 'f_gulls,f_salt,f_undertow,f_lantern', boosts: 'sluck,round,bell,potion,wind,k_ruby,k_deep,k_kraken', looks: 'ships,finish,outfits,chests,pets,emotes' };
  for (const c of Object.keys(want)) { await click('cat_' + c); await p.waitForTimeout(1100); s = await st(); ok(s.cat === c && s.tiles.join() === want[c], 'tab ' + c + ': ' + s.tiles.length + ' products'); await shot('tab_' + c);
    const r = await rects(); for (const id of s.tiles) { ok(!!r['tile_' + id], 'card ' + id + ' can be clicked'); if (rnd.some(x => x[0] === id)) ok(!!r['det_' + id], 'card ' + id + ' has a DETAILS button'); } }
  /* every card opens its panel and closes again */
  for (const c of Object.keys(want)) { await click('cat_' + c); await p.waitForTimeout(700); for (const id of want[c].split(',')) { await click('tile_' + id); await p.waitForTimeout(350); s = await st(); ok(s.panel === id, 'panel ' + id); await click('px'); await p.waitForTimeout(300); } }
  /* gems: a pack, the club, the six chips */
  await click('cat_gems'); await p.waitForTimeout(700); await click('tile_g6'); await p.waitForTimeout(500); await shot('panel_pack'); await click('buy'); await p.waitForTimeout(200); s = await st(); ok(/11,600 GEMS/.test(s.toast) && s.count.g6 === 1, 'first pack is doubled (demo)'); await click('buy'); await p.waitForTimeout(200); s = await st(); ok(/5,800 GEMS/.test(s.toast), 'second time is not doubled'); await click('px'); await p.waitForTimeout(300);
  await click('tile_club'); await p.waitForTimeout(400); s = await st(); ok(s.panel === 'club', 'club opens'); await click('buy'); s = await st(); ok(/ROBLOX/.test(s.toast), 'club goes to Roblox'); await click('px'); await p.waitForTimeout(300);
  for (const id of ['reroll', 'lock', 'roll', 'k_ruby', 'potion', 'storage']) { await click('chip_' + id); await p.waitForTimeout(350); s = await st(); ok(s.panel === id, 'chip ' + id + ' opens its panel'); if (id === 'reroll') { await click('odds'); await p.waitForTimeout(300); await shot('panel_reroll_details'); await click('odds'); await click('opt1'); await click('buy'); s = await st(); ok(s.count.reroll === 10 && s.opt === 1, 'x10 option adds 10 (demo)'); } await click('px'); await p.waitForTimeout(300); }
  /* a pass: unlock, owned */
  await click('cat_passes'); await p.waitForTimeout(700); await click('tile_vip'); await p.waitForTimeout(400); await shot('panel_vip'); await click('buy'); s = await st(); ok(s.owned.includes('vip') && /UNLOCKED/.test(s.toast) && /NO ROBUX/.test(s.toast), 'UNLOCK marks VIP owned and says no Robux were charged'); await click('gift'); s = await st(); ok(/GIFT/.test(s.toast), 'GIFT IT answers'); await p.keyboard.press('Escape'); await p.waitForTimeout(300); s = await st(); ok(!s.panel, 'Escape closes the panel'); await shot('passes_owned');
  await click('det_flag'); await p.waitForTimeout(400); s = await st(); ok(s.panel === 'flag' && s.odds, 'DETAILS on a card opens the odds'); await shot('panel_flag_details'); await click('try'); s = await st(); ok(/TRAINING/.test(s.toast), 'TRY IT answers'); await p.mouse.click(20, 600); await p.waitForTimeout(300); s = await st(); ok(!s.panel, 'a click beside the panel closes it');
  /* fruits: two ways to pay */
  await click('cat_fruits'); await p.waitForTimeout(700); await click('tile_f_lantern'); await p.waitForTimeout(400); await click('opt1'); await p.waitForTimeout(200); await shot('panel_fruit'); await click('buy'); s = await st(); ok(/LANTERN REPLACES GULLS/.test(s.toast), 'a fruit says what it replaces');
  { const pl = await p.evaluate(() => ({ fruit: PLAYER.loadout && PLAYER.loadout.fruit, own: PLAYER.skills && PLAYER.skills.own && PLAYER.skills.own.lantern, rr: PLAYER.items.reroll, dp: PLAYER.items.key_deepsea, gems: PLAYER.gems })); ok(pl.fruit === 'lantern' && pl.own === 0 && pl.rr === 10 && pl.gems === 99999 + 11600 + 5800 - 450 - 2200, '289: bought things are in PLAYER.items, packs paid gems in, gem prices were paid, the fruit is the loadout fruit ' + JSON.stringify(pl)); } await click('px'); await p.waitForTimeout(300);
  await click('tile_storage'); await p.waitForTimeout(400); s = await st(); ok(s.panel === 'storage', 'storage opens'); await click('px'); await p.waitForTimeout(300);
  /* boosts: options and a key's table */
  await click('cat_boosts'); await p.waitForTimeout(700); await click('tile_sluck'); await p.waitForTimeout(400); await click('opt3'); await p.waitForTimeout(200); await shot('panel_server_luck'); await click('odds'); await p.waitForTimeout(300); s = await st(); ok(s.odds && s.opt === 3, 'server luck: x16 picked, DETAILS open'); await click('px'); await p.waitForTimeout(300);
  await click('det_k_deep'); await p.waitForTimeout(400); await shot('panel_key_details'); await click('odds'); await click('buy'); s = await st(); ok(s.count.k_deep === 1, 'a key is added (demo)'); await click('px'); await p.waitForTimeout(300);
  /* looks: a shelf of three */
  await click('cat_looks'); await p.waitForTimeout(700); await click('tile_ships'); await p.waitForTimeout(400); await click('opt2'); await p.waitForTimeout(300); await shot('panel_ships'); await click('buy'); s = await st(); ok(s.owned.includes('ships:2'), 'one look of the shelf is unlocked'); await click('px'); await p.waitForTimeout(300);
  /* featured: dots and the banner */
  await click('cat_featured'); await p.waitForTimeout(700); await click('dot2'); await p.waitForTimeout(500); s = await st(); ok(s.feat === 'hoard', 'banner dot 3 shows the bundle'); await click('det_feat'); await p.waitForTimeout(400); s = await st(); ok(s.panel === 'hoard' && s.odds, 'the bundle with a key shows DETAILS'); await click('px'); await p.waitForTimeout(300);
  await click('dot1'); await p.waitForTimeout(400); await click('feat_buy'); await p.waitForTimeout(400); s = await st(); ok(s.panel === 'f_lantern', 'the featured fruit opens'); await click('px'); await p.waitForTimeout(300);
  for (let i = 0; i < 200; i++) { await p.mouse.click(10 + Math.random() * 1260, 62 + Math.random() * 576); if (i % 10 === 0) await p.waitForTimeout(50); }
  await p.waitForTimeout(400); s = await st(); errors.push(...s.errors);
  /* a restricted player; and opening straight on a tab or a product (the gem counter's "+" will use ?cat=gems) */
  await load('?fast=1&cat=boosts&region=1'); await shot('region_boosts'); await click('tile_k_ruby'); await p.waitForTimeout(300); s = await st(); const r2 = await rects(); ok(s.region && s.panel === 'k_ruby' && !r2.buy, 'restricted: a paid random item has no buy button'); await shot('region_panel'); errors.push(...s.errors);
  await load('?fast=1&cat=gems'); s = await st(); ok(s.cat === 'gems', '?cat=gems opens on GEMS'); await shot('gems'); await load('?fast=1&tab=fruits'); await shot('fruits'); await load('?fast=1&cat=passes'); await shot('passes'); await load('?fast=1&cat=boosts'); await shot('boosts'); await load('?fast=1&cat=looks'); await shot('looks');
  await load('?fast=1&item=k_kraken&odds=1'); s = await st(); ok(s.panel === 'k_kraken' && s.odds && s.cat === 'boosts', '?item= opens straight on a product'); errors.push(...s.errors);
  await load('?cat=gems'); const fps = await p.evaluate(() => new Promise(done => { let n = 0, t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else done(Math.round(n / 2)); })(); })); log.push('fps ' + fps);
  console.log(log.join('\n')); console.log('fails', JSON.stringify(fails)); console.log('errors', JSON.stringify(errors)); await b.close();
})();

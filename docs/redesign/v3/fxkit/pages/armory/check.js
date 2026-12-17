/* Robot check + stills of ARMORY. Run (server on 8765):  node docs/redesign/v3/fxkit/pages/armory/check.js   [PORT=8795 for another server]
   Real mouse clicks on the page's own hit boxes (PAGE_ARMORY.test.rects()). Writes shots/*.png; must end with fails [] and errors []. */
let PW; try { PW = require('playwright'); } catch (e) { PW = require('/opt/node-tools/node_modules/playwright'); }
const path = require('path'), OUT = path.join(__dirname, 'shots'), U = 'http://127.0.0.1:' + (process.env.PORT || 8765) + '/fxkit/pages/armory/index.html';
(async () => {
  const b = await PW.chromium.launch(), errors = [], fails = [], log = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => errors.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errors.push('CON ' + m.text()); });
  p.on('requestfailed', r => errors.push('REQ ' + r.url()));
  const st = () => p.evaluate(() => PAGE_ARMORY.test.state());
  const ok = (c, m) => { if (!c) fails.push(m); else log.push('ok ' + m); };
  async function load(q) { q = q || ''; await p.goto(U + (q ? q + '&' : '?') + 'fresh=1'); await p.waitForFunction(() => window.READY, null, { timeout: 20000 }); await p.evaluate(() => { if (window.SHELL && SHELL.test) SHELL.test.noNav = true; }); await p.waitForTimeout(700); }
  async function click(id) { const r = await p.evaluate(() => PAGE_ARMORY.test.rects()); if (!r[id]) { fails.push('no hit box ' + id); return false; } await p.mouse.click(r[id][0], r[id][1]); await p.waitForTimeout(120); return true; }
  const shot = n => p.screenshot({ path: path.join(OUT, n + '.png') });
  let s;
  /* 1. opening: the best weapon you do not hold is selected, EQUIP is the gold step */
  await load('?fast=1'); s = await st(); ok(s.sel === 'tideglass' && s.has, 'opens on the weapon in hand, the TIDE-GLASS SABRE (' + s.sel + ')'); await click('w_lighthouse'); s = await st(); ok(s.sel === 'lighthouse' && s.grade === 'E' && s.power === 990, 'LIGHTHOUSE LANCE, grade E, power 990 (' + s.power + ')');
  ok(s.eq === 'tideglass' && s.eqPower === 176 && s.owned === 11 && s.total === 27, 'in hand: TIDE-GLASS SABRE 176; 11 of 27 found');
  ok(Math.abs(s.odds.reduce((a, c) => a + c, 0) - 1) < 1e-9, 'the grade odds add to exactly 100%'); await shot('main');
  /* 2. tap weapons on the rack */
  for (const id of ['lodestone', 'rustcut', 'tideglass']) { await click('w_' + id); s = await st(); ok(s.sel === id, 'rack: ' + s.name + ' grade ' + s.grade + ' power ' + s.power); if (id !== 'tideglass') await shot('pick_' + id); }
  await shot('in_hand'); await click('equip'); s = await st(); ok(s.eq === 'tideglass' && /ALREADY/.test(s.said), 'EQUIP on the weapon in hand only says so');
  await click('w_lighthouse'); await click('equip'); s = await st(); ok(s.eq === 'lighthouse' && s.anim === 'victory', 'EQUIP: the lance is in hand, the captain cheers'); await p.waitForTimeout(500); await shot('equipped');
  await click('scene'); { const rq = await p.evaluate(() => PAGE_ARMORY.test.rects()), fk = Object.keys(rq).filter(k => /^find_/.test(k)); ok(fk.length === 4, '310-C: the 4 empty pegs of MY WEAPONS show weapons still to find (' + fk.join(',') + ')');
    if (fk[0]) await click(fk[0]); s = await st(); ok(!s.has && /1 IN [0-9.K]+ CHESTS FROM BOSSES/.test(s.said), 'a weapon to find answers with where it drops (' + s.said + ')'); await click('w_lighthouse'); }
  for (const n of ['hat', 'coat', 'charm']) { await click('slot_' + n); s = await st(); ok(/LATER/.test(s.said), n + ' slot: ' + s.said); }
  /* 3. reroll (fast: no film): better, worse, kept by the charm, same */
  await click('w_fanfold'); await click('forge'); await click('ftab_gr'); s = await st(); const g0 = s.gems; ok(s.forgeOn && s.forge.tab === 'gr', '293: REROLL GRADE now sits in the FORGE, GRADE tab'); ok(s.grade === 'D' && s.power === 420, 'FANFOLD CUTLASS D 420');
  await p.evaluate(() => PAGE_ARMORY.test.set({ lockOn: false })); await p.evaluate(() => PAGE_ARMORY.test.force(5)); await click('reroll'); s = await st();
  ok(s.film && s.result && s.grade === 'A' && s.power === 588 && s.gems === g0 - s.cost && !s.result.kept, 'reroll D > A: power 588, ' + s.cost + ' gems paid'); await shot('result_better'); await click('res_ok'); s = await st(); ok(!s.film && !s.busy, 'OK closes the result');
  await p.evaluate(() => PAGE_ARMORY.test.force(1)); await click('reroll'); s = await st(); ok(s.grade === 'E' && s.power === 378 && s.locks === 2, 'lock OFF, reroll A > E: the grade got WORSE (378), no charm used'); await shot('result_worse'); await click('res_ok');
  await click('lock'); s = await st(); ok(s.lockOn, 'lock charm ON'); await p.evaluate(() => PAGE_ARMORY.test.set({ grade: 4 })); await p.evaluate(() => PAGE_ARMORY.test.force(0)); await click('reroll'); s = await st();
  ok(s.grade === 'B' && s.result.kept && s.locks === 1, 'lock ON, rolled F on a B: the charm kept B, 1 charm left'); await shot('result_kept'); await click('res_ok');
  await p.evaluate(() => PAGE_ARMORY.test.force(6)); await click('reroll'); s = await st(); ok(s.grade === 'S' && s.locks === 1 && s.power === 714, 'lock ON, rolled S: taken, the charm is not used'); await click('res_ok');
  s = await st(); ok(s.gems === 0, 'four rerolls: 40 gems gone (' + s.gems + ')'); await shot('no_gems'); await click('reroll'); s = await st(); ok(!s.film && /NOT ENOUGH/.test(s.said), 'no gems: no roll (' + s.said + ')');
  /* 4. the collection: rows, silhouettes, the prize */
  await click('forge_close'); await click('tab_all'); s = await st(); ok(s.tab === 'all' && s.max === 4 && s.scroll === 2, 'COLLECTION: 7 rows, 3 on screen, opened at the row of the selected weapon'); await click('up'); await click('up'); await p.waitForTimeout(300); await shot('collection_top');
  await click('c_watcher'); s = await st(); ok(s.sel === 'watcher' && !s.has, 'a silhouette: not found'); await click('equip'); await click('forge'); s = await st(); ok(!s.film && !s.forgeOn && s.eq === 'lighthouse' && /FIND/.test(s.said), 'nothing to equip or forge on a weapon you do not have'); await shot('not_found');
  await click('prize6'); s = await st(); ok(s.claimed === 0 && /MORE/.test(s.said), 'unfinished row: ' + s.said);
  await p.mouse.move(900, 300); await p.mouse.wheel(0, 500); await p.waitForTimeout(250); s = await st(); ok(s.scroll === 1, 'wheel: one whole row'); await click('down'); await click('down'); await click('down'); await click('down'); await p.waitForTimeout(300); s = await st(); ok(s.scroll === 4, 'down arrow to the last row');
  await shot('collection_end'); const g1 = s.gems; await click('prize0'); await p.waitForTimeout(2600); s = await st(); ok(s.claimed === 1 && s.gems === g1 + 5, 'COMMON row finished: CLAIM pays 5 gems (' + s.gems + ')'); await shot('claimed');
  await click('prize0'); s = await st(); ok(s.claimed === 1 && s.gems === g1 + 5, 'a second claim pays nothing'); await click('c_mop'); s = await st(); ok(s.sel === 'mop' && s.has, 'a found weapon in the collection is selected'); await click('up'); await click('lab1');
  /* 5. fuzz: 200 real clicks anywhere in the body */
  await click('tab_mine'); for (let i = 0; i < 200; i++) { await p.mouse.click(10 + Math.random() * 1260, 62 + Math.random() * 576); if (i % 10 === 0) await p.waitForTimeout(40); const f = await p.evaluate(() => { const o = document.querySelector('.ar-ok'); if (o) o.click(); return 1; }); }
  await p.waitForTimeout(300); s = await st(); errors.push(...s.errors);
  /* 6. THE TIDE for real: a reroll with the film, stills on the way, SKIP on the second */
  await load('?sel=lodestone&gems=60'); await click('forge'); await click('ftab_gr'); await p.evaluate(() => PAGE_ARMORY.test.set({ lockOn: false })); await p.evaluate(() => PAGE_ARMORY.test.force(3)); await click('reroll'); await p.waitForTimeout(1500); await shot('tide_1'); await p.waitForTimeout(2200); await shot('tide_2'); await p.waitForTimeout(2200); await shot('tide_3');
  await p.waitForFunction(() => PAGE_ARMORY.test.state().result, null, { timeout: 30000 }); s = await st(); ok(s.grade === 'C' && s.power === 462, 'THE TIDE played to the end: LODESTONE MAUL A > C (462)'); await shot('tide_result'); await click('res_ok');
  await p.evaluate(() => PAGE_ARMORY.test.force(6)); await click('reroll'); await p.waitForTimeout(1400); const t0 = Date.now(); await click('skip'); s = await st(); ok(s.result && s.grade === 'S', 'SKIP after 1 s goes straight to the result (S)'); await shot('tide_skipped'); await click('res_ok');
  s = await st(); errors.push(...s.errors);
  /* 7. frame rate, 2 s */
  await load(); const fps = await p.evaluate(() => new Promise(done => { let n = 0, t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else done(Math.round(n / 2)); })(); })); log.push('fps ' + fps);
  await forge293(b, ok, errors, log);
  console.log(log.join('\n')); console.log('fails', JSON.stringify(fails)); console.log('errors', JSON.stringify(errors));
  await b.close();
})();

/* ===== 293 THE FORGE (and 294: the pulled c2_ weapon is the one you own). A NEW GAME (?game=1&fresh=1) in its own browser context. ===== */
async function forge293(b, ok, errors, log) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), q = await ctx.newPage(), FR = path.join(OUT, 'frames'); require('fs').mkdirSync(FR, { recursive: true });
  q.on('pageerror', e => errors.push('F-PAGE ' + e.message)); q.on('console', m => { if (m.type() === 'error') errors.push('F-CON ' + m.text()); }); q.on('requestfailed', r => errors.push('F-REQ ' + r.url()));
  const G = 'http://127.0.0.1:' + (process.env.PORT || 8765) + '/fxkit/pages/armory/index.html?game=1&fresh=1&forgeseed=1';
  async function open(extra) { await q.goto(G + (extra || '')); await q.waitForFunction(() => window.READY && PAGE_ARMORY.test.state().c2ready === 7, null, { timeout: 20000 }); await q.evaluate(() => { if (window.SHELL && SHELL.test) SHELL.test.noNav = true; }); await q.waitForTimeout(500); }
  const st = () => q.evaluate(() => PAGE_ARMORY.test.state()), fs = () => q.evaluate(() => AR_FORGE.state());
  const W = id => q.evaluate(i => JSON.parse(JSON.stringify(PLAYER.weapons.filter(w => w.id === i)[0] || null)), id);
  async function click(id) { const r = await q.evaluate(() => PAGE_ARMORY.test.rects()); if (!r[id]) { ok(false, 'no hit box ' + id); return false; } await q.mouse.click(r[id][0], r[id][1]); await q.waitForTimeout(80); return true; }
  /* one strike: real click, then a real tap on the stage after 0.7 s (skips to the result), then wait for the end */
  async function strike(btn) { await click(btn); await q.waitForTimeout(700); await click('fstage'); await q.waitForFunction(() => !AR_FORGE.state().anim && !AR_FORGE.state().ench, null, { timeout: 8000 }); await q.waitForTimeout(80); }
  const shot = n => q.screenshot({ path: path.join(OUT, n + '.png') });
  let s, f, w;
  await open(); s = await st(); f = await fs();
  ok(s.rack.length === 1 && s.rack[0] === 'rustcut', '293 new game: the rack is the starter cutlass only');
  ok(f.items.hammer === 3 && f.items.black_pearl === 3 && f.items.heart_warden === 1 && f.items.iron === 2000 && f.doubloons === 2000000, '293 test seed once: 3 hammers, 3 black pearls, 1 heart, 2,000 iron, 2,000,000 doubloons');
  /* the fight's boss chest writes two weapons (simulated: shellbridge.js's entry shape) and equips the NOONBLADE */
  await q.evaluate(() => { PLAYER.weapons.push({ id: 'starforge', name: 'STARFORGE BLADE', rarity: 5, grade: 'C', plus: 0, stars: 0, power: 3190, from: 'boss' }, { id: 'c2_legendary', name: 'THE NOONBLADE', rarity: 4, grade: 'B', plus: 0, stars: 0, power: 1375, from: 'boss' }, { id: 'zz_unknown', name: 'FUTURE THING', rarity: 2, grade: 'D', plus: 0, stars: 0, power: 160, from: 'boss' }); PLAYER.equipped = { weapon: 'c2_legendary' }; PLAYER.changed('weapons'); SHELL.save(); });
  await open('&sel=c2_legendary'); s = await st();
  ok(s.c2 && s.name === 'THE NOONBLADE' && s.eq === 'c2_legendary' && s.rack.indexOf('c2_legendary') >= 0 && s.power === 1375, '294: the NOONBLADE is in the rack, in hand, with its own name and power (' + s.name + ' ' + s.power + ')');
  ok((await q.evaluate(() => PLAYER.weapons.some(w => w.id === 'zz_unknown'))), '294: an unknown weapon id is kept in the save, not dropped');
  ok((await q.evaluate(() => !!document.querySelector('[data-id=w_c2_legendary] .ar-board canvas'))), '294: the rack draws the NOONBLADE from its own picture');
  await shot('c2_noonblade'); await click('forge'); await q.waitForTimeout(150); await shot('c2_noonblade_anvil'); await click('forge_close');
  /* FORGE on the MYTHICAL: +1..+5 certain (the +5 breakthrough spends the heart) */
  await click('w_starforge'); await click('forge'); s = await st(); ok(s.sel === 'starforge' && s.forgeOn && s.forge.tab === 'up', 'FORGE opens on the MYTHICAL, UPGRADE tab');
  const FD = await q.evaluate(() => ({ up: FORGE_DATA.UP, mult: FORGE_DATA.RARITY_MULT[5] }));
  const costs = []; for (let L = 1; L <= 10; L++) costs.push('+' + L + ' ' + Math.round(FD.up[L].doubloons * FD.mult) + ' doubloons + ' + Math.round(FD.up[L].iron * FD.mult) + ' iron ' + Math.round(FD.up[L].chance * 100) + '%' + (FD.up[L].heart ? ' + HEART' : '') + (FD.up[L].sure ? ' (sure ' + FD.up[L].sure + ' gems)' : ''));
  log.push('MYTHICAL upgrade costs (x' + FD.mult + '): ' + costs.join(' | '));
  f = await fs(); const d0 = f.doubloons, i0 = f.items.iron;
  for (let L = 1; L <= 5; L++) { await strike('upgrade'); f = await fs(); ok(f.plus === L && f.last.ok, 'upgrade to +' + L + ' lands (certain)'); }
  ok(f.doubloons === d0 - 264000 && f.items.iron === i0 - 480 && f.items.heart_warden === 0, '+1..+5 cost 264,000 doubloons + 480 iron + the heart (' + (d0 - f.doubloons) + ', ' + (i0 - f.items.iron) + ')');
  await shot('forge_plus5');
  /* +6: one FAIL (the TIDE grammar), filmed 16 frames at 50 ms with a frozen clock; then one success */
  await q.evaluate(() => { AR_FORGE.test.force = 0.99; }); const t0 = await q.evaluate(() => (window.__FT = performance.now())); await click('upgrade');
  for (let k = 0; k < 16; k++) { await q.evaluate(t => { window.__FT = t; }, t0 + 620 + k * 50); await q.waitForTimeout(50); await q.screenshot({ path: path.join(FR, 'fail_' + String(k).padStart(2, '0') + '.png'), clip: { x: 562, y: 122, width: 708, height: 328 } }); }
  await q.evaluate(t => { window.__FT = t + 1600; }, t0); await q.waitForTimeout(80); await shot('forge_fail'); await q.evaluate(t => { window.__FT = t + 2100; }, t0); await q.waitForFunction(() => !AR_FORGE.state().anim); await q.evaluate(() => { delete window.__FT; }); await q.waitForTimeout(80);
  f = await fs(); w = await W('starforge'); ok(f.plus === 5 && w.plus === 5 && w.heat === 1 && !f.last.ok && f.doubloons === d0 - 264000 - 172800 && /HOLDS/.test(f.said), 'a +6 FAIL: still +5, HEAT 1, the try cost 172,800 (' + f.said + ')');
  ok((await q.evaluate(() => FORGE_DATA.sureBy(6, 1))) === 2, 'after one fail at 80%: SURE BY TRY 2 (90%, then 100%)');
  await q.evaluate(() => { AR_FORGE.test.force = 0.0; }); await strike('upgrade'); f = await fs(); w = await W('starforge'); ok(f.plus === 6 && w.heat === 0 && f.last.ok && Math.abs(f.last.chance - 0.9) < 1e-9, '+6 lands at 90% (HEAT 10%), heat resets');
  /* one SURE HAMMER try at +7 */
  await strike('sure'); f = await fs(); ok(f.plus === 7 && f.items.hammer === 2 && f.last.sure && f.last.how === 'hammer', 'SURE HAMMER: +7 for certain, 2 hammers left');
  /* ENCHANT I -> III on the LANTERN MAW: GHOST-FIRE, ending in THE HAUNT */
  await click('ftab_en'); await click('boss_maw'); f = await fs(); const e0 = { iron: f.items.iron, bp: f.items.black_pearl, d: f.doubloons };
  for (let r = 1; r <= 3; r++) { await strike('enchant'); f = await fs(); ok(f.enchant && f.enchant.boss === 'maw' && f.enchant.rank === r, 'ENCHANT ' + r + ': GHOST-FIRE ' + ['', 'I', 'II', 'III'][r]); }
  ok(f.items.iron === e0.iron - 590 && f.items.black_pearl === e0.bp - 3 && f.doubloons === e0.d - 350000, 'enchant I-III cost 590 iron, 3 black pearls, 350,000 doubloons');
  /* THE HAUNT strip: 16 frames at 100 ms of the loop */
  await q.evaluate(() => { window.__FT = performance.now() + 100000; }); const h0 = await q.evaluate(() => window.__FT);
  await q.evaluate(t => { AR_FORGE.test.loop0 = t; }, h0);
  for (let k = 0; k < 16; k++) { await q.evaluate(t => { window.__FT = t; }, h0 + 300 + k * 100); await q.waitForTimeout(50); await q.screenshot({ path: path.join(FR, 'haunt_' + String(k).padStart(2, '0') + '.png'), clip: { x: 562, y: 122, width: 708, height: 328 } }); }
  await q.evaluate(t => { window.__FT = t; }, h0 + 1300); await q.waitForTimeout(80); await shot('forge_haunt'); await q.evaluate(() => { delete window.__FT; });
  w = await W('starforge'); s = await st();
  ok(w.plus === 7 && w.heat === 0 && w.enchant.boss === 'maw' && w.enchant.rank === 3 && w.grade === 'C' && w.power === Math.round(2900 * 1.1 * 1.42) && s.power === w.power, 'PLAYER.weapons: starforge +7, GHOST-FIRE III, grade C, power ' + w.power);
  /* the armory's big weapon wears it */
  await click('forge_close'); await q.waitForTimeout(1200); await shot('forge_scene_haunt');
  /* reload: kept */
  await open('&sel=starforge'); w = await W('starforge'); s = await st(); f = await fs();
  ok(w.plus === 7 && w.enchant.rank === 3 && s.plus === 7 && f.items.hammer === 2 && f.items.forge293 === 1 && f.doubloons === e0.d - 350000, 'reload: +7, GHOST-FIRE III, items and doubloons kept; the seed is not given twice');
  /* the +5 breakthrough without a heart: FIGHT */
  await click('w_c2_legendary'); await click('forge'); for (let L = 1; L <= 4; L++) await strike('upgrade'); s = await st(); ok(s.plus === 4 && s.name === 'THE NOONBLADE', 'the forge works on the NOONBLADE: +4');
  let r = await q.evaluate(() => PAGE_ARMORY.test.rects()); ok(r.go_fight && !r.upgrade, '+5 with no heart left: BEAT A BOSS FOR HIS HEART, with FIGHT'); await shot('forge_need_heart');
  await click('go_fight'); const navs = await q.evaluate(() => SHELL.test.navs || (SHELL.test.state && SHELL.test.state().navs) || []); ok(JSON.stringify(navs).indexOf('fight') >= 0 || /HEART/.test((await fs()).said), 'FIGHT goes to the fight (' + JSON.stringify(navs).slice(0, 80) + ')');
  s = await st(); errors.push(...s.errors);
  /* the two strips, 4 x 4, half size, for the eye */
  try { require('child_process').execSync('python3 -c "' + "from PIL import Image\nimport glob\nfor t in ['fail','haunt']:\n fs=sorted(glob.glob('" + FR + "/'+t+'_*.png'));ims=[Image.open(f) for f in fs];w,h=ims[0].size;W,H=w//2,h//2;o=Image.new('RGB',(W*4,H*4))\n for i,im in enumerate(ims): o.paste(im.resize((W,H),Image.NEAREST),((i%4)*W,(i//4)*H))\n o.save('" + OUT + "/strip_'+t+'.png')" + '"'); log.push('strips: shots/strip_fail.png, shots/strip_haunt.png'); } catch (e) { errors.push('strip ' + e.message); }
  await ctx.close();
}

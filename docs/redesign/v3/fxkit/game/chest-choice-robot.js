/* CHEST CHOICE ROBOT (brief 312-A): the chest never tricks the player, a duplicate is a STAR, and the dock POINTS at what to do.
   Fresh save in THE GAME, then four boss chests forced in a row, each answered by a REAL MOUSE CLICK on the BIG button of the end card:
     1 LEGENDARY over the starting cutlass   -> big = EQUIP NOW, equips it
     2 COMMON over the LEGENDARY (check a)    -> big = KEEP YOURS, the LEGENDARY stays equipped, the common becomes SCRAP (no second entry)
     3 the same LEGENDARY again (check b)     -> big = +1 STAR, stars 0 -> 1, power up, still ONE entry
     4 MYTHICAL over the LEGENDARY (check c)  -> big = EQUIP NOW, equips it
   then (check d) the dock badges: ROLLS shows the free rolls, clears after a visit; ARMORY shows an affordable upgrade (doubloons + iron), clears after a visit.
   Run (server on 8765 serving docs/redesign/v3):  node docs/redesign/v3/fxkit/game/chest-choice-robot.js [base]
   Writes game/312a/*.png (each end card at 1280x720, the dock before/after) and game/chest-choice-robot.json. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const BASE = process.argv[2] || 'http://127.0.0.1:8765/', OUT = path.join(__dirname, '312a'), FIGHT = 'fxkit/pages/fight/lab/slice2/index.html?chest=2&game=1';
(async () => { fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(), R = { fails: [], errors: [], chests: [] }, p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  const fail = m => { R.fails.push(m); console.log('FAIL ' + m); }; p.on('pageerror', e => R.errors.push(String(e).slice(0, 200))); p.on('response', r => { if (r.status() >= 400) R.errors.push(r.status() + ' ' + r.url()); });
  const ready = () => p.waitForFunction(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready && window.CHEST2 && CHEST2.state().ready && window.SHELL_FIGHT && SHELL_FIGHT.ready, null, { timeout: 40000 });
  const tab = async id => { const bx = await p.locator('.sh-tab[data-p="' + id + '"]').boundingBox(); await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 20000 }), p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height * .6)]); };
  const me = () => p.evaluate(() => ({ eq: PLAYER.equipped && PLAYER.equipped.weapon, weapons: (PLAYER.weapons || []).map(w => ({ id: w.id, stars: w.stars || 0, power: w.power })), scrap: (PLAYER.items || {}).scrap || 0, held: CHEST2.state().held, mul: CHEST2.mul() }));
  const badges = () => p.evaluate(() => { const s = SHELL.test.state(); const o = {}; s.tabs.forEach(t => { o[t.id] = t.badge; }); return { tabs: o, ptr: window.POINTERS ? POINTERS.state() : null }; });
  /* one boss chest of a forced rarity, answered by a mouse click on the BIG box of the end card (852, 652 on the 1280 x 720 stage) */
  async function chest(n, rarity, wave, shot) {
    await p.evaluate(r => CHEST2.force({ rarity: r }), rarity);
    for (let i = 0; i < 150; i++) { if (await p.evaluate(w => SLICE.test.jump(w), wave)) break; await p.waitForTimeout(100); }
    await p.waitForFunction(() => !!SLICE.state().boss, null, { timeout: 60000 }); await p.waitForTimeout(2500);
    for (let i = 0; i < 150; i++) { if (await p.evaluate(() => SLICE.test.bossKill())) break; await p.waitForTimeout(100); }
    await p.waitForFunction(() => document.getElementById('hud').classList.contains('c2-claimon'), null, { timeout: 40000 }); await p.waitForTimeout(350);
    const cb = await p.locator('#c2-claim').boundingBox(); await p.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2);
    await p.waitForFunction(() => CHEST2.state().phase === 'card', null, { timeout: 60000 }); await p.waitForTimeout(4600);
    const vr = await p.evaluate(() => { const r = document.getElementById('fight').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });   /* the fight's own canvas (the shell's wipe canvas is bigger and off stage) */
    const bx = vr.x + 852 * vr.w / 1280, by = vr.y + 652 * vr.h / 720; await p.mouse.move(bx, by); await p.waitForTimeout(250);
    const st = await p.evaluate(() => CHEST2.state()); await p.screenshot({ path: path.join(OUT, shot) });
    const before = await me(); await p.mouse.click(bx, by);
    await p.waitForFunction(() => CHEST2.state().phase === 'idle', null, { timeout: 20000 }).catch(() => fail(n + ': the click did not end the card'));
    await p.waitForFunction(() => !document.getElementById('hud').classList.contains('c2-out'), null, { timeout: 30000 }).catch(() => fail(n + ': the HUD never came back')); await p.waitForTimeout(1500);
    const after = await me(), t = await p.evaluate(() => CHEST2.times[CHEST2.times.length - 1]);
    const r = { n, rarity, plan: st.plan && st.plan.name, decide: st.decide, choice: t && t.choice, before, after }; R.chests.push(r); console.log(JSON.stringify(r)); return r; }

  await p.goto(BASE + FIGHT); await ready(); await p.waitForTimeout(1500);
  const one = id => (a, k) => (a.weapons.filter(w => w.id === id)[0] || {})[k];
  /* 1 LEGENDARY over the starting cutlass */
  let c = await chest(1, 4, 5, '1-up-legendary.png');
  if (c.decide.mode !== 'up' || c.choice !== 'equip' || c.after.eq !== 'c2_legendary') fail('1: want up/equip/c2_legendary, got ' + c.decide.mode + '/' + c.choice + '/' + c.after.eq);
  /* 2 (check a) COMMON over the LEGENDARY */
  c = await chest(2, 0, 10, '2-down-common-keep.png');
  if (c.decide.mode !== 'down' || c.decide.map.equip !== 'collect') fail('2a: the big box is not KEEP: ' + JSON.stringify(c.decide));
  if (c.after.eq !== 'c2_legendary' || !c.after.held || c.after.held.id !== 'legendary') fail('2a: the LEGENDARY is not equipped after KEEP: ' + c.after.eq + ' held ' + JSON.stringify(c.after.held));
  if (c.after.weapons.some(w => w.id === 'c2_common')) fail('2a: the COMMON went into PLAYER.weapons instead of SCRAP');
  if (!(c.after.scrap > c.before.scrap)) fail('2a: no SCRAP for the kept-away COMMON (' + c.before.scrap + ' -> ' + c.after.scrap + ')');
  /* 3 (check b) the same LEGENDARY again */
  c = await chest(3, 4, 15, '3-star-legendary.png'); const L = one('c2_legendary');
  if (c.decide.mode !== 'star') fail('3b: mode ' + c.decide.mode + ', want star');
  if (L(c.after, 'stars') !== (L(c.before, 'stars') || 0) + 1) fail('3b: stars ' + L(c.before, 'stars') + ' -> ' + L(c.after, 'stars'));
  if (c.after.weapons.filter(w => w.id === 'c2_legendary').length !== 1) fail('3b: a second copy in PLAYER.weapons');
  if (!(L(c.after, 'power') > L(c.before, 'power'))) fail('3b: the power did not go up ' + L(c.before, 'power') + ' -> ' + L(c.after, 'power'));
  if (c.after.eq !== 'c2_legendary' || !(c.after.held && c.after.held.power === L(c.after, 'power'))) fail('3b: the hand does not hold the starred power: ' + JSON.stringify(c.after.held));
  /* 4 (check c) MYTHICAL over the LEGENDARY */
  c = await chest(4, 5, 20, '4-up-mythical.png');
  if (c.decide.mode !== 'up' || c.choice !== 'equip' || c.after.eq !== 'c2_mythical') fail('4c: want up/equip/c2_mythical, got ' + c.decide.mode + '/' + c.choice + '/' + c.after.eq);

  /* 5 (check d) THE POINTERS */
  await p.waitForTimeout(800); R.d = {}; R.d.fight0 = await badges(); await p.screenshot({ path: path.join(OUT, '5-dock-news.png') });
  if (!R.d.fight0.tabs.rerolls) fail('5d: no ROLLS badge with free rolls: ' + JSON.stringify(R.d.fight0.ptr));
  if (!R.d.fight0.tabs.armory) fail('5d: no ARMORY badge after two new chest weapons');
  await tab('rerolls'); await p.waitForTimeout(2500); await tab('armory'); await p.waitForTimeout(2500); await tab('fight'); await ready(); await p.waitForTimeout(2000);
  R.d.afterVisits = await badges(); await p.screenshot({ path: path.join(OUT, '6-dock-cleared.png') });
  if (R.d.afterVisits.tabs.rerolls || R.d.afterVisits.tabs.armory) fail('5d: badges did not clear after the visits: ' + JSON.stringify(R.d.afterVisits.tabs));
  R.d.afterArmoryVisit = await me();   /* the armory recomputes POWER from rarity, grade and + (it does not know stars): see the report */
  /* doubloons and iron for the next UPGRADE of the weapon in his hand, and a roll item */
  R.d.cost = await p.evaluate(() => { const e = PLAYER.weapons.filter(w => w.id === PLAYER.equipped.weapon)[0], c = window.FORGE_DATA && FORGE_DATA.cost((e.plus || 0) + 1, e.rarity); PLAYER.items = PLAYER.items || {}; PLAYER.items.iron = c.iron; PLAYER.doubloons = c.doubloons; PLAYER.changed('doubloons'); PLAYER.items.roll_fruit = 1; PLAYER.changed('items'); return c; });
  await p.waitForTimeout(600); R.d.rich = await badges(); await p.screenshot({ path: path.join(OUT, '7-dock-upgrade.png') });
  if (R.d.rich.tabs.armory !== '1' || R.d.rich.ptr.keys.armory.filter(k => /^up:/.test(k)).length !== 1) fail('5d: no ARMORY badge for an affordable upgrade: ' + JSON.stringify(R.d.rich));
  if (R.d.rich.tabs.rerolls !== '1') fail('5d: no ROLLS badge for a roll item: ' + R.d.rich.tabs.rerolls);
  await tab('armory'); await p.waitForTimeout(2500); await tab('rerolls'); await p.waitForTimeout(2500); await tab('fight'); await ready(); await p.waitForTimeout(2000);
  R.d.cleared = await badges(); if (R.d.cleared.tabs.armory || R.d.cleared.tabs.rerolls) fail('5d: the upgrade / roll badge did not clear after a visit: ' + JSON.stringify(R.d.cleared.tabs));
  R.chestErrors = await p.evaluate(() => CHEST2.errors.slice(0, 5));
  if (R.errors.length) fail('page errors: ' + R.errors.slice(0, 4).join(' | ')); if (R.chestErrors.length) fail('chest2 errors: ' + R.chestErrors.join(' | '));
  fs.writeFileSync(path.join(__dirname, 'chest-choice-robot.json'), JSON.stringify(R, null, 1)); console.log(R.fails.length ? 'FAILS ' + R.fails.length : 'ALL PASS'); await b.close(); process.exit(R.fails.length ? 1 : 0); })().catch(e => { console.log('CRASH', e); process.exit(2); });

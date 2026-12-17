/* P3 ROBOT (brief 281 P3, DATA-CONTRACT.md): a NEW GAME is a real fresh start, the fight READS the equipped weapon and the loadout, the boss chest weapon goes into PLAYER.weapons.
   Run from "/home/user/Ny mappe":  node docs/redesign/v3/fxkit/game/p3-robot.js [base]     Writes game/p3/*.png and game/p3-robot.json. Exit 0 = no failures. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const BASE = process.argv[2] || 'http://127.0.0.1:8765/', OUT = path.join(__dirname, 'p3'), FIGHT = 'fxkit/pages/fight/lab/slice2/index.html?chest=2&game=1';
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(), fails = [], R = {};
  const fail = (n, m) => { fails.push(n + ': ' + m); console.log('FAIL ' + n + ': ' + m); }, ok = (c, n, m) => { if (!c) fail(n, m); };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(p.url().split('/').slice(-2).join('/').slice(0, 40) + ' pageerror ' + String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 200)); });
  p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  const shot = (n) => p.screenshot({ path: path.join(OUT, n + '.png') });
  const fightReady = () => p.waitForFunction(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready && window.CHEST2 && CHEST2.state().ready && window.SHELL_FIGHT && SHELL_FIGHT.ready, null, { timeout: 40000 });
  const tab = async id => { const bx = await p.locator('.sh-tab[data-p="' + id + '"]').boundingBox(); await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 20000 }), p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height * .6)]); await p.waitForTimeout(1500); };
  const snap = () => p.evaluate(() => ({ d: PLAYER.doubloons, beli: PLAYER.beli, gems: PLAYER.gems, pearls: PLAYER.pearls, level: PLAYER.level, weapons: (PLAYER.weapons || []).map(w => w.id + ':' + w.stars), eq: PLAYER.equipped && PLAYER.equipped.weapon, lo: PLAYER.loadout || null, from: SHELL.test.state().loadedFrom }));
  const fstate = () => p.evaluate(() => ({ wpn: window.WPN ? WPN.id : null, br: SHELL_FIGHT.state(), cards: SLICE.state().cards.map(c => c.key + '/' + c.name), plate: HUD.el.cn.textContent, sliceErr: (SLICE.test.extErrors() || []).length, mul: CHEST2.mul ? CHEST2.mul() : null }));

  /* A. a first visit: nothing saved */
  await p.goto(BASE + FIGHT); await fightReady(); await p.waitForTimeout(1500);
  let s = await snap(), f = await fstate(); R.fresh = { s, f }; await shot('1-fresh-fight');
  ok(s.d >= 0 && s.d < 200 && s.gems === 50 && s.level === 1 && s.pearls === 0, 'fresh', 'wallet ' + JSON.stringify(s)); ok(s.weapons.join() === 'rustcut:0' && s.eq === 'rustcut', 'fresh', 'weapons ' + s.weapons + ' eq ' + s.eq);
  ok(f.wpn === 'rustcut' && /^wpn\//.test(f.cards[0]), 'fresh', 'the starter cutlass is not in the hand: ' + JSON.stringify(f));
  /* B. the boss chest */
  for (let i = 0; i < 150; i++) { if (await p.evaluate(() => SLICE.test.jump(5))) break; await p.waitForTimeout(100); }
  await p.waitForFunction(() => !!SLICE.state().boss, null, { timeout: 40000 }); await p.waitForTimeout(3000);
  for (let i = 0; i < 150; i++) { if (await p.evaluate(() => SLICE.test.bossKill())) break; await p.waitForTimeout(100); }
  await p.waitForFunction(() => document.getElementById('hud').classList.contains('c2-claimon'), null, { timeout: 30000 }); await p.waitForTimeout(350);
  const cb = await p.locator('#c2-claim').boundingBox(); await p.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2);
  let chose = false; for (let i = 0; i < 160 && !chose; i++) { await p.waitForTimeout(500); chose = await p.evaluate(() => { try { return !!CHEST2.choose('equip'); } catch (e) { return false; } }); }
  await p.waitForFunction(() => !document.getElementById('hud').classList.contains('c2-out'), null, { timeout: 30000 }).catch(() => fail('chest', 'the HUD never came back')); await p.waitForTimeout(1200);
  s = await snap(); f = await fstate(); R.chest = { s, f }; await shot('2-after-chest');
  R.chest.script = await p.evaluate(() => ({ hook: PLAYER.hook, first: CHEST2.times[0] && [CHEST2.times[0].type, CHEST2.times[0].rarity, CHEST2.times[0].oneIn] }));
  ok(R.chest.script.first && /DEEP-SEA/.test(R.chest.script.first[0]) && R.chest.script.hook.boss === 1, 'script', 'PACE-292: the first boss chest is not a DEEP-SEA: ' + JSON.stringify(R.chest.script));
  const cid = s.eq; ok(/^c2_/.test(cid || '') && cid === f.br.last && s.weapons.length === 2 && s.weapons[1] === cid + ':0', 'chest', 'the chest weapon is not in PLAYER.weapons / equipped: ' + JSON.stringify(s)); ok(f.br.got === 1, 'chest', 'onWeapon ran ' + f.br.got + ' times');
  /* C. the armory sees it; the top strip says DOUBLOONS */
  /* owner 294: chest weapons are 'c2_<key>'. The ARMORY's half of that (list and draw them) is another helper's and has its own robot, p3-weapon.js; here the walk goes by SKILLS */
  await tab('skills'); await p.waitForTimeout(1500); s = await snap(); R.armory = { s, title: await p.evaluate(() => { var c = SHELL.el.querySelector('.sh-c[data-k="beli"]'); return c && c.title; }), text: await p.evaluate(() => /BELI/i.test(document.getElementById('stage').innerText)) }; await shot('3-armory');
  ok(s.eq === cid && s.weapons.indexOf(cid + ':0') >= 0, 'armory', 'the armory lost the chest weapon: ' + JSON.stringify(s)); ok(R.armory.title === 'DOUBLOONS', 'armory', 'coin counter title ' + R.armory.title); ok(s.from, 'armory', 'no save was loaded');
  /* D. back in the fight the chest weapon is in the hand again, and it still multiplies the damage */
  await tab('fight'); await fightReady(); await p.waitForTimeout(2500); f = await fstate(); R.back = f; await shot('4-fight-again');
  ok(f.br.weapon === cid && f.mul > 1 && /^wpn\//.test(f.cards[0]), 'back', 'chest weapon not held on return: ' + JSON.stringify(f));
  /* E. the loadout and an armory (m4) weapon */
  await p.evaluate(() => { if (!PLAYER.weapons.some(w => w.id === 'lighthouse')) PLAYER.weapons.push({ id: 'lighthouse', name: 'LIGHTHOUSE LANCE', rarity: 4, grade: 'B', plus: 0, stars: 0, power: 1375, from: 'key' }); PLAYER.equipped.weapon = 'lighthouse'; PLAYER.loadout = { weapon: 'snuff', fruit: 'wire', crew: 'c-wren', ultimate: 'sky' }; PLAYER.changed('loadout'); SHELL.save(); });
  await p.reload(); await fightReady(); await p.waitForTimeout(2500); f = await fstate(); R.loadout = f; await shot('5-loadout');
  ok(f.wpn === 'lighthouse' && /LIGHTHOUSE/.test(f.cards[0]), 'loadout', 'equipped lighthouse not held: ' + JSON.stringify(f)); /* 307: card 3 is PLAYER.fruit now, not loadout.fruit: no fruit rolled = an empty locked socket */ ok(/^f-none\//.test(f.cards[2]) && /^sky\//.test(f.cards[3]), 'loadout', 'fruit/ultimate cards ' + f.cards + ' own ' + f.own);
  await p.evaluate(() => { PLAYER.equipped.weapon = 'none-such'; PLAYER.loadout = { weapon: 'snuff', fruit: 'gulls', crew: 'c-wren', ultimate: 'fleet' }; PLAYER.fruit = { id: 'gulls', stars: 1 }; SHELL.save(); }); await p.reload(); await fightReady(); await p.waitForTimeout(1500); f = await fstate(); R.loadout2 = f;
  ok(/^snuff\//.test(f.cards[0]) && /^f-gulls\//.test(f.cards[2]) && /^sky\//.test(f.cards[3]), 'loadout2', 'cards ' + f.cards + ' own ' + f.own);
  /* F. NEW GAME (Settings, two taps) */
  await p.evaluate(() => { SHELL.coins(640, 300, 5000, 'beli'); SHELL.settings(true); }); await p.waitForTimeout(500);
  const nb = await p.locator('.sh-set [data-s="newgame"]').boundingBox(); await p.mouse.click(nb.x + nb.width / 2, nb.y + nb.height / 2); await p.waitForTimeout(400); await shot('6-newgame-ask');
  await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 20000 }), p.mouse.click(nb.x + nb.width / 2, nb.y + nb.height / 2)]); await fightReady(); await p.waitForTimeout(1500);
  s = await snap(); f = await fstate(); R.newGame = { s, f }; await shot('7-newgame');
  R.newGame.hook = await p.evaluate(() => PLAYER.hook); ok(R.newGame.hook && R.newGame.hook.boss === 0, 'newgame', 'the first-session script did not reset'); ok(s.d < 200 && s.gems === 50 && s.level === 1 && s.weapons.join() === 'rustcut:0' && s.eq === 'rustcut' && !s.lo && f.wpn === 'rustcut', 'newgame', JSON.stringify(s));
  R.errors = errs; ok(errs.length === 0, 'errors', errs.slice(0, 6).join(' | ')); R.fails = fails;
  fs.writeFileSync(path.join(__dirname, 'p3-robot.json'), JSON.stringify(R, null, 1)); console.log(JSON.stringify(R)); await b.close(); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });

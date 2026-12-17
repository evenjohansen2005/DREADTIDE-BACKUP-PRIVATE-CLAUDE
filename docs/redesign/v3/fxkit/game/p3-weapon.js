/* WEAPON ROBOT (owner 294): the weapon you PULL is the weapon you OWN, everywhere. Fresh save, a forced LEGENDARY chest, EQUIP, the armory, back to the fight.
   Run from "/home/user/Ny mappe":  node docs/redesign/v3/fxkit/game/p3-weapon.js [base]    Writes game/weapon/1-hand.png, 2-armory.png, 3-hand-again.png, sheet.png, game/p3-weapon.json. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const BASE = process.argv[2] || 'http://127.0.0.1:8765/', OUT = path.join(__dirname, 'weapon'), FIGHT = 'fxkit/pages/fight/lab/slice2/index.html?chest=2&game=1&c2rarity=4';
(async () => { fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(), R = { fails: [], errors: [] }, p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  const fail = m => { R.fails.push(m); console.log('FAIL ' + m); }; p.on('pageerror', e => R.errors.push(String(e).slice(0, 200))); p.on('response', r => { if (r.status() >= 400) R.errors.push(r.status() + ' ' + r.url()); });
  const ready = () => p.waitForFunction(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready && window.CHEST2 && CHEST2.state().ready && window.SHELL_FIGHT && SHELL_FIGHT.ready, null, { timeout: 40000 });
  const tab = async id => { const bx = await p.locator('.sh-tab[data-p="' + id + '"]').boundingBox(); await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 20000 }), p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height * .6)]); };
  const fight = () => p.evaluate(() => ({ card: SLICE.state().cards[0].name, key: SLICE.state().cards[0].key, br: SHELL_FIGHT.state(), mul: CHEST2.mul(), eq: PLAYER.equipped && PLAYER.equipped.weapon, weapons: (PLAYER.weapons || []).map(w => w.id + ' ' + w.name + ' ' + w.grade + ' ' + w.power) }));
  await p.goto(BASE + FIGHT); await ready(); await p.waitForTimeout(1500);
  for (let i = 0; i < 150; i++) { if (await p.evaluate(() => SLICE.test.jump(5))) break; await p.waitForTimeout(100); }
  await p.waitForFunction(() => !!SLICE.state().boss, null, { timeout: 40000 }); await p.waitForTimeout(3000);
  for (let i = 0; i < 150; i++) { if (await p.evaluate(() => SLICE.test.bossKill())) break; await p.waitForTimeout(100); }
  await p.waitForFunction(() => document.getElementById('hud').classList.contains('c2-claimon'), null, { timeout: 30000 }); await p.waitForTimeout(350);
  const cb = await p.locator('#c2-claim').boundingBox(); await p.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2);
  let chose = false, card = false; for (let i = 0; i < 160 && !chose; i++) { await p.waitForTimeout(500); if (!card && await p.evaluate(() => CHEST2.state().phase === 'card')) { card = true; await p.waitForTimeout(1500); await p.screenshot({ path: path.join(OUT, '0-reveal-card.png') }); }
    chose = await p.evaluate(() => { try { return !!CHEST2.choose('equip'); } catch (e) { return false; } }); }
  await p.waitForFunction(() => !document.getElementById('hud').classList.contains('c2-out'), null, { timeout: 30000 }).catch(() => fail('the HUD never came back')); await p.waitForTimeout(2500);
  R.afterEquip = await fight(); await p.screenshot({ path: path.join(OUT, '1-hand.png') });
  const id = R.afterEquip.eq, name = (R.afterEquip.weapons.filter(w => w.indexOf(id + ' ') === 0)[0] || '').split(' ').slice(1, -2).join(' ');
  if (id !== 'c2_legendary') fail('equipped is ' + id + ', want c2_legendary'); if (!/NOONBLADE/.test(name) || !/NOONBLADE/.test(R.afterEquip.card)) fail('name in PLAYER.weapons "' + name + '", on the card "' + R.afterEquip.card + '"');
  /* first by a page that does not touch weapons (SKILLS), so the fight's own half is proven apart from the armory's */
  await tab('skills'); await p.waitForTimeout(2000); await tab('fight'); await ready(); await p.waitForTimeout(3000); R.viaSkills = await fight(); await p.screenshot({ path: path.join(OUT, '1b-hand-after-skills.png') });
  if (R.viaSkills.eq !== id || R.viaSkills.br.weapon !== id || !/NOONBLADE/.test(R.viaSkills.card) || !(R.viaSkills.mul > 1)) fail('back from SKILLS: ' + JSON.stringify(R.viaSkills));
  await tab('armory'); await p.waitForTimeout(3000); R.armory = await p.evaluate(() => ({ eq: PLAYER.equipped && PLAYER.equipped.weapon, weapons: (PLAYER.weapons || []).map(w => w.id), saysName: /NOONBLADE/.test(document.getElementById('stage').innerText.toUpperCase()) })); await p.screenshot({ path: path.join(OUT, '2-armory.png') });
  if (R.armory.eq !== id) fail('the ARMORY changed what is equipped: ' + R.armory.eq); if (R.armory.weapons.indexOf(id) < 0) fail('the ARMORY dropped the weapon from PLAYER.weapons'); if (!R.armory.saysName) fail('the ARMORY does not show the name THE NOONBLADE');
  await tab('fight'); await ready(); await p.waitForTimeout(3000); R.back = await fight(); await p.screenshot({ path: path.join(OUT, '3-hand-again.png') });
  if (R.back.eq !== id || R.back.br.weapon !== id || !/NOONBLADE/.test(R.back.card) || !(R.back.mul > 1)) fail('back in the fight: ' + JSON.stringify(R.back));
  if (R.errors.length) fail('errors: ' + R.errors.slice(0, 4).join(' | '));
  const pg = await b.newPage({ viewport: { width: 1960, height: 100 } }), im = n => 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, n)).toString('base64');
  await pg.setContent('<body style="margin:0;background:#111;font:20px sans-serif;color:#fff"><div style="display:grid;grid-template-columns:repeat(3,640px);gap:10px;padding:10px">' + [['1 after EQUIP NOW: the hand', '1-hand.png'], ['2 the ARMORY', '2-armory.png'], ['3 back in the FIGHT: the hand', '3-hand-again.png']].map(a => '<div><div>' + a[0] + '</div><img style="width:640px;display:block" src="' + im(a[1]) + '"></div>').join('') + '</div>');
  await pg.waitForTimeout(600); await pg.screenshot({ path: path.join(OUT, 'sheet.png'), fullPage: true });
  fs.writeFileSync(path.join(__dirname, 'p3-weapon.json'), JSON.stringify(R, null, 1)); console.log(JSON.stringify(R)); await b.close(); process.exit(R.fails.length ? 1 : 0); })().catch(e => { console.log('CRASH', e); process.exit(2); });

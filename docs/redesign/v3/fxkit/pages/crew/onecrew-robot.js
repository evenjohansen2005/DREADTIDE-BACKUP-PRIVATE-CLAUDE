/* pages/crew/onecrew-robot.js (brief 307-B "one crew, one fruit, one loadout"): ONE new game through CREW, ROLLS and SKILLS with real mouse clicks.
   From the repo root, preview server on 8765:   node docs/redesign/v3/fxkit/pages/crew/onecrew-robot.js
   Proves: a NEW GAME's crew is WREN + SORREL on deck; a free crew roll puts a new mate in PLAYER.crew.owned; IN FRONT on CREW writes PLAYER.crew.deck[0];
   a free fruit roll sets PLAYER.fruit; SKILLS shows that fruit and the front mate's move in the loadout; a reload keeps it; with items.roll_crew = 2 the next
   crew roll spends an item, not gems. Writes onecrew-robot.json, shots/onecrew-*.png and shots/onecrew-contact.png (python3 + PIL). */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const HERE = __dirname, BASE = 'http://127.0.0.1:' + (process.env.PORT || 8765) + '/fxkit/pages/', SHOTS = path.join(HERE, 'shots');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  const errs = [], log = [], fails = [], steps = []; let where = 'start';
  p.on('pageerror', e => errs.push(where + ' PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(where + ' CON ' + m.text().slice(0, 200)); });
  p.on('requestfailed', r => errs.push(where + ' REQ ' + r.url())); p.on('response', r => { if (r.status() >= 400) errs.push(where + ' ' + r.status() + ' ' + r.url()); });
  const ok = (c, m) => { (c ? log : fails).push((c ? 'ok ' : 'FAIL ') + m); console.log((c ? 'ok   ' : 'FAIL ') + m); };
  const shot = n => p.screenshot({ path: path.join(SHOTS, 'onecrew-' + n + '.png') });
  const PL = () => p.evaluate(() => JSON.parse(JSON.stringify({ crew: PLAYER.crew, fruit: PLAYER.fruit, fruitStore: PLAYER.fruitStore, rollsFree: PLAYER.rollsFree, loadout: PLAYER.loadout || null, items: PLAYER.items, gems: PLAYER.gems })));
  const record = async name => { const s = await PL(); steps.push({ step: name, player: s }); console.log('  ' + name + ': ' + JSON.stringify(s)); return s; };
  const open = async (u, ready) => { where = u; await p.goto(BASE + u); await p.waitForFunction(ready || (() => window.READY), null, { timeout: 20000 }); await p.evaluate(() => { if (window.SHELL && SHELL.test) SHELL.test.noNav = true; }); await p.waitForTimeout(600); };
  /* crew: hit boxes are in body px (the body starts 60 px down) */
  const crewTap = async name => { const h = (await p.evaluate(() => PAGE_CREW.test.hits())).filter(x => x.name === name).pop(); if (!h) { fails.push('FAIL no crew hit box ' + name); return; } await p.mouse.click(h.x, 60 + h.y); await p.waitForTimeout(150); };
  /* rolls: rects() are page px already */
  const rollTap = async id => { const r = (await p.evaluate(() => PAGE_ROLLS.test.rects()))[id]; if (!r) { fails.push('FAIL no rolls rect ' + id); return false; } await p.mouse.click(r[0], r[1]); await p.waitForTimeout(150); return true; };
  const toResult = async () => { await p.waitForFunction(() => { const s = PAGE_ROLLS.test.state(); return s.show && s.show.seg === 'reveal' && s.show.ts > s.show.tR + 1500; }, null, { timeout: 30000 }); await p.waitForTimeout(400); };
  fs.mkdirSync(SHOTS, { recursive: true });

  /* 1. NEW GAME: CREW shows WREN + SORREL, both owned, both on deck */
  await open('crew/index.html?game=1&fast=1'); let s = await record('1 new game, CREW'); let c = await p.evaluate(() => PAGE_CREW.test.state());
  ok(c.game && String(c.deck) === 'wren,sorrel' && String(Object.keys(c.own).sort()) === 'sorrel,wren', 'CREW: a new game shows exactly WREN (in front) + SORREL, owned and on deck (' + c.deck + ')');
  ok(String(s.crew.deck) === 'wren,sorrel' && s.fruit === null, 'PLAYER.crew.deck = wren,sorrel; PLAYER.fruit = null'); ok(c.sel === 'wren', 'the selected mate on arrival = deck[0]'); await shot('1-crew-new');

  /* 2. ROLLS, CREW tab: the free roll adds a mate */
  await open('rolls/index.html?game=1&fast=1&tab=crew', () => window.READY && window.PAGE_ROLLS); await shot('2-rolls-crew-before');
  const g0 = (await PL()).gems; await rollTap('roll1'); let r = await p.evaluate(() => PAGE_ROLLS.test.state()); ok(r.spent === 'free', 'the first crew roll spends the free roll (' + r.spent + ')');
  const got = r.show.ids[0]; s = await record('2 crew roll (' + got + ')'); ok(!!s.crew.owned[got] && s.gems === g0 && s.rollsFree.crew === 0, 'the rolled mate ' + got + ' is in PLAYER.crew.owned at once; gems unchanged; the free roll used');
  await toResult(); await shot('3-rolls-crew-result'); await rollTap('act_ok');

  /* 3. CREW: put the new mate IN FRONT */
  await open('crew/index.html?game=1&fast=1'); c = await p.evaluate(() => PAGE_CREW.test.state()); ok(c.own[got] !== undefined, 'CREW roster now shows ' + got);
  await crewTap('chip:' + got); await crewTap('A'); await crewTap('B'); s = await record('3 CREW: ' + got + ' in front'); ok(s.crew.deck[0] === got, 'IN FRONT writes PLAYER.crew.deck[0] = ' + s.crew.deck[0]); await shot('4-crew-front');

  /* 4. ROLLS, FRUIT tab: the free roll sets PLAYER.fruit */
  await open('rolls/index.html?game=1&fast=1&tab=fruit', () => window.READY && window.PAGE_ROLLS); await shot('5-rolls-fruit-before'); await rollTap('roll1'); await toResult(); await shot('6-rolls-fruit-result');
  const fr = (await p.evaluate(() => PAGE_ROLLS.test.state())).show.ids[0]; await rollTap('act_eat'); s = await record('4 fruit roll (' + fr + ')'); ok(s.fruit && s.fruit.id === fr, 'EAT IT: PLAYER.fruit = ' + JSON.stringify(s.fruit));
  await p.waitForTimeout(400); await shot('7-rolls-fruit-after');

  /* 5. SKILLS: the fruit and the front mate in the loadout */
  const skReady = () => window.PAGE_SKILLS && PAGE_SKILLS.ready;
  await open('skills/index.html?game=1', skReady); let k = await p.evaluate(() => PAGE_SKILLS.test.state()); s = await record('5 SKILLS');
  ok(k.loadout.FRUIT === fr && k.loadout.CREW === 'c-' + got, 'SKILLS loadout: FRUIT ' + k.loadout.FRUIT + ', CREW ' + k.loadout.CREW); ok(s.loadout.fruit === fr && s.loadout.crew === 'c-' + got, 'PLAYER.loadout follows: ' + JSON.stringify(s.loadout));
  await p.evaluate(() => PAGE_SKILLS.test.tab('FRUIT')); await p.waitForTimeout(700); k = await p.evaluate(() => PAGE_SKILLS.test.state()); ok(String(k.order) === fr && k.locked === 0, 'FRUIT tab = the owned fruit only (' + k.order + ')'); await shot('8-skills-fruit');
  await p.evaluate(() => PAGE_SKILLS.test.tab('CREW')); await p.waitForTimeout(700); k = await p.evaluate(() => PAGE_SKILLS.test.state()); ok(k.order.length === Object.keys(s.crew.owned).length && k.locked === 0, 'CREW tab = the owned mates\' moves (' + k.order + ')'); await shot('9-skills-crew');

  /* 6. reload keeps it all */
  where = 'reload'; await p.reload(); await p.waitForFunction(skReady); await p.waitForTimeout(500); k = await p.evaluate(() => PAGE_SKILLS.test.state()); s = await record('6 SKILLS after reload');
  ok(k.loadout.FRUIT === fr && k.loadout.CREW === 'c-' + got && s.crew.deck[0] === got && !!s.crew.owned[got], 'after a reload: fruit, front mate and roster kept');
  await open('crew/index.html?game=1&fast=1'); c = await p.evaluate(() => PAGE_CREW.test.state()); ok(c.deck[0] === got && c.sel === got, 'CREW after the walk: ' + got + ' in front and selected');

  /* 7. a CREW REROLL item is spent before gems (and before a free roll) */
  await open('rolls/index.html?game=1&fast=1&tab=crew', () => window.READY && window.PAGE_ROLLS);
  await p.evaluate(() => { PLAYER.items.roll_crew = 2; PLAYER.changed('items'); SHELL.save(); }); await p.reload(); await p.waitForFunction(() => window.READY && window.PAGE_ROLLS); await p.waitForTimeout(500); await shot('10-rolls-reroll-item');
  const g1 = (await PL()).gems; await rollTap('roll1'); r = await p.evaluate(() => PAGE_ROLLS.test.state()); s = await record('7 crew roll with items.roll_crew = 2');
  ok(r.spent === 'item' && s.items.roll_crew === 1 && s.gems === g1, 'the roll spent one CREW REROLL (left ' + s.items.roll_crew + '), gems ' + g1 + ' -> ' + s.gems);
  await toResult(); await rollTap('act_ok');

  /* 8. a second NEW GAME (fresh context): SKILLS before any fruit roll = one locked ROLL A FRUIT tile; a crew move not in front = GO TO CREW */
  const ctx2 = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }); const p2 = await ctx2.newPage(); p2.on('pageerror', e => errs.push('new2 PAGE ' + e.message)); p2.on('response', r => { if (r.status() >= 400) errs.push('new2 ' + r.status() + ' ' + r.url()); });
  await p2.goto(BASE + 'skills/index.html?game=1'); await p2.waitForFunction(skReady); await p2.evaluate(() => PAGE_SKILLS.test.tab('FRUIT')); await p2.waitForTimeout(800);
  k = await p2.evaluate(() => PAGE_SKILLS.test.state()); const lo2 = await p2.evaluate(() => PLAYER.loadout); ok(k.loadout.FRUIT === 'nofruit' && lo2.fruit === null && k.order.length === 0 && !!(await p2.$('[data-k="tile-nofruit"]')), 'new game SKILLS: FRUIT = one locked ROLL A FRUIT tile, PLAYER.loadout.fruit = null');
  await p2.screenshot({ path: path.join(SHOTS, 'onecrew-11-skills-nofruit.png') });
  await p2.evaluate(() => PAGE_SKILLS.test.select('c-sorrel')); await p2.waitForTimeout(700); const act = await p2.evaluate(() => document.querySelector('[data-k="equip"]').textContent);
  ok(act === 'GO TO CREW', 'a crew move not in front: the button says GO TO CREW (' + act + ')'); await p2.screenshot({ path: path.join(SHOTS, 'onecrew-12-skills-crew-goto.png') }); await ctx2.close();

  const out = { fails, log, errors: errs, steps }; fs.writeFileSync(path.join(HERE, 'onecrew-robot.json'), JSON.stringify(out, null, 1));
  console.log('fails', JSON.stringify(fails)); console.log('errors', JSON.stringify(errs)); await b.close();
  /* the contact sheet: the ten shots at half size, 2 across */
  try { execFileSync('python3', ['-I', '-c', `
import sys, glob
from PIL import Image
fs = sorted(glob.glob(sys.argv[1] + '/onecrew-[0-9]*.png'), key=lambda f: int(f.split('onecrew-')[1].split('-')[0]))
W, H = 640, 360; sheet = Image.new('RGB', (W * 2 + 12, (H + 6) * ((len(fs) + 1) // 2) + 6), (10, 6, 8))
for i, f in enumerate(fs): sheet.paste(Image.open(f).convert('RGB').resize((W, H), Image.NEAREST), (4 + (i % 2) * (W + 4), 6 + (i // 2) * (H + 6)))
sheet.save(sys.argv[1] + '/onecrew-contact.png')`, SHOTS]); console.log('contact sheet: ' + path.join(SHOTS, 'onecrew-contact.png')); } catch (e) { console.log('no contact sheet: ' + e.message); }
})();

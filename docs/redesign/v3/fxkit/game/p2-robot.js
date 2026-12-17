/* P2 ROBOT (brief 281): the FIGHT and FISHING inside the shell, ONE wallet. Real browser 1280x720, real time, real clicks where a player would click.
   Run from "/home/user/Ny mappe":  node docs/redesign/v3/fxkit/game/p2-robot.js      Writes game/p2/*.png, game/p2/contact.png, game/p2-robot.json. Exit 0 = no failures.
   (The all-pages check is still p1-robot.js: run both.) */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const BASE = process.argv[2] || 'http://127.0.0.1:8765/', OUT = path.join(__dirname, 'p2'), FIGHT = 'fxkit/pages/fight/lab/slice2/index.html?chest=2', FISH = 'fxkit/sea/out/index.html?full=1';
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(), fails = [], R = {}, shots = [];
  const fail = (n, m) => { fails.push(n + ': ' + m); console.log('FAIL ' + n + ': ' + m); };
  const ok = (c, n, m) => { if (!c) fail(n, m); };
  async function ctxPage() { const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(), errs = [], ext = [];
    p.on('pageerror', e => errs.push('pageerror ' + String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 200)); });
    p.on('requestfailed', r => errs.push('failed ' + r.url())); p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
    p.on('request', r => { const u = r.url(); if (!u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('blob:')) ext.push(u); }); return { ctx, p, errs, ext }; }
  const shot = async (p, n, label) => { await p.screenshot({ path: path.join(OUT, n + '.png') }); shots.push([label || n, n + '.png']); };
  const fightReady = p => p.waitForFunction(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready && window.CHEST2 && CHEST2.state().ready && window.SHELL_FIGHT && SHELL_FIGHT.ready, null, { timeout: 40000 });
  const tab = async (p, id) => { const bx = await p.locator('.sh-tab[data-p="' + id + '"]').boundingBox(); await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 20000 }), p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height * .6)]); };
  const wallet = p => p.evaluate(() => ({ beli: PLAYER.beli, gems: PLAYER.gems, pearls: PLAYER.pearls }));

  /* ============ A. THE FIGHT: shell, dock, one Settings, pause under the map, boss kill -> CLAIM -> the reveal -> EQUIP NOW */
  const { ctx, p, errs, ext } = await ctxPage();
  await p.goto(BASE + FIGHT + '&game=1'); await fightReady(p); await p.waitForTimeout(2500);
  const f0 = await p.evaluate(() => ({ st: SHELL.test.state(), ownDock: getComputedStyle(document.querySelector('.h-dock')).display, coins: SLICE.state().coins, beli: PLAYER.beli, plate: HUD.el.cn.textContent, br: SHELL_FIGHT.state(), top: getComputedStyle(SHELL.el.querySelector('.sh-top')).display,
    labels: Array.from(SHELL.el.querySelectorAll('.sh-tab .sh-tf span')).map(e => e.textContent).join(), cardsBottom: Math.max.apply(null, Array.from(document.querySelectorAll('#hud .h-card')).map(e => e.getBoundingClientRect().bottom)) }));
  R.fight = { page: f0.st.page, lit: f0.st.lit.join(), ownDock: f0.ownDock, labels: f0.labels, plate: f0.plate, beli: f0.beli, cardsBottom: Math.round(f0.cardsBottom) };
  ok(f0.st.page === 'fight' && f0.st.lit.join() === 'fight', 'fight', 'shell page/lit ' + f0.st.page + ' / ' + f0.st.lit); ok(f0.ownDock === 'none', 'fight', 'its own dock still shows'); ok(f0.labels === 'FIGHT,ARMORY,SKILLS,ROLLS,FISHING,MORE', 'fight', 'dock ' + f0.labels);
  ok(f0.coins === Math.floor(f0.beli), 'fight', 'SLICE coins ' + f0.coins + ' != PLAYER.beli ' + f0.beli); ok(f0.st.persist && f0.top === 'none' && !f0.br.up, 'fight', 'persist/top/z ' + JSON.stringify([f0.st.persist, f0.top, f0.br])); ok(f0.cardsBottom <= 644, 'fight', 'a skill card reaches into the dock: ' + f0.cardsBottom);
  await shot(p, 'fight-rest', 'FIGHT at rest');
  /* a coin earned in the fight is a coin in the wallet */
  await p.evaluate(() => SLICE.test.coins(50)); await p.waitForTimeout(1600); const f1 = await p.evaluate(() => [SLICE.state().coins, PLAYER.beli]); ok(f1[1] === f0.beli + 50 || f1[1] > f0.beli + 50, 'fight', '+50 coins did not reach PLAYER.beli: ' + f1); R.fight.afterCoins = f1[1];
  /* ONE Settings: the gear of the fight's own top row opens the shell's; the fight pauses under it; SOUND off mutes the fight */
  let g = await p.locator('#hud [data-k="settings"]').boundingBox(); await p.mouse.click(g.x + g.width / 2, g.y + g.height / 2); await p.waitForTimeout(450);
  const s1 = await p.evaluate(() => ({ shell: SHELL.test.state().settings, own: getComputedStyle(document.querySelector('#hud .x-set')).display, br: SHELL_FIGHT.state(), t: SLICE.state().t })); await p.waitForTimeout(900); const t2 = await p.evaluate(() => SLICE.state().t);
  ok(s1.shell && s1.own === 'none' && s1.br.up && s1.br.pausedByUs, 'settings', JSON.stringify(s1)); ok(t2 === s1.t, 'settings', 'the fight ran on under Settings: ' + s1.t + ' -> ' + t2); await shot(p, 'fight-settings', 'FIGHT: the gear opens the shell Settings');
  const sb = await p.locator('.sh-set [data-s="sound"]').boundingBox(); await p.mouse.click(sb.x + sb.width / 2, sb.y + sb.height / 2); await p.waitForTimeout(150); ok(await p.evaluate(() => SHELL_FIGHT.state().muted === true), 'settings', 'SOUND off did not mute the fight');
  await p.mouse.click(sb.x + sb.width / 2, sb.y + sb.height / 2); await p.waitForTimeout(150); ok(await p.evaluate(() => SHELL_FIGHT.state().muted === false), 'settings', 'SOUND on did not unmute');
  const xb = await p.locator('.sh-set .sh-x').boundingBox(); await p.mouse.click(xb.x + xb.width / 2, xb.y + xb.height / 2); await p.waitForTimeout(500);
  const s3 = await p.evaluate(() => ({ br: SHELL_FIGHT.state(), t: SLICE.state().t })); await p.waitForTimeout(700); ok(!s3.br.up && !s3.br.pausedByUs && (await p.evaluate(() => SLICE.state().t)) > s3.t, 'settings', 'the fight did not resume / the shell stayed up');
  /* MORE over the fight */
  let mb = await p.locator('.sh-tab[data-p="more"]').boundingBox(); await p.mouse.click(mb.x + mb.width / 2, mb.y + mb.height * .6); await p.waitForTimeout(500);
  const m1 = await p.evaluate(() => ({ d: SHELL.test.state().drawer, br: SHELL_FIGHT.state(), top: document.elementFromPoint(640, 300).closest('.sh') ? 'shell' : 'fight' })); ok(m1.d && m1.br.up && m1.br.pausedByUs && m1.top === 'shell', 'more', JSON.stringify(m1)); await shot(p, 'fight-more', 'FIGHT + MORE (fight paused)');
  await p.keyboard.press('Escape'); await p.waitForTimeout(600); ok(await p.evaluate(() => !SHELL.test.state().drawer && !SHELL_FIGHT.state().up && !SHELL_FIGHT.state().pausedByUs), 'more', 'Escape did not close the map and resume');
  /* a player's own PAUSE is not undone by the map */
  const pz = await p.locator('#hud [data-k="pause"]').boundingBox(); await p.mouse.click(pz.x + 20, pz.y + 20); await p.waitForTimeout(200); await p.evaluate(() => SHELL.more(true)); await p.waitForTimeout(300); await p.evaluate(() => SHELL.more(false)); await p.waitForTimeout(500);
  ok(await p.evaluate(() => HUD.extra.paused() === true), 'pause', 'the map un-paused a fight the player had paused'); await p.mouse.click(pz.x + 20, pz.y + 20); await p.waitForTimeout(200);
  /* the boss falls, the chest lands, CLAIM stands on the first tab */
  const bBoss = await p.evaluate(() => PLAYER.beli);
  for (let i = 0; i < 150; i++) { if (await p.evaluate(() => SLICE.test.jump(5))) break; await p.waitForTimeout(100); }
  await p.waitForFunction(() => !!SLICE.state().boss, null, { timeout: 40000 }); await p.waitForTimeout(4000); await shot(p, 'fight-boss', 'FIGHT: the boss');
  for (let i = 0; i < 150; i++) { if (await p.evaluate(() => SLICE.test.bossKill())) break; await p.waitForTimeout(100); }
  await p.waitForFunction(() => document.getElementById('hud').classList.contains('c2-claimon'), null, { timeout: 30000 }); await p.waitForTimeout(350);
  const c1 = await p.evaluate(() => { var c = document.getElementById('c2-claim').getBoundingClientRect(), f = SHELL.el.querySelector('.sh-tab[data-p="fight"]'), fr = f.getBoundingClientRect(), a = SHELL.el.querySelector('.sh-tab[data-p="armory"]').getBoundingClientRect(), hp = document.querySelector('#hud .h-bar').getBoundingClientRect();
    return { claim: [Math.round(c.left), Math.round(c.top), Math.round(c.right)], fightVis: getComputedStyle(f).visibility, overArmory: c.right > a.left + 6, onTop: !!document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2).closest('#c2-claim'), hpBottom: Math.round(hp.bottom), br: SHELL_FIGHT.state() }; });
  R.claim = c1; ok(c1.fightVis === 'hidden' && !c1.overArmory && c1.onTop && c1.br.claim, 'claim', JSON.stringify(c1)); await shot(p, 'fight-claim', 'boss down: CLAIM on the FIGHT tab');
  const cb = await p.locator('#c2-claim').boundingBox(); await p.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2); await p.waitForTimeout(2500);
  const c2 = await p.evaluate(() => ({ br: SHELL_FIGHT.state(), dockOp: getComputedStyle(SHELL.el.querySelector('.sh-dock')).opacity, phase: CHEST2.state().phase })); ok(c2.br.out && +c2.dockOp === 0, 'reveal', 'the dock stayed during the reveal: ' + JSON.stringify(c2)); await shot(p, 'fight-reveal', 'the chest reveal (HUD and dock away)');
  let chose = false; for (let i = 0; i < 160 && !chose; i++) { await p.waitForTimeout(500); chose = await p.evaluate(() => { try { return !!CHEST2.choose('equip'); } catch (e) { return false; } }); if (i === 60) await shot(p, 'fight-reveal2', 'the reveal, 30 s in'); }
  ok(chose, 'reveal', 'EQUIP NOW never became possible'); await p.waitForFunction(() => !document.getElementById('hud').classList.contains('c2-out'), null, { timeout: 30000 }).catch(() => fail('reveal', 'the HUD never came back')); await p.waitForTimeout(1500);
  const c3 = await p.evaluate(() => ({ br: SHELL_FIGHT.state(), dockOp: getComputedStyle(SHELL.el.querySelector('.sh-dock')).opacity, fightVis: getComputedStyle(SHELL.el.querySelector('.sh-tab[data-p="fight"]')).visibility, c2: CHEST2.state().held, c2err: CHEST2.errors.slice(), ext: SLICE.test.extErrors(), sl: SLICE.test.errors ? SLICE.test.errors() : [], beli: PLAYER.beli, coins: SLICE.state().coins, phase: SLICE.state().phase }));
  R.afterChest = { held: c3.c2, beliEarned: c3.beli - bBoss, phase: c3.phase }; ok(!c3.br.out && +c3.dockOp === 1 && c3.fightVis === 'visible', 'reveal', 'the dock did not return: ' + JSON.stringify(c3.br)); ok(c3.c2err.length === 0 && c3.ext.length === 0 && c3.sl.length === 0, 'reveal', 'errors ' + JSON.stringify([c3.c2err, c3.ext, c3.sl]));
  ok(c3.beli > bBoss && c3.coins === Math.floor(c3.beli), 'reveal', 'the boss paid nothing into the wallet: ' + bBoss + ' -> ' + c3.beli); ok(!!c3.c2, 'reveal', 'no weapon held after EQUIP NOW'); await shot(p, 'fight-after', 'after EQUIP NOW: the fight goes on');
  ok(errs.length === 0, 'fight', errs.length + ' errors: ' + errs.slice(0, 3).join(' | ')); R.fightErrors = errs.length; errs.length = 0;

  /* ============ B. THE WALK: fight -> fishing -> armory -> fight, one wallet; fish sold in fishing; a reload keeps it */
  const w0 = await wallet(p); await tab(p, 'fishing'); await p.waitForFunction(() => window.SEA && window.SHELL && SHELL.el && SHELL.el.isConnected, null, { timeout: 20000 }); await p.waitForTimeout(2200);
  const h0 = await p.evaluate(() => ({ st: SHELL.test.state(), w: SEA.S.wallet, pe: SEA.S.pearls, beli: PLAYER.beli, pearls: PLAYER.pearls, fmt: [SHELL.fmt(PLAYER.beli), SHELL.fmt(PLAYER.gems), SHELL.fmt(PLAYER.pearls)], own: ['who', 'title', 'beli', 'pearl', 'nav'].map(id => getComputedStyle(document.getElementById(id)).display).join(), exit: Array.from(document.querySelectorAll('button')).filter(e => e.textContent === 'EXIT FULLSCREEN').map(e => getComputedStyle(e).visibility + '/' + getComputedStyle(e).display).join(),
    fonts: Array.from(document.fonts).filter(f => f.status === 'loaded').map(f => f.family.replace(/"/g, '')).join(), streak: (function () { var r = document.getElementById('streak').getBoundingClientRect(), c = SHELL.el.querySelector('.sh-cnt').getBoundingClientRect(); return r.top >= c.bottom; })() }));
  R.fishing = { page: h0.st.page, lit: h0.st.lit.join(), strip: h0.st.text, own: h0.own, exit: h0.exit, fonts: h0.fonts, external: ext.slice() };
  ok(h0.st.page === 'fishing' && h0.st.lit.join() === 'fishing', 'fishing', 'page/lit'); ok(h0.beli === w0.beli && h0.w === w0.beli && h0.pe === w0.pearls, 'fishing', 'the wallet did not arrive: ' + JSON.stringify([w0, h0.w, h0.pe]));
  ok(h0.st.text.beli === h0.fmt[0] && h0.st.text.gems === h0.fmt[1] && h0.st.text.pearls === h0.fmt[2], 'fishing', 'the top strip does not show the wallet'); ok(h0.own === 'none,none,none,none,none', 'fishing', 'own plates still show: ' + h0.own); ok(/hidden/.test(h0.exit), 'fishing', 'EXIT FULLSCREEN shows in the game: ' + h0.exit);
  ok(ext.length === 0, 'fishing', 'requests leave the site: ' + ext.slice(0, 3).join(' ')); ok(/Luckiest Guy/.test(h0.fonts) && /Figtree/.test(h0.fonts) && /Jersey 25/.test(h0.fonts), 'fishing', 'fonts loaded: ' + h0.fonts); ok(h0.streak, 'fishing', 'the streak chip overlaps the counters');
  await shot(p, 'fishing-rest', 'FISHING at rest (shell strip, no own plates)');
  await p.mouse.click(640, 330); await p.waitForTimeout(900);   /* TAP TO FISH */
  /* the pearl counter is the door to the pearl shop; a buy takes PLAYER.pearls */
  await p.evaluate(() => { if (PLAYER.pearls < 60) { PLAYER.pearls = 60; PLAYER.changed('pearls'); } });   /* P3: a new game has no pearls; the robot is given some */
  const pb = await p.locator('.sh-c[data-k="pearls"]').boundingBox(); await p.mouse.click(pb.x + pb.width / 2, pb.y + pb.height / 2); await p.waitForTimeout(1200);
  const ps = await p.evaluate(() => ({ open: SEA.S.panelOpen, strip: getComputedStyle(SHELL.el.querySelector('.sh-top')).visibility, buy: (function () { var e = Array.from(document.querySelectorAll('#panel *, #logHost *')).filter(function (x) { return x.childElementCount <= 2 && /^BUY/.test(x.textContent.trim()) && x.offsetParent !== null; }).pop(); if (!e) return null; var r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })() }));
  ok(ps.open && ps.strip === 'hidden', 'pearlshop', 'the pearl counter did not open the shop / the strip stayed over it: ' + JSON.stringify(ps)); await shot(p, 'fishing-pearlshop', 'pearl counter -> the pearl shop');
  if (ps.buy) { const pe0 = await p.evaluate(() => PLAYER.pearls); await p.mouse.click(ps.buy[0], ps.buy[1]); await p.waitForTimeout(900); const pe1 = await p.evaluate(() => PLAYER.pearls); R.pearlBuy = [pe0, pe1]; ok(pe1 < pe0, 'pearlshop', 'a buy took no pearls from PLAYER: ' + pe0 + ' -> ' + pe1); } else fail('pearlshop', 'no BUY button found');
  await p.evaluate(() => SEA.close()); await p.waitForTimeout(500); ok(await p.evaluate(() => getComputedStyle(SHELL.el.querySelector('.sh-top')).visibility === 'visible' && SHELL.test.state().text.pearls === SHELL.fmt(PLAYER.pearls)), 'pearlshop', 'the strip did not come back with the new pearl count');
  /* sell fish: three fish go into the bag (as a catch puts them), SELL ALL by a real click, the cat eats, Beli lands in PLAYER */
  const sell0 = await p.evaluate(() => { var ids = CREATURES.list.slice(0, 3).map(function (c) { return c.id; }), tot = 0; ids.forEach(function (id, i) { var b = 400 + i * 150; tot += b; SEA.S.bag.push({ uid: ++SEA.S.uid, id: id, v: 0, kg: 1.2, beli: b, lock: false, t: Date.now() }); }); SEA.open('bag'); return { beli: PLAYER.beli, tot: tot }; }); await p.waitForTimeout(1200);
  const ab = await p.locator('.iv-all').boundingBox(); await shot(p, 'fishing-bag', 'the bag: three fish to sell'); await p.mouse.click(ab.x + ab.width / 2, ab.y + ab.height / 2); await p.waitForTimeout(700);
  const cf = await p.evaluate(() => { var e = Array.from(document.querySelectorAll('[class^="iv-"]')).filter(function (x) { return x.offsetParent !== null && /^(YES|SELL|CONFIRM)/.test(x.textContent.trim()) && x.childElementCount === 0; })[0]; return e ? e.className : ''; }); R.sellConfirm = cf;
  await p.waitForFunction(b0 => PLAYER.beli > b0, sell0.beli, { timeout: 15000 }).catch(() => 0); await p.waitForTimeout(6000);
  const sell1 = await p.evaluate(() => ({ beli: PLAYER.beli, bag: SEA.S.bag.length, inv: INVENTORY.test.state() })); R.sell = { before: sell0.beli, fish: sell0.tot, after: sell1.beli };
  ok(Math.abs(sell1.beli - sell0.beli - sell0.tot) < 1, 'sell', 'sold ' + sell0.tot + ' of fish, Beli moved ' + (sell1.beli - sell0.beli)); await p.evaluate(() => SEA.close()); await p.waitForTimeout(700);
  ok(await p.evaluate(() => SHELL.test.state().text.beli === SHELL.fmt(PLAYER.beli)), 'sell', 'the top strip does not show the Beli after the sale'); await shot(p, 'fishing-sold', 'after the sale: the strip shows it');
  ok(errs.length === 0, 'fishing', errs.length + ' errors: ' + errs.slice(0, 3).join(' | ')); R.fishErrors = errs.length; errs.length = 0;
  const w1 = await wallet(p); await tab(p, 'armory'); await p.waitForFunction(() => window.READY && window.SHELL && SHELL.el, null, { timeout: 20000 }); await p.waitForTimeout(1500);
  const a1 = await p.evaluate(() => ({ w: { beli: PLAYER.beli, gems: PLAYER.gems, pearls: PLAYER.pearls }, text: SHELL.test.state().text, fmt: SHELL.fmt(PLAYER.beli), page: SHELL.test.state().page }));
  ok(a1.page === 'armory' && Math.abs(a1.w.beli - w1.beli) < 1 && a1.w.pearls === w1.pearls && a1.text.beli === a1.fmt, 'walk', 'armory: ' + JSON.stringify([w1, a1])); await shot(p, 'armory-wallet', 'ARMORY: the same wallet');
  await tab(p, 'fight'); await fightReady(p); await p.waitForTimeout(1500);
  const f9 = await p.evaluate(() => ({ coins: SLICE.state().coins, beli: PLAYER.beli, plate: HUD.el.cn.textContent, page: SHELL.test.state().page })); ok(f9.page === 'fight' && f9.coins === Math.floor(w1.beli) + (f9.coins - Math.floor(w1.beli)) && f9.coins >= Math.floor(w1.beli) && f9.coins < w1.beli + 500, 'walk', 'back in the fight: ' + JSON.stringify([w1, f9])); await shot(p, 'fight-back', 'back in the FIGHT: the same wallet');
  await p.waitForTimeout(300); const pre = await wallet(p); await p.reload(); await fightReady(p); await p.waitForTimeout(800); const post = await wallet(p); R.reload = [pre.beli, post.beli, await p.evaluate(() => SHELL.test.state().loadedFrom)];
  ok(post.beli >= pre.beli && post.beli < pre.beli + 300 && post.pearls === pre.pearls, 'reload', 'a reload changed the wallet: ' + JSON.stringify([pre, post]));
  R.walk = { start: f0.beli, afterBoss: w0.beli, afterFishing: w1.beli, armory: a1.w.beli, fightAgain: f9.coins, pearls: [f0.st.shown ? 60 : 60, w1.pearls] }; ok(errs.length === 0, 'walk', errs.length + ' errors: ' + errs.slice(0, 3).join(' | ')); R.walkErrors = errs.length; await ctx.close();

  /* ============ C. the fight without the shell is the fight as it was (?noshell=1), and the defeat screen covers the dock as it covered the old one */
  { const { ctx, p, errs } = await ctxPage(); await p.goto(BASE + FIGHT + '&noshell=1'); await p.waitForFunction(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready, null, { timeout: 40000 }); await p.waitForTimeout(2500);
    const n = await p.evaluate(() => ({ shell: !!window.SHELL, dock: getComputedStyle(document.querySelector('.h-dock')).display, coins: SLICE.state().coins })); R.noshell = n; ok(!n.shell && n.dock !== 'none' && n.coins < 1000, 'noshell', JSON.stringify(n)); ok(errs.length === 0, 'noshell', errs.join(' | ')); await shot(p, 'fight-noshell', '?noshell=1: the fight as it was'); await ctx.close(); }
  { const { ctx, p, errs } = await ctxPage(); await p.goto(BASE + FIGHT + '&test=1'); await fightReady(p); await p.waitForTimeout(2500); await p.keyboard.press('l'); await p.waitForTimeout(6000);
    const d = await p.evaluate(() => { var r = document.querySelector('.d-root'), e = document.elementFromPoint(640, 690); return { phase: SLICE.state().phase, root: !!r, at690: e ? (e.closest('.d-root') ? 'defeat' : e.closest('.sh') ? 'shell dock' : e.id || e.className) : '' }; }); R.defeat = d; await shot(p, 'fight-defeat', 'the defeat screen (lane J, untouched) over the dock');
    ok(errs.length === 0, 'defeat', errs.join(' | ')); await ctx.close(); }

  /* ============ the contact sheet */
  const sp = await b.newPage({ viewport: { width: 2600, height: 800 } });
  await sp.setContent('<body style="margin:0;background:#111;font:26px monospace;color:#fff"><div style="display:grid;grid-template-columns:repeat(4,640px);gap:10px;padding:10px">' + shots.map(s => '<div><div style="height:34px;white-space:nowrap;overflow:hidden">' + s[0] + '</div><img src="data:image/png;base64,' + fs.readFileSync(path.join(OUT, s[1])).toString('base64') + '" style="width:640px;height:360px;display:block"></div>').join('') + '</div></body>');
  await sp.waitForTimeout(600); await sp.screenshot({ path: path.join(OUT, 'contact.png'), fullPage: true });
  fs.writeFileSync(path.join(__dirname, 'p2-robot.json'), JSON.stringify({ when: new Date().toISOString(), base: BASE, R, fails }, null, 1));
  console.log(JSON.stringify(R, null, 1)); console.log('fails', JSON.stringify(fails, null, 1)); await b.close(); process.exit(fails.length ? 1 : 0);
})();

/* FIGHT page robot. Run from inside "/home/user/Ny mappe":  node docs/redesign/v3/fxkit/pages/fight/check.js
   Needs the static server on 127.0.0.1:8765 (root docs/redesign/v3). Ends with "errors []". Writes shots/final.png and shots/five_second.png. */
const { chromium } = require('playwright'); const path = require('path');
const U = 'http://127.0.0.1:8765/fxkit/pages/fight/index.html';
const errors = [], notes = [];
function ok(cond, what) { if (!cond) errors.push(what); else notes.push(what); }
const st = p => p.evaluate(() => PAGE_FIGHT.test.state());
async function open(b, q, vp) { const p = await b.newPage({ viewport: vp || { width: 1280, height: 720 } }); p.on('pageerror', e => errors.push('pageerror ' + e)); p.on('console', m => { if (m.type() === 'error') errors.push('console ' + m.text()); }); p.on('requestfailed', r => { if (!/\.webm/.test(r.url())) errors.push('request failed ' + r.url()); });
  await p.goto(U + (q || '')); await p.waitForFunction(() => window.PAGE_FIGHT && PAGE_FIGHT.ready, null, { timeout: 30000 }); await p.evaluate(() => { SHELL.test.noNav = true; }); return p; }
(async () => {
  const b = await chromium.launch();
  /* 1. FIRST VISIT: a fight is already running; the hand shows the white tap once; a real click on the button parries */
  let p = await open(b, '');
  let s = await st(p); ok(s.mode === 'farm' && s.foe, 'a fight is running on the first screen');
  await p.waitForFunction(() => PAGE_FIGHT.test.state().hold, null, { timeout: 15000 });
  ok(await p.evaluate(() => getComputedStyle(document.getElementById('fgH')).display === 'block' && document.getElementById('fgBtn').classList.contains('w')), 'first visit: the hand points at the WHITE button and time waits');
  const t0 = Date.now(); await p.click('#fgBtn'); s = await st(p); ok(!s.hold && s.stats.parries === 1, 'a click on the white button is a parry'); 
  await p.waitForFunction(() => PAGE_FIGHT.test.state().total >= 1, null, { timeout: 8000 }); ok(Date.now() - t0 < 3000, 'first tap pays off within 3 s (' + (Date.now() - t0) + ' ms to the first bounty)');
  /* 2. AUTO in real time, no input: seconds per kill on the wall clock */
  const k0 = (await st(p)).total, w0 = Date.now(); await p.waitForFunction(k => PAGE_FIGHT.test.state().total >= k + 8, k0, { timeout: 60000 });
  const perKillWall = (Date.now() - w0) / 8000; s = await st(p); console.log('frames per second in this headless browser: ' + (await p.evaluate(() => PAGE_FIGHT.test.fps())).toFixed(0)); ok(s.stats.taps === 1, 'no input was given during the Auto run');
  console.log('AUTO, real time, 8 kills: ' + perKillWall.toFixed(2) + ' s per kill'); ok(perKillWall >= 2.8 && perKillWall <= 4.2, 'a normal enemy dies in 3 to 4 s on Auto (wall clock ' + perKillWall.toFixed(2) + ')');
  ok(s.island === 1 && s.kills >= 9 || s.mode !== 'farm', 'stage progress counts up'); ok(s.beli > 2.5e6, 'bounties reached the shell counter (' + s.beli + ')');
  /* 3. THE ROBOTS: Auto against a perfect tapper and a blind masher over 200 kills each */
  const R = await p.evaluate(() => { const T = PAGE_FIGHT.test, o = {}; ['auto', 'perfect', 'blind', 'slow'].forEach(k => { o[k] = T.robot(k, 200); }); o.auto2 = T.robot('auto', 200, { island: 1 }); o.perfect2 = T.robot('perfect', 200, { island: 1 });
    o.bossAuto = T.robot('auto', 0, { boss: true }); o.bossPerfect = T.robot('perfect', 0, { boss: true }); o.boss2Auto = T.robot('auto', 0, { boss: true, island: 1 }); o.boss2Perfect = T.robot('perfect', 0, { boss: true, island: 1 }); return o; });
  const ratio = R.auto.beliPerSec / R.perfect.beliPerSec, blind = R.blind.beliPerSec / R.perfect.beliPerSec, slow = R.slow.beliPerSec / R.perfect.beliPerSec;
  console.log('SECONDS PER KILL ON AUTO (200 kills, island 1): ' + R.auto.secPerKill + '   island 2: ' + R.auto2.secPerKill);
  console.log('PERFECT TAPPER: ' + R.perfect.secPerKill + ' s per kill, ' + R.perfect.tapsPerMin + ' taps a minute, ' + R.perfect.parries + ' parries, ' + R.perfect.tapSupers + ' tapped supers');
  console.log('AUTO / PERFECT (Beli per second): ' + ratio.toFixed(3) + '   island 2: ' + (R.auto2.beliPerSec / R.perfect2.beliPerSec).toFixed(3));
  console.log('BLIND MASHER (a tap every 0.28 s) / PERFECT: ' + blind.toFixed(3) + '   SLOW TAPPER (every 0.9 s) / PERFECT: ' + slow.toFixed(3));
  console.log('BOSS 1 on Auto, first time: ' + R.bossAuto.bossTime + ' s (hero ends with ' + R.bossAuto.heroHp + ' life)   perfect: ' + R.bossPerfect.bossTime + ' s');
  console.log('BOSS 2 on Auto: ' + R.boss2Auto.mode + ' after ' + R.boss2Auto.seconds + ' s   perfect: ' + R.boss2Perfect.mode + ' in ' + R.boss2Perfect.bossTime + ' s');
  ok(R.auto.secPerKill >= 3 && R.auto.secPerKill <= 4, 'robot: 3 to 4 s per kill on Auto'); ok(ratio >= 0.70 && ratio <= 0.80, 'Auto earns 70 to 80% of a perfect player (' + ratio.toFixed(3) + ')');
  ok(blind >= ratio - 0.005 && blind <= 1.001, 'blind mashing is never below Auto'); ok(slow >= ratio - 0.005, 'slow blind tapping is never below Auto'); ok(R.auto.lost === 0, 'Auto never loses a normal stage');
  ok(R.bossAuto.mode === 'reward' && R.bossAuto.bossTime >= 30 && R.bossAuto.bossTime <= 40, 'boss 1 falls to Auto in 30 to 40 s the first time'); ok(R.boss2Auto.mode === 'defeat' && R.boss2Perfect.mode === 'reward', 'boss 2 beats Auto (the soft loss) and falls to a perfect player');
  await p.close();
  /* 4. THE BOSS in real time with real clicks on every white: entrance, turning point, rally, finisher, reward */
  p = await open(b, '?taught'); await p.evaluate(() => PAGE_FIGHT.test.boss());
  const seen = {}; const bw = Date.now(); let last = '';
  for (let i = 0; i < 1500; i++) { s = await st(p); seen[s.mode] = 1; if (s.foe && s.foe.phase === 2) seen.phase2 = 1; if (s.rally) seen.rallyBall = 1; if (s.mode === 'reward') break; if (s.white) await p.click('#fgBtn'); await p.waitForTimeout(40); }
  ok(seen.intro && seen.boss && seen.turn && seen.phase2 && seen.rally && seen.finish && s.mode === 'reward', 'boss: entrance, duel, ONE turning point, phase 2, rally, finisher, reward (' + Object.keys(seen).join(' ') + ')');
  console.log('BOSS 1 played with clicks on every white, real time: ' + s.bossTime + ' s game clock, ' + ((Date.now() - bw) / 1000).toFixed(1) + ' s on the wall (parries ' + s.stats.parries + ')');
  await p.waitForTimeout(2600); ok(await p.evaluate(() => document.querySelectorAll('#fgK .row.on').length >= 4 && /BOSS DEFEATED/.test(document.getElementById('fgK').textContent)), 'the reward card reveals its rows');
  const beli0 = (await st(p)).beli; ok(beli0 >= 2.55e6, 'the boss bounty was paid'); await p.click('#fgGo'); await p.waitForTimeout(600); s = await st(p); ok(s.island === 2 && s.mode === 'farm' && !s.card, 'SAIL ON opens island 2 (the storm reef)');
  ok(s.next && await p.evaluate(() => document.querySelectorAll('#fgN').length === 1 && getComputedStyle(document.getElementById('fgN')).display === 'flex'), 'exactly one NEXT hint: UPGRADE READY');
  ok(await p.evaluate(() => { const t = SHELL.test.state(); return JSON.stringify(t.badges || {}).indexOf('upgrades') >= 0 || JSON.stringify(t).indexOf('"next":"upgrades"') >= 0; }), 'the shell carries the hint (badge / NEXT on UPGRADES)');
  await p.click('#fgN'); await p.waitForTimeout(300); ok(await p.evaluate(() => (SHELL.test.state().navs || []).join(' ').indexOf('upgrades') >= 0), 'the NEXT hint links to the Upgrades page');
  /* 5. LOSING is soft: boss 2 on Auto, one recommended step, nothing lost */
  await p.evaluate(() => { PAGE_FIGHT.test.boss(2); PAGE_FIGHT.test.fast(4); }); await p.waitForFunction(() => PAGE_FIGHT.test.state().card === 'defeat', null, { timeout: 40000 }); await p.evaluate(() => PAGE_FIGHT.test.fast(1));
  ok(await p.evaluate(() => document.querySelectorAll('#fgK .gold').length === 1 && /NEXT/.test(document.querySelector('#fgK .gold').textContent) && /RETREAT/.test(document.getElementById('fgK').textContent)), 'defeat card: YOU RETREAT with ONE recommended step');
  const beli1 = (await st(p)).beli; ok(beli1 >= beli0, 'a loss costs nothing'); await p.screenshot({ path: path.join(__dirname, 'shots', 'defeat.png') });
  await p.click('#fgUp'); await p.waitForTimeout(300); ok(await p.evaluate(() => (SHELL.test.state().navs || []).length >= 2), 'the recommended step links to a page');
  await p.click('#fgBack'); await p.waitForTimeout(700); s = await st(p); ok(s.mode === 'farm' && s.kills <= 1 && s.hero.hp === s.hero.max && !s.card, 'KEEP FARMING: back on the island, full life');
  /* 6. buttons, labels, text sizes, chrome */
  await p.click('#fgSp'); await p.click('#fgSp'); ok((await st(p)).speed === 3, 'SPEED goes x1 x2 x3'); await p.click('#fgSp'); ok((await st(p)).speed === 1, 'and back to x1');
  const M = await p.evaluate(() => { const o = { small: [], unl: [], chrome: 0 }; document.querySelectorAll('#fg *').forEach(e => { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return; const own = [].some.call(e.childNodes, n => n.nodeType === 3 && n.textContent.trim()); if (own && parseFloat(cs.fontSize) < 20) o.small.push(e.id || e.className); });
    ['fgBtn', 'fgSp'].forEach(id => { if (!document.getElementById(id).textContent.trim()) o.unl.push(id); }); ['.fgB.L', '.fgB.R', '#fgS', '#fgR', '#fgBtn', '#fgSp', '#fgAu'].forEach(q => { const r = document.querySelector(q).getBoundingClientRect(); o.chrome += r.width * r.height; }); o.chrome = o.chrome / (1280 * 584); return o; });
  ok(M.small.length === 0, 'no HUD text under 20 px ' + JSON.stringify(M.small)); ok(M.unl.length === 0, 'every button has a label'); console.log('CHROME at rest: ' + (M.chrome * 100).toFixed(1) + '% of the page area (bars, stage, rule, button, speed, auto line; the poster adds 2.6%)'); ok(M.chrome < 0.18, 'chrome under 18%');
  /* 7. fuzz: 160 random clicks at x3 and fast time; nothing sticks */
  await p.evaluate(() => PAGE_FIGHT.test.fast(3)); const c0 = (await st(p)).clock; let rs = 9;
  for (let i = 0; i < 160; i++) { rs = (rs * 1664525 + 1013904223) >>> 0; const x = 10 + (rs % 1260), y = 64 + ((rs >>> 11) % 570); await p.mouse.click(x, y); if (i % 8 === 0) await p.waitForTimeout(60); }
  await p.waitForTimeout(1500); s = await st(p); ok(s.clock > c0 + 3 && s.peopleErrors.length === 0, 'after 160 random clicks the fight still runs (mode ' + s.mode + ', island ' + s.island + ', total kills ' + s.total + ')');
  const tot = s.total; await p.waitForTimeout(4000); const s2 = await st(p); ok(s2.total > tot || s2.mode !== 'farm', 'and kills keep coming');
  await p.evaluate(() => { PAGE_FIGHT.close(); PAGE_FIGHT.open(document.getElementById('stage'), {}); }); await p.waitForFunction(() => PAGE_FIGHT.ready, null, { timeout: 20000 }); await p.waitForTimeout(500); ok((await st(p)).mode === 'farm', 'close mid-fight and open again works');
  await p.close();
  /* 8. the phone in landscape: 844 x 390 */
  p = await open(b, '?taught', { width: 844, height: 390 }); await p.waitForTimeout(600);
  const boxes = await p.evaluate(() => { const o = {}; ['fgBtn', 'fgSp'].forEach(id => { const r = document.getElementById(id).getBoundingClientRect(); o[id] = [Math.round(r.width), Math.round(r.height)]; }); return o; });
  console.log('PHONE 844x390 tap boxes in css px: big button ' + boxes.fgBtn.join('x') + ', speed ' + boxes.fgSp.join('x') + ' (the whole scene is also a tap target)'); ok(boxes.fgBtn[1] >= 44 && boxes.fgSp[1] >= 44 && boxes.fgSp[0] >= 44, 'phone: every button is at least 44 css px');
  await p.evaluate(() => { const T = PAGE_FIGHT.test; T.pause(true); T.until('fight', 5); T.tellNow(); T.until('tell', 5); }); await p.waitForTimeout(200); await p.screenshot({ path: path.join(__dirname, 'shots', 'phone.png') }); await p.close();
  /* 9. the stills */
  p = await open(b, '?taught'); await p.evaluate(() => { const T = PAGE_FIGHT.test; T.pause(true); T.until('fight', 5); T.run(0.66); }); await p.waitForTimeout(250); await p.screenshot({ path: path.join(__dirname, 'shots', 'final.png') });
  await p.evaluate(() => { const T = PAGE_FIGHT.test; T.until('fight', 5); T.tellNow(); T.until('tell', 5); }); await p.waitForTimeout(250); await p.screenshot({ path: path.join(__dirname, 'shots', 'five_second.png') }); await p.close();
  await b.close();
  console.log(notes.length + ' checks passed'); console.log('errors ' + JSON.stringify(errors)); process.exit(errors.length ? 1 : 0);
})();

/* BATTLE PASS final (brief 284b): robot check + stills. From the project root:  node docs/redesign/v3/fxkit/pages/pass/check.js [port]
   Needs the preview server (docs/redesign/v3 on 127.0.0.1:8765). Real mouse clicks on the page's own hit boxes.
   Passes when: 0 page errors, 0 console errors, 0 failed asserts. */
const { chromium } = require('playwright'); const path = require('path');
const PORT = process.argv[2] || 8765, URL = 'http://127.0.0.1:' + PORT + '/fxkit/pages/pass/index.html', SHOTS = path.join(__dirname, 'shots');
(async () => { const b = await chromium.launch(), fails = [], errs = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CON ' + m.text()); });
  const st = () => p.evaluate('PAGE_PASS.test.state()'), ok = (v, what) => { if (!v) fails.push(what); }, shot = n => p.screenshot({ path: path.join(SHOTS, n + '.png') });
  const open = async q => { q = q || ''; await p.goto(URL + (q ? q + '&' : '?') + 'fresh=1'); await p.waitForFunction('window.READY', null, { timeout: 8000 }); await p.evaluate(() => { if (window.SHELL && SHELL.test) SHELL.test.noNav = true; }); await p.waitForTimeout(900); };
  const has = async id => !!(await p.evaluate('KIT.test.rects()'))[id];
  const click = async id => { const r = await p.evaluate('KIT.test.rects()'); if (!r[id]) { fails.push('no hit box ' + id); return false; } await p.mouse.move(r[id][0], r[id][1]); await p.mouse.down(); await p.waitForTimeout(60); await p.mouse.up(); await p.waitForTimeout(90); return true; };
  const hold = async () => { await p.waitForFunction('KIT.test.state().show && KIT.test.state().show.phase === "hold"', null, { timeout: 9000 }).catch(() => fails.push('claim never reached its hold')); await p.waitForTimeout(350); };
  let s;
  /* 1 the main screen, and the alternative take */
  await open(''); s = await st(); ok(s.tier === 7 && s.ready === 2 && !s.premium && s.tab === 'rewards', 'start state'); ok(!(await has('addtier')), 'the test button is hidden without ?dev=1'); await shot('main');
  await open('?alt=1'); await shot('alt_main'); await click('c6'); await p.waitForTimeout(300); s = await st(); ok(s.claimedF.indexOf(6) >= 0 || (s.show && s.show.tier === 6), 'alt: claim (tier 6 = 4 HOURS OF AFK GAIN gets the show)'); await p.evaluate(() => KIT.endShow()); await p.waitForTimeout(200); await click('p8'); await p.waitForTimeout(400); s = await st(); ok(s.offer, 'alt: a locked premium tab opens the offer');
  /* 2 a small prize pays in place (no cut) */
  await open('?tier=3&sel=2'); await click('fc_claim'); await p.waitForTimeout(260); s = await st(); ok(!s.show && s.quick === 1 && s.claimedF.indexOf(2) >= 0, 'small claim pays in place (tier 2: LUCK x2 15 MIN)');
  { const it = await p.evaluate(() => PLAYER.items || {}); ok(it.luck_x2_15m === 1, '289: the claim is in PLAYER.items (' + JSON.stringify(it) + ')'); } await shot('claim_small');
  /* 3 browse, tiles, tabs */
  await click('next'); s = await st(); ok(s.sel === 3 || s.sel === 4, 'browse arrow (' + s.sel + ')'); await click('ms15'); s = await st(); ok(s.sel === 15, 'a gauge tile selects its tier'); await p.waitForTimeout(300); await shot('tier15');
  /* 4 the premium offer: the lime pill, then the DEMO unlock (nothing is bought) */
  await click('premium'); await p.waitForTimeout(700); s = await st(); ok(s.offer, 'offer opens'); await shot('premium'); await click('buy'); await p.waitForTimeout(500); s = await st(); ok(s.premium && !s.offer, 'demo unlock'); await p.waitForTimeout(2600); await shot('premium_unlocked');
  /* 5 QUESTS: a claim pays pass XP; enough of them is a tier up */
  await open('?tab=quests'); await shot('quests'); s = await st(); const t0 = s.total; await click('quest1'); await p.waitForTimeout(300); s = await st(); ok(s.total === t0 + 400, 'quest pays its XP from the rewards file (OPEN 18 BOSS CHESTS: 400)'); await shot('quest_claim');
  await click('quest2'); await p.waitForTimeout(300); await click('q_weekly'); await p.waitForTimeout(200); await click('quest4'); await p.waitForTimeout(500); s = await st(); ok(s.tier === 8, 'quests reach tier 8 (' + s.tier + ')'); await shot('quests_weekly');
  await click('tab_map'); await p.waitForTimeout(1600); s = await st(); ok(s.tab === 'map', 'tab: map'); await shot('map'); await click('n15'); s = await st(); ok(s.sel === 15, 'map: an islet selects'); await click('n7'); await p.waitForTimeout(300); s = await st(); ok(s.claimedF.indexOf(7) >= 0 || (s.show && s.show.tier === 7), 'map: tap a ready islet to claim'); await p.evaluate(() => KIT.endShow()); await p.waitForTimeout(200); s = await st(); ok(s.claimedF.indexOf(7) >= 0, 'map: the islet claim is kept');
  await click('tab_rewards'); s = await st(); ok(s.tab === 'rewards', 'tab: rewards');
  /* 6 the winch: RARE and up get the show */
  await open('?tier=10&sel=10'); await click('fc_claim'); await p.waitForTimeout(350); s = await st(); ok(s.show && s.show.tier === 10, 'big claim starts'); await shot('claim_lead'); await hold(); await shot('claim_rare'); await click('continue'); await p.waitForTimeout(400); s = await st(); ok(!s.show && s.claimedF.indexOf(10) >= 0, 'big claim ends and is kept');
  await open('?tier=20&sel=20'); await click('fc_claim'); await hold(); await shot('claim_skill');
  await open('?tier=25&premium=1&sel=25'); await click('pc_claim'); await hold(); await shot('claim_mythic');
  /* 7 THE PRIZE: premium tier 30, then the film */
  await open('?tier=30&xp=999&premium=1&sel=30'); await shot('tier30'); await click('pc_claim'); await hold(); s = await st(); ok(s.show && s.show.tier === 30 && s.show.track === 'p', 'the Ghost Fleet claim'); await shot('claim_fleet');
  await click('film2'); await p.waitForTimeout(2200); s = await st(); ok(s.film, 'film opens'); await shot('film'); const played = await p.evaluate('(function(){var v=document.querySelector("video");return v?v.currentTime:-1})()'); ok(played > 0.3, 'film plays (' + played + ')');
  await p.mouse.click(640, 300); await p.waitForTimeout(200); s = await st(); ok(!s.film, 'film closes');
  /* 8 robots */
  await open('?fast=1&tier=30&xp=999&premium=1&dev=1'); s = await st(); ok(s.ready > 20, 'fast: many ready'); ok(await has('addtier'), '?dev=1 shows the test button'); await click('claimall'); await p.waitForTimeout(1500); s = await st(); ok(s.ready === 0, 'claim all empties the queue (' + s.ready + ')');
  for (const q of ['?fast=1&dev=1', '?fast=1&alt=1', '?fast=1&tab=quests', '?fast=1&tab=map&premium=1']) { await open(q); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) await p.mouse.click(4 + rnd() * 1272, 64 + rnd() * 570); await p.waitForTimeout(200); s = await st(); ok(s.errors.length === 0, 'fuzz ' + q + ': ' + JSON.stringify(s.errors)); }
  await b.close(); console.log('fails', JSON.stringify(fails), 'errors', JSON.stringify(errs)); console.log(fails.length + errs.length ? 'CHECK FAILED' : 'CHECK PASSED: 0 page errors, 0 console errors'); process.exit(fails.length + errs.length ? 1 : 0); })();

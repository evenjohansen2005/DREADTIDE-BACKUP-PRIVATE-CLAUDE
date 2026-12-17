/* Stills + a robot check of the TIDE PASS page. Run from anywhere (server on 8765):  node docs/redesign/v3/fxkit/pages/pass/shot.js
   Real mouse clicks on the page's own hit boxes (PAGE_PASS.test.rects()). Writes shots/*.png and prints the checks; must end with errors []. */
let PW; try { PW = require('playwright'); } catch (e) { PW = require('/opt/node-tools/node_modules/playwright'); }
const path = require('path'), OUT = path.join(__dirname, 'shots'), U = 'http://127.0.0.1:8765/fxkit/pages/pass/index.html';
(async () => {
  const b = await PW.chromium.launch(), errors = [], fails = [], log = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => errors.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errors.push('CON ' + m.text()); });
  const st = () => p.evaluate(() => PAGE_PASS.test.state());
  const ok = (c, m) => { if (!c) fails.push(m); else log.push('ok ' + m); };
  async function load(q) { await p.goto(U + '?fresh=1' + (q || '')); await p.waitForFunction(() => window.READY, null, { timeout: 20000 }); await p.evaluate(() => { if (window.SHELL && SHELL.test) SHELL.test.noNav = true; }); await p.waitForTimeout(700); }
  async function click(id) { const r = await p.evaluate(() => PAGE_PASS.test.rects()); if (!r[id]) { fails.push('no hit box ' + id); return false; } await p.mouse.click(r[id][0], r[id][1]); return true; }
  const shot = n => p.screenshot({ path: path.join(OUT, n + '.png') });

  await load(); let s = await st(); ok(s.tier === 7 && s.ready === 2, 'start: tier 7, two free rewards ready (' + s.tier + ', ' + s.ready + ')');
  await shot('main');
  /* XP: four real clicks on BEAT A BOSS, then +1 TIER: the bar fills and the tier goes up */
  for (let i = 0; i < 4; i++) { await click('srcboss'); await p.waitForTimeout(120); }
  await p.waitForTimeout(900); s = await st(); ok(s.total === 6840, 'boss x4 adds 200 XP (' + s.total + ')');
  await click('src1000'); await p.waitForTimeout(500); await shot('xp_tierup'); await p.waitForTimeout(1200); s = await st(); ok(s.tier === 8, 'the +1 TIER test reaches tier 8 (' + s.tier + ')');
  /* claim: tier 7 free (LUCK x2 30 MIN, UNCOMMON): the pop, mid-hold */
  await click('cf7'); await p.waitForTimeout(820); await shot('claim_uncommon'); await p.waitForTimeout(1600); await p.mouse.click(640, 400); await p.waitForTimeout(700);
  s = await st(); ok(s.claimedF.includes(7) && !s.claim, 'tier 7 claimed and the show ended');
  await shot('after_claim');
  /* the Kraken's chest (tier 25, MYTHICAL) and the Ghost Fleet (tier 30) */
  await load('&tier=25&xp=400'); await click('cf25'); await p.waitForTimeout(950); await shot('claim_kraken'); await p.waitForTimeout(2500); await p.mouse.click(640, 400); await p.waitForTimeout(800);
  await load('&tier=20'); await click('cf20'); await p.waitForTimeout(1000); await shot('claim_legendary'); await p.waitForTimeout(2600); await p.mouse.click(640, 400); await p.waitForTimeout(800);
  await load('&tier=30'); await click('cf30'); await p.waitForTimeout(1000); await shot('claim_fleet'); await p.waitForTimeout(2600); await p.mouse.click(640, 400); await p.waitForTimeout(800);
  s = await st(); ok(s.claimedF.includes(30), 'tier 30 Ghost Fleet claimed');
  await shot('end_of_season');
  /* premium: the tease panel, then the demo unlock */
  await load(); await click('buy'); await p.waitForTimeout(500); await shot('premium_tease'); s = await st(); ok(s.panel, 'UNLOCK PREMIUM opens the panel');
  await click('pbuy'); await p.waitForTimeout(900); await shot('premium_unlock'); await p.waitForTimeout(1600); s = await st(); ok(s.premium && s.ready === 9, 'demo unlock: premium on, 9 ready (' + s.ready + ')');
  await click('all'); await p.waitForTimeout(400); s = await st(); ok(s.claim && s.queue >= 7, 'CLAIM ALL queues them');
  await p.waitForTimeout(9000); s = await st(); ok(s.ready === 0 && !s.claim, 'CLAIM ALL finishes (' + s.ready + ' left)'); await shot('all_claimed');
  /* scroll: arrow + wheel */
  await load(); const s0 = (await st()).scroll; await click('arrow1'); await p.waitForTimeout(600); const s1 = (await st()).scroll; ok(s1 > s0, 'right arrow scrolls (' + s0 + ' > ' + s1 + ')');
  await p.mouse.move(700, 400); await p.mouse.wheel(0, 3000); await p.waitForTimeout(800); await shot('scrolled_end');
  /* a locked premium card opens the panel; a future free card teases */
  await load(); await click('cp3'); await p.waitForTimeout(300); s = await st(); ok(s.panel, 'a locked premium card opens the panel'); await click('pback'); await p.waitForTimeout(200);
  await click('cf9'); await p.waitForTimeout(400); s = await st(); ok(!s.claim && !s.panel, 'a future card does not claim');
  /* 150-click fuzz */
  for (let i = 0; i < 150; i++) { await p.mouse.click(10 + Math.random() * 1260, 62 + Math.random() * 576); if (i % 10 === 0) await p.waitForTimeout(60); }
  await p.waitForTimeout(500); s = await st(); errors.push(...s.errors);
  console.log(log.join('\n')); console.log('fails', JSON.stringify(fails)); console.log('errors', JSON.stringify(errors));
  await b.close();
})();

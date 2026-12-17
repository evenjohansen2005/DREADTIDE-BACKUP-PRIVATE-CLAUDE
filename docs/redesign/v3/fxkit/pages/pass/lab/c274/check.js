/* brief 274, TIDE PASS concepts: robot check + stills. Run from the project root:  node docs/redesign/v3/fxkit/pages/pass/lab/c274/check.js [port]
   Needs the preview server (docs/redesign/v3 on 127.0.0.1:8765, or pass another port). Real mouse clicks on the pages' own hit boxes.
   Passes when: 0 page errors, 0 console errors, 0 failed asserts, per concept. */
const { chromium } = require('playwright'); const path = require('path');
const PORT = process.argv[2] || 8765, BASE = 'http://127.0.0.1:' + PORT + '/fxkit/pages/pass/lab/c274/';
const C = [ { id: 'raise', claim: 'claim', prem: 'premium', sel30: 'ms30', claim30: 'claim' }, { id: 'chart', claim: 'claim', prem: 'premium', claim30: 'n30' }, { id: 'wall', claim: 'c6', prem: 'p6', claim30: 'c30', premStill: '?slide=1' } ];
(async () => { const b = await chromium.launch(); let bad = 0;
  for (const c of C) { const fails = [], errs = [], shots = path.join(__dirname, c.id, 'shots');
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CON ' + m.text()); });
    const st = () => p.evaluate('KIT.test.state()'), ok = (v, what) => { if (!v) fails.push(what); };
    const open = async q => { await p.goto(BASE + c.id + '/index.html' + (q || '')); await p.waitForFunction('window.READY', null, { timeout: 8000 }); await p.waitForTimeout(900); };
    const click = async id => { const r = await p.evaluate('KIT.test.rects()'); if (!r[id]) { fails.push('no hit box ' + id); return false; } await p.mouse.move(r[id][0], r[id][1]); await p.mouse.down(); await p.waitForTimeout(60); await p.mouse.up(); await p.waitForTimeout(80); return true; };
    const hold = async () => { await p.waitForFunction('KIT.test.state().show && KIT.test.state().show.phase === "hold"', null, { timeout: 9000 }).catch(() => fails.push('claim never reached its hold')); await p.waitForTimeout(350); };
    /* 1 main */
    await open(''); let s = await st(); ok(s.tier === 7 && s.ready === 2 && !s.premium, 'start state'); await p.screenshot({ path: path.join(shots, 'main.png') });
    /* 2 the premium offer: a real click on the page's premium button, then the lime pill (a DEMO toggle: nothing is bought) */
    if (c.premStill) { await open(c.premStill); await p.screenshot({ path: path.join(shots, 'premium_button.png') }); }
    await click(c.prem); await p.waitForTimeout(700); s = await st(); ok(s.offer, 'offer opens'); await p.screenshot({ path: path.join(shots, 'premium.png') });
    await click('buy'); await p.waitForTimeout(500); s = await st(); ok(s.premium && !s.offer, 'demo unlock'); await p.waitForTimeout(900); await p.screenshot({ path: path.join(shots, 'premium_unlocked.png') });
    /* 3 a claim: click, watch it land, hold, continue */
    await open(''); await click(c.claim); await p.waitForTimeout(250); s = await st(); ok(s.show && s.show.tier === 6, 'claim starts'); await hold(); await p.screenshot({ path: path.join(shots, 'claim.png') });
    await click('continue'); await p.waitForTimeout(400); s = await st(); ok(!s.show && s.claimedF.indexOf(6) >= 0 && s.ready === 1, 'claim ends and is kept');
    await click('addtier'); await p.waitForTimeout(500); s = await st(); ok(s.tier === 8, '+1 tier');
    /* 4 a big one (tier 25, the Kraken\'s chest) driven by the test hook, for the still */
    await open('?tier=25'); await p.evaluate('KIT.claim("f", 25)'); await hold(); await p.screenshot({ path: path.join(shots, 'claim_kraken.png') });
    /* 5 THE PRIZE: tier 30 by real clicks, then the film */
    await open('?tier=30&xp=999'); if (c.sel30) await click(c.sel30); await p.waitForTimeout(200); await click(c.claim30); await hold(); s = await st(); ok(s.show && s.show.tier === 30, 'tier 30 claim'); await p.screenshot({ path: path.join(shots, 'claim_fleet.png') });
    await click('film2'); await p.waitForTimeout(2200); s = await st(); ok(s.film, 'film opens'); if (c.id === 'raise') await p.screenshot({ path: path.join(shots, 'film.png') });
    const played = await p.evaluate('(function(){var v=document.querySelector("video");return v?v.currentTime:-1})()'); ok(played > 0.3, 'film plays (' + played + ')');
    await p.mouse.click(640, 300); await p.waitForTimeout(200); s = await st(); ok(!s.film, 'film closes');
    /* 6 robots: claim all, then 120 random clicks */
    await open('?fast=1&tier=30&xp=999&premium=1'); s = await st(); ok(s.ready > 20, 'fast: many ready'); await click('claimall'); await p.waitForTimeout(1500); s = await st(); ok(s.ready === 0, 'claim all empties the queue (' + s.ready + ')');
    await open('?fast=1'); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 120; i++) { await p.mouse.click(4 + rnd() * 1272, 64 + rnd() * 570); } await p.waitForTimeout(300); s = await st(); ok(s.errors.length === 0, 'fuzz: page errors ' + JSON.stringify(s.errors));
    console.log(c.id, 'fails', JSON.stringify(fails), 'errors', JSON.stringify(errs)); bad += fails.length + errs.length; await p.close(); }
  await b.close(); console.log(bad ? 'CHECK FAILED: ' + bad : 'CHECK PASSED: 3 concepts, 0 page errors, 0 console errors'); process.exit(bad ? 1 : 0); })();

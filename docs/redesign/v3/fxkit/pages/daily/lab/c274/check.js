/* The robot of the three DAILY concepts (brief 274). Run from the project root:  node docs/redesign/v3/fxkit/pages/daily/lab/c274/check.js
   Per concept: the page loads with 0 page errors and 0 console errors; a REAL mouse click on the claim button pays (chest or luck, dice, coins), the film runs to its
   end by itself, the page turns to the come-back state with tomorrow teased, and a second click pays nothing. Also: day 4 (LUCK), day 7 (RUBY), day 15 of 30
   (+ DEEP-SEA), day 30 of 30 (KRAKEN'S); no word smaller than 22 px; every word inside the page box. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const BASE = process.env.BASE || 'http://127.0.0.1:8765/fxkit/pages/daily/lab/c274/';
(async () => {
  const b = await chromium.launch(); let fail = 0, n = 0; const out = [];
  const ok = (c, m) => { n++; if (!c) { fail++; out.push('FAIL ' + m); } else out.push('ok   ' + m); };
  for (const name of ['haul', 'chart', 'shareout']) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push('page: ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); }); p.on('requestfailed', r => errs.push('request: ' + r.url()));
    const open = async (qs) => { await p.goto(BASE + name + '/index.html?' + qs); await p.waitForFunction('window.READY', null, { timeout: 15000 }); await p.waitForTimeout(250); };
    const st = () => p.evaluate(() => T274.state());
    const words = () => p.evaluate(() => { const r = []; document.querySelectorAll('.sh-body .k, .sh-body .ks, .sh-body .kb .lab').forEach(e => { if (!e.textContent.trim() || e.offsetParent === null) return; const b = e.getBoundingClientRect(); r.push({ t: e.textContent.trim(), size: parseFloat(getComputedStyle(e).fontSize), x0: b.left, x1: b.right, y0: b.top, y1: b.bottom }); }); return r; });
    const clickClaim = async () => { const bx = await p.evaluate(() => { const r = document.getElementById('claim').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await p.mouse.click(bx[0], bx[1]); };
    /* 1. day 3: GOLD CHEST, the whole film in real time */
    await open('day=3'); let s = await st(); ok(s.phase === 'main' && !s.claimed, name + ': opens on the main screen');
    let w = await words(); ok(w.length > 3 && w.every(x => x.size >= 22), name + ': no word under 22 px (smallest ' + Math.min(...w.map(x => x.size)) + ')');
    ok(w.every(x => x.x0 >= -2 && x.x1 <= 1282 && x.y0 >= 58 && x.y1 <= 646), name + ': every word inside the page box' + (w.filter(x => !(x.x0 >= -2 && x.x1 <= 1282 && x.y0 >= 58 && x.y1 <= 646)).map(x => ' [' + x.t + ']').join('')));
    ok(w.some(x => /TOMORROW/.test(x.t)), name + ': tomorrow is teased on the main screen');
    const beli0 = s.beli; await clickClaim(); await p.waitForTimeout(120); s = await st();
    ok(s.phase === 'claim' && s.paid && s.paid.chest === 'gold' && s.paid.coins === 250000 && s.paid.dice === 3 && s.chests.gold === 1, name + ': a real click on the button claims day 3 (GOLD CHEST, 250K, 3 dice)');
    await p.waitForFunction(() => T274.state().phase === 'after', null, { timeout: 15000 }); const film = await p.evaluate(() => K274.film); await p.waitForTimeout(2600); s = await st();
    ok(s.claimed && s.beli === beli0 + 250000, name + ': the film ends by itself (' + Math.round(film.end) + ' ms) and the coins are in the counter (' + s.beli + ')');
    w = await words(); ok(w.some(x => /TOMORROW/.test(x.t)) && w.some(x => /23H/.test(x.t)), name + ': after the claim: tomorrow teased, the come-back time on the button');
    await clickClaim(); await p.waitForTimeout(200); const s2 = await st(); ok(s2.phase === 'after' && s2.chests.gold === 1 && s2.beli === s.beli, name + ': a second click pays nothing');
    const tGold = film.end;
    /* 2. the other prizes (film jumped to its end by the robot) */
    for (const [qs, test, label] of [['day=4', x => x.paid.luck === 1.5 && x.luck && x.luck.x === 1.5 && x.luck.chests === 20, 'day 4 pays LUCK x1.5 for 20 chests'], ['day=7&total=6', x => x.paid.chest === 'ruby' && x.chests.ruby === 1, 'day 7 pays the RUBY CHEST'],
      ['day=1&total=14', x => x.paid.extra === 'deepsea' && x.chests.deepsea === 1 && x.chests.regular === 1, 'day 15 of 30 adds the DEEP-SEA CHEST'], ['day=2&total=29', x => x.paid.chest === 'kraken' && x.chests.kraken === 1, "day 30 of 30 pays the KRAKEN'S CHEST"]]) {
      await open(qs); await clickClaim(); await p.waitForTimeout(150); const f = await p.evaluate(() => K274.film); await p.evaluate(() => T274.end()); await p.waitForTimeout(150); s = await st(); ok(s.claimed && test(s), name + ': ' + label + ' (film ' + Math.round(f.end) + ' ms' + (f.end > tGold ? ', longer than GOLD' : '') + ')'); if (/ruby|kraken/.test(label.toLowerCase())) ok(f.end > tGold, name + ': a bigger prize gets a longer show (' + Math.round(f.end) + ' > ' + Math.round(tGold) + ' ms)'); }
    await open('day=3&claimed=1'); s = await st(); ok(s.claimed && s.phase === 'main' || s.claimed, name + ': opens already claimed'); await clickClaim(); await p.waitForTimeout(150); s = await st(); ok(!s.paid, name + ': an already claimed day cannot be claimed again');
    ok(errs.length === 0, name + ': 0 page errors, 0 console errors, 0 failed requests' + (errs.length ? ' -> ' + errs.join(' | ') : ''));
    await p.close();
  }
  await b.close(); out.push((n - fail) + '/' + n + ' checks pass'); console.log(out.join('\n')); fs.writeFileSync(path.join(__dirname, 'check_last.txt'), new Date().toISOString() + '\n' + out.join('\n') + '\n'); process.exit(fail ? 1 : 0);
})();

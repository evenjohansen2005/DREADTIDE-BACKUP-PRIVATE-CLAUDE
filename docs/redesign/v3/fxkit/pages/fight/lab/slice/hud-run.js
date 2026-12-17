/* HUD half of THE SLICE: the scripted run. From /home/user/Ny mappe:
     node docs/redesign/v3/fxkit/pages/fight/lab/slice/hud-run.js [page] [pics]
   page: hud-dev.html (default, the mock fight) or index.html (the real fight). pics: 1 = also write the r1-*.png pictures.
   At 1280x720 and 844x390: runs 120 game seconds, taps every data-k control with a real pointer in every state it can reach
   (auto, manual+ready, not ready, boss, break, last stand, reward, roll locked / poor / ok, 2x, pushed),
   and counts page errors, console errors, failed requests and dead taps (a tap with no visible or state answer in 300 ms). */
const { chromium } = require('playwright'); const path = require('path');
const PAGE = process.argv[2] || 'hud-dev.html', PICS = process.argv[3] === '1', PRE = process.argv[4] || 'r2';
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/slice/' + PAGE, DIR = __dirname;
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(); const total = { pe: 0, ce: 0, rf: 0, dead: 0, taps: 0 };
  for (const [w, h, tag] of [[1280, 720, 'desk'], [844, 390, 'phone']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: PICS ? 2 : 1, hasTouch: false });
    const err = { pe: [], ce: [], rf: [] }, dead = [], seen = {}; let taps = 0;
    p.on('pageerror', e => err.pe.push(String(e))); p.on('console', m => { if (m.type() === 'error') err.ce.push(m.text()); }); p.on('requestfailed', r => err.rf.push(r.url()));
    p.on('response', r => { if (r.status() >= 400) err.rf.push(r.status() + ' ' + r.url()); });
    await p.goto(URL); await p.waitForFunction(() => window.HUD && HUD.ready && window.SLICE && SLICE.ready, null, { timeout: 20000 }); await sleep(600);
    const st = () => p.evaluate(() => SLICE.state());
    const tap = async (k, state) => {
      const info = await p.evaluate(k => { const n = document.querySelector('[data-k="' + k + '"]'); if (!n) return null; const r = n.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
        const s = SLICE.state(); window.__b = { sig: JSON.stringify([s.auto, s.speed, s.size, s.waveMode, s.roll.cost, s.cards.map(c => [c.key, c.queued, c.charge > 0.99])]), t: performance.now() };
        window.__m = 0; if (window.__ob) __ob.disconnect(); window.__ob = new MutationObserver(l => { l.forEach(m => { const c = m.target.className || ''; if (/shake|fire|kill|land|flip|no\b|pop|unl|\bq\b/.test(c)) window.__m++; }); }); __ob.observe(n, { attributes: true, attributeFilter: ['class'] });
        return { x, y, ok: !!(hit && (hit === n || n.contains(hit))), w: r.width, h: r.height }; }, k);
      if (!info) { dead.push(k + '@' + state + ' (missing)'); return; }
      if (!info.ok) { dead.push(k + '@' + state + ' (covered)'); return; }
      taps++; seen[k] = (seen[k] || 0) + 1; await p.mouse.click(info.x, info.y); await sleep(300);
      const ok = await p.evaluate(() => { const s = SLICE.state(), sig = JSON.stringify([s.auto, s.speed, s.size, s.waveMode, s.roll.cost, s.cards.map(c => [c.key, c.queued, c.charge > 0.99])]); return sig !== __b.sig || __m > 0; });
      if (!ok) dead.push(k + '@' + state);
    };
    const keys = await p.evaluate(() => [...document.querySelectorAll('[data-k]')].filter(n => n.offsetParent !== null).map(n => n.getAttribute('data-k')));
    const tapAll = async state => { for (const k of keys) await tap(k, state); };
    const until = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(fn)) return true; await sleep(150); } return false; };
    const reached = [];
    const T = SLICE => 0;
    /* 1 auto */ await sleep(2500); await tapAll('auto'); reached.push('auto');
    /* 2 manual with ready cards, then the pointing hand */ await p.evaluate(() => SLICE.setAuto(false)); await until(() => SLICE.state().cards.filter(c => c.ready).length >= 2, 15000);
    await sleep(6600); const hand = await p.evaluate(() => { const n = document.querySelector('.h-hand'); return !!n && n.classList.contains('on'); }); reached.push('hand ' + (hand ? 'shown' : 'NOT shown'));
    if (PICS && tag === 'desk') await p.screenshot({ path: path.join(DIR, 'tmp-c-manual.png') });
    await tapAll('manual'); reached.push('manual');
    /* 3 FINISH */ await p.evaluate(() => SLICE.setAuto(false)); if (await until(() => SLICE.state().cards.some(c => c.finish), 14000)) { if (PICS && tag === 'desk') await p.screenshot({ path: path.join(DIR, 'tmp-c-finish.png') }); await tapAll('finish'); reached.push('finish'); }
    if (PICS) { await p.evaluate(() => SLICE.setAuto(false)); await until(() => SLICE.state().cards.filter(c => c.ready).length >= 3, 12000); await p.screenshot({ path: path.join(DIR, PRE + '-hud-' + tag + '.png') }); }
    /* queued: tap two ready cards back to back */ await p.evaluate(() => SLICE.setAuto(false)); await until(() => SLICE.state().cards.filter(c => c.ready).length >= 2, 12000);
    { const r = await p.evaluate(() => SLICE.state().cards.map((c, i) => c.ready ? i : -1).filter(i => i >= 0)); if (r.length >= 2) { await tap('card' + r[0], 'fire'); if (PICS && tag === 'desk') await p.screenshot({ path: path.join(DIR, 'tmp-c-fire.png') }); await tap('card' + r[1], 'queue'); if (PICS && tag === 'desk') await p.screenshot({ path: path.join(DIR, 'tmp-c-queued.png') }); await tap('card' + r[0], 'notready'); if (PICS && tag === 'desk') await p.screenshot({ path: path.join(DIR, 'tmp-c-notready.png') }); reached.push('fire+queue+notready'); } }
    await tap('roll', 'locked'); if (PICS && tag === 'desk') await p.screenshot({ path: path.join(DIR, 'tmp-c-rolllocked.png') });
    /* 4 boss */ await p.evaluate(() => { SLICE.setAuto(true); SLICE.setSpeed(2); });
    if (await until(() => SLICE.state().phase === 'boss', 45000)) { await sleep(700); if (PICS && tag === 'desk') await p.screenshot({ path: path.join(DIR, 'tmp-c-bossin.png') }); await tapAll('boss'); reached.push('boss'); await p.evaluate(() => { SLICE.setAuto(true); });
      if (await until(() => { const s = SLICE.state(); return s.boss && s.boss.breakOpen; }, 30000)) { if (PICS && tag === 'desk') await p.screenshot({ path: path.join(DIR, 'tmp-c-break.png') }); for (const k of ['card0', 'card1', 'card2', 'card3', 'roll', 'auto', 'auto']) await tap(k, 'break'); reached.push('break'); }
      if (await until(() => SLICE.state().hero.lastStand, 40000)) { if (PICS && tag === 'desk') await p.screenshot({ path: path.join(DIR, 'tmp-c-laststand.png') }); for (const k of ['card0', 'card1', 'card2', 'card3', 'roll', 'speed', 'speed']) await tap(k, 'laststand'); reached.push('laststand'); }
      if (await until(() => SLICE.state().phase === 'reward' || SLICE.state().roll.unlocked, 60000)) { await sleep(400); if (PICS && tag === 'desk') await p.screenshot({ path: path.join(DIR, 'tmp-c-reward.png') }); await tapAll('reward'); reached.push('reward'); } }
    /* 5 roll: poor, then rich */ await p.evaluate(() => SLICE.setAuto(true));
    if (await until(() => SLICE.state().roll.unlocked, 5000)) { for (let i = 0; i < 12; i++) { const s = await st(); if (!s.roll.canAfford) break; await tap('roll', 'roll-ok'); await sleep(500); }
      if (!(await st()).roll.canAfford) { await sleep(300); if (PICS && tag === 'desk') await p.screenshot({ path: path.join(DIR, 'tmp-c-poor.png') }); await tap('roll', 'roll-poor'); reached.push('roll-poor'); }
      if (await until(() => SLICE.state().roll.canAfford, 60000)) { if (PICS && tag === 'desk') await p.screenshot({ path: path.join(DIR, 'tmp-c-rollok.png') }); await tap('roll', 'roll-ok'); await sleep(250); if (PICS && tag === 'desk') await p.screenshot({ path: path.join(DIR, 'tmp-c-new.png') }); await tapAll('after-roll'); reached.push('roll-ok'); } }
    /* 6 pushed and second wind, where the page offers a test hook */
    if (await p.evaluate(() => !!(SLICE.test && SLICE.test.secondwind))) { await p.evaluate(() => SLICE.test.secondwind()); await sleep(500); reached.push('secondwind'); }
    if (await p.evaluate(() => !!(SLICE.test && SLICE.test.pushed))) { await p.evaluate(() => SLICE.test.pushed()); await sleep(500); await tapAll('pushed'); reached.push('pushed'); }
    /* 7 run out the clock to 120 game seconds */ await p.evaluate(() => { SLICE.setAuto(true); SLICE.setSpeed(2); }); await until(() => SLICE.state().t >= 120, 90000);
    const end = await p.evaluate(() => ({ t: SLICE.state().t, wave: SLICE.state().wave, cover: HUD.cover(), target: HUD.target('coins'), mock: !!SLICE.mock }));
    const never = keys.filter(k => !seen[k]);
    console.log(tag, w + 'x' + h, JSON.stringify({ page: PAGE, gameSeconds: +end.t.toFixed(1), wave: end.wave, coverPct: end.cover, coinsTarget: end.target, controls: keys.length, taps, deadTaps: dead.length, pageErrors: err.pe.length, consoleErrors: err.ce.length, failedRequests: err.rf.length, neverTapped: never, reached }));
    if (dead.length) console.log('  DEAD', dead.join(', ')); for (const k of ['pe', 'ce', 'rf']) if (err[k].length) console.log('  ' + k, err[k].slice(0, 6));
    total.pe += err.pe.length; total.ce += err.ce.length; total.rf += err.rf.length; total.dead += dead.length; total.taps += taps; await p.close();
  }
  console.log('TOTAL', JSON.stringify(total)); await b.close(); process.exit(total.pe + total.ce + total.rf + total.dead ? 1 : 0);
})();

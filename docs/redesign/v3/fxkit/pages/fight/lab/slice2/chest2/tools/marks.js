/* chest2 marks: the sequencer's own beat times of a forced path, no film (virtual clock).   node tools/marks.js "<type> <rarity> <grade>" ...
   Prints per path: kill > take / claim / card (ms) and the reveal's marks as ms after the KILL (claim tapped 0.5 s after landing). */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'film.js'), 'utf8'), clockSrc = src.slice(src.indexOf('function clock()'), src.indexOf('(async () =>'));
(async () => { const b = await chromium.launch();
  for (const a of process.argv.slice(2)) { const [type, rarity, grade] = a.split(' '); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
    p.on('pageerror', e => errs.push('PAGE ' + e)); p.on('console', m => { if (m.type() === 'error') errs.push('CON ' + m.text()); });
    await p.addInitScript(clockSrc + '; clock();'); await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html?chest=2&c2var=none&c2seed=7&c2type=' + type + '&c2rarity=' + rarity + '&c2grade=' + grade);
    const tick = n => p.evaluate(([n]) => { for (var i = 0; i < n; i++) window.__tick(1000 / 30); return window.__now(); }, [n]);
    for (let i = 0; i < 4000; i++) { await tick(2); if (await p.evaluate(() => !!(window.SLICE && SLICE.ready && window.HUD && HUD.ready && CHEST2.state().ready))) break; await p.waitForTimeout(15); }
    await p.evaluate(() => SLICE.test.jump(5)); for (let i = 0; i < 60; i++) { await tick(5); if (await p.evaluate(() => !!SLICE.state().boss)) break; } await tick(120);
    for (let i = 0; i < 90; i++) { if (await p.evaluate(() => SLICE.test.bossKill())) break; await tick(2); }
    let marks = null, landAt = null, clicked = false, chose = false, btnAt = null;
    for (let i = 0; i < 30 * 120; i++) { const now = await tick(1); const s = await p.evaluate(() => { const s = CHEST2.state(), S = REVEAL._S && REVEAL._S(); return { ph: s.phase, a: s.active, landed: s.landed, m: s.active ? JSON.parse(JSON.stringify(REVEAL.marks())) : null, holds: s.active ? REVEAL.holds() : null, btn: !!(s.active && s.phase === 'card' && S && S.ui.end && S.ui.end.on && S.t - S.ui.end.t0 > S.ui.end.btnAt), n: CHEST2.times.length }; });
      if (s.m) marks = s.m; if (s.landed && landAt === null) landAt = now; if (landAt !== null && !clicked && now >= landAt + 500) { clicked = true; await p.mouse.click(322, 676); }
      if (s.btn && btnAt === null) btnAt = now; if (btnAt !== null && !chose && now >= btnAt + 1000) { chose = true; await p.mouse.click(852, 652); } if (s.n) break; }
    const T = await p.evaluate(() => CHEST2.times[0]); const off = T ? T.killToTake : 0, sh = o => { const r = {}; for (const k in o) r[k] = typeof o[k] === 'number' ? Math.round(o[k] + off) : o[k] && typeof o[k] === 'object' ? sh(o[k]) : o[k]; return r; };
    console.log(JSON.stringify({ path: T && (T.type + ' > ' + T.rarity + ' ' + T.grade), killToClaim: T && T.killToClaim, killToCard: T && T.killToCard, marksAfterKill: marks && sh(marks), errs, c2: await p.evaluate(() => CHEST2.errors) })); await p.close(); }
  await b.close(); })();

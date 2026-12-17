/* how long, from a fresh save with nobody touching anything, until the first boss stands and falls? game time (SLICE.state().t), run at FAST x6 */
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto((process.argv[2] || 'http://127.0.0.1:8765/') + 'fxkit/pages/fight/lab/slice2/index.html?chest=2&game=1&c2auto=1500'); await p.waitForFunction(() => window.SLICE && SLICE.ready && window.CHEST2 && CHEST2.state().ready, null, { timeout: 40000 });
  await p.evaluate(() => SLICE.test.fast(6)); const out = { marks: [] }; let last = '';
  for (let i = 0; i < 560; i++) { await p.waitForTimeout(500); const s = await p.evaluate(() => { var s = SLICE.state(); return { t: s.t, wave: s.wave, sea: s.sea, phase: s.phase, claim: document.getElementById('hud').classList.contains('c2-claimon'), hook: PLAYER.hook, c2: CHEST2.state().plan }; });
    const k = s.wave + '/' + s.phase + '/' + s.claim; if (k !== last) { last = k; out.marks.push([(s.t / 60000).toFixed(2) + ' min', 'wave ' + s.wave, s.phase, s.claim ? 'CLAIM' : ''].join(' ')); }
    if (s.hook && s.hook.boss) { out.firstBossChestMin = +(s.hook.bossMs / 60000).toFixed(2); await p.waitForTimeout(1500); out.plan = await p.evaluate(() => CHEST2.state().plan); break; } if (s.phase === 'defeat') { out.defeatAt = (s.t / 60000).toFixed(2); break; } }
  out.errs = errs; console.log(JSON.stringify(out)); await b.close(); })();

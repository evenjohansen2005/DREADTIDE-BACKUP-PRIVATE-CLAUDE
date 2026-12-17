/* Stills of the DAILY final (brief 284). Run from the project root:  node docs/redesign/v3/fxkit/pages/daily/shots.js [quick]
   main / alt (the other take) / both side by side, every day's main, the after state, and each prize kind's own haul frozen at a few moments. */
const { chromium } = require('playwright'); const path = require('path');
const BASE = process.env.BASE || 'http://127.0.0.1:8765/fxkit/pages/daily/index.html', OUT = path.join(__dirname, 'shots'), quick = process.argv[2] === 'quick';
(async () => {
  const b = await chromium.launch(); const errs = []; const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  const open = async (qs) => { await p.goto(BASE + '?still=1&fresh=1' + qs); await p.waitForFunction('window.READY', null, { timeout: 15000 }); await p.waitForTimeout(350); };
  const shot = (name) => p.screenshot({ path: path.join(OUT, name + '.png') });
  await open('&day=3'); await shot('f_main'); await open('&day=3&alt=1'); await shot('f_alt'); await open('&day=3&claimed=1'); await shot('f_after');
  if (!quick) for (const d of [1, 2, 4, 5, 6, 7]) { await open('&day=' + d); await shot('f_main_day' + d); }
  if (!quick) { await open('&day=2&total=29'); await shot('f_main_kraken'); await open('&day=1&total=14'); await shot('f_main_day15'); await open('&day=7&alt=1'); await open('&day=1&total=0&alt=1'); await shot('f_alt_day1'); }
  const film = async (tag, qs, frames) => { await open(qs); await p.evaluate(() => PAGE_DAILY.test.seek(0)); await p.waitForTimeout(60); const F = await p.evaluate(() => PAGE_DAILY.test.film());
    for (const [nm, fn] of frames) { await p.evaluate((ms) => PAGE_DAILY.test.seek(ms), Math.round(fn(F))); await p.waitForTimeout(420); await shot('f_' + tag + '_' + nm); } };
  const std = [['rise', F => F[0].tA + (F[0].tSurf - F[0].tA) * 0.6], ['surf', F => F[0].tSurf + 160], ['slam', F => F[0].hit + 1700]];
  await film('gold', '&day=3', quick ? [std[2]] : [['pull', F => F[0].tA * 0.6], ...std, ['hit', F => F[0].hit + 80]]);
  if (!quick) { await film('regular', '&day=1&total=0', std); await film('luck', '&day=4', [...std, ['count', F => F[0].hit + 500]]); await film('diamond', '&day=5', [['ice', F => F[0].tA + (F[0].tSurf - F[0].tA) * 0.86], ...std]); await film('ruby', '&day=7&total=6', [['beat', F => F[0].tA * 0.7], ...std]);
    await film('deep', '&day=1&total=14', [['dark', F => F[1].tA + (F[1].tSurf - F[1].tA) * 0.5], ['surf', F => F[1].tSurf + 160], ['slam', F => F[1].hit + 1700]]);
    await film('kraken', '&day=2&total=29', [['storm', F => F[0].tA * 0.9], ['grab1', F => F[0].tA + (F[0].tSurf - F[0].tA) * 0.22], ['up2', F => F[0].tA + (F[0].tSurf - F[0].tA) * 0.42], ['grab2', F => F[0].tA + (F[0].tSurf - F[0].tA) * 0.6], ['free', F => F[0].tA + (F[0].tSurf - F[0].tA) * 0.93], ['surf', F => F[0].tSurf + 200], ['slap', F => F[0].tSurf + 900], ['slam', F => F[0].hit + 1700]]); }
  await b.close(); console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no errors');
})();

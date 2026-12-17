/* Stills of the three DAILY concepts of brief 274. Run from the project root:  node docs/redesign/v3/fxkit/pages/daily/lab/c274/shots.js [haul|chart|shareout] [quick]
   Each concept: main (day 3), the claim film frozen at a few moments (T274.seek), the after state (tomorrow teased), plus day 7 (RUBY) and day 4 (LUCK) pay-offs. */
const { chromium } = require('playwright'); const path = require('path'); const http = require('http');
const HERE = __dirname; let BASE = 'http://127.0.0.1:8765/fxkit/pages/daily/lab/c274/';
const only = process.argv[2] && process.argv[2] !== 'all' ? [process.argv[2]] : ['haul', 'chart', 'shareout'], quick = process.argv[3] === 'quick';
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const n of only) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push(n + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(n + ' console: ' + m.text()); });
    const open = async (qs) => { await p.goto(BASE + n + '/index.html?still=1' + qs); await p.waitForFunction('window.READY', null, { timeout: 15000 }); await p.waitForTimeout(350); };
    const shot = (name) => p.screenshot({ path: path.join(HERE, n, 'shots', name + '.png') });
    await open('&day=3'); await shot('main');
    const film = async (tag, qs, list) => { await open(qs); await p.evaluate(() => T274.seek(0)); await p.waitForTimeout(80); const T = await p.evaluate(() => T274.state().film); 
      for (const [nm, ms] of list(T)) { await p.evaluate((ms) => T274.seek(ms), ms); await p.waitForTimeout(380); await shot(tag + '_' + nm); } };
    await film('claim', '&day=3', T => quick ? [['slam', T.hit + 1500]] : [['lead1', Math.round(T.t0 * 0.3)], ['lead2', Math.round(T.t0 * 0.85)], ['hang', T.t0 + T.jump + T.hang * 0.7], ['hit', T.hit + 90], ['slam', T.hit + 1500]]);
    if (!quick) { await film('ruby', '&day=7&total=6', T => [['lead', Math.round(T.t0 * 0.8)], ['slam', T.hit + 1500]]); await film('luck', '&day=4', T => [['slam', T.hit + 1500]]); await film('kraken', '&day=2&total=29', T => [['slam', T.hit + 1700]]);
      await open('&day=7&total=6'); await shot('main_day7'); await open('&day=4'); await shot('main_day4'); await open('&day=1&total=0'); await shot('main_day1'); }
    await open('&day=3&claimed=1'); await shot('after');
    await p.close();
  }
  await b.close(); console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no errors');
})();

/* ROUND 4 stills of the Daily page (1280x720, real shell). node docs/redesign/v3/fxkit/pages/daily/lab/round4/shots.js [which]  -> pages/daily/shots/r4_*.png */
let PW; try { PW = require('playwright'); } catch (e) { PW = require('/opt/node-tools/node_modules/playwright'); }
const U = 'http://127.0.0.1:8765/fxkit/pages/daily/index.html', OUT = __dirname + '/../../shots/';
const only = process.argv[2] || '';
(async () => {
  const b = await PW.chromium.launch(), errors = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => errors.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errors.push('CON ' + m.text()); });
  async function load(q) { await p.goto(U + '?mute=1&fresh=1' + (q || '')); await p.waitForFunction(() => window.READY, null, { timeout: 20000 }); await p.waitForTimeout(500); }
  const shot = n => p.screenshot({ path: OUT + 'r4_' + n + '.png' });
  const seek = ms => p.evaluate(ms => PAGE_DAILY.test.seek(ms), ms);
  async function claimAt(q, marks, freeze) {
    await load(q); await p.evaluate(() => { PAGE_DAILY.test.freeze(true); PAGE_DAILY.test.force({ grade: 0 }); PAGE_DAILY.test.claim(); });
    let t = 0; for (const [ms, name] of marks) { await seek(ms - t); t = ms; await shot(name); }
  }
  if (!only || only === 'main') { await load('&day=3&streak=2&total=2'); await shot('main'); await load('&day=1&streak=0&total=0&first=1'); await shot('day1'); await load('&day=6&streak=5&total=13'); await shot('day6'); }
  if (!only || only === 'gold') await claimAt('&day=3&streak=2&total=2', [[700, 'gold_rise'], [1500, 'gold_slam'], [2600, 'gold_claim'], [4600, 'gold_fly']]);
  async function popAt(q, name) {   /* steps the page clock until a prize pop is in the air (name_rise), then landed with its light at full (name_claim) */
    await load(q); await p.evaluate(() => { PAGE_DAILY.test.freeze(true); PAGE_DAILY.test.force({ grade: 0 }); PAGE_DAILY.test.claim(); });
    let n = 0, a = false; while (n++ < 600) { await seek(50); const s = await p.evaluate(() => PAGE_DAILY.test.pop());
      if (!a && s && s.dim > .25 && s.rays === 0) { a = true; await shot(name + '_rise'); }
      if (s && s.rays > .97) { await seek(300); await shot(name + '_claim'); return; } }
    console.log('no pop for', name);
  }
  if (!only || only === 'luck') await popAt('&day=4&streak=3&total=3', 'luck');
  if (!only || only === 'ruby') await popAt('&day=7&streak=6&total=6', 'ruby');
  if (!only || only === 'kraken') await popAt('&day=2&streak=1&total=29', 'kraken');
  if (!only || only === 'deep') await popAt('&day=1&streak=0&total=14', 'deep');
  if (!only || only === 'after') { await load('&day=3&streak=2&total=2'); await p.evaluate(() => { PAGE_DAILY.test.speed(6); PAGE_DAILY.test.claim(); }); await p.waitForFunction(() => PAGE_DAILY.test.state().picking, null, { timeout: 30000 }); await p.evaluate(() => PAGE_DAILY.test.pick(0)); await p.waitForFunction(() => !PAGE_DAILY.test.state().busy, null, { timeout: 30000 }); await p.waitForTimeout(400); await shot('after'); }
  console.log('errors', JSON.stringify(errors)); await b.close();
})();

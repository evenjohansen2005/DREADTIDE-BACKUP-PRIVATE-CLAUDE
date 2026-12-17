/* Brief 037 strips. Run from the repo root: node docs/redesign/v3/fxkit/pages/fight/lab/art/seaking/strip.js
   Saves raw frames to the scratchpad, then strip.py lays them out into strips/:
   zoom.png (8 frames across the pull-back, king 1), m1/m2/m3.png (1600 x 900 at full rise), phone.png (844 x 390), beats.png (each king: rise, attack, hit, death) */
const { chromium } = require('playwright'); const path = require('path'); const { execFileSync } = require('child_process');
const OUT = process.env.RAW || '/tmp/claude-0/s/856526756403/scratchpad/raw';
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/art/seaking/index.html';
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(), errs = [];
  async function page(w, h) { const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); }); await p.goto(URL); await p.waitForFunction(() => window.SK && SK.ready, null, { timeout: 120000 }); await p.evaluate(() => SK.pause(true)); return p; }
  async function shot(p, king, t, name) { await p.evaluate(([k, ms]) => { SK.king(k); SK.seek(ms); }, [king, t]); await p.screenshot({ path: path.join(OUT, name + '.png') }); }
  const big = await page(1600, 900); const T = await big.evaluate(() => SK.times());
  const z0 = 8800, z1 = 12800; for (let i = 0; i < 8; i++) await shot(big, 'leviathan', Math.round(z0 + (z1 - z0) * i / 7), 'zoom' + i);
  const kings = ['leviathan', 'angler', 'turtle'];
  for (let k = 0; k < 3; k++) { await shot(big, kings[k], T.roar[0] + 650, 'm' + (k + 1));
    const beats = [T.rise[0] + 900, T.atk[0] + 900, T.atk[1] + 260, T.hits[4] + 30, T.death + 120, T.death + 1500];
    for (let j = 0; j < beats.length; j++) await shot(big, kings[k], beats[j], 'beat' + k + '_' + j); }
  const ph = await page(844, 390);
  await shot(ph, 'leviathan', 3000, 'ph0'); await shot(ph, 'leviathan', 10800, 'ph1'); await shot(ph, 'angler', T.roar[0] + 650, 'ph2'); await shot(ph, 'turtle', T.atk[0] + 900, 'ph3');
  console.log('frames saved', OUT, 'page errors', errs.length, errs.slice(0, 3), 'times', JSON.stringify(T));
  await b.close();
  execFileSync('python3', [path.join(__dirname, 'strip.py'), OUT, path.join(__dirname, 'strips')], { stdio: 'inherit' });
})();

/* from /home/user/Ny mappe:  node docs/redesign/v3/fxkit/pages/fight/lab/loopC/play.js
   1) minute.png: six frames across one real minute on Auto (seed 7, nobody touches anything)   2) proof.png: the fork still
   3) a kid session with real mouse clicks on the red card (speed 4, 3 minutes of game time): proves clicks, storms, wrecks, sinking; prints state and errors. */
const { chromium } = require('playwright'); const path = require('path'); const D = __dirname;
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/loopC/proof/index.html';
(async () => {
  const b = await chromium.launch(); const errs = [];
  async function open(q) { const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); await p.goto(URL + q); await p.waitForFunction(() => window.PROOF && PROOF.ready); return p; }
  let p = await open('?seed=7'); const t0 = Date.now(), at = [2.6, 7.4, 14.5, 26.0, 40.5, 49.6], shots = [];
  for (let i = 0; i < at.length; i++) { await p.waitForTimeout(Math.max(0, at[i] * 1000 - (Date.now() - t0))); const f = path.join(D, 'frame' + i + '.png'); await p.screenshot({ path: f }); shots.push(f); if (i === 0) await p.screenshot({ path: path.join(D, 'proof.png') }); }
  await p.waitForTimeout(Math.max(0, 60000 - (Date.now() - t0))); console.log('AUTO after 60 s', JSON.stringify(await p.evaluate(() => PROOF.test.state()))); await p.close();
  p = await open('?seed=11&speed=4'); let seen = {}, clicks = 0, sunkShot = false;
  for (let i = 0; i < 450; i++) { const s = await p.evaluate(() => { var s = PROOF.test.state(); s.pt = document.getElementById('banner').textContent; return s; }); seen[s.phase] = (seen[s.phase] || 0) + 1; if (s.fork) seen[s.fork.bold] = 1, seen[s.fork.calm] = 1;
    if (s.phase === 'fork' && s.forks > clicks) { await p.mouse.click(938, 260); clicks = s.forks; }
    if (s.phase === 'sunk' && !sunkShot) { await p.waitForTimeout(300); await p.screenshot({ path: path.join(D, 'sunk.png') }); sunkShot = true; }
    await p.waitForTimeout(100); }
  console.log('KID (clicks the red card every fork)', JSON.stringify(await p.evaluate(() => PROOF.test.state())), 'seen', JSON.stringify(seen), 'clicks', clicks);
  console.log('errors', JSON.stringify(errs)); await b.close();
})();

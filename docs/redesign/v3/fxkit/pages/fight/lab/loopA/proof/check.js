/* Robot play of the proof with a real clock and real mouse clicks. From "/home/user/Ny mappe": NODE_PATH=/opt/node-tools/node_modules node docs/redesign/v3/fxkit/pages/fight/lab/loopA/proof/check.js
   Writes shots/min_0..5.png (one ordinary minute on Auto, a frame every 11 s), shots/swap_*.png, shots/boss_*.png, shots/loss.png and prints what it measured. */
const { chromium } = require('playwright'), path = require('path'), U = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/loopA/proof/index.html', OUT = path.join(__dirname, 'shots');
(async () => {
  const b = await chromium.launch(), errs = [];
  async function open(q) { const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); await p.goto(U + (q || '')); await p.waitForFunction(() => window.PROOF && PROOF.ready, null, { timeout: 20000 }); return p; }
  const st = p => p.evaluate(() => ({ t: +PROOF.F.t.toFixed(1), kills: PROOF.F.kills, beli: Math.round(PROOF.F.beli), mode: PROOF.F.mode, wave: PROOF.F.wave, crew: PROOF.F.mates.map(m => m.id).join(','), calls: PROOF.F.stats.calls, tapped: PROOF.F.stats.callsTapped, hp: Math.round(PROOF.F.hero.hp) }));
  /* 1. the ordinary minute, Auto, nobody touches anything */
  let p = await open('?seed=7'); const words = [];
  for (let i = 0; i < 6; i++) { await p.waitForTimeout(i === 0 ? 5000 : 11000); await p.screenshot({ path: path.join(OUT, 'min_' + i + '.png') }); words.push(await p.evaluate(() => document.querySelectorAll('#fx > *').length)); }
  console.log('MINUTE on Auto:', JSON.stringify(await st(p)), 'floating words on screen at the six frames:', words.join(' '));
  await p.close();
  /* 2. the line-up changes the fight: Tumbledown Fair, default crew for 45 game seconds, then click PIM onto the front slot and SORREL onto mid, 45 more */
  p = await open('?seed=7&island=1&speed=2&noboss'); await p.waitForTimeout(22500); const a = await st(p); await p.screenshot({ path: path.join(OUT, 'swap_before.png') });
  const bench = async name => { const els = await p.$$('.bench'); for (const e of els) if ((await e.textContent()).startsWith(name)) return e.click(); throw new Error('no bench ' + name); };
  await bench('PIM'); await p.click('#card0'); await bench('SORREL'); await p.click('#card1'); const mid = await st(p);
  await p.waitForTimeout(22500); const c = await st(p); await p.screenshot({ path: path.join(OUT, 'swap_after.png') });
  console.log('SWAP by mouse on the Fair: before', a.crew, 'kills', a.kills, 'beli', a.beli, '| after', c.crew, 'kills', c.kills - mid.kills, 'beli', c.beli - mid.beli, '(45 game seconds each)');
  await p.close();
  /* 3. the boss with Auto OFF: hold the call, click it inside the broadside wind-up */
  p = await open('?seed=7'); await p.click('#autoBtn'); await p.waitForTimeout(9000); await p.click('#bossBtn');
  let clicks = 0, shot = 0; const t0 = Date.now();
  while (Date.now() - t0 < 75000) {
    const s = await p.evaluate(() => ({ m: PROOF.F.mode, nuke: PROOF.F.boss ? PROOF.F.boss.nuke : 0, call: PROOF.F.call }));
    if (s.m !== 'boss' && Date.now() - t0 > 4000) break;
    if (s.nuke > 0 && s.call >= 1) { await p.waitForTimeout(250); await p.screenshot({ path: path.join(OUT, 'boss_windup.png') }); await p.click('#call'); clicks++; await p.waitForTimeout(350); await p.screenshot({ path: path.join(OUT, 'boss_call.png') }); }
    if (!shot && Date.now() - t0 > 6000) { shot = 1; await p.screenshot({ path: path.join(OUT, 'boss_start.png') }); }
    await p.waitForTimeout(100);
  }
  await p.waitForTimeout(600); await p.screenshot({ path: path.join(OUT, 'boss_end.png') });
  console.log('BOSS, Auto off, call clicked into the wind-up:', JSON.stringify(await st(p)), 'clicks', clicks, 'won', await p.evaluate(() => PROOF.F.bossWon), 'lost', await p.evaluate(() => PROOF.F.bossLost));
  await p.close();
  /* 4. a soft loss and its one honest next step: the Armada boss with three mates who cannot hold him */
  p = await open('?seed=7&island=2&crew=quill,oro,wren&speed=2'); await p.click('#bossBtn');
  try { await p.waitForFunction(() => document.getElementById('loss').style.display === 'block', null, { timeout: 60000 }); } catch (e) { console.log('no loss card'); }
  await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, 'loss.png') });
  const card = await p.evaluate(() => document.getElementById('loss').style.display === 'block' ? document.getElementById('lossDo').textContent : null);
  if (card) await p.click('#lossDo');
  console.log('LOSS card says:', card, '| line-up after the click:', (await st(p)).crew);
  await p.close(); console.log('errors', JSON.stringify(errs)); await b.close();
})();

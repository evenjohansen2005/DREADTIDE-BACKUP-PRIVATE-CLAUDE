/* Judge 3: does a line-up change show inside 75 real seconds? Loop A, Tumbledown Fair, no boss, same seed, real mouse clicks for the swap.
   From "/home/user/Ny mappe": node docs/redesign/v3/fxkit/pages/fight/lab/judge3/playA2.js */
const { chromium } = require('playwright'), path = require('path');
const U = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/loopA/proof/index.html?seed=23&island=1&noboss';
async function run(swap) {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto(U); await p.waitForFunction(() => window.PROOF && PROOF.ready);
  const probs = new Set();
  if (swap) {
    await p.waitForTimeout(3000);
    const pick = async (name, card) => { const els = await p.$$('.bench'); for (const e of els) if ((await e.textContent()).toUpperCase().startsWith(name)) { await e.click(); await p.click(card); return; } };
    await pick('PIM', '#card2'); await pick('SORREL', '#card1'); await pick('WREN', '#card0');
    await p.screenshot({ path: path.join(__dirname, 'shots', 'A_fair_swapped.png') });
  }
  const t0 = Date.now();
  while (Date.now() - t0 < 75000) { probs.add(await p.evaluate(() => document.getElementById('prob').textContent.slice(0, 40) + ' / ' + document.getElementById('ans').textContent)); await p.waitForTimeout(1000); }
  await p.screenshot({ path: path.join(__dirname, 'shots', 'A_fair_' + (swap ? 'answers' : 'default') + '.png') });
  console.log(swap ? 'ANSWERS' : 'DEFAULT', JSON.stringify(await p.evaluate(() => ({ crew: PROOF.F.mates.map(m => m.id).join(','), kills: PROOF.F.kills, beli: Math.round(PROOF.F.beli), hp: Math.round(PROOF.F.hero.hp) }))), [...probs].join(' || '));
  await b.close();
}
Promise.all([run(false), run(true)]);

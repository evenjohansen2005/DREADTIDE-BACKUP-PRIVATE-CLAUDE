// k logs e:'reward' after every wave; measure.js took k's "reward" frame at the wave-1 reward. This re-shoots the
// boss reward frame: fresh AUTO load at 1280x720, screenshot 0.7 s after the first 'reward' that follows 'boss_dead'.
// usage: node docs/reviews/fightcore-gen1/tools/kreward.js <framesDir>
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/k/index.html');
  const t0 = Date.now(); let at = null;
  while (Date.now() - t0 < 120000) {
    const r = await p.evaluate(() => { const C = window.CORE2; if (!C || !C.ready) return null; const lg = C.log(); const d = lg.findIndex(e => e.e === 'boss_dead'); if (d < 0) return null; const w = lg.slice(d).find(e => e.e === 'reward'); return w ? C.state().t : null; }).catch(() => null);
    if (r != null) { await new Promise(r => setTimeout(r, 700)); at = await p.evaluate('window.CORE2.state().t'); break; }
    await new Promise(r => setTimeout(r, 200));
  }
  const f = path.join(process.argv[2], 'k', 'm_reward_boss.png'); await p.screenshot({ path: f });
  const rawp = path.join(__dirname, '..', 'raw', 'k.json'); const raw = JSON.parse(fs.readFileSync(rawp));
  raw.pics.minute.reward = { at, f, note: 'reshot by kreward.js (separate load)' }; fs.writeFileSync(rawp, JSON.stringify(raw, null, 1));
  await b.close(); console.log('k reward frame at', at);
})();

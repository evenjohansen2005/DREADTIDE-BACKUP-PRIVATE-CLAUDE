/* dev screenshots: node docs/redesign/v3/fxkit/pages/fight/lab/core/glowing/shot.js [w h] [mode] -- frames at given toy times into strips/tmp/dev_*.png */
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const OUT = path.join(__dirname, 'strips', 'tmp'); fs.mkdirSync(OUT, { recursive: true });
const [w, h, mode] = [+(process.argv[2] || 844), +(process.argv[3] || 390), process.argv[4] || 'haul'];
const TIMES = (process.argv[5] || '3000,6000,9000,20000,45500,46500,48000,50000').split(',').map(Number);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/core/glowing/index.html?mode=' + mode);
  await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 }); await p.evaluate(() => { TOY.pause(true); TOY.test.mute(true); });
  let cur = 0; for (const t of TIMES) { await p.evaluate(m => TOY.advance(m), t - cur); cur = t; await p.screenshot({ path: path.join(OUT, `dev_${mode}_${t}.png`) });
    const s = await p.evaluate(() => { const s = TOY.state(); delete s.log; return s; }); console.log(t, JSON.stringify({ k: s.kills, el: s.elites, pile: s.pile, hauls: s.hauls, rev: s.reveals, words: s.words, min: s.minText, drops: s.drops })); }
  console.log('errors', errs); await b.close();
})();

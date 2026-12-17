/* Brief 036 gate: page errors and fps for each direction at 844 x 390 and 1600 x 900, live (not paused), plus how long each
   direction takes to build its layers. Run from the repo root: node docs/redesign/v3/fxkit/pages/fight/lab/art/deckart/check.js
   fps = requestAnimationFrame frames counted by the toy over 6 s of real time, after the sprite warm-up has finished + 2.5 s. Headless Chromium on this container. */
const { chromium } = require('playwright');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(), out = [];
  for (const [w, h] of [[844, 390], [1600, 900]]) for (let d = 1; d <= 4; d++) {
    const errs = [], p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    await p.goto(`http://127.0.0.1:8765/fxkit/pages/fight/lab/art/deckart/index.html?d=${d}`);
    await p.waitForFunction(() => window.TOY && TOY.ready && TOY.state().warm, null, { timeout: 60000 }); await sleep(2500);
    const f0 = (await p.evaluate(() => TOY.state().frames)), t0 = Date.now(); await sleep(6000);
    const f1 = (await p.evaluate(() => TOY.state().frames)), fps = Math.round((f1 - f0) / ((Date.now() - t0) / 1000));
    const build = await p.evaluate(() => { const t = performance.now(); DECKART.build({ W: 312, H: 144, HZ: 72, RAILY: 96, GY: 112, x0: 21, y0: 15, HX: 94, FX: 152 }); return Math.round(performance.now() - t); });
    const s = await p.evaluate(() => TOY.state());
    out.push({ size: `${w}x${h}`, dir: d, fps, kills: s.kills, buildMs: build, errors: errs.length, err: errs.slice(0, 2) }); await p.close();
  }
  console.table(out); await b.close();
})();

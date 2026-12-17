/* Brief 037 check. Run from the repo root: node docs/redesign/v3/fxkit/pages/fight/lab/art/seaking/check.js [king]
   For 844 x 390 and 1600 x 900: one whole live cycle (deck fight, darkening, pull-back, rise, fight, death, zoom back) at real speed;
   fps in 2 s windows (rAF frames / seconds), page errors, engine errors, a real click on each switch tab. */
const { chromium } = require('playwright');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/art/seaking/index.html?k=' + (process.argv[2] || 'leviathan');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const [w, h] of [[844, 390], [1600, 900]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => errs.push(w + ': ' + e)); p.on('console', m => { if (m.type() === 'error') errs.push(w + ' console: ' + m.text()); });
    const t0 = Date.now(); await p.goto(URL); await p.waitForFunction(() => window.SK && SK.ready, null, { timeout: 120000 }); const boot = Date.now() - t0;
    const end = (await p.evaluate(() => SK.times())).end; await p.evaluate(() => SK.seek(0));
    const fps = []; let s0 = await p.evaluate(() => SK.state()), tA = Date.now();
    while (true) { await sleep(2000); const s = await p.evaluate(() => SK.state()), now = Date.now(); fps.push({ at: s0.t, fps: Math.round((s.frames - s0.frames) / ((now - tA) / 1000)) }); if (s.cycle > 0 || s.t < s0.t) break; s0 = s; tA = now; }
    const tabs = await p.evaluate(() => SK.tabs()); const taps = [];
    for (const tb of tabs) { await p.mouse.click(tb.x, tb.y); await sleep(200); const s = await p.evaluate(() => SK.state()); taps.push(tb.id + '->' + s.king + ' (' + s.lastTap + ', ' + Math.round(tb.size) + ' css px)'); }
    const min = Math.min(...fps.map(f => f.fps)), worst = fps.filter(f => f.fps === min).map(f => f.at);
    console.log(JSON.stringify({ viewport: w + 'x' + h, bootMs: boot, cycleMs: end, fpsMin: min, fpsMinAtCycleMs: worst, fps: fps.map(f => f.fps), taps, engineErrors: await p.evaluate(() => SK.errors()) }));
    await p.close();
  }
  console.log('PAGE ERRORS', errs.length, errs.slice(0, 5));
  await b.close();
})();

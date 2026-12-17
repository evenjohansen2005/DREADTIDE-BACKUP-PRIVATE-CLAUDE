// run-cast3.js (brief 080, lane F): loads cast3-demo.html at 1280x720, counts errors, measures the six figures,
// writes c3-lineup.png (lane E's three + the three sea-2 types in idle at game size, 1280 wide) and c3-strip-harpoon/-net/-drum.png
// (16 CONTINUOUS frames, 50 ms apart, idle -> the whole tell -> attack, each frame a 640x360 crop, tiled 4x4). Numbers print to the console
// (nothing else is written).
// Run from /home/user/Ny mappe with the preview server on 8765:  node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-cast3.js
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = __dirname, URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/cast3-demo.html';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const err = { page: [], console: [], request: [] };
  p.on('pageerror', e => err.page.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') err.console.push(m.text()); });
  p.on('requestfailed', r => err.request.push(r.url() + ' ' + (r.failure() || {}).errorText));
  p.on('response', r => { if (r.status() >= 400) err.request.push(r.status() + ' ' + r.url()); });
  await p.goto(URL);
  await p.waitForFunction(() => window.DEMO && DEMO.ready, null, { timeout: 20000 });
  await p.waitForTimeout(6000);   // a whole loop live (errors in the loop would show)
  for (const k of ['4', '5', '6']) { await p.keyboard.press(k); await p.waitForTimeout(700); }
  const info = await p.evaluate(() => ({ demoErr: DEMO.err, people: PEOPLE.errors.slice(), sizes: DEMO.measure(), cast3: EXT.cast3.map(e => ({ key: e.key, name: e.name, behave: e.behave })),
    inRig: EXT.cast3.recipes.map(r => r.id + ':' + !!RIG.FOE[r.id]) }));
  // the drum ring's alpha never goes over 0.4: sample the helper's drawing at every 10 ms of a beat on a blank canvas
  info.ringMaxAlpha = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 400; c.height = 300; const g = c.getContext('2d'); let mx = 0;
    for (let t = 0; t < 600; t += 10) { g.clearRect(0, 0, 400, 300); EXT.cast3.fx.drumRing(g, 200, 250, t, -1); const d = g.getImageData(0, 0, 400, 300).data; for (let i = 3; i < d.length; i += 4) mx = Math.max(mx, d[i]); }
    for (let r = 0.05; r < 1; r += 0.05) { g.clearRect(0, 0, 400, 300); EXT.cast3.fx.drumRing(g, 200, 250, 0, -1, r); const d = g.getImageData(0, 0, 400, 300).data; for (let i = 3; i < d.length; i += 4) mx = Math.max(mx, d[i]); }
    return +(mx / 255).toFixed(3); });
  await p.evaluate(() => DEMO.lineup(1500));   // all six in idle at the same moment (walk 0-900, idle 900-2300)
  await p.screenshot({ path: path.join(DIR, 'c3-lineup.png'), clip: { x: 0, y: 0, width: 1280, height: 720 } });
  info.strips = {};
  for (const [id, nm] of [['c3_harpoon', 'harpoon'], ['c3_net', 'net'], ['c3_drum', 'drum']]) {
    const s = await p.evaluate(id => DEMO.strip(id), id);
    fs.writeFileSync(path.join(DIR, 'c3-strip-' + nm + '.png'), Buffer.from(s.url.split(',')[1], 'base64'));
    info.strips[nm] = s.frames.join(' | ');
  }
  await p.evaluate(() => DEMO.live()); await p.waitForTimeout(1500);
  const out = { when: new Date().toISOString(), errors: { page: err.page, console: err.console, request: err.request, demo: info.demoErr, people: info.people }, sizes: info.sizes, ringMaxAlpha: info.ringMaxAlpha, cast3: info.cast3, inRig: info.inRig, strips: info.strips };
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();

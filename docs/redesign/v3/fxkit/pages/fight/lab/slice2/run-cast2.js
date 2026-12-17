// run-cast2.js (brief 080, lane E): loads cast2-demo.html at 1280x720, counts errors, measures the six figures,
// writes c-lineup.png (all six at game size, 1280 wide) and c-strip-shield/-runner/-bomber.png (16 frames, 50 ms apart, idle -> tell -> attack,
// each frame a 640x360 crop, tiled 4x4). Numbers print to the console.
// Run from /home/user/Ny mappe with the preview server on 8765:  node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-cast2.js
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = __dirname, URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/cast2-demo.html';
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
  await p.waitForTimeout(3000);   // let it animate live for a while (errors in the loop would show)
  const info = await p.evaluate(() => ({ demoErr: DEMO.err, people: PEOPLE.errors.slice(), sizes: DEMO.measure(), cast2: EXT.cast2.map(e => ({ key: e.key, name: e.name, h: e.h, behave: e.behave })),
    inRig: EXT.cast2.map(e => !!RIG.FOE[e.key]) }));
  await p.evaluate(() => DEMO.lineup(300));   // all six in idle at the same moment
  await p.screenshot({ path: path.join(DIR, 'c-lineup.png'), clip: { x: 0, y: 0, width: 1280, height: 720 } });
  for (const [id, nm] of [['c2_shield', 'shield'], ['c2_runner', 'runner'], ['c2_bomber', 'bomber']]) {
    const url = await p.evaluate(id => DEMO.strip(id), id);
    fs.writeFileSync(path.join(DIR, 'c-strip-' + nm + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  }
  await p.evaluate(() => DEMO.live()); await p.waitForTimeout(1500);
  const out = { when: new Date().toISOString(), errors: { page: err.page, console: err.console, request: err.request, demo: info.demoErr, people: info.people }, sizes: info.sizes, cast2: info.cast2, inRig: info.inRig };
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();

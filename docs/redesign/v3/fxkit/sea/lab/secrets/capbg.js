// node capbg.js [cam ...] : REAL screenshots of the built page (out/index.html), the stage only, exactly 1280x720, used as backgrounds for the secret sheets.
// bg/c<camY>.png ; camY = world y of the camera (screen y = world y - camY + 232). No arguments: the ten cameras the sheets use (a hook at rest in the middle of each zone).
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const DEF = [0, 670, 1210, 1750, 2490, 3330, 4410, 5170, 5750, 6400];
(async () => { const cams = process.argv.length > 2 ? process.argv.slice(2).map(Number) : DEF; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e.message)));
  await p.route('**/out/secrets.js*', r => r.fulfill({ contentType: 'application/javascript', body: '' }));      /* the page now draws the secrets itself: keep them out of the backgrounds */
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY', null, { timeout: 20000 }); await p.click('#start').catch(() => {}); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => { const r = document.getElementById('world').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; }); console.log('world', JSON.stringify(r));
  for (const c of cams) { if (c > 0) await p.evaluate(v => { SEA.cam.ty = v; SEA.cam.y = v; SEA.S.state = 'x'; }, c); await p.waitForTimeout(900); await p.screenshot({ path: 'bg/c' + c + '.png', clip: r }); }
  console.log(JSON.stringify(cams), JSON.stringify(errs.slice(0, 3))); await b.close(); })();

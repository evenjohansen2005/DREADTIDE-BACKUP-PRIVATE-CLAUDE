// node qa/shotx.js out.png "js to run in page" [waitMs] [x,y,w,h] [zoom] : one picture of a state, optionally a part of it enlarged
const { chromium } = require('playwright');
(async () => { const [, , out, js, wait, clip, zoom] = process.argv; const z = +(zoom || 1), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: z }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(300);
  if (js) await p.evaluate(js); if (wait && isNaN(+wait)) { await p.waitForFunction(wait, null, { timeout: 60000 }); await p.waitForTimeout(450); } else await p.waitForTimeout(+(wait || 600)); const c = clip ? clip.split(',').map(Number) : null;
  await p.screenshot({ path: out, clip: c ? { x: c[0], y: c[1], width: c[2], height: c[3] } : undefined }); if (errs.length) console.log(errs); await b.close(); })();

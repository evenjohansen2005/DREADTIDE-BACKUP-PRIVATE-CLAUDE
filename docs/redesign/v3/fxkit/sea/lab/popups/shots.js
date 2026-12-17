// node lab/popups/shots.js <prefix> [state json] : stills of every pop-up of the built page (out/). Run from the sea folder.
const { chromium } = require('playwright');
(async () => {
  const pre = process.argv[2] || 'now', st = JSON.parse(process.argv[3] || '{"wallet":3000000,"pearls":40}');
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForFunction(() => window.SEA_READY); await p.waitForTimeout(600);
  await p.mouse.click(640, 300); await p.waitForTimeout(500);
  await p.evaluate(st => { Object.assign(SEA.S, st); SEA.K.mute && SEA.K.mute(true); }, st);
  await p.screenshot({ path: 'lab/popups/' + pre + '_main.png' });
  for (const w of (process.argv[4] || 'rod,pearl,bait,sky,auto').split(',')) {
    if (w === 'pearl') { const r = await p.evaluate(() => { const e = document.getElementById('pearl').getBoundingClientRect(); return [e.left + e.width / 2, e.top + e.height / 2]; }); await p.mouse.click(r[0], r[1]); }
    else await p.evaluate(w => SEA.open(w), w);
    await p.waitForTimeout(900); await p.screenshot({ path: 'lab/popups/' + pre + '_' + w + '.png' });
    await p.evaluate(() => SEA.close()); await p.waitForTimeout(200);
  }
  console.log('errs', JSON.stringify(errs)); await b.close();
})();

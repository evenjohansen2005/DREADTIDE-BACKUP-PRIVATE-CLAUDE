// grabb04.js: bake the MYTHICAL picture for the break: f3's b04 copy (?nocnt: no counter) at its hold, saved at art size (320x180) into f3/art/
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/army/f3/m/b04/index.html?nocnt=1'); await p.waitForFunction(() => window.PIECEAPI && PIECEAPI.ready(), null, { timeout: 60000 });
  for (const t of [7600, 7900, 8200, 8350]) { await p.evaluate(x => PIECEAPI.seek(x), t); await p.screenshot({ path: path.join(__dirname, '..', 'tmp', 'b04-' + t + '.png') }); }
  await b.close(); })();

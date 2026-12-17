// node film.js <outdir> <durMs> [query] [dsf=2]: films the staged cast (index.html -> sea/index.html + stage.js) frame by frame on the virtual clock, 30 fps.
// Frames: <outdir>/f0000.png ... at 1280x720 * dsf. Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const out = process.argv[2], dur = +(process.argv[3] || 13000), query = process.argv[4] || '', dsf = +(process.argv[5] || 2);
  fs.mkdirSync(out, { recursive: true }); for (const f of fs.readdirSync(out)) if (/^f\d+\.png$/.test(f)) fs.unlinkSync(path.join(out, f));
  const b = await chromium.launch(); const p = await b.newPage({ viewport: /v=1/.test(query) ? { width: 540, height: 960 } : { width: 1280, height: 720 }, deviceScaleFactor: dsf });
  p.on('pageerror', e => console.log('PAGEERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 200)); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/trailer/fishing2/sea/index.html?full=1' + (query ? '&' + query : ''));
  await p.waitForFunction('window.STAGE && STAGE.ready', null, { timeout: 60000, polling: 100 });
  await p.evaluate(() => document.fonts.ready);
  const n = Math.round(dur / (1000 / 30));
  for (let i = 0; i < n; i++) {
    await p.evaluate(() => STAGE.adv(1000 / 30));
    await p.screenshot({ path: path.join(out, 'f' + String(i).padStart(4, '0') + '.png') });
  }
  console.log((await p.evaluate(() => STAGE.log)).join('\n'));
  await b.close();
})();

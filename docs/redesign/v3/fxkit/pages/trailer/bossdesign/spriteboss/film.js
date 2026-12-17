// film.js: films spriteboss/test.html frame by frame (deterministic clock) -> <out>/f%04d.png. Usage: node film.js <outdir> [fps]
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const out = process.argv[2], fps = +(process.argv[3] || 30); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('http://127.0.0.1:8765/fxkit/pages/trailer/bossdesign/spriteboss/test.html?t=0', { waitUntil: 'load' });
  await pg.waitForFunction(() => window.TEST && TEST.ready, null, { timeout: 60000 });
  const end = await pg.evaluate(() => TEST.end());
  const n = Math.ceil(end / (1000 / fps));
  for (let f = 0; f < n; f++) {
    const d = await pg.evaluate(t => { TEST.render(t); return document.getElementById('c').toDataURL(); }, f * 1000 / fps);
    fs.writeFileSync(out + '/f' + String(f).padStart(4, '0') + '.png', Buffer.from(d.split(',')[1], 'base64'));
  }
  const info = await pg.evaluate(() => ({ seq: TEST.seq(), contacts: TEST.contacts() }));
  fs.writeFileSync(out + '/info.json', JSON.stringify({ frames: n, end, errs, ...info }, null, 1));
  console.log('frames', n, 'errors', errs.length, errs.slice(0, 3));
  await b.close();
})();

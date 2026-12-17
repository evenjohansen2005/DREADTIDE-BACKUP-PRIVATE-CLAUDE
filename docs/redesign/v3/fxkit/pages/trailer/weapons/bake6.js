const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'art', 'm6'); fs.mkdirSync(OUT, { recursive: true });
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/trailer/weapons/bake_m6.html'); await p.waitForTimeout(800);
  const r = await p.evaluate(() => window.BAKE6()); for (const id in r) fs.writeFileSync(path.join(OUT, id + '.png'), Buffer.from(r[id].split(',')[1], 'base64'));
  console.log(Object.keys(r), errs); await b.close(); })();

/* node art.js : writes ../pics/fruit-*.png, face-*.png, bust-*.png (art pixels, 1:1) from art.html */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/skills/lab/art.html'); await p.waitForFunction(() => window.DONE, null, { timeout: 60000 });
  const o = await p.evaluate(() => OUT); for (const k in o) { if (!/^data:/.test(o[k])) { console.log(k, o[k]); continue; } fs.writeFileSync(path.join(__dirname, '../pics', k + '.png'), Buffer.from(o[k].split(',')[1], 'base64')); }
  console.log(Object.keys(o).join(' '), errs); await b.close(); })();

// node shoot.js [name ...]  : saves every proof sheet as <name>.png in this folder (exact canvas pixels)
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs'), path = require('path');
const ALL = ['styles', 'hero', 'outfits', 'rarity', 'foes', 'anim_attack', 'closeup', 'boss', 'turn', 'bodies', 'verify'];
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e)));
  for (const n of (process.argv.length > 2 ? process.argv.slice(2) : ALL)) { await p.goto('http://127.0.0.1:8765/fxkit/pages/shared/lab/threed/sheets.html?s=' + n); await p.waitForFunction(() => /^(ok|ERR)/.test(document.title), null, { timeout: 120000 });
    const t = await p.title(); const d = await p.evaluate(() => document.getElementById('c').toDataURL('image/png')); fs.writeFileSync(path.join(__dirname, n + '.png'), Buffer.from(d.split(',')[1], 'base64')); console.log(n, t, JSON.stringify(await p.evaluate(() => window.RESULT || ''))); }
  console.log('errors', JSON.stringify(errs)); await b.close(); })();

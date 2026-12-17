// node bake.js : bakes m4 weapons into art/m4/<id>.png (1 px per art px, tip up)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'art', 'm4'); fs.mkdirSync(OUT, { recursive: true });
const ST = JSON.parse(fs.readFileSync(path.join(__dirname, 'bake_states.json'), 'utf8'));
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/trailer/weapons/bake_m4.html'); await p.waitForFunction(() => window.BAKE && window.M4ART);
  const r = await p.evaluate(st => window.BAKE({ st }), ST); const meta = {};
  for (const id in r) { fs.writeFileSync(path.join(OUT, id + '.png'), Buffer.from(r[id].url.split(',')[1], 'base64')); meta[id] = { w: r[id].w, h: r[id].h }; }
  fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(meta, null, 1)); console.log(Object.keys(r).length, 'baked; errors', errs); await b.close(); })();

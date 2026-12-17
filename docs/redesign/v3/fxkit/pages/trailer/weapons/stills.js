// node stills.js <v|h> <outdir> t1 t2 ... : full-size stills
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const [mode, out, ...ts] = process.argv.slice(2); const H = mode === 'h'; fs.mkdirSync(out, { recursive: true });
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.goto('http://127.0.0.1:8765/fxkit/pages/trailer/weapons/index.html?t=0' + (H ? '&h=1' : '')); await p.waitForFunction(() => window.REEL && REEL.ready);
  for (const t of ts) { const d = await p.evaluate(T => { REEL.seek(T); return document.getElementById('c').toDataURL(); }, +t); fs.writeFileSync(path.join(out, mode + '_' + t + '.png'), Buffer.from(d.split(',')[1], 'base64')); } await b.close(); })();

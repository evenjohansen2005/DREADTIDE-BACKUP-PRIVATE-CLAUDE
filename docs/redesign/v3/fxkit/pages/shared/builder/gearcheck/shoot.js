// node docs/redesign/v3/fxkit/pages/shared/builder/gearcheck/shoot.js [out.png]  (from /home/user/Ny mappe; server 8765)
const { chromium } = require('playwright');
(async () => { const out = process.argv[2] || '/tmp/claude-0/s/856526756403/scratchpad/gearcheck.png'; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1800, height: 1000 } }); const errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/shared/builder/gearcheck/index.html'); await p.waitForFunction(() => window.DONE, null, { timeout: 90000 });
  await p.waitForTimeout(400); const r = await p.evaluate(() => window.GEARCHECK); await (await p.$('#c')).screenshot({ path: out });
  const flag = r.filter(x => x.face < 85 || x.edge < -8 || x.size > 60);
  console.log('items', r.length, 'errors', errs.length, errs.slice(0, 3)); console.log('FLAGGED', flag.length); const srt = (k, d) => r.slice().sort((a, b) => d * (a[k] - b[k])).slice(0, 5).map(x => x.id + ' ' + x[k]).join(', '); console.log('lowest face:', srt('face', 1)); console.log('lowest contrast:', srt('edge', 1)); console.log('biggest:', srt('size', -1)); flag.forEach(x => console.log(' ', x.slot, x.r, x.id, 'face', x.face, 'contrast', x.edge, 'size', x.size));
  await b.close(); })();

// node still.js <v> <rarity> <grade> <ms,ms,...> <out.png> : full-size frames at those times, stacked 2 per row at 0.5 scale
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs'); const { execFileSync } = require('child_process'); const path = require('path');
const [v, r, g, ts, out] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://127.0.0.1:8765/fxkit/pages/fight/lab/temper-opus/temper.html?film&noauto&v=${v}&rarity=${r}&grade=${g}`); await p.waitForFunction('window.TEMPER && window.TEMPER.ready');
  await p.evaluate(o => TEMPER.play(o), { v: +v, rarity: +r, grade: +g }); const dir = out + '.d'; fs.mkdirSync(dir, { recursive: true });
  for (const t of ts.split(',')) { const u = await p.evaluate(t => { TEMPER.seek(t); return document.getElementById('view').toDataURL(); }, +t); fs.writeFileSync(path.join(dir, `f-${String(t).padStart(6, '0')}ms.png`), Buffer.from(u.split(',')[1], 'base64')); }
  execFileSync('python3', [path.join(__dirname, 'sheet.py'), dir, out, '2', '0.5', `v${v} r${r} g${g}`]); fs.rmSync(dir, { recursive: true }); console.log('errors', errs); await b.close(); })();

// node shot.js <v> <rarity> <grade> <ms,ms,...> [outdir] : single frames (png) at the given times, for a close look
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs'); const path = require('path');
(async () => { const [v, rar, gr, ts, out] = process.argv.slice(2); const dir = out || '/tmp/claude-0/s/856526756403/scratchpad/shots'; fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/temper-fable/temper.html?noauto&film'); await p.waitForFunction('window.TEMPER && window.TEMPER.ready');
  const m = await p.evaluate(o => TEMPER.play(o), { v: +v, rarity: +rar, grade: +gr, seed: 7, clean: true }); console.log(JSON.stringify(m));
  for (const t of ts.split(',')) { const u = await p.evaluate(t => { TEMPER.seek(t); return document.getElementById('view').toDataURL('image/png'); }, +t); const f = path.join(dir, `v${v}-r${rar}-g${gr}-${t}.png`); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); console.log(f); }
  await b.close(); })();

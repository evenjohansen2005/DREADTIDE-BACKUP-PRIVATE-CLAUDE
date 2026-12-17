// node stills.js <skill> <out.png> <t1,t2,...>  : a quick look sheet of chosen frames at art size x1 (360x640 each), times printed
const { chromium } = require('playwright'); const fs = require('fs'); const { execFileSync } = require('child_process'); const path = require('path');
(async () => { const [skill, out, ts] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 400 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://127.0.0.1:8765/fxkit/pages/trailer/skill-c/index.html?skill=${skill}&v=1&film=1`); await p.waitForFunction(() => window.SHOT && SHOT.ready, null, { timeout: 120000 });
  const dir = fs.mkdtempSync('/tmp/claude-0/s/856526756403/scratchpad/st-'); const marks = [];
  for (const t of ts.split(',').map(Number)) { const url = await p.evaluate(t => SHOT.png(t), t); const f = path.join(dir, t + '.png'); fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); marks.push([f, t]); }
  await b.close(); fs.writeFileSync(path.join(dir, 'l.json'), JSON.stringify(marks)); execFileSync('python3', [path.join(__dirname, 'sheet.py'), path.join(dir, 'l.json'), out]); console.log(JSON.stringify({ errs }));
})();

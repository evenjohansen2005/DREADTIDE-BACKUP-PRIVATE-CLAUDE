// node quick.js <page.html> <out.png> [--v] [step ms] : a sheet of frames every <step> ms (fast check, no film)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
(async () => {
  const a = process.argv.slice(2), V = a.includes('--v'), step = +(a.find(x => /^\d+$/.test(x)) || 250);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 400 } }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/trailer/' + path.basename(__dirname) + '/' + a[0] + '?film=1' + (V ? '&v=1' : '')); await p.waitForFunction(() => window.SKB && SKB.ready, null, { timeout: 120000 });
  const { dur, err } = await p.evaluate(() => ({ dur: SKB.dur, err: SKB.err })); if (err) errs.push(err);
  const tmp = '/tmp/claude-0/s/856526756403/scratchpad/q-' + path.basename(a[1], '.png'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true }); const marks = [];
  for (let t = 0; t < dur; t += step) { const url = await p.evaluate(t => SKB.png(t), t); const f = path.join(tmp, String(marks.length).padStart(3, '0') + '.png'); fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); marks.push([f, t]); }
  await b.close(); fs.writeFileSync(path.join(tmp, 'list.json'), JSON.stringify(marks)); execFileSync('python3', [path.join(__dirname, 'sheet.py'), path.join(tmp, 'list.json'), a[1], V ? '1' : '0']);
  console.log(JSON.stringify({ n: marks.length, errors: errs.slice(0, 5) }));
})();

// node sheet.js [v|h] [stepMs] : renders a frame every stepMs (default 250) into <scratch>/sheet_<mode>/ and builds watch_<mode>.png here
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), cp = require('child_process');
const mode = process.argv[2] || 'v', step = +(process.argv[3] || 250), H = mode === 'h';
const dir = path.join(process.env.SHEET_TMP || '/tmp', 'reel_sheet_' + mode); fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, f));
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: H ? { width: 1280, height: 720 } : { width: 1080, height: 1920 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/trailer/weapons/index.html?t=0' + (H ? '&h=1' : '')); await p.waitForFunction(() => window.REEL && REEL.ready);
  const END = await p.evaluate(() => REEL.END); const times = []; for (let t = 0; t <= END; t += step) times.push(t);
  for (const t of times) { const d = await p.evaluate(T => { REEL.seek(T); return document.getElementById('c').toDataURL(); }, t); fs.writeFileSync(path.join(dir, 't' + String(t).padStart(6, '0') + '.png'), Buffer.from(d.split(',')[1], 'base64')); }
  console.log('frames', times.length, 'END', END, 'errors', errs); await b.close();
  cp.execFileSync('python3', [path.join(__dirname, 'sheet.py'), dir, path.join(__dirname, 'watch_' + mode + '.png'), H ? '8' : '12'], { stdio: 'inherit' }); })();

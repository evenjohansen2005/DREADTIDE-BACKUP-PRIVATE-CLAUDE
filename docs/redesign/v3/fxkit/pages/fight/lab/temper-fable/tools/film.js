// node film.js <v> <rarity> <grade> [name] : films temper.html exactly at 30 fps through TEMPER.seek (frames piped to ffmpeg, h264 yuv420p crf 14, 1280x720, no scaling)
// and writes ../films/<name>.mp4 + ../sheets/<name>.png (one frame every 250 ms, labelled). `node film.js sheet <v> <rarity> <grade>` makes only the sheet (fast pass).
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs'); const path = require('path'); const { spawn, execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/temper-fable/temper.html?noauto&film';
const RN = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical', 'calamity'], GN = 'FEDCBAS';
(async () => { let a = process.argv.slice(2), sheetOnly = false; if (a[0] === 'sheet') { sheetOnly = true; a = a.slice(1); } const v = +a[0], rar = +a[1], gr = +a[2], name = a[3] || `v${v}-${RN[rar]}-${GN[gr]}`;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push('page ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); }); p.on('requestfailed', r => errs.push('request ' + r.url()));
  await p.goto(URL); await p.waitForFunction('window.TEMPER && window.TEMPER.ready', null, { timeout: 30000 });
  const m = await p.evaluate(o => { const r = TEMPER.play(o); TEMPER.seek(0); return r; }, { v, rarity: rar, grade: gr, seed: 7, clean: true });
  const tmp = path.join(process.env.TMPD || '/tmp/claude-0/s/856526756403/scratchpad', 'sheet-' + name); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
  const shot = async t => Buffer.from((await p.evaluate(t => { TEMPER.seek(t); return document.getElementById('view').toDataURL('image/png'); }, t)).split(',')[1], 'base64');
  if (!sheetOnly) { const out = path.join(ROOT, 'films', name + '.mp4'); const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'png', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    let i = 0; for (; i * 1000 / 30 <= m.dur; i++) { const buf = await shot(i * 1000 / 30); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 7 === 0 || i % 15 === 0) { if (Math.abs((i * 1000 / 30) % 250) < 1) fs.writeFileSync(path.join(tmp, 'f-' + String(Math.round(i * 1000 / 30)).padStart(6, '0') + 'ms.png'), buf); } }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log(name, 'frames', i, 'seconds', (i / 30).toFixed(2));
    for (let t = 0; t <= m.dur; t += 250) { const f = path.join(tmp, 'f-' + String(t).padStart(6, '0') + 'ms.png'); if (!fs.existsSync(f)) fs.writeFileSync(f, await shot(t)); } }
  else for (let t = 0; t <= m.dur; t += 250) fs.writeFileSync(path.join(tmp, 'f-' + String(t).padStart(6, '0') + 'ms.png'), await shot(t));
  const sheet = path.join(sheetOnly ? tmp + '.png' : path.join(ROOT, 'sheets', name + '.png'));
  console.log(execFileSync('python3', [path.join(__dirname, 'sheet.py'), tmp, sheet, '6', '0.25', name + '  (' + (m.dur / 1000).toFixed(1) + ' s)  marks ' + JSON.stringify(m.marks)]).toString().trim());
  fs.rmSync(tmp, { recursive: true, force: true }); console.log('errors', errs.length, errs.slice(0, 4).join(' | ')); await b.close(); })();

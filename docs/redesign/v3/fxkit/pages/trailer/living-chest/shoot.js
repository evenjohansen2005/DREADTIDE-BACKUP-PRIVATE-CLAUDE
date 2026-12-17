// node shoot.js <outdir> <breath|hole> [stills|film] [9x16|16x9] [t1,t2,...]
//   stills: a frame every 250 ms (s-<clip>-<ms>.png) or only the listed times;  film: 30 fps frames <outdir>/f-<clip>/f0000.png ... for ffmpeg
// Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1
const { chromium } = require('playwright');
const fs = require('fs');
const out = process.argv[2] || '.', clip = process.argv[3] || 'breath', mode = process.argv[4] || 'stills', fmt = process.argv[5] || '9x16', only = process.argv[6] ? process.argv[6].split(',').map(Number) : null;
const URL = `http://127.0.0.1:8765/fxkit/pages/trailer/living-chest/index.html?clip=${clip}&t=0${fmt === '9x16' ? '&v=1' : ''}`;
(async () => {
  const b = await chromium.launch(); fs.mkdirSync(out, { recursive: true });
  const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(URL); await pg.waitForFunction(() => window.READY, null, { timeout: 180000 });
  const LEN = await pg.evaluate(() => LIV.LEN);
  const grab = async (t, file) => { const d = await pg.evaluate(t => { LIV.draw(t); return document.getElementById('c').toDataURL('image/png'); }, t); fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64')); };
  if (mode === 'stills') { const ts = only || Array.from({ length: Math.floor(LEN / 250) + 1 }, (_, i) => i * 250); for (const t of ts) await grab(t, `${out}/s-${clip}-${String(t).padStart(4, '0')}.png`); }
  else { const dir = `${out}/f-${clip}-${fmt}`; fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) fs.unlinkSync(`${dir}/${f}`); const n = Math.round(LEN / 1000 * 30); for (let i = 0; i < n; i++) await grab(i * 1000 / 30, `${dir}/f${String(i).padStart(4, '0')}.png`); }
  if (errs.length) console.log('ERRORS', errs.slice(0, 5));
  await b.close();
})();

// node shoot.js <outdir> [stills|film] [t1,t2,...]
//   stills: the listed times (default every 250 ms) as s-<ms>.png;  film: 30 fps frames <outdir>/f/f0000.png ... for ffmpeg
// Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1
const { chromium } = require('playwright');
const fs = require('fs');
const out = process.argv[2] || '.', mode = process.argv[3] || 'stills', only = process.argv[4] ? process.argv[4].split(',').map(Number) : null;
const URL = 'http://127.0.0.1:8765/fxkit/pages/trailer/fb2/index.html?v=1&t=0';
(async () => {
  const b = await chromium.launch(); fs.mkdirSync(out, { recursive: true });
  const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const t0 = Date.now(); await pg.goto(URL); await pg.waitForFunction(() => window.READY, null, { timeout: 180000 }).catch(e => console.log('NOT READY', errs));
  console.log('ready in', Date.now() - t0, 'ms; bake', await pg.evaluate(() => ATOLL.bakeMs), 'ms');
  const LEN = await pg.evaluate(() => ATOLL.LEN);
  const grab = async (t, file) => { const d = await pg.evaluate(t => { ATOLL.draw(t); return document.getElementById('c').toDataURL('image/png'); }, t); fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64')); };
  if (mode === 'stills') { const ts = only || Array.from({ length: Math.floor(LEN / 250) + 1 }, (_, i) => i * 250); for (const t of ts) await grab(t, `${out}/s-${String(t).padStart(4, '0')}.png`); }
  else { const dir = `${out}/f`; fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) fs.unlinkSync(`${dir}/${f}`); const n = Math.round(LEN / 1000 * 30); for (let i = 0; i < n; i++) await grab(i * 1000 / 30, `${dir}/f${String(i).padStart(4, '0')}.png`); }
  if (errs.length) console.log('ERRORS', errs.slice(0, 5));
  await b.close();
})();

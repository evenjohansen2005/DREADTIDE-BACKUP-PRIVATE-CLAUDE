// node shoot.js <outdir> <boss> <clip> <16x9|9x16> [film|stills] [t1,t2,...]
//   film:   30 fps frames in <outdir>/f-<boss>-<clip>-<tag>/f0000.png ... for ffmpeg
//   stills: only the listed times (s-<boss>-<clip>-<tag>-<ms>.png)
// Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1
const { chromium } = require('playwright'); const fs = require('fs');
const [out, boss, clip, tag, mode = 'film', only] = process.argv.slice(2);
const URL = `http://127.0.0.1:8765/fxkit/pages/trailer/deckboss-1/index.html?boss=${boss}&clip=${clip}&t=0` + (tag === '9x16' ? '&v=1' : '');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(URL); await pg.waitForFunction(() => window.READY, null, { timeout: 120000 });
  const LEN = await pg.evaluate(() => DB.LEN);
  const grab = async (t, file) => { const d = await pg.evaluate(t => { DB.draw(t); return document.getElementById('c').toDataURL('image/png'); }, t); fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64')); };
  fs.mkdirSync(out, { recursive: true });
  if (mode === 'stills') { for (const t of only.split(',').map(Number)) await grab(t, `${out}/s-${boss}-${clip}-${tag}-${String(t).padStart(4, '0')}.png`); }
  else { const dir = `${out}/f-${boss}-${clip}-${tag}`; fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) fs.unlinkSync(`${dir}/${f}`); const n = Math.round(LEN / 1000 * 30); for (let i = 0; i < n; i++) await grab(i * 1000 / 30, `${dir}/f${String(i).padStart(4, '0')}.png`); console.log(dir, n, 'frames'); }
  if (errs.length) console.log('ERRORS', errs.slice(0, 5));
  await b.close();
})();

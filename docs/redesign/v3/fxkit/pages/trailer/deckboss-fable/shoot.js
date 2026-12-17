// node shoot.js <outdir> <stills|film> <boss> <clip> <16x9|9x16> [stepMs]
//   stills: one contact frame every stepMs (default 250) -> <outdir>/s-<boss>-<clip>-<tag>/s<ms>.png ; film: 30 fps frames -> <outdir>/f-<boss>-<clip>-<tag>/f0000.png ...
// Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1
const { chromium } = require('playwright'); const fs = require('fs');
const [out, mode, boss, clip, tag, step] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const pg = await b.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(`http://127.0.0.1:8765/fxkit/pages/trailer/deckboss-fable/index.html?t=0&boss=${boss}&clip=${clip}${tag === '9x16' ? '&v=1' : ''}`); await pg.waitForFunction(() => window.READY, null, { timeout: 60000 });
  const LEN = await pg.evaluate(() => DB.LEN), dir = `${out}/${mode === 'film' ? 'f' : 's'}-${boss}-${clip}-${tag}`; fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) fs.unlinkSync(`${dir}/${f}`);
  const grab = async (t, file) => { const d = await pg.evaluate(t => { DB.draw(t); return document.getElementById('c').toDataURL('image/png'); }, t); fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64')); };
  if (mode === 'film') { const n = Math.round(LEN / 1000 * 30); for (let i = 0; i <= n; i++) await grab(i * 1000 / 30, `${dir}/f${String(i).padStart(4, '0')}.png`); }
  else { const st = +step || 250; for (let t = 0; t <= LEN; t += st) await grab(t, `${dir}/s${String(t).padStart(5, '0')}.png`); }
  console.log(boss, clip, tag, 'LEN', LEN, errs.length ? 'ERRORS ' + errs.slice(0, 4).join(' | ') : 'ok'); await b.close(); })();

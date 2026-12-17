// node shoot.js <outdir> <boss lamp|veil> <clip in|atk|stg> <16x9|9x16> [film|stills] [t1,t2,...]
//   film: 30 fps frames <outdir>/f0000.png ... ; stills: s-<ms>.png every 250 ms (or the listed times)
// Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1
const { chromium } = require('playwright'); const fs = require('fs');
const [out, boss, clip, fmt, mode = 'film', list] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 400, height: 400 } }); const errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(`http://127.0.0.1:8765/fxkit/pages/trailer/deckboss-2/index.html?boss=${boss}&clip=${clip}&t=0${fmt === '9x16' ? '&v=1' : ''}`);
  await pg.waitForFunction(() => window.READY, null, { timeout: 120000 }); fs.mkdirSync(out, { recursive: true });
  const LEN = await pg.evaluate(() => DECK.LEN);
  const grab = async (t, file) => { const d = await pg.evaluate(t => { DECK.draw(t); return document.getElementById('c').toDataURL('image/png'); }, t); fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64')); };
  if (mode === 'stills') { const ts = list ? list.split(',').map(Number) : Array.from({ length: Math.floor(LEN / 250) + 1 }, (_, i) => i * 250); for (const t of ts) await grab(t, `${out}/s-${String(t).padStart(4, '0')}.png`); }
  else { for (const f of fs.readdirSync(out)) if (/^f\d+\.png$/.test(f)) fs.unlinkSync(`${out}/${f}`); const n = Math.round(LEN / 1000 * 30); for (let i = 0; i < n; i++) await grab(i * 1000 / 30, `${out}/f${String(i).padStart(4, '0')}.png`); }
  if (errs.length) console.log('ERRORS', errs.slice(0, 5)); await b.close(); })();

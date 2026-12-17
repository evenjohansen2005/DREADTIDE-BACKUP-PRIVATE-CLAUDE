// node shoot.js <outdir> [stills|film] [16x9|9x16|both] [t1,t2,...]
//   stills: a frame every 250 ms per format (s-<tag>-<ms>.png) for the watch sheet (sheet.py); or only the listed times
//   film:   30 fps frames in <outdir>/f-<tag>/f0000.png ... for ffmpeg
// Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1
const { chromium } = require('playwright');
const fs = require('fs');
const out = process.argv[2] || '.', mode = process.argv[3] || 'stills', which = process.argv[4] || 'both', only = process.argv[5] ? process.argv[5].split(',').map(Number) : null;
const URL = 'http://127.0.0.1:8765/fxkit/pages/trailer/boss-galleon/index.html?t=0';
(async () => {
  const b = await chromium.launch();
  fs.mkdirSync(out, { recursive: true });
  for (const [q, tag] of [['', '16x9'], ['&v=1', '9x16']]) {
    if (which !== 'both' && which !== tag) continue;
    const pg = await b.newPage(); const errs = [];
    pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    const t0 = Date.now(); await pg.goto(URL + q); await pg.waitForFunction(() => window.READY, null, { timeout: 180000 });
    console.log(tag, 'ready in', Date.now() - t0, 'ms; bake', await pg.evaluate(() => GAL.bakeMs), 'ms');
    const LEN = await pg.evaluate(() => GAL.LEN);
    const grab = async (t, file) => { const d = await pg.evaluate(t => { GAL.draw(t); return document.getElementById('c').toDataURL('image/png'); }, t); fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64')); };
    if (mode === 'stills') { const ts = only || Array.from({ length: Math.floor(LEN / 250) + 1 }, (_, i) => i * 250); for (const t of ts) await grab(t, `${out}/s-${tag}-${String(t).padStart(4, '0')}.png`); }
    else { const dir = `${out}/f-${tag}`; fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) fs.unlinkSync(`${dir}/${f}`); const n = Math.round(LEN / 1000 * 30); for (let i = 0; i <= n; i++) await grab(i * 1000 / 30, `${dir}/f${String(i).padStart(4, '0')}.png`); }
    if (errs.length) console.log('ERRORS', tag, errs.slice(0, 5));
    await pg.close();
  }
  await b.close();
})();

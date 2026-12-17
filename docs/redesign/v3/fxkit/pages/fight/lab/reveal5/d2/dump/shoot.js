// D2 shooter: node dump/shoot.js <outdir> <path> <msList comma | 'every:STEP'> [opts json]
// Loads the page with ?nostart=1, builds the path, seeks each ms, saves PNGs named f<ms>.png. Prints errors and the sheet summary.
const { chromium } = require('playwright');
(async () => {
  const [out, path, list, oj] = process.argv.slice(2); const fs = require('fs'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 820 } }); const errs = [];
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); }); p.on('requestfailed', r => errs.push('FAILED ' + r.url())); p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d2/reveal.html?nostart=1', { waitUntil: 'load' });
  await p.waitForFunction(() => window.REVEAL && window.REVEAL.ready, null, { timeout: 60000 });
  const opts = Object.assign({ path: +path }, oj ? JSON.parse(oj) : {});
  const dur = await p.evaluate(o => window.REVEAL.seek(0, o), opts);
  const st = await p.evaluate(() => { const s = window.REVEAL.state(0); return { dur: s.dur, end: s.end, final: s.final, check: s.check, info: s.info, art: s.art }; });
  console.log(JSON.stringify(st));
  let ms = [];
  if (list.startsWith('every:')) { const step = +list.split(':')[1]; for (let t = 0; t <= st.end + 2600; t += step) ms.push(t); } else ms = list.split(',').map(Number);
  for (const t of ms) { await p.evaluate(t => window.REVEAL.seek(t), t); const el = await p.$('#view'); await el.screenshot({ path: `${out}/f${String(t).padStart(6, '0')}-${t}ms.png` }); }
  const e2 = await p.evaluate(() => window.REVEAL.errors()); console.log('errors:', JSON.stringify(errs.concat(e2)));
  await b.close();
})();

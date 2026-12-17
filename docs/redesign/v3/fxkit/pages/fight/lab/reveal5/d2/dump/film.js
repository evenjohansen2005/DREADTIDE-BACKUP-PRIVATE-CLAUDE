// 30 fps film of one path (via seek): node dump/film.js <outdir> <path> [opts json]. Frames f<ms>-<ms>ms.png + boxes.json (the chest box per frame) + lum.json (mean luminance per frame).
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [out, path, oj] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 820 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('requestfailed', r => errs.push('FAILED ' + r.url())); p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d2/reveal.html?nostart=1'); await p.waitForFunction(() => window.REVEAL && window.REVEAL.ready, null, { timeout: 60000 });
  const opts = Object.assign({ path: +path }, oj ? JSON.parse(oj) : {}); await p.evaluate(o => window.REVEAL.seek(0, o), opts);
  const end = await p.evaluate(() => window.REVEAL.state(0).end) + 1500; const boxes = {}, lum = {};
  for (let t = 0; t <= end; t += 33) { const r = await p.evaluate(t => { window.REVEAL.seek(t); const c = document.getElementById('view'); const g = document.createElement('canvas'); g.width = 64; g.height = 36; const x = g.getContext('2d'); x.drawImage(c, 0, 0, 64, 36); const d = x.getImageData(0, 0, 64, 36).data; let s = 0, mx = 0; for (let i = 0; i < d.length; i += 4) { const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; s += l; if (l > mx) mx = l; } return { box: window.REVEAL.chestBox(), lum: s / (d.length / 4), mx: mx }; }, t);
    boxes[t] = r.box; lum[t] = [Math.round(r.lum * 10) / 10, Math.round(r.mx)]; const el = await p.$('#view'); await el.screenshot({ path: `${out}/f${String(t).padStart(6, '0')}-${t}ms.png` }); }
  fs.writeFileSync(out + '/boxes.json', JSON.stringify(boxes)); fs.writeFileSync(out + '/lum.json', JSON.stringify(lum));
  const sheet = await p.evaluate(() => { const S = window.REVEAL.sheet(); return { beats: S.beats.map(b => [b.t, b.d, b.k, b.a, b.p && b.p.big && !b.p.soft ? 1 : 0, b.p && b.p.tier !== undefined ? b.p.tier : null]), info: S.info, check: S.check(), end: S.marks.end }; });
  fs.writeFileSync(out + '/sheet.json', JSON.stringify(sheet)); console.log('path', path, 'frames', Object.keys(lum).length, 'errors', JSON.stringify(errs.concat(await p.evaluate(() => window.REVEAL.errors())))); await b.close(); })();

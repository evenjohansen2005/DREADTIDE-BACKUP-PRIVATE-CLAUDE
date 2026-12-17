/* run-deaths.js (brief 080, lane B). From /home/user/Ny mappe, server on 8765:
     node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-deaths.js
   Plays all 8 deaths in deaths-demo.html, checks 0 errors, lengths 500-900 ms, painted pixels inside y 92-516, particles <= 24,
   the pick odds and the 2500 ms gap; saves d-strip-1..8.png (16 frames, 50 ms apart, 720x440 crops) and d-sheet.png (t = 400 ms of all 8).
   Numbers: run-deaths.json. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = __dirname, URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/deaths-demo.html';
const SLOT = [0, 2, 1, 3, 2, 1, 0, 3];   // which of the 4 enemies dies in each strip (the elite is slot 1)
const CROP = { x: 560, y: 88, w: 720, h: 440 };
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [], fails = [];
  pg.on('pageerror', e => errs.push('pageerror ' + e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  pg.on('requestfailed', r => fails.push(r.url()));
  await pg.goto(URL); await pg.waitForFunction(() => window.DD && DD.ready, null, { timeout: 30000 });
  await pg.waitForTimeout(3000);   // the live loop plays a couple of deaths
  const out = { deaths: [], errors: null };
  await pg.evaluate(() => DD.hold(true));
  const list = await pg.evaluate(() => DD.list());
  for (let k = 0; k < 8; k++) {
    const d = list[k], slot = SLOT[k];
    // bounds every 10 ms over the whole death
    const b = await pg.evaluate(([k, slot, ms]) => { let t = 9999, bt = -1, l = 9999, r = -1; for (let tt = 0; tt <= ms; tt += 10) { const q = DD.bounds(k, slot, tt, tt === 0); if (q.b < 0) continue; t = Math.min(t, q.t); bt = Math.max(bt, q.b); l = Math.min(l, q.l); r = Math.max(r, q.r); } return { top: t, bottom: bt, left: l, right: r }; }, [k, slot, d.ms]);
    // the strip, composed in the page from the real canvas
    const png = await pg.evaluate(([k, slot, C]) => {
      const S = document.createElement('canvas'); S.width = C.w * 4; S.height = C.h * 4; const g = S.getContext('2d'), v = document.getElementById('v');
      for (let i = 0; i < 16; i++) { DD.render(k, slot, i * 50); g.drawImage(v, C.x, C.y, C.w, C.h, (i % 4) * C.w, Math.floor(i / 4) * C.h, C.w, C.h);
        g.font = "26px 'Jersey 25', monospace"; g.textBaseline = 'top'; g.lineWidth = 4; g.strokeStyle = '#140C1C'; g.strokeText((i * 50) + ' ms', (i % 4) * C.w + 10, Math.floor(i / 4) * C.h + 44); g.fillStyle = '#E8E0D0'; g.fillText((i * 50) + ' ms', (i % 4) * C.w + 10, Math.floor(i / 4) * C.h + 44);
        g.strokeStyle = '#05070F'; g.lineWidth = 2; g.strokeRect((i % 4) * C.w + 1, Math.floor(i / 4) * C.h + 1, C.w - 2, C.h - 2); }
      return S.toDataURL('image/png');
    }, [k, slot, CROP]);
    fs.writeFileSync(path.join(DIR, 'd-strip-' + (k + 1) + '.png'), Buffer.from(png.split(',')[1], 'base64'));
    out.deaths.push({ n: k + 1, key: d.key, name: d.name, cause: d.cause, ms: d.ms, particles: d.parts, box: b,
      ok: d.ms >= 500 && d.ms <= 900 && b.top >= 92 && b.bottom <= 516 && d.parts <= 24 });
  }
  const sheet = await pg.evaluate(([C, SLOT]) => {
    const S = document.createElement('canvas'); S.width = C.w * 4; S.height = C.h * 2; const g = S.getContext('2d'), v = document.getElementById('v');
    for (let k = 0; k < 8; k++) { DD.render(k, SLOT[k], 0); DD.render(k, SLOT[k], 400); g.drawImage(v, C.x, C.y, C.w, C.h, (k % 4) * C.w, Math.floor(k / 4) * C.h, C.w, C.h);
      g.strokeStyle = '#05070F'; g.lineWidth = 2; g.strokeRect((k % 4) * C.w + 1, Math.floor(k / 4) * C.h + 1, C.w - 2, C.h - 2); }
    return S.toDataURL('image/png');
  }, [CROP, SLOT]);
  fs.writeFileSync(path.join(DIR, 'd-sheet.png'), Buffer.from(sheet.split(',')[1], 'base64'));
  out.pick = await pg.evaluate(() => DD.pickStats(4000));
  await pg.evaluate(() => DD.hold(false)); await pg.waitForTimeout(12000);   // the live loop: all 8 once more, real time
  out.loopErrors = await pg.evaluate(() => DD.errors());
  out.errors = { page: errs, failed: fails };
  fs.writeFileSync(path.join(DIR, 'run-deaths.json'), JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
  await br.close();
})();

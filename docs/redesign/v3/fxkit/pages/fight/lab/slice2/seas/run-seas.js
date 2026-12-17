/* run-seas.js (brief 080, lane H). From /home/user/Ny mappe, server on 8765:
     node docs/redesign/v3/fxkit/pages/fight/lab/slice2/seas/run-seas.js
   Checks 0 errors; saves seas-1/A/B/C.png (1280x720), seas-sheet.png (2x2 at half size, named), seas-A-strip.png (16 frames, 50 ms, 800x450 crops,
   across one lightning flash and the swell); measures fighter contrast and sky hue per sea. Numbers: run-seas.json. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = __dirname, URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/seas/index.html';
const KEYS = ['1', 'A', 'B', 'C'], T = 6000;
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [], fails = [];
  pg.on('pageerror', e => errs.push('pageerror ' + e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  pg.on('requestfailed', r => fails.push(r.url()));
  await pg.goto(URL); await pg.waitForFunction(() => window.SS && SS.ready, null, { timeout: 30000 });
  for (const k of ['1', '2', '3', '4']) { await pg.keyboard.press(k); await pg.waitForTimeout(1500); }   // live loop, every sea
  await pg.evaluate(() => SS.hold(true));
  const save = (name, url) => fs.writeFileSync(path.join(DIR, name), Buffer.from(url.split(',')[1], 'base64'));
  const out = { seas: [], errors: null };
  for (let k = 0; k < 4; k++) {
    save('seas-' + KEYS[k] + '.png', await pg.evaluate(([k, t]) => { SS.render(k, t); return document.getElementById('v').toDataURL('image/png'); }, [k, T]));
    const c = await pg.evaluate(([k, t]) => SS.contrast(k, t), [k, T]), h = await pg.evaluate(([k, t]) => SS.skyHue(k, t), [k, T]);
    const mean = a => +(a.reduce((s, q) => s + q, 0) / a.length).toFixed(1);
    out.seas.push({ key: KEYS[k], skyHue: h.hue, skyRgb: h.rgb, contrastMean: mean(c.map(q => q.diff)), contrastMin: Math.min(...c.map(q => q.diff)), pxDiffMean: mean(c.map(q => q.pxDiff)), fighters: c });
  }
  save('seas-sheet.png', await pg.evaluate((T) => {
    const S = document.createElement('canvas'); S.width = 1280; S.height = 720; const g = S.getContext('2d'), v = document.getElementById('v'), names = SS.names();
    for (let k = 0; k < 4; k++) { SS.render(k, T, true); const x = (k % 2) * 640, y = Math.floor(k / 2) * 360; g.drawImage(v, 0, 0, 1280, 720, x, y, 640, 360);
      g.font = "26px 'Jersey 25', monospace"; g.textBaseline = 'top'; g.lineWidth = 5; g.strokeStyle = '#140C1C'; g.strokeText(names[k].name, x + 12, y + 10); g.fillStyle = '#FFE2A0'; g.fillText(names[k].name, x + 12, y + 10);
      g.strokeStyle = '#05070F'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, 638, 358); }
    return S.toDataURL('image/png'); }, T));
  const fl = await pg.evaluate(() => SS.nextFlash(5000)); const t0 = fl - 250, C = { x: 240, y: 0, w: 800, h: 450 };
  save('seas-A-strip.png', await pg.evaluate(([t0, C]) => {
    const S = document.createElement('canvas'); S.width = C.w * 4; S.height = C.h * 4; const g = S.getContext('2d'), v = document.getElementById('v');
    for (let i = 0; i < 16; i++) { SS.render(1, t0 + i * 50, true); const x = (i % 4) * C.w, y = Math.floor(i / 4) * C.h; g.drawImage(v, C.x, C.y, C.w, C.h, x, y, C.w, C.h);
      g.font = "26px 'Jersey 25', monospace"; g.textBaseline = 'top'; g.lineWidth = 4; g.strokeStyle = '#140C1C'; const s = (i * 50) + ' ms'; g.strokeText(s, x + 10, y + 10); g.fillStyle = '#E8E0D0'; g.fillText(s, x + 10, y + 10);
      g.strokeStyle = '#05070F'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, C.w - 2, C.h - 2); }
    return S.toDataURL('image/png'); }, [t0, C]));
  out.strip = { flashAt: fl, from: t0, crop: C };
  await pg.evaluate(() => SS.hold(false)); await pg.waitForTimeout(3000);
  out.loopErrors = await pg.evaluate(() => SS.errors());
  out.errors = { page: errs, failed: fails };
  fs.writeFileSync(path.join(DIR, 'run-seas.json'), JSON.stringify(out, null, 1));
  console.log(JSON.stringify({ errors: out.errors, loopErrors: out.loopErrors, seas: out.seas.map(s => ({ key: s.key, hue: s.skyHue, rgb: s.skyRgb, cMean: s.contrastMean, cMin: s.contrastMin, px: s.pxDiffMean })) }, null, 1));
  await br.close();
})();

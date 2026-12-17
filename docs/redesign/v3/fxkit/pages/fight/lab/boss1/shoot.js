/* BOSS SAMPLE 1 check. Usage (from /home/user/Ny mappe): node docs/redesign/v3/fxkit/pages/fight/lab/boss1/shoot.js
   1280x720 only. Counts page errors / console errors / failed requests, measures fps on the live auto loop (4 s),
   writes silhouette.png, rest.png and strip-<move>.png (12 frames evenly over the move, crop x 300-1180 y 150-560, 6 x 2). */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/boss1/index.html', DIR = __dirname;
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  const bad = { pageerror: [], console: [], failed: [] };
  p.on('pageerror', e => bad.pageerror.push(String(e.message)));
  p.on('console', m => { if (m.type() === 'error') bad.console.push(m.text().slice(0, 300)); });
  p.on('requestfailed', r => bad.failed.push(r.url())); p.on('response', r => { if (r.status() >= 400) bad.failed.push(r.status() + ' ' + r.url()); });
  await p.goto(URL); await p.waitForFunction(() => window.BOSS1 && BOSS1.ready, null, { timeout: 15000 });
  await p.evaluate(() => BOSS1.resetFps()); await p.waitForTimeout(4000); const fps = await p.evaluate(() => BOSS1.fps());
  await p.evaluate(() => BOSS1.freeze('idle', 600, { sil: true })); await p.screenshot({ path: path.join(DIR, 'silhouette.png') });
  await p.evaluate(() => BOSS1.freeze('idle', 600)); await p.screenshot({ path: path.join(DIR, 'rest.png') });
  const clip = { x: 300, y: 150, width: 880, height: 410 };
  for (const mv of ['swing', 'throw', 'slam', 'death', 'reach']) {
    const dur = await p.evaluate(n => BOSS1.dur(n), mv), shots = [];
    for (let i = 0; i < 12; i++) { const ms = Math.round(dur * i / 11); await p.evaluate(a => BOSS1.freeze(a[0], a[1]), [mv, ms]); shots.push({ ms, b64: (await p.screenshot({ clip })).toString('base64') }); }
    const out = await p.evaluate(async (shots) => {
      const c = document.createElement('canvas'); c.width = 880 * 6; c.height = 410 * 2; const g = c.getContext('2d');
      for (let i = 0; i < shots.length; i++) { const im = new Image(); im.src = 'data:image/png;base64,' + shots[i].b64; await im.decode(); const x = (i % 6) * 880, y = Math.floor(i / 6) * 410; g.drawImage(im, x, y);
        g.fillStyle = '#120c1c'; g.fillRect(x, y, 96, 30); g.fillStyle = '#fff4d8'; g.font = '22px monospace'; g.fillText(shots[i].ms + ' ms', x + 6, y + 22); g.fillStyle = '#05070F'; g.fillRect(x + 878, y, 2, 410); g.fillRect(x, y + 408, 880, 2); }
      return c.toDataURL('image/png').split(',')[1]; }, shots);
    fs.writeFileSync(path.join(DIR, 'strip-' + mv + '.png'), Buffer.from(out, 'base64'));
  }
  const errs = await p.evaluate(() => BOSS1.errors());
  const pieces = await p.evaluate(() => BOSS1.pieces());
  const rep = { deathPieces: pieces, pageErrors: bad.pageerror.length, consoleErrors: bad.console.length, failedRequests: bad.failed.length, fps, rigErrors: errs.length, detail: { ...bad, errs: errs.slice(0, 3) } };
  console.log(JSON.stringify(rep, null, 1)); fs.writeFileSync(path.join(DIR, 'shoot.json'), JSON.stringify(rep, null, 1));
  await b.close();
})();

/* CLARITY SHEET check (brief 068). Usage (from /home/user/Ny mappe): node docs/redesign/v3/fxkit/pages/fight/lab/clarity/shoot.js
   Opens the page at 1280x720, counts page errors / console errors / failed requests, writes clarity/sheet.png (full page),
   clarity/zoom-A..G.png (each band alone at 2x, nearest neighbour) and clarity/stats.json (scales, heights, treatment numbers). */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/clarity/index.html';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  const bad = { pageerror: [], console: [], failed: [] };
  p.on('pageerror', e => bad.pageerror.push(String(e.message)));
  p.on('console', m => { if (m.type() === 'error') bad.console.push(m.text().slice(0, 300)); });
  p.on('requestfailed', r => bad.failed.push(r.url())); p.on('response', r => { if (r.status() >= 400) bad.failed.push(r.status() + ' ' + r.url()); });
  await p.goto(URL, { waitUntil: 'load' });
  await p.waitForFunction(() => window.CLARITY && (CLARITY.ready || CLARITY.errors.length), null, { timeout: 20000 });
  await p.evaluate(() => { CLARITY.freeze = 0; }); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(__dirname, 'sheet.png'), fullPage: true });
  const zooms = await p.evaluate(() => { const s = document.getElementById('sheet'), out = {}, B = CLARITY.BAND;
    'ABCDEFG'.split('').forEach((L, i) => { const c = document.createElement('canvas'); c.width = 2560; c.height = B * 2; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      g.drawImage(s, 0, i * B, 1280, B, 0, 0, 2560, B * 2); out[L] = c.toDataURL('image/png').split(',')[1]; }); return out; });
  for (const L in zooms) fs.writeFileSync(path.join(__dirname, 'zoom-' + L + '.png'), Buffer.from(zooms[L], 'base64'));
  const info = await p.evaluate(() => ({ stats: CLARITY.stats, pageErrors: CLARITY.errors, people: PEOPLE.errors.slice() }));
  const rep = { pageerror: bad.pageerror.length, consoleError: bad.console.length, failedRequests: bad.failed.length, details: bad, ...info };
  fs.writeFileSync(path.join(__dirname, 'stats.json'), JSON.stringify(rep, null, 1));
  console.log(JSON.stringify({ pageerror: rep.pageerror, consoleError: rep.consoleError, failed: rep.failedRequests, clarityErrors: info.pageErrors.length, peopleErrors: info.people.length }));
  await b.close();
})();

/* REDRAW SAMPLE check (brief 072). Usage (from /home/user/Ny mappe): node docs/redesign/v3/fxkit/pages/fight/lab/redraw/shoot.js
   Opens the page at 1280x720 (server on 8765, root docs/redesign/v3), counts page errors / console errors / failed requests,
   writes sheet.png (full page, idle frame 0), silhouettes.png (toggle on), zoom-captain.png and zoom-brawler.png (the four columns 3x,
   nearest neighbour), strip-attack.png (the 6 attack frames of each new version, art x3) and stats.json. Also clicks one figure and
   checks it plays attack then hurt. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/redraw/index.html';
const out = f => path.join(__dirname, f);
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  const bad = { pageerror: [], console: [], failed: [] };
  p.on('pageerror', e => bad.pageerror.push(String(e.message)));
  p.on('console', m => { if (m.type() === 'error') bad.console.push(m.text().slice(0, 300)); });
  p.on('requestfailed', r => bad.failed.push(r.url())); p.on('response', r => { if (r.status() >= 400) bad.failed.push(r.status() + ' ' + r.url()); });
  await p.goto(URL, { waitUntil: 'load' });
  await p.waitForFunction(() => window.REDRAW && (REDRAW.ready || REDRAW.errors.length), null, { timeout: 20000 });
  await p.evaluate(() => { REDRAW.freeze = 0; }); await p.waitForTimeout(300);
  await p.screenshot({ path: out('sheet.png'), fullPage: true });
  const z = await p.evaluate(() => ({ c: REDRAW.zoom(0), b: REDRAW.zoom(1), s: REDRAW.attackStrip() }));
  fs.writeFileSync(out('zoom-captain.png'), Buffer.from(z.c, 'base64')); fs.writeFileSync(out('zoom-brawler.png'), Buffer.from(z.b, 'base64')); fs.writeFileSync(out('strip-attack.png'), Buffer.from(z.s, 'base64'));
  await p.click('#sil'); await p.waitForTimeout(200);
  await p.screenshot({ path: out('silhouettes.png'), fullPage: true });
  await p.click('#sil');
  // click test: the V2 captain in row 1 plays attack then hurt
  await p.evaluate(() => { REDRAW.freeze = null; });
  const acts = await p.evaluate(() => REDRAW.acts()); const a = acts.find(f => f.kind === 'new' && f.key === 'cap.V2');
  await p.mouse.click((a.box.x0 + a.box.x1) / 2, (a.box.y0 + a.box.y1) / 2);
  const anims = await p.evaluate(async () => { const r = []; for (let i = 0; i < 20; i++) { await new Promise(q => setTimeout(q, 60)); r.push(REDRAW.state()); } return r; });
  const info = await p.evaluate(() => ({ stats: REDRAW.stats, pageErrors: REDRAW.errors, people: PEOPLE.errors.slice(), acts: REDRAW.acts() }));
  const rep = { pageerror: bad.pageerror.length, consoleError: bad.console.length, failedRequests: bad.failed.length, details: bad, clickAnims: anims, ...info };
  fs.writeFileSync(out('stats.json'), JSON.stringify(rep, null, 1));
  console.log(JSON.stringify({ pageerror: rep.pageerror, consoleError: rep.consoleError, failed: rep.failedRequests, redrawErrors: info.pageErrors.length, peopleErrors: info.people.length }));
  console.log(JSON.stringify(info.stats));
  console.log('click anims', JSON.stringify(anims && [...new Set(anims)]));
  await b.close();
})();

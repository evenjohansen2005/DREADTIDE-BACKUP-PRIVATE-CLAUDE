/* CORE2 D FEVER: the scripted 150 s run (brief 061/062). From "/home/user/Ny mappe":
   node docs/redesign/v3/fxkit/pages/fight/lab/core2/d/run.js [desk|phone|both]   (default both, in parallel)
   Writes run_<vp>.json (log + numbers) and the pictures first5.png, sizes.png, boss.png (desk), phone.png (phone). */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const DIR = __dirname, URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/d/index.html';
const VPS = { desk: { width: 1280, height: 720 }, phone: { width: 844, height: 390 } };

async function montage(browser, bufs, cols, out, label) {
  const p = await browser.newPage();
  const urls = bufs.map(b => 'data:image/png;base64,' + b.toString('base64'));
  const data = await p.evaluate(async ({ urls, cols }) => {
    const imgs = await Promise.all(urls.map(u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; })));
    const w = imgs[0].width, h = imgs[0].height, sc = Math.min(1, 1600 / (w * cols)), cw = Math.round(w * sc), ch = Math.round(h * sc), rows = Math.ceil(imgs.length / cols);
    const c = document.createElement('canvas'); c.width = cw * cols + 6 * (cols - 1); c.height = ch * rows + 6 * (rows - 1); const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
    imgs.forEach((im, i) => g.drawImage(im, (i % cols) * (cw + 6), Math.floor(i / cols) * (ch + 6), cw, ch));
    return c.toDataURL('image/png').split(',')[1];
  }, { urls, cols });
  fs.writeFileSync(path.join(DIR, out), Buffer.from(data, 'base64')); await p.close();
}

function stats(log, t0) {
  const rel = e => +(e.t - t0).toFixed(2), first = k => { const e = log.find(x => x.e === k); return e ? rel(e) : null; };
  const kills = log.filter(e => e.e === 'kill').map(rel), cards = log.filter(e => e.e === 'card').map(rel);
  const per10 = []; for (let s = 0; s < 150; s += 10) per10.push(kills.filter(t => t >= s && t < s + 10).length);
  const gap = (arr) => { let g = 0, at = 0, prev = 0; arr.concat([150]).forEach(t => { if (t - prev > g) { g = t - prev; at = prev; } prev = t; }); return { s: +g.toFixed(2), from: +at.toFixed(2) }; };
  const sp = log.filter(e => e.e === 'special'), byV = {}; sp.forEach(e => byV[e.v] = (byV[e.v] || 0) + 1);
  const cardsBy = {}; log.filter(e => e.e === 'card').forEach(e => cardsBy[e.v] = (cardsBy[e.v] || 0) + 1);
  return { readyAt: +t0.toFixed(2), firstKill: first('kill'), firstCard: first('card'), firstFever: (sp.find(e => e.v === 'fever') ? rel(sp.find(e => e.v === 'fever')) : null), bossIn: first('boss_in'), bossDead: first('boss_dead'), reward: first('reward'),
    kills: kills.length, killsPer10s: per10, longestNoKill: gap(kills), longestNoCard: gap(cards), cards: cards.length, cardsBy, special: sp.length, specialBy: byV, hurts: log.filter(e => e.e === 'hurt').length, bossDeaths: log.filter(e => e.e === 'boss_dead').length };
}

async function run(browser, vp) {
  const ctx = await browser.newContext({ viewport: VPS[vp] }); const p = await ctx.newPage();
  const errs = { pageerror: [], console: [], failed: [] };
  p.on('pageerror', e => errs.pageerror.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.console.push(m.text()); }); p.on('requestfailed', r => errs.failed.push(r.url()));
  p.on('response', r => { if (r.status() >= 400) errs.failed.push(r.status() + ' ' + r.url()); });
  await p.goto(URL); await p.waitForFunction(() => window.CORE2 && CORE2.ready, null, { timeout: 120000 });
  const t0 = await p.evaluate(() => performance.now() / 1000);
  const el = () => p.evaluate(t => performance.now() / 1000 - t, t0);
  const shot = () => p.screenshot();
  const first5 = [], sizes = []; let boss = null, phone = null, sizesUsed = new Set([1]);
  while (true) {
    const t = await el(); if (t >= 150) break;
    const st = await p.evaluate(() => CORE2.state());
    if (vp === 'desk' && first5.length < 12 && t >= first5.length * 5 / 11) first5.push(await shot());
    if (!boss && st.boss && st.boss.phase === 'tell' && st.boss.hp < 4800) boss = await shot();
    if (vp === 'phone' && !phone && st.fever.on && t > 2) phone = await shot();
    if (t >= 60 && st.auto) await p.evaluate(() => CORE2.auto(false));
    if (!st.auto) {   // MANUAL: the robot waits for FINISH or the boss, or a card full for long
      const low = st.foes.some(f => f.low && !f.pour);
      for (let i = 0; i < 4; i++) if (st.cards[i].charge >= 1 && (low || st.boss || Math.random() < 0.02)) { await p.evaluate(i => CORE2.tap(i), i); break; }
    }
    if (t >= 95 && sizes.length === 0) { for (const n of [0, 1, 2]) { await p.evaluate(n => CORE2.size(n), n); await p.waitForTimeout(40); sizes.push(await shot()); sizesUsed.add(n); } await p.evaluate(() => CORE2.size(1)); }
    if (t >= 120 && st.speed === 1) await p.evaluate(() => CORE2.speed(2));
    await p.waitForTimeout(vp === 'desk' && first5.length < 12 ? 30 : 120);
  }
  const log = await p.evaluate(() => CORE2.log()), st = await p.evaluate(() => CORE2.state());
  const gs = stats(log.map(e => Object.assign({}, e, { t: e.g })), 0);
  const res = { vp, gameStats: gs, wall: 150, gameSecs: Math.round(st.T / 1000), errors: { pageerror: errs.pageerror.length, console: errs.console.length, failed: errs.failed.length, detail: errs }, sizesUsed: [...sizesUsed], final: st, stats: stats(log, t0), log };
  fs.writeFileSync(path.join(DIR, 'run_' + vp + '.json'), JSON.stringify(res, null, 1));
  if (first5.length) await montage(browser, first5, 4, 'first5.png');
  if (sizes.length) await montage(browser, sizes, 3, 'sizes.png');
  if (boss) fs.writeFileSync(path.join(DIR, 'boss.png'), boss);
  if (vp === 'phone') fs.writeFileSync(path.join(DIR, 'phone.png'), phone || await shot());
  await ctx.close();
  console.log(vp, JSON.stringify(res.errors.detail).slice(0, 400), '\nWALL', JSON.stringify(res.stats), '\nGAME', JSON.stringify(gs), JSON.stringify(st.cards), st.T);
}

(async () => {
  const which = process.argv[2] || 'both', browser = await chromium.launch();
  try { await Promise.all((which === 'both' ? ['desk', 'phone'] : [which]).map(v => run(browser, v))); } finally { await browser.close(); }
})();

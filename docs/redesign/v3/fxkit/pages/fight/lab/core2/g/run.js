/* CORE2 G run: node docs/redesign/v3/fxkit/pages/fight/lab/core2/g/run.js  (from "/home/user/Ny mappe"; server on 8765)
   150 s at 1280x720 and 844x390 in parallel, listeners for page errors / console errors / failed requests,
   sizes switched during the run, pictures first5.png sizes.png boss.png phone.png, numbers to run.json. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/g/index.html', DIR = __dirname, DUR = +(process.argv[2] || 150);
async function compose(b, imgs, cols, w, h, file) {
  const p = await b.newPage({ viewport: { width: cols * w, height: Math.ceil(imgs.length / cols) * h } });
  await p.setContent('<body style="margin:0;background:#000"><canvas id=c></canvas></body>');
  await p.evaluate(async ([imgs, cols, w, h]) => { const c = document.getElementById('c'); c.width = cols * w; c.height = Math.ceil(imgs.length / cols) * h; const g = c.getContext('2d');
    for (let i = 0; i < imgs.length; i++) { const im = new Image(); im.src = 'data:image/png;base64,' + imgs[i]; await im.decode(); g.drawImage(im, (i % cols) * w, Math.floor(i / cols) * h, w, h); } }, [imgs, cols, w, h]);
  await p.locator('#c').screenshot({ path: path.join(DIR, file) }); await p.close();
}
function stats(log, dur) {
  const k = log.filter(e => e.e === 'kill').map(e => e.t), c = log.filter(e => e.e === 'card').map(e => e.t);
  const gap = a => { let g = 0, last = 0; a.concat([dur]).forEach(t => { g = Math.max(g, t - last); last = t; }); return Math.round(g * 100) / 100; };
  const by = (e) => { const o = {}; log.filter(x => x.e === e).forEach(x => { o[x.v] = (o[x.v] || 0) + 1; }); return o; };
  return { firstKill: k[0], firstCard: c[0], firstBossDead: (log.find(e => e.e === 'boss_dead') || {}).t, bossIn: log.filter(e => e.e === 'boss_in').map(e => e.t), bossDead: log.filter(e => e.e === 'boss_dead').map(e => e.t),
    kills: k.length, killsPer10s: Math.round(k.length / dur * 100) / 10, longestNoKill: gap(k), longestNoCard: gap(c), cards: by('card'), special: by('special'), specialTotal: log.filter(e => e.e === 'special').length,
    hurts: log.filter(e => e.e === 'hurt').length, hurtTotal: log.filter(e => e.e === 'hurt').reduce((a, e) => a + e.v, 0), waves: log.filter(e => e.e === 'wave').length, rewards: log.filter(e => e.e === 'reward').map(e => e.v + '@' + e.t) };
}
async function run(b, vw, vh, tag, pics) {
  const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); }); p.on('requestfailed', r => errs.push('failed ' + r.url()));
  const t0 = Date.now(); await p.goto(URL); await p.waitForFunction(() => window.CORE2 && CORE2.ready, null, { timeout: 120000, polling: 20 }); const loadMs = Date.now() - t0; const rt0 = Date.now();
  const st = () => p.evaluate(() => CORE2.state()); const waitT = t => p.waitForFunction(t => CORE2.state().t >= t, t, { timeout: 200000, polling: 50 });
  const shot = async () => (await p.screenshot()).toString('base64');
  const out = { sizes: {} }, first5 = [], phone = [];
  if (pics) for (let i = 0; i < 12; i++) { await waitT(i * 5 / 11); first5.push(await shot()); }
  let bossShot = false, sizesDone = false, next = 10;
  const sizeAt = { 40: 1, 80: 3, 120: 2 };
  while ((await st()).t < DUR && !errs.some(e => e.startsWith('pageerror'))) {
    const s = await st();
    for (const k in sizeAt) if (s.t >= +k && !out.sizes[k]) { await p.evaluate(n => CORE2.size(n), sizeAt[k]); out.sizes[k] = sizeAt[k]; }
    if (pics && !sizesDone && s.t > 14 && s.mode === 'live' && s.foes.filter(f => /idle|windup|strike/.test(f)).length >= 2) { const im = []; for (const n of [1, 2, 3]) { await p.evaluate(n => CORE2.size(n), n); await p.waitForTimeout(40); im.push(await shot()); } await p.evaluate(() => CORE2.size(2)); sizesDone = true; await compose(b, im, 3, 640, 360, 'sizes.png'); }
    if (pics && !bossShot && s.boss && s.boss.phase === 'attack' && s.mode === 'live') { await p.waitForTimeout(150); fs.writeFileSync(path.join(DIR, 'boss.png'), await p.screenshot()); bossShot = true; }
    if (!pics && s.t >= next && phone.length < 6 && s.mode === 'live') { phone.push(await shot()); next += 22; }
    await p.waitForTimeout(100);
  }
  if (pics) await compose(b, first5, 4, 640, 360, 'first5.png');
  if (!pics) await compose(b, phone, 2, 844, 390, 'phone.png');
  const log = await p.evaluate(() => CORE2.log()), fin = await st();
  out.tag = tag; out.loadMs = loadMs; out.realSec = Math.round((Date.now() - rt0) / 1000); out.errors = errs; out.appErrors = await p.evaluate(() => CORE2.errs); out.stats = stats(log, fin.t); out.final = fin; out.log = log.filter(e => e.e !== 'hit');
  await p.close(); return out;
}
(async () => {
  const b = await chromium.launch();
  const r = await Promise.all([run(b, 1280, 720, 'desk', true), run(b, 844, 390, 'phone', false)]);
  fs.writeFileSync(path.join(DIR, 'run.json'), JSON.stringify(r, null, 1));
  r.forEach(x => console.log(x.tag, 'loadMs', x.loadMs, 'realSec', x.realSec, 'errors', x.errors.length, x.appErrors.length, JSON.stringify(x.stats), 'final', JSON.stringify({ t: x.final.t, wave: x.final.wave, sea: x.final.sea, coins: x.final.coins })));
  await b.close();
})();

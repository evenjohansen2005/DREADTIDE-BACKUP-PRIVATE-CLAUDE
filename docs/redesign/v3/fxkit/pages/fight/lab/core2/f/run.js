/* Variant F: the scripted 150 s run + pictures. From "/home/user/Ny mappe": node docs/redesign/v3/fxkit/pages/fight/lab/core2/f/run.js [desk|phone|both] [nopics]
   Script: AUTO 0-60 s (sizes 1 at 20 s, 3 at 30 s, back to 2 at 42 s), MANUAL 60-110 s (a ready card is tapped only when a foe shows FINISH, or the boss is up),
   AUTO again to 150 s. Listeners: pageerror, console error, failed request. Prints the event-log numbers for NOTES.md. */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const DIR = path.join(__dirname), URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/f/index.html';
const which = process.argv[2] || 'both', pics = process.argv[3] !== 'nopics';
const SCR = process.env.SCR || '/tmp';
function stats(log, T) {
  const at = e => (log.find(x => x.e === e) || {}).t;
  const kills = log.filter(x => x.e === 'kill').map(x => x.t), cardsT = log.filter(x => x.e === 'card').map(x => x.t);
  const gap = (arr) => { let g = 0, p = 0; arr.concat([T]).forEach(t => { g = Math.max(g, t - p); p = t; }); return Math.round(g * 10) / 10; };
  const per10 = []; for (let s = 0; s < T; s += 10) per10.push(kills.filter(t => t >= s && t < s + 10).length);
  const cnt = {}; log.filter(x => x.e === 'card').forEach(x => cnt[x.v] = (cnt[x.v] || 0) + 1);
  const sp = {}; log.filter(x => x.e === 'special').forEach(x => sp[x.v] = (sp[x.v] || 0) + 1);
  const hurt = log.filter(x => x.e === 'hurt');
  return { firstKill: at('kill'), firstCard: at('card'), bossIn: at('boss_in'), bossDead: at('boss_dead'), reward: at('reward'), kills: kills.length, killsPer10: per10, avgPer10: Math.round(kills.length / T * 100) / 10,
    longestNoKill: gap(kills), longestNoCard: gap(cardsT), cards: cnt, specials: sp, specialTotal: Object.values(sp).reduce((a, b) => a + b, 0), hurts: hurt.length, hurtTotal: hurt.reduce((a, b) => a + b.v, 0), waves: log.filter(x => x.e === 'wave').length };
}
async function run(b, vw, vh, tag) {
  const p = await b.newPage({ viewport: { width: vw, height: vh } });
  const errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); }); p.on('requestfailed', r => errs.push('failed ' + r.url()));
  const tg = Date.now(); await p.goto(URL); await p.waitForFunction(() => window.CORE2 && window.CORE2.ready, null, { timeout: 120000 }); const readyMs = Date.now() - tg;
  const t0 = Date.now(), el = () => (Date.now() - t0) / 1000, shots = [], sizes = new Set([2]);
  let bossShot = false;
  if (pics && tag === 'desk') { for (let i = 0; i < 12; i++) { const want = i * 5 / 11; while (el() < want) await p.waitForTimeout(20); shots.push(await p.screenshot()); } }
  while (el() < 150) {
    const t = el(), st = await p.evaluate(() => CORE2.state());
    if (t > 20 && t < 30 && st.size !== 1) { await p.evaluate(() => CORE2.size(1)); sizes.add(1); }
    if (t > 30 && t < 42 && st.size !== 3) { await p.evaluate(() => CORE2.size(3)); sizes.add(3); }
    if (t > 42 && st.size !== 2) await p.evaluate(() => CORE2.size(2));
    if (t > 60 && t < 110 && st.auto) await p.evaluate(() => CORE2.auto(false));
    if (t > 110 && !st.auto) await p.evaluate(() => CORE2.auto(true));
    if (!st.auto) { const fin = st.foes.some(f => f.guard === 0 || f.hp <= f.max * 0.3); const i = st.cards.findIndex(c => c.ch >= 1);
      if (i >= 0 && (fin || st.mode === 'boss')) { const r = await p.evaluate(i => CORE2.cardRect(i), i); const box = await p.$eval('#view', e => { const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width }; }); const s = box.w / 1280; await p.mouse.click(box.x + (r.x + r.w / 2) * s, box.y + (r.y + r.h / 2) * s); } }
    if (pics && tag === 'desk' && !bossShot && st.mode === 'boss' && st.boss && st.boss.t > 3900) { bossShot = true; fs.writeFileSync(path.join(DIR, 'boss.png'), await p.screenshot()); }
    if (pics && tag === 'phone' && Math.abs(t - 12) < 0.3 && !run.ph) { run.ph = 1; fs.writeFileSync(path.join(DIR, 'phone.png'), await p.screenshot()); }
    if (pics && tag === 'desk' && t > 50 && !run.sz && st.mode === 'live' && st.foes.length) { run.sz = 1; const sz = []; for (const n of [1, 2, 3]) { await p.evaluate(n => CORE2.size(n), n); await p.waitForTimeout(30); sz.push(await p.screenshot()); } await p.evaluate(() => CORE2.size(2)); fs.writeFileSync(path.join(SCR, 'f_sizes.json'), JSON.stringify(sz.map(x => x.toString('base64')))); }
    await p.waitForTimeout(200);
  }
  const log = await p.evaluate(() => CORE2.log()), st = await p.evaluate(() => CORE2.state());
  if (shots.length) fs.writeFileSync(path.join(SCR, 'f_first5.json'), JSON.stringify(shots.map(x => x.toString('base64'))));
  await p.close();
  return { tag, readyMs, errors: errs.concat(st.errors), engineErrors: st.engineErrors, sizesUsed: [...sizes], end: { sea: st.sea, wave: st.wave, coins: st.coins, heroPct: st.heroPct }, stats: stats(log, 150), log };
}
(async () => {
  const b = await chromium.launch(), out = [];
  if (which !== 'phone') out.push(await run(b, 1280, 720, 'desk'));
  if (which !== 'desk') out.push(await run(b, 844, 390, 'phone'));
  await b.close();
  out.forEach(o => { const l = o.log; delete o.log; console.log(JSON.stringify(o, null, 1)); fs.writeFileSync(path.join(SCR, 'f_log_' + o.tag + '.json'), JSON.stringify(l)); });
})();

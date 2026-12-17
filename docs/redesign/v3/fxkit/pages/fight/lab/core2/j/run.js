/* J MARCH: the scripted 150 s run (brief 061 "done means"). Usage, from "/home/user/Ny mappe":
   node docs/redesign/v3/fxkit/pages/fight/lab/core2/j/run.js [desk|phone] [seconds]
   desk also writes first5.png, sizes.png, boss.png (montages via python3 PIL); phone writes phone.png. Prints the numbers. */
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const path = require('path');
const DIR = __dirname, MODE = process.argv[2] || 'desk', SECS = +(process.argv[3] || 150);
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/j/index.html';
(async () => {
  const vp = MODE === 'phone' ? { width: 844, height: 390 } : { width: 1280, height: 720 };
  const b = await chromium.launch(); const p = await b.newPage({ viewport: vp });
  const errs = { page: [], console: [], request: [] };
  p.on('pageerror', e => errs.page.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.console.push(m.text()); }); p.on('requestfailed', r => errs.request.push(r.url()));
  const tg = Date.now(); await p.goto(URL); const gotoMs = Date.now() - tg; await p.waitForFunction(() => window.CORE2 && CORE2.ready, null, { timeout: 120000 }); const readyMs = Date.now() - tg;
  const st = () => p.evaluate(() => CORE2.state());
  const waitT = t => p.waitForFunction(tt => CORE2.state().t >= tt, t, { timeout: 120000 });
  const tmp = '/tmp/claude-0/s/856526756403/scratchpad/j/' + MODE; execSync('mkdir -p ' + tmp);
  const shots = { first: [], sizes: [], boss: null };
  if (MODE === 'desk') { for (let i = 0; i < 12; i++) { await waitT(i * 5 / 11); const f = tmp + '/f' + i + '.png'; await p.screenshot({ path: f }); shots.first.push(f); } }
  let sizesDone = false, bossDone = false, phoneDone = false, manualFrom = 40, manualTo = 62;
  const sizeUse = new Set([2]);
  while (true) {
    const s = await st(); if (s.t >= SECS) break;
    if (!sizesDone && s.t > 14 && s.mode === 'fight' && s.foes.length >= 2) {
      for (const n of [1, 2, 3]) { await p.evaluate(n => CORE2.size(n), n); sizeUse.add(n); await p.waitForTimeout(60); const f = tmp + '/s' + n + '.png'; await p.screenshot({ path: f }); shots.sizes.push(f); }
      await p.evaluate(() => CORE2.size(2)); sizesDone = true;
    }
    if (s.t > 100 && s.t < 104) { await p.evaluate(() => CORE2.size(1)); sizeUse.add(1); }
    if (s.t > 104 && s.t < 106) { await p.evaluate(() => CORE2.size(3)); sizeUse.add(3); }
    if (s.t > 106 && s.t < 108) await p.evaluate(() => CORE2.size(2));
    if (MODE === 'desk' && !bossDone && s.boss && s.boss.ph === 'tell') { await p.waitForTimeout(650); await p.screenshot({ path: path.join(DIR, 'boss.png') }); bossDone = true; }
    if (MODE === 'phone' && !phoneDone && s.t > 22 && s.mode === 'fight' && s.foes.length >= 2) { await p.screenshot({ path: path.join(DIR, 'phone.png') }); phoneDone = true; }
    // MANUAL stretch: wait for FINISH, then tap; tap anyway when a card has been full for 4 s
    if (s.t >= manualFrom && s.t < manualTo) {
      if (s.auto) await p.evaluate(() => CORE2.auto(false));
      const low = s.foes.some(f => f.st === 'stand' && f.hp <= f.max * 0.35);
      const full = s.cards.findIndex(c => c.v >= 1);
      if (full >= 0 && (low || (s.boss && s.boss.ph && s.boss.ph.startsWith('brawl')))) await p.evaluate(i => CORE2.tap(i), full);
    } else if (!s.auto) await p.evaluate(() => CORE2.auto(true));
    if (s.t >= 70 && s.t < 95 && s.speed !== 2) await p.evaluate(() => CORE2.speed(2));
    if (s.t >= 95 && s.speed !== 1) await p.evaluate(() => CORE2.speed(1));
    await p.waitForTimeout(250);
  }
  const final = await st(), log = await p.evaluate(() => CORE2.log()), split = await p.evaluate(() => CORE2.split());
  const fps = await p.evaluate(() => new Promise(r => { let n = 0, t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r(Math.round(n / 2)); })(); }));
  await b.close();
  const T = e => log.filter(x => x.e === e).map(x => x.t);
  const kills = T('kill'), cards = T('card'), end = final.t;
  const gap = a => { let g = 0, prev = 0; a.concat([end]).forEach(t => { g = Math.max(g, t - prev); prev = t; }); return +g.toFixed(2); };
  const per10 = []; for (let w = 0; w < end; w += 10) per10.push(kills.filter(t => t >= w && t < w + 10).length);
  const byCard = {}; log.filter(x => x.e === 'card').forEach(x => byCard[x.v] = (byCard[x.v] || 0) + 1);
  const spec = {}; log.filter(x => x.e === 'special').forEach(x => { const k = String(x.v).split(':')[0]; spec[k] = (spec[k] || 0) + 1; });
  const out = { mode: MODE, gotoMs, readyMs, viewport: vp, seconds: +end.toFixed(1), errors: { page: errs.page.length, console: errs.console.length, request: errs.request.length, list: errs },
    firstKill: kills[0], firstCard: cards[0], bossIn: T('boss_in'), bossDead: T('boss_dead'), reward: log.filter(x => x.e === 'reward'), kills: kills.length, killsPer10: +(kills.length / end * 10).toFixed(2), per10,
    longestNoKill: gap(kills), longestNoCard: gap(cards), cards: byCard, hurts: T('hurt').length, special: log.filter(x => x.e === 'special').length, specialKinds: spec,
    waves: T('wave').length, sizesUsed: [...sizeUse].sort(), final: { wave: final.wave, sea: final.sea, coins: final.coins }, fps, split };
  require('fs').writeFileSync(path.join(DIR, 'run-' + MODE + '.json'), JSON.stringify({ out, log }, null, 1));
  console.log(JSON.stringify(out, null, 1));
  if (MODE === 'desk') {
    const py = `from PIL import Image\nimport sys\ndef sheet(files,cols,w,h,out):\n  ims=[Image.open(f).resize((w,h),Image.NEAREST) for f in files]\n  rows=(len(ims)+cols-1)//cols\n  S=Image.new('RGB',(cols*w+(cols-1)*6,rows*h+(rows-1)*6),(5,7,15))\n  for i,im in enumerate(ims): S.paste(im,((i%cols)*(w+6),(i//cols)*(h+6)))\n  S.save(out)\nsheet(${JSON.stringify(shots.first)},4,640,360,'${DIR}/first5.png')\nsheet(${JSON.stringify(shots.sizes)},3,640,360,'${DIR}/sizes.png')\n`;
    require('fs').writeFileSync(tmp + '/m.py', py); execSync('python3 ' + tmp + '/m.py');
  }
})();

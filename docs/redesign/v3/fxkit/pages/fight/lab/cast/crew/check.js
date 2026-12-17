/* Brief 029 check for the CREW staging. Run from the repo root (the preview server must be up):
     node docs/redesign/v3/fxkit/pages/fight/lab/cast/crew/check.js [run] [clicks] [strips] [phone]
   run:    cold start, 90 s of real time untouched at 1280 x 720: kills, kills/s, drops by rarity, second lucks, roll, boss, raid, page errors, fps.
   clicks: real mouse clicks on every control (4 skills, chest, book, clock, the hero, 3 mates, a foe in each lane, the boss, the Sea King,
           the chest during a reveal). Dead = no tap logged, or a control answered only with the background ripple.
   strips: strips/first60.png (12 frames), strips/drop.png (8 frames of the mythical drop), strips/raid.png (8 frames).
   phone:  strips/phone.png (4 moments at 844 x 390) and the smallest text at that size. */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/cast/crew/index.html';
const MONT = `
import sys, json
from PIL import Image, ImageDraw
out, cols, scale = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); items = json.loads(sys.argv[4])
ims = [Image.open(f).convert('RGB') for f, _ in items]; w, h = ims[0].size; w2, h2 = int(w*scale), int(h*scale); rows = (len(ims)+cols-1)//cols
m = Image.new('RGB', (cols*w2+(cols+1)*6, rows*(h2+22)+6), (13,10,20)); d = ImageDraw.Draw(m)
for i, (im, (f, lab)) in enumerate(zip(ims, items)):
    x, y = 6+(i%cols)*(w2+6), 6+(i//cols)*(h2+22)
    m.paste(im.resize((w2, h2), Image.NEAREST if scale >= 1 else Image.BOX), (x, y+18)); d.text((x+2, y+3), lab, fill=(255,210,60))
m.save(out)`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const want = process.argv.slice(2), on = k => !want.length || want.includes(k);
  const b = await chromium.launch(), errs = [];
  async function page(w, h) {
    const p = await b.newPage({ viewport: { width: w || 1280, height: h || 720 } });
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    await p.goto(URL); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 }); return p;
  }
  const st = p => p.evaluate(() => { const s = TOY.state(); return s; });
  const montage = (file, cols, scale, items) => execFileSync('python3', ['-c', MONT, file, String(cols), String(scale), JSON.stringify(items)]);
  async function shotsAt(p, times, prefix) {   // pause, then step the fixed clock to each time and grab the canvas
    await p.evaluate(() => TOY.pause(true)); const items = [];
    for (const t of times) { const lab = typeof t === 'object' ? t.lab : null, T = typeof t === 'object' ? t.T : t; await p.evaluate(T => { const now = TOY.state().T; if (T > now) TOY.advance(T - now); else TOY.render(); }, T);
      const f = path.join(TMP, prefix + '_' + Math.round(T) + '.png'); await p.locator('#toy').screenshot({ path: f }); items.push([f, (lab ? lab + '  ' : '') + (T / 1000).toFixed(2) + ' s']); }
    return items;
  }

  if (on('run')) {
    const p = await page(); const t0 = Date.now(), fps = [];
    while (Date.now() - t0 < 90000) { await sleep(1000); fps.push((await p.evaluate(() => TOY.state().fps))); }
    const s = await st(p), k60 = s.killT.filter(t => t <= 60000).length, kinds = {};
    s.log.forEach(x => { kinds[x.kind] = (kinds[x.kind] || 0) + 1; });
    const at = k => { const e = s.log.find(x => x.kind === k); return e ? (e.T / 1000).toFixed(1) + ' s' : 'never'; };
    // kills per second while farming (outside the boss, the raid and the ceremonies' slow motion), over the first 40 s
    const k40 = s.killT.filter(t => t <= 40000).length;
    console.log('RUN 90 s untouched (real time, 1280 x 720)');
    console.log('  game clock', (s.T / 1000).toFixed(1), 's; kills', s.kills, '; kills/s over the 90 s', (s.kills / (s.T / 1000)).toFixed(2), '; first 40 s', (k40 / 40).toFixed(2), '; first 60 s', k60);
    console.log('  drops made', s.dropsMade, '; revealed by rarity [common..mythical]', JSON.stringify(s.drops), '; second lucks', s.lucky, '; variants', kinds.variant || 0);
    console.log('  drop times', s.log.filter(x => x.kind === 'drop').map(x => (x.T / 1000).toFixed(0) + ':' + x.n.rar + (x.n.luck ? x.n.luck[0] : '')).join(' '));
    console.log('  roll at', at('roll'), 'done', s.rollDone, '| boss intro', at('bossIntro'), 'won', s.bossWon, at('bossWon'), '| raid', at('raid'), 'fired', s.raidFired, 'won', s.raidWon, at('raidWon'), 'cut-ins', s.cutins);
    console.log('  mythical stop at', at('mythicStop'), '| chests opened', kinds.chestOpen || 0, '| crew signatures', kinds.sig || 0, '| hero skills', kinds.skill || 0, JSON.stringify(s.log.filter(x => x.kind === 'skill').map(x => x.n + '@' + (x.T / 1000).toFixed(0))));
    console.log('  most words on screen', s.wordsMax, '| book', JSON.stringify(s.book.rar), JSON.stringify(s.book.vari));
    console.log('  fps per second: min', Math.min(...fps.slice(2)), 'median', fps.slice().sort((a, c) => a - c)[fps.length >> 1], 'all', fps.join(','));
    // longest gap with nothing new (a kill, a drop, a skill, a signature, a reveal)
    const evT = s.log.filter(x => ['kill', 'drop', 'skill', 'sig', 'reveal', 'luck', 'chain', 'crewcut', 'lock'].includes(x.kind)).map(x => x.T).sort((a, c) => a - c); let gap = 0; for (let i = 1; i < evT.length; i++) gap = Math.max(gap, evT[i] - evT[i - 1]);
    console.log('  longest stretch with nothing new', (gap / 1000).toFixed(2), 's');
    await p.close();
  }

  if (on('clicks')) {
    const p = await page(); let dead = 0, total = 0; const res = [];
    async function click(name, xy, expectNot) {
      const n0 = (await st(p)).log.filter(x => x.kind === 'tap').length;
      await p.mouse.click(xy[0], xy[1]); await sleep(150);
      const taps = (await st(p)).log.filter(x => x.kind === 'tap').slice(n0), r = taps.length ? taps[taps.length - 1].n : null;
      total++; const bad = !r || (expectNot !== false && r === 'bg:ripple'); if (bad) dead++; res.push(name + '=' + (r || 'NOTHING')); }
    for (let round = 0; round < 3; round++) {
      const tg = await p.evaluate(() => TOY.targets());
      for (const k of ['style', 'weapon', 'fruit', 'ult', 'chest', 'book', 'clock', 'hero', 'sorrel', 'oro', 'brakka']) await click(k, tg[k]);
      for (const k of ['foe0', 'foe1', 'foe2', 'foe3']) { const t2 = await p.evaluate(() => TOY.targets()); if (t2[k]) await click(k, t2[k]); }
      await sleep(1500);
    }
    // a skill clicked the moment it is ready fires
    let fired = 'no', fireMs = -1;   // wait until the icon turns ready, click it, measure how long until the skill starts
    for (let i = 0; i < 200 && fired === 'no'; i++) { const ok = await p.evaluate(() => { const s = TOY.state(); return s.acts.indexOf('style') < 0 && TOY.isReady('style'); }); if (!ok) { await sleep(60); continue; }
      const tg = await p.evaluate(() => TOY.targets()), t0 = Date.now(), n0 = (await st(p)).log.length; await p.mouse.click(tg.style[0], tg.style[1]);
      for (let j = 0; j < 30; j++) { const nl = (await st(p)).log.slice(n0); const t = nl.find(x => x.kind === 'tap'), sk = nl.find(x => x.kind === 'skill' && x.n === 'style'); if (sk) { fired = t ? t.n : 'fired'; fireMs = Date.now() - t0; break; } await sleep(25); } }
    fired += ' in ' + fireMs + ' ms (round trip through the page)';
    // the chest during a reveal: skips ahead
    let s = await st(p); await p.evaluate(() => { const s = TOY.state(); });
    await p.evaluate(() => TOY.test.jump(Math.max(0, 16500 - TOY.state().T)));
    for (let i = 0; i < 120; i++) { s = await st(p); if (s.acts.includes('reveal')) break; await p.evaluate(() => TOY.test.jump(250)); }
    await p.evaluate(() => TOY.test.jump(400));
    { const tg = await p.evaluate(() => TOY.targets()); await click('chest-in-reveal', tg.chest); }
    // the boss and the Sea King
    await p.evaluate(() => TOY.test.jump(64000 - TOY.state().T));
    for (let i = 0; i < 20; i++) { s = await st(p); if (s.mode === 'boss') break; await p.evaluate(() => TOY.test.jump(300)); }
    for (let i = 0; i < 4; i++) { const tg = await p.evaluate(() => TOY.targets()); if (tg.boss) await click('boss', tg.boss); }
    await p.evaluate(() => TOY.test.jump(Math.max(0, 83000 - TOY.state().T)));
    for (let i = 0; i < 30; i++) { s = await st(p); if (s.mode === 'raid') break; await p.evaluate(() => TOY.test.jump(300)); }
    for (let i = 0; i < 8; i++) { const tg = await p.evaluate(() => TOY.targets()); if (tg.king) await click('king', tg.king); await sleep(80); }
    console.log('CLICKS', total, 'real mouse clicks, dead', dead); console.log('  ' + res.join('  ')); console.log('  style clicked when ready:', fired);
    await p.close();
  }

  if (on('strips')) {
    // find the moments from a first pass (the clock is a fixed grid, so a second run is the same run)
    let p = await page(); await p.evaluate(() => TOY.pause(true)); await p.evaluate(() => TOY.test.jump(95000 - TOY.state().T));
    const lg = (await st(p)).log; await p.close();
    const T = k => { const e = lg.find(x => x.kind === k); return e ? e.T : null; };
    const myth = T('mythicStop'), opens = lg.filter(x => x.kind === 'chestOpen').map(x => x.T), mOpen = opens.find(t => t > myth), mRev = lg.find(x => x.kind === 'mythicReveal' && x.T > myth).T, mLuck = lg.find(x => x.kind === 'luck' && x.T > mRev);
    p = await page(); let items = await shotsAt(p, [5000, 10000, 15000, 20000, 25000, 30000, 35000, 40000, 45000, 50000, 55000, 60000], 'f60');
    montage(path.join(OUT, 'first60.png'), 3, 0.5, items); await p.close();
    p = await page(); items = await shotsAt(p, [{ T: myth + 40, lab: 'kill: the screen stops' }, { T: myth + 700, lab: 'one pink thing' }, { T: myth + 1500, lab: 'into the chest' }, { T: mOpen - 300, lab: 'the chest glows pink' }, { T: mOpen + 400, lab: 'it bursts' }, { T: mRev + 700, lab: 'colour first' }, { T: mRev + 1700, lab: 'then the thing' }, { T: (mLuck ? mLuck.T : mRev + 2600) + 120, lab: 'second luck' }], 'drop');
    montage(path.join(OUT, 'drop.png'), 4, 0.5, items); await p.close();
    const raid = T('raid'), cuts = lg.filter(x => x.kind === 'crewcut').map(x => x.T), win = T('raidWon'), ch = lg.filter(x => x.kind === 'chain' && x.T > raid);
    p = await page(); items = await shotsAt(p, [{ T: raid + 900, lab: 'the Sea King rises' }, { T: raid + 1900, lab: 'five crews join' }, { T: ch[2] ? ch[2].T + 40 : raid + 3000, lab: 'chain' }, { T: cuts[0] + 500, lab: 'x5 CHAIN cut-in' }, { T: cuts[0] + 1050, lab: 'everyone leaps' }, { T: cuts[0] + 1260, lab: 'the hit' }, { T: win + 900, lab: 'he goes down' }, { T: (lg.find(x => x.kind === 'chestOpen' && x.T > win) || { T: win + 3500 }).T + 1700, lab: 'a chest for all: the reveal' }], 'raid');
    montage(path.join(OUT, 'raid.png'), 4, 0.5, items); await p.close();
    console.log('STRIPS first60.png drop.png raid.png; mythical stop', myth, 'chest', mOpen, 'reveal', mRev, '| raid', raid, 'cut-ins', cuts.join(','), 'won', win);
  }

  if (on('phone')) {
    const p = await page(844, 390); const box = await p.locator('#toy').boundingBox();
    const items = await shotsAt(p, [{ T: 9000, lab: 'farm' }, { T: 19500, lab: 'chest reveal' }, { T: 64500, lab: 'boss' }, { T: 86000, lab: 'raid' }], 'phone');
    montage(path.join(OUT, 'phone.png'), 2, 1, items);
    const s = await st(p), k = box.width / 422;
    console.log('PHONE canvas', box.width, 'x', box.height, '(', k, 'px per art px ); smallest text drawn', s.minText, 'art px =', s.minText * k, 'units; icons', 22 * k, 'units square');
    await p.close();
  }
  console.log('PAGE ERRORS', errs.length, errs.slice(0, 5).join(' | '));
  await b.close();
})();

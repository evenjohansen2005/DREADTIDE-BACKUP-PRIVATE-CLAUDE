/* SEA TOY proof: film strips + numbers.
   Run from inside the repo:  cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/seatoy/strip.js [minute] [speed] [boss] [variants]
   Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1
   Writes strips/minute.png, strips/boss.png, strips/variants.png; prints page errors, kills/s for A/B/C over 30 s,
   words visible on screen (max), the longest stretch with nothing new. */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/seatoy/index.html';
const MONT = `
import sys, json
from PIL import Image, ImageDraw
out, cols, scale = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); items = json.loads(sys.argv[4])
ims = [Image.open(f).convert('RGB') for f, _ in items]; w, h = ims[0].size; w2, h2 = int(w*scale), int(h*scale); rows = (len(ims)+cols-1)//cols
m = Image.new('RGB', (cols*w2+(cols+1)*6, rows*(h2+24)+6), (13,10,20)); d = ImageDraw.Draw(m)
for i, (im, (f, lab)) in enumerate(zip(ims, items)):
    x, y = 6+(i%cols)*(w2+6), 6+(i//cols)*(h2+24)
    m.paste(im.resize((w2, h2), Image.NEAREST if scale >= 1 else Image.BOX), (x, y+18)); d.text((x+2, y+3), lab, fill=(255,210,60))
m.save(out)`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const want = process.argv.slice(2), on = k => !want.length || want.includes(k);
  const b = await chromium.launch(), errs = [];
  async function fresh() {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    await p.goto(URL); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 }); return p;
  }
  const shot = async (p, name, items, lab) => { await p.evaluate(() => TOY.pause(true)); const f = path.join(TMP, name + '.png'); await p.locator('#toy').screenshot({ path: f }); await p.evaluate(() => TOY.pause(false)); items.push([f, lab]); };
  const st = p => p.evaluate(() => TOY.state());
  const mont = (name, cols, scale, items) => execFileSync('python3', ['-c', MONT, path.join(OUT, name), String(cols), String(scale), JSON.stringify(items)]);
  const waitLog = async (p, kind, after, timeout) => { const t0 = Date.now(); while (Date.now() - t0 < (timeout || 90000)) { const s = await st(p); const e = s.log.filter(x => x.kind === kind && x.T > (after || -1)); if (e.length) return { s, e: e[0] }; await sleep(25); } throw new Error('timeout waiting for ' + kind); };

  /* 1. an untouched minute at variant A: a frame every 5 s; words sampled every 250 ms; the longest stretch with nothing new */
  if (on('minute')) {
    const p = await fresh(), items = []; let maxWords = 0, maxList = [];
    const t0 = Date.now();
    for (let k = 0; k <= 12; k++) {
      while (Date.now() - t0 < k * 5000) { const w = await p.evaluate(() => TOY.words()); if (w.length > maxWords) { maxWords = w.length; maxList = w; } await sleep(250); }
      const s = await st(p); await shot(p, 'min' + k, items, `${k * 5}s  st${s.stage} k${s.kills} ${s.act || ''}${s.mate ? ' MATE' : ''}${s.gull ? ' GULL' : ''}`);
    }
    const s = await st(p), log = s.log.filter(e => e.T <= 60000), kinds = {}; log.forEach(e => kinds[e.kind] = (kinds[e.kind] || 0) + 1);
    const news = log.map(e => e.T).sort((a, c) => a - c); let gap = 0, at = 0, prev = 0; news.forEach(t => { if (t - prev > gap) { gap = t - prev; at = prev; } prev = t; });
    const big = log.filter(e => e.kind !== 'kill').map(e => e.T); let gap2 = 0, at2 = 0; prev = 0; big.forEach(t => { if (t - prev > gap2) { gap2 = t - prev; at2 = prev; } prev = t; });
    mont('minute.png', 4, 0.5, items);
    console.log('MINUTE (A): kills', s.kills, 'stage', s.stage, 'coins', s.coins, 'book', s.book, 'events', JSON.stringify(kinds));
    console.log('  words on screen (max over the minute):', maxWords, JSON.stringify(maxList));
    console.log('  longest stretch with nothing new (any event):', gap, 'ms at', at, '; without counting kills:', gap2, 'ms at', at2);
    await p.close();
  }

  /* 2. kills per second over 30 s for A, B, C (fresh page each, untouched) */
  if (on('speed')) {
    for (const v of ['A', 'B', 'C']) {
      const p = await fresh(); await p.evaluate(v => TOY.variant(v), v); await sleep(1500);
      const a = await st(p), t0 = Date.now(); await sleep(30000); const z = await st(p), wall = (Date.now() - t0) / 1000;
      console.log(`SPEED ${v}: ${z.kills - a.kills} kills in ${wall.toFixed(1)} s = ${((z.kills - a.kills) / wall).toFixed(2)} kills/s (game ms ${z.G - a.G})`);
      await p.close();
    }
  }

  /* 3. the boss: fight, fail on the timer, power-up, farm at the wall, retry, win, SEA 2 */
  if (on('boss')) {
    const p = await fresh(), items = []; await p.evaluate(() => TOY.speed(2));
    await p.evaluate(() => TOY.test.boss());
    let r = await waitLog(p, 'boss'); await sleep(900); await shot(p, 'b1', items, 'boss arrives');
    r = await waitLog(p, 'skill', r.e.T + 2500); await sleep(180); await shot(p, 'b2', items, 'skill on the boss');
    r = await waitLog(p, 'cutin'); await sleep(120); await shot(p, 'b3', items, 'ultimate cut-in');
    r = await waitLog(p, 'fail'); await sleep(450); await shot(p, 'b4', items, 'NOT YET (timer out)');
    r = await waitLog(p, 'power'); await sleep(1500); await shot(p, 'b5', items, 'power-up beat: +1 weapon');
    r = await waitLog(p, 'wall'); await sleep(3000); await shot(p, 'b6', items, 'farming stage 10');
    r = await waitLog(p, 'boss', r.e.T); await sleep(1500); await shot(p, 'b7', items, 'retry');
    r = await waitLog(p, 'cutin', r.e.T); await sleep(160); await shot(p, 'b8', items, 'finisher cut-in');
    r = await waitLog(p, 'bosswin'); await sleep(20); await shot(p, 'b9', items, 'boss down');
    await sleep(500); await shot(p, 'b10', items, 'boss down +1 s');
    r = await waitLog(p, 'skull'); await sleep(90); await shot(p, 'b11', items, 'skull breaks');
    await sleep(800); await shot(p, 'b12', items, 'SEA 2 slides in');
    r = await waitLog(p, 'sea'); await sleep(2500); await shot(p, 'b13', items, 'SEA 2 farming');
    await sleep(3000); await shot(p, 'b14', items, 'SEA 2 +3 s');
    mont('boss.png', 4, 0.5, items);
    const s = await st(p); console.log('BOSS: log', JSON.stringify(s.log.filter(e => !['kill', 'skill'].includes(e.kind)).map(e => e.kind + '@' + (e.T / 1000).toFixed(1))), 'sea', s.sea, 'weapon', s.weapon);
    await p.close();
  }

  /* 4. variants: A / B / C side by side (6 frames 150 ms apart each), then the second-luck looks, the gull and the crew assist */
  if (on('variants')) {
    const items = [];
    for (const v of ['A', 'B', 'C']) {
      const p = await fresh(); await p.evaluate(v => TOY.variant(v), v); await sleep(2600);
      for (let k = 0; k < 6; k++) { const s = await st(p); await shot(p, 'v' + v + k, items, `${v}  +${k * 150}ms  ${s.act || ''} k${s.kills}`); await sleep(150); }
      await p.close();
    }
    const p = await fresh(); await sleep(600);
    for (let k = 0; k < 3; k++) {   // three variant enemies
      await p.evaluate(() => TOY.test.variantEnemy());
      const t0 = Date.now(); let s; while (Date.now() - t0 < 15000) { s = await st(p); if (s.front && s.front.indexOf('plain') < 0 && s.front.endsWith(':in')) break; await sleep(30); }
      await sleep(250); await shot(p, 'vv' + k, items, 'variant ' + (s.front || ''));
      const k0 = s.kills; while ((await st(p)).kills === k0) await sleep(15); await sleep(60); await shot(p, 'vk' + k, items, 'variant kill (x5)');
    }
    await p.evaluate(() => TOY.test.gull()); await sleep(2600); await shot(p, 'g1', items, 'treasure gull');
    await p.evaluate(() => TOY.test.hitGull()); await sleep(120); await shot(p, 'g2', items, 'gull clicked');
    await sleep(1600); await shot(p, 'g3', items, 'x2 on the counter');
    await p.evaluate(() => { TOY.test.crew(); TOY.speed(0.25); });
    const t0 = Date.now(); while (Date.now() - t0 < 60000) { const s = await st(p); if (s.mate) break; await sleep(10); }
    for (let k = 0; k < 11; k++) { await shot(p, 'as' + k, items, 'assist +' + (k * 60) + ' game ms'); await sleep(240); }
    await p.evaluate(() => TOY.speed(1));
    mont('variants.png', 6, 0.33, items);
    await p.close();
  }
  console.log('page errors:', errs.length ? JSON.stringify(errs) : 'none');
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true });
})();

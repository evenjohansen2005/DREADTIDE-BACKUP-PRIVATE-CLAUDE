/* Brief 023 check. Run from the repo root:  node docs/redesign/v3/fxkit/pages/fight/lab/seatoy/check-023.js [clicks] [rate] [strip]
   clicks: real mouse clicks on every icon (4 skills, mate, book, gull, A/B/C) for 60 s, dead = no response logged within 250 ms;
           then each skill clicked the moment it turns ready: must fire within 700 ms.
   rate:   kills per minute, untouched, 60 s each for A, B, C.
   strip:  strips/fix-023.png, 8 deciding frames. Prints page errors. */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp023');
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
  const st = p => p.evaluate(() => TOY.state());
  const taps = async p => (await st(p)).log.filter(x => x.kind === 'tap');

  if (on('clicks')) {
    const p = await fresh(); const res = {}; let dead = 0, total = 0;
    const names = ['fruit', 'style', 'weapon', 'ult', 'mate', 'book', 'gull'];
    await p.evaluate(() => TOY.test.gull());
    const t0 = Date.now(); let k = 0;
    while (Date.now() - t0 < 60000) {
      const tg = await p.evaluate(() => TOY.targets()); let n = names[k++ % names.length];
      if (n === 'gull' && !tg.gull) continue;
      const before = (await taps(p)).length; await p.mouse.click(tg[n][0], tg[n][1]); await sleep(250);
      const after = await taps(p), got = after.slice(before).filter(x => x.n.startsWith(n + ':'));
      total++; res[n] = res[n] || { clicks: 0, dead: 0, fire: 0, deny: 0, open: 0 }; res[n].clicks++;
      if (!got.length) { dead++; res[n].dead++; } else res[n][got[0].n.split(':')[1]]++;
      await sleep(150);
    }
    for (const v of ['A', 'C', 'B']) { total++; await p.click(`[data-v="${v}"]`); const s = await st(p); if (s.variant !== v) dead++; res['btn' + v] = s.variant === v ? 'ok' : 'DEAD'; }
    console.log('CLICKS dead', dead, 'of', total, JSON.stringify(res));
    // fire on ready: click each skill the moment its border turns gold
    const fired = {};
    for (let i = 0; i < 4; i++) {
      const n = ['fruit', 'style', 'weapon', 'ult'][i]; let ok = 'never ready';
      const tA = Date.now();
      while (Date.now() - tA < 30000) {
        const s = await st(p); if (s.ready[i] && s.mode === 'farm') {
          const tg = await p.evaluate(() => TOY.targets()); const L0 = s.log.length; const c0 = Date.now(); await p.mouse.click(tg[n][0], tg[n][1]);
          let hit = null; while (Date.now() - c0 < 700) { const s2 = await st(p); hit = s2.log.slice(L0).find(x => x.kind === 'skill' && x.n === n); if (hit) break; await sleep(20); }
          const tp = (await st(p)).log.slice(L0).find(x => x.kind === 'tap'); ok = hit ? 'fired ' + (Date.now() - c0) + 'ms' : 'tap=' + (tp && tp.n) + ' (auto took it first?)'; break;
        }
        await sleep(15);
      }
      fired[n] = ok;
    }
    console.log('FIRE ON READY', JSON.stringify(fired));
    await p.close();
  }

  if (on('rate')) {
    for (const v of ['A', 'B', 'C']) {
      const p = await fresh(); await p.evaluate(v => TOY.variant(v), v); const s0 = await st(p); const t0 = Date.now(); await sleep(60000); const s1 = await st(p);
      console.log('RATE', v, 'kills/min', Math.round((s1.kills - s0.kills) * 60000 / (Date.now() - t0)), 'game/real', ((s1.G - s0.G) / (s1.T - s0.T)).toFixed(2), 'stage', s1.stage, 'mode', s1.mode);
      await p.close();
    }
  }

  if (on('strip')) {
    const items = []; const p = await fresh();
    const shot = async (name, lab) => { await p.evaluate(() => TOY.pause(true)); const f = path.join(TMP, name + '.png'); await p.locator('#toy').screenshot({ path: f }); await p.evaluate(() => TOY.pause(false)); items.push([f, lab]); };
    // 1 a variant arriving: solid from its first frame
    await p.evaluate(() => { TOY.test.variantEnemy(); TOY.speed(0.5); });
    let t0 = Date.now(); while (Date.now() - t0 < 20000) { const s = await st(p); if (s.front && s.front.indexOf('plain') < 0 && s.front.endsWith(':in')) break; await sleep(10); }
    await sleep(40); await shot('a1', '1 variant just arrived (solid)');
    // 2 the mate at his held beat (head on screen)
    await p.evaluate(() => { TOY.test.crew(); TOY.speed(0.25); });
    t0 = Date.now(); while (Date.now() - t0 < 30000) { const s = await st(p); if (s.mate) break; await sleep(10); }
    await sleep(900); await shot('a2', '2 mate held beat (slow-mo)'); await p.evaluate(() => TOY.speed(1));
    // 3 a tap on a charging icon: no-shake + ring pulse
    await sleep(1500); let s = await st(p); let i = s.ready.indexOf(false); if (i < 0) i = 3;
    const nm = ['fruit', 'style', 'weapon', 'ult'][i]; let tg = await p.evaluate(() => TOY.targets());
    await p.mouse.click(tg[nm][0], tg[nm][1]); await sleep(60); await shot('a3', '3 tap on charging ' + nm + ' (shake+ring)');
    // 4 the book pips
    await p.evaluate(() => TOY.speed(1)); tg = await p.evaluate(() => TOY.targets()); await p.mouse.click(tg.book[0], tg.book[1]); await sleep(100); await shot('a4', '4 book tapped: 9 pips, caught ones lit');
    // 5-6 boss 1: the 9999 against the bar, then the win
    await p.evaluate(() => { TOY.test.boss(); TOY.speed(1); });
    t0 = Date.now(); let pre = null; while (Date.now() - t0 < 40000) { s = await st(p); if (s.mode === 'boss' && s.bossLeft !== null) pre = s.bossLeft; if (s.log.some(x => x.kind === 'finisher')) break; await sleep(20); }
    await p.evaluate(() => TOY.speed(0.5)); t0 = Date.now(); let lastLeft = pre; while (Date.now() - t0 < 15000) { s = await st(p); if (s.mode === 'win') break; await sleep(10); }
    await sleep(140); await shot('a5', '5 boss 1: 9999 lands, bar left ' + pre + ' -> 0');
    await p.evaluate(() => TOY.speed(1)); await sleep(1400); await shot('a6', '6 boss 1 won, skull breaks');
    // 7-8 sea 2: the wall says NOT YET, then the gold blade
    await p.evaluate(() => { TOY.speed(4); }); t0 = Date.now(); while (Date.now() - t0 < 30000) { s = await st(p); if (s.sea === 2 && s.mode === 'farm') break; await sleep(50); }
    await p.evaluate(() => TOY.test.boss()); t0 = Date.now(); while (Date.now() - t0 < 60000) { s = await st(p); if (s.mode === 'fail') break; await sleep(20); }
    await p.evaluate(() => TOY.speed(1)); await sleep(700); s = await st(p); await shot('a7', '7 sea 2 wall: NOT YET at ' + Math.round(s.bossHp * 100) + '% (timer out)');
    t0 = Date.now(); while (Date.now() - t0 < 20000) { s = await st(p); if (s.weapon > 0 && s.mode === 'farm') break; await sleep(30); }
    await sleep(800); await shot('a8', '8 +1 = gold blade on the sword icon');
    execFileSync('python3', ['-c', MONT, path.join(OUT, 'fix-023.png'), '4', '0.5', JSON.stringify(items)]);
    console.log('STRIP', path.join(OUT, 'fix-023.png'));
    await p.close();
  }
  console.log('PAGE ERRORS', errs.length, errs.length ? JSON.stringify(errs.slice(0, 5)) : '');
  await b.close();
})();

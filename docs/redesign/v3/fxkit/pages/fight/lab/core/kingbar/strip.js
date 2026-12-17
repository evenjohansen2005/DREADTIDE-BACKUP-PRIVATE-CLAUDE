/* Strips for the KING BAR toy (brief 032). Run from the repo root:
     node docs/redesign/v3/fxkit/pages/fight/lab/core/kingbar/strip.js [main] [phone] [names]
   Every frame: the toy paused and moved on by TOY.advance (16 ms steps), so strips repeat exactly.
   main: 12 frames of an untouched run at 1280 x 720. phone: 6 frames at 844 x 390. names: one strip per way of showing the name
   (name1 SKY, name2 SHIP, name3 FACE), each for another player's King and for YOUR King (horn), at 844 x 390. */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core/kingbar/index.html';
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
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const want = process.argv.slice(2), on = k => !want.length || want.includes(k);
  const b = await chromium.launch(), errs = [];
  async function fresh(w, h, v) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(String(e)));
    await p.goto(URL + (v ? '?v=' + v : '')); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
    await p.evaluate(() => { TOY.pause(true); TOY.test.mute(true); }); return p;
  }
  const adv = (p, ms) => p.evaluate(m => TOY.advance(m), ms), st = p => p.evaluate(() => TOY.state());
  async function shot(p, name) { const f = path.join(TMP, name + '.png'); await p.screenshot({ path: f }); return f; }
  function montage(out, cols, scale, items) { execFileSync('python3', ['-c', MONT, path.join(OUT, out), String(cols), String(scale), JSON.stringify(items)]); console.log('wrote', out); }
  async function until(p, fn, step) { let s = await st(p); while (!fn(s)) { await adv(p, step || 100); s = await st(p); } return s; }
  const lastT = (s, k) => s.log.filter(l => l.kind === k).pop().T;

  if (on('main')) {
    const p = await fresh(1280, 720, 1), items = [];
    const lab = s => `${(s.T / 1000).toFixed(1)}s bar ${s.bar}/${s.barMax}`;
    for (const t of [4000, 30000, 56000]) { await adv(p, t - (await st(p)).T); const s = await st(p); items.push([await shot(p, 'm' + t), lab(s) + (t === 4000 ? ' names one by one' : t === 30000 ? ' the server fills it' : ' >80%: shadow under the sea')]); }
    let s = await until(p, s => s.raid); const r0 = lastT(s, 'raid'), who = s.raid.who;
    const R = async (dt, l) => { await adv(p, r0 + dt - (await st(p)).T); items.push([await shot(p, 'mr' + dt), `+${(dt / 1000).toFixed(1)}s ${l}`]); };
    await R(350, `full: PLAYER ${who + 1} tipped it; the camera pulls back`); await R(900, 'his name across the sky'); await R(1900, 'the King rises, many ships tall');
    await R(4200, 'the server fires; taps chain');
    s = await until(p, s => s.raid.cuts > 0, 50); await adv(p, 520); items.push([await shot(p, 'mcut'), 'x5: CREW STRIKE, eight faces']);
    s = await until(p, s => s.raid.dead); await adv(p, 600); items.push([await shot(p, 'mdie'), 'he sinks']);
    s = await until(p, s => s.raid.chest); await adv(p, 1100); items.push([await shot(p, 'mpay'), 'everyone is paid; the summoner x2']);
    s = await until(p, s => !s.raid); await adv(p, 3000); items.push([await shot(p, 'mafter'), 'back on deck; bar empty; his crown flag']);
    montage('main.png', 3, 0.5, items); await p.close();
  }
  if (on('phone')) {
    const p = await fresh(844, 390, 1), items = [];
    await adv(p, 3500); items.push([await shot(p, 'p1'), '0:03 names over the ships']);
    await adv(p, 55000); items.push([await shot(p, 'p2'), '0:58 the bar nearly full']);
    let s = await until(p, s => s.raid); const r0 = lastT(s, 'raid');
    await adv(p, r0 + 500 - (await st(p)).T); items.push([await shot(p, 'p3'), 'pull-back + name']);
    await adv(p, 4500); items.push([await shot(p, 'p4'), 'the raid on a phone']);
    await p.evaluate(() => TOY.test.variant(1)); s = await until(p, s => !s.raid, 200); await adv(p, 2000);
    const tg = await p.evaluate(() => TOY.targets()); await p.mouse.click(tg.horn[0], tg.horn[1]); await adv(p, 300); items.push([await shot(p, 'p5'), 'HORN: the bar fills in gold']);
    await adv(p, 1300); items.push([await shot(p, 'p6'), 'YOUR SEA KING']);
    montage('phone.png', 2, 1, items); await p.close();
  }
  if (on('names')) {
    for (const v of [1, 2, 3]) {
      const items = [];
      for (const who of [5, 0]) {
        const p = await fresh(844, 390, v); await adv(p, 3000); await p.evaluate(w => TOY.test.raid(w), who); let cur = 0;
        for (const dt of [500, 1100, 2000, 2700]) { await adv(p, dt - cur); cur = dt; items.push([await shot(p, `n${v}_${who}_${dt}`), `${who ? 'PLAYER 6' : 'YOU'} +${dt}ms`]); }
        await p.close();
      }
      montage(`name${v}.png`, 4, 0.5, items);
    }
  }
  console.log('page errors', errs.length, errs.slice(0, 3));
  await b.close();
})();

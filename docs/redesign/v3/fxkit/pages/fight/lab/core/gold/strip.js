/* Strips for the GOLD WINDOW toy (brief 032). Run from the repo root:  node docs/redesign/v3/fxkit/pages/fight/lab/core/gold/strip.js [main] [phone]
   Every frame is taken with the toy paused and moved on by TOY.advance (16 ms steps), so the strips repeat exactly.
   main: 1280 x 720, 12 frames = 4 per concept (window open, its gold part, the full form, the lucky drop: both rolls side by side).
   phone: 844 x 390, the gold part in each concept + the lucky drop, at 1:1. */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core/gold/index.html';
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
const KN_HOLD = 420; const NAMES = { 1: 'RING ON THE ICON', 2: 'RING ON THE FOE', 3: 'GLINT ON THE HERO' };
const SLOT = { 1: 'style', 2: 'weapon', 3: 'ult' };
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const want = process.argv.slice(2), on = k => !want.length || want.includes(k);
  const b = await chromium.launch(), errs = [];
  async function fresh(w, h, c) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(URL + '?c=' + c); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
    await p.evaluate(() => { TOY.pause(true); TOY.test.mute(true); }); return p;
  }
  const adv = (p, ms) => p.evaluate(m => TOY.advance(m), ms);
  const st = p => p.evaluate(() => { const s = TOY.state(); delete s.log; return s; });
  async function shot(p, name) { const f = path.join(TMP, name + '.png'); await p.screenshot({ path: f }); return f; }
  function montage(out, cols, scale, items) { execFileSync('python3', ['-c', MONT, path.join(OUT, out), String(cols), String(scale), JSON.stringify(items)]); console.log('wrote', out); }
  /* one concept: the wanted slot's window (earlier windows are tapped gold so a die is banked), then its full form and the lucky drop */
  async function run(p, c, tag, frames) {
    const slot = SLOT[c], items = [];
    for (let guard = 0; guard < 4000; guard++) { const s = await st(p); if (s.win && s.win.n === slot) break; if (s.win && s.win.gold) await p.evaluate(() => TOY.test.tapWin()); await adv(p, 16); }
    let s = await st(p); await adv(p, Math.max(0, Math.round(s.win.dur * 0.3) - s.win.age)); s = await st(p);
    if (frames.includes('open')) items.push([await shot(p, tag + 'open'), `${c} ${NAMES[c]}: ${slot} window opens`]);
    await adv(p, Math.round(s.win.dur * ((s.win.g0 + s.win.g1) / 2 - 0.3)));
    if (frames.includes('gold')) items.push([await shot(p, tag + 'gold'), `${c}: its GOLD part (tap now)`]);
    await p.evaluate(() => TOY.test.tapWin()); await adv(p, slot === 'ult' ? 420 : 330);
    if (frames.includes('full')) items.push([await shot(p, tag + 'full'), `${c}: gold tap -> FULL form, a die banked`]);
    await p.evaluate(() => TOY.test.nextDrop());
    for (let guard = 0; guard < 2000; guard++) { const d = await p.evaluate(() => TOY.test.drops()); const w = d.find(x => x.die && !x.loser); if (w && w.age >= w.tOpen - KN_HOLD + 40) break; await adv(p, 16); }
    if (frames.includes('dice')) items.push([await shot(p, tag + 'dice'), `${c}: lucky drop, BOTH rolls shown, worse one breaks`]);
    return items;
  }
  if (on('main')) {
    let items = [];
    for (const c of [1, 2, 3]) { const p = await fresh(1280, 720, c); items = items.concat(await run(p, c, 'm' + c, ['open', 'gold', 'full', 'dice'])); await p.close(); }
    montage('main.png', 4, 0.5, items);
  }
  if (on('phone')) {
    let items = [];
    for (const c of [1, 2, 3]) { const p = await fresh(844, 390, c); items = items.concat(await run(p, c, 'p' + c, c === 3 ? ['gold', 'dice'] : ['gold'])); await p.close(); }
    montage('phone.png', 2, 1, items);
  }
  console.log('page errors', errs.length, errs.slice(0, 3));
  await b.close();
})();

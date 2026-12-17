/* Strips for THE CUTAWAY SHIP (brief 038). Run from the repo root:
     node docs/redesign/v3/fxkit/pages/fight/lab/stage/cutaway/strip.js [first60] [still] [phone] [views]
   Every frame is taken with the toy paused and moved on by TOY.advance (game logic in 16 ms steps), so the strips are repeatable.
   first60: 12 frames, one every 5 s, untouched (the SHIP view it opens on), 1280 x 720 shown at half size.
   still:   one 1600 x 900 frame mid-fight (SHIP view).   phone: 844 x 390, the three views and the big beats.   views: one moment, three views, 1280 x 720. */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/stage/cutaway/index.html';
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
  async function fresh(w, h) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(URL); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
    await p.evaluate(() => { TOY.pause(true); TOY.test.mute(true); }); return p;
  }
  const adv = (p, ms) => p.evaluate(m => TOY.advance(m), ms);
  const st = p => p.evaluate(() => TOY.state());
  async function shot(p, name) { const f = path.join(TMP, name + '.png'); await p.screenshot({ path: f }); return f; }
  function montage(out, cols, scale, items) { execFileSync('python3', ['-c', MONT, path.join(OUT, out), String(cols), String(scale), JSON.stringify(items)]); console.log('wrote', out); }

  if (on('first60')) {
    const p = await fresh(1280, 720), items = []; let cur = 0;
    for (let t = 0; t < 60000; t += 5000) { await adv(p, t - cur); cur = t; const s = await st(p); items.push([await shot(p, 'f60_' + t), `${t / 1000}s ${s.mode} kills ${s.kills} coins ${s.coins} pile ${s.pile}px items ${s.hold} brig ${s.brig.length}`]); }
    montage('first60.png', 3, 0.5, items); await p.close();
  }
  if (on('still')) {
    const p = await fresh(1600, 900); await adv(p, 20600); const f = await shot(p, 'still');
    fs.copyFileSync(f, path.join(OUT, 'still.png')); console.log('wrote still.png'); await p.close();
  }
  if (on('views')) {
    const p = await fresh(1280, 720), items = [];
    await adv(p, 9000);
    for (const v of ['deck', 'ship', 'sea']) { await p.evaluate(v => TOY.view(v), v); await adv(p, 800); items.push([await shot(p, 'v_' + v), v.toUpperCase() + ' (camera glides 700 ms; the fight keeps running)']); }
    await p.evaluate(() => TOY.view('deck')); await adv(p, 350); items.push([await shot(p, 'v_mid'), 'mid-glide SEA -> DECK']);
    montage('views.png', 2, 0.5, items); await p.close();
  }
  if (on('phone')) {
    const p = await fresh(844, 390), items = [];
    await adv(p, 5200); items.push([await shot(p, 'ph_ship'), 'SHIP view (opens here): fight on top, the crew below']);
    await p.evaluate(() => TOY.view('deck')); await adv(p, 900); items.push([await shot(p, 'ph_deck'), 'DECK view: the fight close-up']);
    let s0 = await st(p); while (!s0.log.some(l => l.kind === 'drop')) { await adv(p, 50); s0 = await st(p); } await adv(p, 650); items.push([await shot(p, 'ph_drop'), 'DECK: a drop climbs its colours']);
    await p.evaluate(() => TOY.view('ship')); let s = await st(p); while (s.mode !== 'roll') { await adv(p, 100); s = await st(p); } await adv(p, 1560); items.push([await shot(p, 'ph_roll'), 'SHIP: the 0:40 roll, third lock bursts gold']);
    s = await st(p); while (s.mode !== 'vs') { await adv(p, 100); s = await st(p); } await adv(p, 1200); items.push([await shot(p, 'ph_vs'), 'the boss ship sails in; his strength vs yours']);
    s = await st(p); while (!s.brig.includes('brasswick')) { await adv(p, 200); s = await st(p); } await adv(p, 300); items.push([await shot(p, 'ph_brig'), 'beaten: Brasswick is in the brig']);
    s = await st(p); while (!(s.raid && s.raid.fight)) { await adv(p, 200); s = await st(p); } await adv(p, 2400); items.push([await shot(p, 'ph_raid'), 'SEA view by itself: the Sea King, crew out of the hatch']);
    s = await st(p); while (!(s.raid && s.raid.chest)) { await adv(p, 200); s = await st(p); } await adv(p, 1400); items.push([await shot(p, 'ph_chest'), 'the raid chest: loot for each, yours to the hold']);
    montage('phone.png', 2, 1, items); await p.close();
  }
  console.log('page errors', errs.length, errs.slice(0, 3));
  await b.close();
})();

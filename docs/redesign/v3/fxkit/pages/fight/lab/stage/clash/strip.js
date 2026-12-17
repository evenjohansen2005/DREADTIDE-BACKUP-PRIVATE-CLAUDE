/* Strips for the BOARDING CLASH staging (brief 038). Run from the repo root:
     node docs/redesign/v3/fxkit/pages/fight/lab/stage/clash/strip.js [first60] [still] [sink] [looks] [phone]
   Every frame is taken with the toy paused and moved on by TOY.advance (16 ms steps of the real game logic), so the strips repeat exactly.
   No captions in or under frames (COMMON 23): the labels stay in this file only.
   first60 / sink / looks at 1280 x 720, still at 1600 x 900, phone at 844 x 390. */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/stage/clash/index.html';
const MONT = `
import sys, json
from PIL import Image, ImageDraw
out, cols, scale = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); items = json.loads(sys.argv[4])
ims = [Image.open(f).convert('RGB') for f, _ in items]; w, h = ims[0].size; w2, h2 = int(w*scale), int(h*scale); rows = (len(ims)+cols-1)//cols
m = Image.new('RGB', (cols*w2+(cols+1)*6, rows*(h2+6)+6), (13,10,20))
for i, (im, (f, lab)) in enumerate(zip(ims, items)):
    x, y = 6+(i%cols)*(w2+6), 6+(i//cols)*(h2+6)
    m.paste(im.resize((w2, h2), Image.NEAREST if scale >= 1 else Image.BOX), (x, y))   # no captions (COMMON 23)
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
  async function until(p, fn, step) { let s = await st(p); let n = 0; while (!fn(s) && n++ < 3000) { await adv(p, step || 50); s = await st(p); } return s; }

  if (on('first60')) {
    const p = await fresh(1280, 720), items = []; let cur = 0;
    for (let t = 0; t < 60000; t += 5000) { await adv(p, t - cur); cur = t; const s = await st(p); items.push([await shot(p, 'f60_' + t), `${t / 1000}s ${s.ship || '-'} kills ${s.kills} ships ${s.shipsBeaten} coins ${s.coins}`]); }
    montage('first60.png', 3, 0.5, items); await p.close();
  }
  if (on('sink')) {   // the second ship (the fog lugger) beaten: shelled, blown up, burning, tilting, sinking; the third slides in
    const p = await fresh(1280, 720), items = [];
    let s = await until(p, s => s.log.filter(l => l.kind === 'shipdown').length >= 2);
    if (!s.log.filter(l => l.kind === "shipdown")[1]) console.log("NO SECOND SHIPDOWN", s.T, s.ship, s.kills, errs);
    const t0 = s.log.filter(l => l.kind === 'shipdown')[1].T; let cur = s.T;
    const T = [[0, 'captain down: crew beaten'], [450, 'your gun shells her'], [950, 'the powder room goes up; the prize'], [1500, 'burning; the lines snap'], [2100, 'she tilts; the plank falls'], [2700, 'she sinks; the next one comes'], [3500, 'the next ship slides in'], [4300, 'locked: plank down, first boarder']];
    for (const [t, lab] of T) { await adv(p, Math.max(0, t0 + t - cur)); cur = Math.max(cur, t0 + t); items.push([await shot(p, 'sink_' + t), `+${t}ms ${lab}`]); }
    montage('sink.png', 4, 0.5, items); await p.close();
  }
  if (on('looks')) {   // each ship look locked to yours, and the flagship's boss
    const p = await fresh(1280, 720), items = [], seen = {};
    let s = await st(p);
    while (Object.keys(seen).length < 4 && s.T < 120000) {
      const lk = s.ship && s.ship.split(':'); if (lk && lk[1] === 'locked' && !seen[lk[0]]) { await adv(p, 900); seen[lk[0]] = 1; items.push([await shot(p, 'look_' + lk[0]), lk[0] === 'flag' ? 'FLAGSHIP (its captain is the boss)' : 'ship look: ' + lk[0]]); }
      await adv(p, 200); s = await st(p);
    }
    montage('looks.png', 2, 0.5, items); await p.close();
  }
  if (on('still')) {
    const p = await fresh(1600, 900);
    await adv(p, 23800); const f = await shot(p, 'still'); fs.copyFileSync(f, path.join(OUT, 'still.png')); console.log('wrote still.png', JSON.stringify((({ ship, kills, coins }) => ({ ship, kills, coins }))(await st(p))));
    await p.close();
  }
  if (on('phone')) {
    const p = await fresh(844, 390), items = [];
    await adv(p, 2600); items.push([await shot(p, 'ph_fight'), 'the duel; the ships trade fire']);
    let s = await until(p, s => s.log.some(l => l.kind === 'shipdown')); const t1 = s.log.find(l => l.kind === 'shipdown').T; await adv(p, t1 + 1150 - s.T); items.push([await shot(p, 'ph_burn'), 'their crew beaten: it blows up, the prize climbs']);
    await adv(p, 1200); items.push([await shot(p, 'ph_sink'), 'it tilts and sinks']);
    s = await until(p, s => s.log.some(l => l.kind === 'ship' && l.n === 'flag'), 200); await adv(p, 900); items.push([await shot(p, 'ph_flag'), 'the FLAGSHIP slides in']);
    s = await until(p, s => s.mode === 'boss', 100); await adv(p, 2500); items.push([await shot(p, 'ph_boss'), 'its captain leaps the gap: the boss']);
    s = await until(p, s => s.bossWon > 0, 100); await adv(p, 2600); items.push([await shot(p, 'ph_flagsink'), 'the flagship goes down']);
    montage('phone.png', 2, 1, items); await p.close();
  }
  console.log('page errors', errs.length, errs.slice(0, 3));
  await b.close();
})();

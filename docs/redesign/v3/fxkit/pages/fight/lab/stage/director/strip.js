/* Strips for THE DIRECTOR'S CAMERA (brief 038). Run from the repo root:
     node docs/redesign/v3/fxkit/pages/fight/lab/stage/director/strip.js [first60] [still] [phone] [camera]
   Every frame is taken with the toy paused and moved on by TOY.advance (16 ms steps), so strips are repeatable.
   first60: 12 frames, one every 5 s, at 844 x 390 (phone).  still: one 1600 x 900 frame mid-fight.  phone: four set pieces at 844 x 390.
   camera: each camera move at its peak (label = the move, zoom), and the same two moves with REDUCE MOTION on. */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/stage/director/index.html';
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
  async function fresh(w, h, still) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(URL + (still ? '?motion=still' : '?motion=on')); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
    await p.evaluate(() => { TOY.pause(true); TOY.test.mute(true); }); return p;
  }
  const adv = (p, ms) => p.evaluate(m => TOY.advance(m), ms);
  const st = p => p.evaluate(() => TOY.state());
  async function shot(p, name) { const f = path.join(TMP, name + '.png'); await p.screenshot({ path: f }); return f; }
  function montage(out, cols, scale, items) { execFileSync('python3', ['-c', MONT, path.join(OUT, out), String(cols), String(scale), JSON.stringify(items)]); console.log('wrote', out); }
  async function until(p, test, step) { let s = await st(p); while (!test(s) && s.T < 130000) { await adv(p, step || 50); s = await st(p); } return s; }
  const camLab = s => `zoom ${s.cam.z.toFixed(2)} roll ${(s.cam.roll * 57.3).toFixed(1)}deg hero margin ${Math.round(s.cam.heroMargin)}`;

  if (on('first60')) {
    const p = await fresh(844, 390), items = []; let cur = 0;
    for (let t = 0; t < 60000; t += 5000) { await adv(p, t - cur); cur = t; const s = await st(p); items.push([await shot(p, 'f60_' + t), `${t / 1000}s ${s.mode} kills ${s.kills} coins ${s.coins} | ${camLab(s)}`]); }
    montage('first60.png', 3, 0.75, items); await p.close();
  }
  if (on('still')) {   // mid-fight, 1600 x 900: a crit punch-in landing
    const p = await fresh(1600, 900); await adv(p, 20000);
    let s = await until(p, s => s.log.filter(l => l.kind === 'crit').length > 0 && s.log.filter(l => l.kind === 'crit').pop().T > 20000, 30);
    await adv(p, 110); fs.copyFileSync(await shot(p, 'still'), path.join(OUT, 'still.png')); console.log('wrote still.png', camLab(await st(p))); await p.close();
  }
  if (on('phone')) {
    const p = await fresh(844, 390), items = [];
    let s = await until(p, s => s.log.some(l => l.kind === 'drop' && /^[34]/.test(String(l.n)))); await adv(p, 900); s = await st(p); items.push([await shot(p, 'ph_drop'), 'rare drop: the column climbs, camera leans in | ' + camLab(s)]);
    s = await until(p, s => s.mode === 'roll', 100); await adv(p, 1560); s = await st(p); items.push([await shot(p, 'ph_roll'), 'the roll: push on the chest | ' + camLab(s)]);
    s = await until(p, s => s.mode === 'vs', 100); await adv(p, 1300); s = await st(p); items.push([await shot(p, 'ph_whip'), 'WHIP-PAN: his ship comes alongside | ' + camLab(s)]);
    s = await until(p, s => s.raid && s.raid.fight, 200); await adv(p, 2600); s = await st(p); items.push([await shot(p, 'ph_raid'), 'Sea King: pull back | ' + camLab(s)]);
    montage('phone.png', 2, 1, items); await p.close();
  }
  if (on('camera')) {
    const items = [];
    for (const still of [false, true]) {
      const p = await fresh(844, 390, still), tag = still ? 'REDUCE MOTION: ' : '';
      let s;
      if (!still) { await adv(p, 2500); s = await st(p); items.push([await shot(p, 'c_neutral'), 'resting framing (low angle, drift) | ' + camLab(s)]); }
      s = await until(p, s => s.log.some(l => l.kind === 'crit'), 16); await adv(p, 90); s = await st(p); items.push([await shot(p, 'c_crit' + still), tag + 'CRIT punch-in + freeze | ' + camLab(s)]);
      if (!still) { const T0 = (await st(p)).T; s = await until(p, s => s.log.some(l => l.kind === 'cam' && l.n === 'elite' && l.T > T0), 16); await adv(p, 700); s = await st(p); items.push([await shot(p, 'c_elite'), 'slow push: a violet elite steps aboard | ' + camLab(s)]); }
      if (!still) { s = await until(p, s => s.log.some(l => l.kind === 'cam' && l.n === 'skill') && s.T > 9000, 16); await adv(p, 350); s = await st(p); items.push([await shot(p, 'c_skill'), 'skill: push toward the contact | ' + camLab(s)]); }
      s = await until(p, s => s.mode === 'vs', 100); await adv(p, 1250); s = await st(p); items.push([await shot(p, 'c_whip' + still), tag + 'WHIP-PAN to the boss ship | ' + camLab(s)]);
      if (!still) { s = await until(p, s => s.mode === 'boss', 100); await adv(p, 2200); s = await st(p); items.push([await shot(p, 'c_boss'), 'boss fight: slight pull back | ' + camLab(s)]); }
      await p.close();
    }
    montage('camera.png', 3, 0.75, items);
  }
  console.log('page errors', errs.length, errs.slice(0, 3));
  await b.close();
})();

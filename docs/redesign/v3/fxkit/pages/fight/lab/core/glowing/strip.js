/* Strips for THE GLOWING ONE (brief 032). Run from the repo root:  node docs/redesign/v3/fxkit/pages/fight/lab/core/glowing/strip.js [main] [phone]
   Every frame is taken with the toy paused and moved on by TOY.advance (16 ms steps), so the strips are repeatable.
   main: 12 frames at 1600 x 900 (the scaled-up view); phone: 4 frames at 844 x 390. */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core/glowing/index.html';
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
  async function fresh(w, h, q) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(String(e)));
    await p.goto(URL + (q || '')); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
    await p.evaluate(() => { TOY.pause(true); TOY.test.mute(true); }); p.cur = 0; return p;
  }
  const st = p => p.evaluate(() => TOY.state());
  async function to(p, T) { if (T > p.cur) { await p.evaluate(m => TOY.advance(m), T - p.cur); p.cur = T; } }
  async function until(p, fn) { for (let i = 0; i < 4000; i++) { const s = await st(p); const r = fn(s); if (r !== undefined && r !== null && r !== false) return r; await p.evaluate(() => TOY.advance(50)); p.cur = s.T + 50; } throw new Error('until timeout'); }
  async function shot(p, name) { const f = path.join(TMP, name + '.png'); await p.screenshot({ path: f }); return f; }
  function montage(out, cols, scale, items) { execFileSync('python3', ['-c', MONT, path.join(OUT, out), String(cols), String(scale), JSON.stringify(items)]); console.log('wrote', out); }
  const NAMES = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'MYTHICAL'];
  async function haulFrames(p, items, pre, n, pick) {   // frames of the next haul: kicked open, the row, chosen bundles climbing / at the top / opened
    const hT = await until(p, s => { const l = s.log.filter(x => x.kind === 'haul').pop(); return l && l.T > p.cur - 60 ? l.T : null; });
    p.cur = (await st(p)).T;
    await to(p, hT + 140); items.push([await shot(p, pre + 'kick'), `${(hT / 1000).toFixed(0)}s THE HAUL: the captain kicks the pile open`]);
    const ds = (await p.evaluate(() => TOY.test.drops())).filter(d => d.haul).sort((a, b) => a.cs - b.cs);
    await to(p, ds[0].T0 + ds[0].cs - 260); items.push([await shot(p, pre + 'row'), `the bundles hang in a row, by the colour they glowed (${ds.length})`]);
    for (const [d, ph] of pick(ds)) { const t = ph === 'climb' ? d.T0 + d.cs + Math.max(40, (d.tTop - d.cs) * 0.6) : ph === 'top' ? d.T0 + d.tTop + 60 : d.T0 + d.tOpen + 120;
      await to(p, t); items.push([await shot(p, pre + d.id + ph), `${NAMES[d.floor]} glow -> ${ph === 'climb' ? 'climbing' : ph === 'top' ? 'STOPS at ' + NAMES[d.tier] : 'opens: ' + NAMES[d.tier]}`]); }
  }
  if (on('main')) {
    const p = await fresh(1600, 900), items = [];
    const kT = await until(p, s => { const l = s.log.find(x => x.kind === 'kill' && x.T > 1500); return l ? l.T : null; }); await to(p, kT + 16);
    items.push([await shot(p, 'm_kill'), `${(kT / 1000).toFixed(1)}s ordinary kill: coins + a colour flash, nothing else`]);
    const eT = await until(p, s => { const l = s.log.find(x => x.kind === 'elite'); return l ? l.T : null; }); await to(p, eT + 450);
    items.push([await shot(p, 'm_elite'), `${(eT / 1000).toFixed(1)}s an ELITE walks on, glowing his least (uncommon/rare)`]);
    const bT = await until(p, s => { const l = s.log.find(x => x.kind === 'bundle'); return l ? l.T : null; }); await to(p, bT + 280);
    items.push([await shot(p, 'm_bundle'), `${(bT / 1000).toFixed(1)}s he falls: his bundle flies to the pile`]);
    await to(p, 43800); items.push([await shot(p, 'm_pile'), '43.8s the pile behind the captain, the bar nearly full']);
    await haulFrames(p, items, 'm1_', 0, ds => { const big = ds.slice().sort((a, b) => (b.tier - b.floor) - (a.tier - a.floor))[0]; return [[ds[0], 'top'], [big, 'climb'], [big, 'top'], [big, 'open']]; });
    await haulFrames(p, items, 'm2_', 0, ds => { const big = ds.slice().sort((a, b) => b.tier - a.tier)[0]; return [[big, 'top']]; });
    await p.close();
    const q = await fresh(1600, 900, '?mode=every'); q.cur = 0; await to(q, 12000); items.push([await shot(q, 'm_every1'), '12s EVERY KILL (old way): each kill climbs']); await to(q, 12700); items.push([await shot(q, 'm_every2'), '12.7s ...and the next, and the next']);
    await q.close(); montage('main.png', 4, 0.4, [0, 1, 2, 3, 4, 5, 7, 8, 9, 12, 13, 14].map(i => items[i]));   // 12: the second haul's kick and row and the first plain top are left out console.log(items.length, 'frames');
  }
  if (on('phone')) {
    const p = await fresh(844, 390), items = [];
    const eT = await until(p, s => { const l = s.log.find(x => x.kind === 'elite'); return l ? l.T : null; }); await to(p, eT + 450); items.push([await shot(p, 'p_elite'), 'an elite walks on glowing']);
    await to(p, 44000); items.push([await shot(p, 'p_pile'), '44s the pile, the bar nearly full']);
    await haulFrames(p, items, 'p_', 0, ds => { const big = ds.slice().sort((a, b) => (b.tier - b.floor) - (a.tier - a.floor))[0]; return [[big, 'top']]; });
    await p.close();
    const q = await fresh(844, 390, '?mode=every'); await to(q, 12000); items.push([await shot(q, 'p_every'), 'EVERY KILL: the old way']); await q.close();
    montage('phone.png', 2, 1, [items[0], items[1], items[2], items[3], items[4], items[5]].filter(Boolean));
  }
  console.log('page errors', errs.length, errs.slice(0, 3));
  await b.close();
})();

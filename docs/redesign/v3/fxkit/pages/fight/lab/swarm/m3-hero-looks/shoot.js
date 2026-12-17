/* M3 HERO LOOKS: film strips, contact sheet, phone sheet and the check (adapted from ../s5-beast/shoot.js).
   cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/swarm/m3-hero-looks/shoot.js [ids...] [--sheet] [--phone] [--check] [--best id:ms ...]
   no args = everything. Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1
   strips/<id>.png (every key frame, real ms), sheet.png (every item at its best frame), sheet_phone.png (four items at 844 x 390). */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp_m3');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/swarm/m3-hero-looks/index.html';
const MONT = `
import sys, json
from PIL import Image, ImageDraw, ImageFont
out, cols, scale = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); items = json.loads(sys.argv[4]); fs = int(sys.argv[5]) if len(sys.argv) > 5 else 14
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', fs)
ims = [Image.open(f).convert('RGB') if f else None for f, _ in items]; w, h = next(i for i in ims if i).size; w2, h2 = int(w*scale), int(h*scale); rows = (len(ims)+cols-1)//cols; th = fs + 10
m = Image.new('RGB', (cols*w2+(cols+1)*6, rows*(h2+th)+(rows+1)*6), (13,10,20)); d = ImageDraw.Draw(m)
for i, (im, (f, lab)) in enumerate(zip(ims, items)):
    x, y = 6+(i%cols)*(w2+6), 6+(i//cols)*(h2+th+6)
    if im is None: continue
    m.paste(im.resize((w2, h2), Image.NEAREST if scale >= 1 else Image.BOX), (x, y+th)); d.text((x+2, y+2), lab, fill=(255,210,60), font=F)
m.save(out)`;
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const args = process.argv.slice(2), flags = args.filter(a => a.startsWith('--')), want = args.filter(a => !a.startsWith('--')), all = !args.length, b = await chromium.launch(), errs = [];
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(URL); await p.waitForFunction(() => window.M3P && M3P.ready, null, { timeout: 120000 });
  const items = await p.evaluate(() => M3P.items());
  async function shot(k, ms, name) { await p.evaluate(([k, ms]) => M3P.seek(k, ms), [k, ms]); const f = path.join(TMP, name); const data = await p.evaluate(() => document.getElementById('lab').toDataURL('image/png')); fs.writeFileSync(f, Buffer.from(data.split(',')[1], 'base64')); return f; }
  const ids = want.length ? want : (all ? items.map(i => i.id) : []);
  for (const id of ids) {
    const k = 'm3/' + id, keys = await p.evaluate(k => M3P.keysOf(k), k), info = await p.evaluate(k => M3P.info(k), k), fr = [];
    for (const ms of keys) fr.push([await shot(k, ms, `${id}_${ms}.png`), `${ms} ms`]);
    execFileSync('python3', ['-c', MONT, path.join(OUT, `${id}.png`), '4', '0.5', JSON.stringify(fr)]);
    console.log(k, 'frames', keys.length, 'real ms', info.real, 'kills', info.kills);
  }
  if (all || flags.includes('--sheet')) {
    const fr = [];
    for (const it of items) { const k = 'm3/' + it.id, ms = await p.evaluate(k => M3P.best(k), k); fr.push([await shot(k, ms, `best_${it.id}.png`), `${fr.length + 1}. ${it.name}${it.pay === 'robux' ? ' [ROBUX]' : ''}`]); }
    execFileSync('python3', ['-c', MONT, path.join(DIR, 'sheet.png'), '5', '0.3125', JSON.stringify(fr), '15']);
    console.log('sheet.png', fr.length, 'items');
  }
  if (all || flags.includes('--phone')) {
    const ph = await b.newPage({ viewport: { width: 844, height: 390 } }), fr = [];
    ph.on('pageerror', e => errs.push('phone: ' + String(e)));
    const pick = (process.env.PICK || 'sail,prism,ribbon,statue').split(',').filter(id => items.some(i => i.id === id));
    await ph.goto(URL + '?item=' + pick[0]); await ph.waitForFunction(() => window.M3P && M3P.ready, null, { timeout: 120000 });
    for (const id of pick) { const k = 'm3/' + id; await ph.evaluate(k => M3P.play(k), k); const ms = await ph.evaluate(k => M3P.best(k), k); await ph.evaluate(([k, ms]) => M3P.seek(k, ms), [k, ms]); const f = path.join(TMP, `phone_${id}.png`); await ph.screenshot({ path: f }); fr.push([f, `${id} at 844 x 390`]); }
    execFileSync('python3', ['-c', MONT, path.join(DIR, 'sheet_phone.png'), '2', '1', JSON.stringify(fr), '16']);
    console.log('sheet_phone.png');
  }
  if (all || flags.includes('--check')) {
    const keys = await p.evaluate(() => M3P.keys()); let total = 0; const fpsList = [];
    await p.evaluate(() => M3P.all());
    for (const k of keys) { await p.evaluate(k => M3P.play(k), k); const r = await p.evaluate(k => M3P.info(k).real, k); total += r;
      const f = await p.evaluate(ms => new Promise(res => { let n = 0, t = performance.now(); (function q() { n++; if (performance.now() - t < ms) requestAnimationFrame(q); else res(n * 1000 / (performance.now() - t)); })(); }), Math.min(r + 150, 3600)); fpsList.push(Math.round(f)); }
    console.log('check: cycled', keys.length, 'items live at 1x (total', total, 'ms of clips); fps per item', JSON.stringify(fpsList), 'min', Math.min(...fpsList));
  }
  console.log('people errors', JSON.stringify(await p.evaluate(() => M3P.errors())));
  console.log('pageerrors', errs.length, JSON.stringify(errs.slice(0, 10)));
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true });
})();

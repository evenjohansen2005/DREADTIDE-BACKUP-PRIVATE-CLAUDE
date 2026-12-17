/* S4 STRANGE FRUITS: film strips, contact sheet, phone sheet and the check.
   cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/swarm/s4-strange/shoot.js [ids...] [--sheet] [--phone] [--check]
   no args = everything. Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1
   strips/<id>S.png, strips/<id>F.png (every key frame, real ms), sheet.png (every item at its best frame), sheet_phone.png (four items at 844 x 390). */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/swarm/s4-strange/index.html';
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
  const args = process.argv.slice(2), want = args.filter(a => !a.startsWith('--')), all = !args.length, b = await chromium.launch(), errs = [];
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(URL); await p.waitForFunction(() => window.S4P && S4P.ready, null, { timeout: 90000 });
  const items = await p.evaluate(() => S4P.items());
  async function shot(k, ms, name) { await p.evaluate(([k, ms]) => S4P.seek(k, ms), [k, ms]); const f = path.join(TMP, name); const data = await p.evaluate(() => document.getElementById('lab').toDataURL('image/png')); fs.writeFileSync(f, Buffer.from(data.split(',')[1], 'base64')); return f; }
  const ids = want.length ? want : items.map(i => i.id);
  if (all || want.length) for (const id of ids) for (const form of ['S', 'F']) {
    const k = 's4/' + id + form, keys = await p.evaluate(k => S4P.keysOf(k), k), info = await p.evaluate(k => S4P.info(k), k), fr = [];
    for (const ms of keys) fr.push([await shot(k, ms, `${id}${form}_${ms}.png`), `${ms} ms`]);
    execFileSync('python3', ['-c', MONT, path.join(OUT, `${id}${form}.png`), '4', '0.5', JSON.stringify(fr)]);
    console.log(k, 'frames', keys.length, 'real ms', info.real, 'kills', info.kills);
  }
  if (all || args.includes('--sheet')) {
    const fr = [];
    for (const it of items) for (const form of ['S', 'F']) { const k = 's4/' + it.id + form, ms = await p.evaluate(k => S4P.best(k), k); fr.push([await shot(k, ms, `best_${it.id}${form}.png`), `${fr.length + 1}. ${it.name} ${form === 'S' ? 'short' : 'FULL'} (${it.rarity}) ${ms}ms`]); }
    execFileSync('python3', ['-c', MONT, path.join(DIR, 'sheet.png'), '4', '0.375', JSON.stringify(fr), '16']);
    console.log('sheet.png', fr.length, 'items');
  }
  if (all || args.includes('--phone')) {
    const ph = await b.newPage({ viewport: { width: 844, height: 390 } }), fr = [];
    ph.on('pageerror', e => errs.push('phone: ' + String(e)));
    const pick = [['bubble', 'S'], ['spring', 'S'], ['seam', 'F'], ['shade', 'F']];
    await ph.goto(URL + '?item=bubbleS'); await ph.waitForFunction(() => window.S4P && S4P.ready, null, { timeout: 90000 });
    for (const [id, form] of pick) { const k = 's4/' + id + form; await ph.evaluate(k => S4P.play(k), k); const ms = await ph.evaluate(k => S4P.best(k), k); await ph.evaluate(([k, ms]) => S4P.seek(k, ms), [k, ms]); const f = path.join(TMP, `phone_${id}${form}.png`); await ph.screenshot({ path: f }); fr.push([f, `${id} ${form} at 844 x 390`]); }
    execFileSync('python3', ['-c', MONT, path.join(DIR, 'sheet_phone.png'), '2', '1', JSON.stringify(fr), '16']);
    console.log('sheet_phone.png');
  }
  if (all || args.includes('--check')) {
    const keys = await p.evaluate(() => S4P.keys()); let total = 0;
    await p.evaluate(() => S4P.all());
    for (const k of keys) { await p.evaluate(k => S4P.play(k), k); const r = await p.evaluate(k => S4P.info(k).real, k); total += r; await p.waitForTimeout(Math.min(r + 150, 2600)); }
    const fps = await p.evaluate(() => new Promise(r => { let n = 0, t = performance.now(); (function f() { n++; if (performance.now() - t < 2000) requestAnimationFrame(f); else r(n / 2); })(); }));
    console.log('check: cycled', keys.length, 'items live at 1x (total', total, 'ms of clips); fps', fps);
  }
  console.log('people errors', JSON.stringify(await p.evaluate(() => S4P.errors())));
  console.log('pageerrors', errs.length, JSON.stringify(errs.slice(0, 10)));
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true });
})();

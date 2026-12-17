/* P5 FINISHERS: strips, sheets and the check.
   cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/parts/p5-finishers/shoot.js [ids...] [--strips] [--sheet] [--phone] [--check]
   no flag = everything. strips/<id>.png: 8 frames across the three phases; sheet.png: every item at its kill frame; sheet_mark.png: every item at its
   FINISH-mark + trigger frame; sheet_phone.png: four items at 844 x 390 (mark, kill, pay). --check plays every item once live with listeners. */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p5-finishers/index.html';
const MONT = `
import sys, json
from PIL import Image, ImageDraw, ImageFont
out, cols, scale = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); items = json.loads(sys.argv[4]); fs = int(sys.argv[5]) if len(sys.argv) > 5 else 14
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', fs)
ims = [Image.open(f).convert('RGB') for f, _ in items]; w, h = ims[0].size; w2, h2 = int(w*scale), int(h*scale); rows = (len(ims)+cols-1)//cols; th = fs + 10
m = Image.new('RGB', (cols*w2+(cols+1)*6, rows*(h2+th)+(rows+1)*6), (13,10,20)); d = ImageDraw.Draw(m)
for i, (im, (f, lab)) in enumerate(zip(ims, items)):
    x, y = 6+(i%cols)*(w2+6), 6+(i//cols)*(h2+th+6)
    m.paste(im.resize((w2, h2), Image.NEAREST if scale >= 1 else Image.BOX), (x, y)); d.text((x+2, y+h2+2), lab, fill=(255,210,60), font=F)
m.save(out)`;
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const args = process.argv.slice(2), want = args.filter(a => !a.startsWith('--')), has = f => args.includes(f), none = !args.some(a => a.startsWith('--'));
  const b = await chromium.launch(), errs = [], fails = [];
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); }); p.on('requestfailed', r => fails.push(r.url()));
  await p.goto(URL); await p.waitForFunction(() => window.P5 && P5.ready, null, { timeout: 120000 });
  const items = (await p.evaluate(() => P5.items())).filter(i => !want.length || want.includes(i.id));
  async function shot(id, ms, name) { await p.evaluate(([id, ms]) => P5.seek(id, ms), [id, ms]); const f = path.join(TMP, name); const data = await p.evaluate(() => document.getElementById('lab').toDataURL('image/png')); fs.writeFileSync(f, Buffer.from(data.split(',')[1], 'base64')); return f; }
  if (none || has('--strips')) for (const it of items) {
    const ph = await p.evaluate(id => P5.phases(id), it.id), mk = await p.evaluate(id => P5.mark(id), it.id), be = await p.evaluate(id => P5.best(id), it.id), pa = await p.evaluate(id => P5.pay(id), it.id), L = ph.reduce((a, x) => a + x.real, 0);
    const ts = [300, Math.round(ph[0].real * 0.45), mk - 250, mk, ph[0].real + 60, be, pa, L - 200].map(x => Math.max(0, Math.min(L - 1, x)));
    const fr = []; for (const ms of ts) fr.push([await shot(it.id, ms, `${it.id}_${ms}.png`), `${ms} ms`]);
    execFileSync('python3', ['-c', MONT, path.join(OUT, `${it.id}.png`), '4', '0.4', JSON.stringify(fr)]);
    console.log(it.id, 'len', L, 'phases', ph.map(x => Math.round(x.real)).join('/'));
  }
  if (none || has('--sheet')) {
    const fr = [], fm = []; let n = 0;
    for (const it of items) { n++; const be = await p.evaluate(id => P5.best(id), it.id), mk = await p.evaluate(id => P5.mark(id), it.id);
      fr.push([await shot(it.id, be, `best_${it.id}.png`), `${n}. ${it.name}`]); fm.push([await shot(it.id, mk, `mark_${it.id}.png`), `${n}. ${it.name} (mark + trigger)`]); }
    execFileSync('python3', ['-c', MONT, path.join(DIR, 'sheet.png'), '4', '0.375', JSON.stringify(fr), '18']);
    execFileSync('python3', ['-c', MONT, path.join(DIR, 'sheet_mark.png'), '4', '0.375', JSON.stringify(fm), '18']);
    console.log('sheet.png + sheet_mark.png', fr.length);
  }
  if (none || has('--phone')) {
    const ph = await b.newPage({ viewport: { width: 844, height: 390 } }), fr = [];
    ph.on('pageerror', e => errs.push('phone: ' + String(e)));
    await ph.goto(URL + '?item=keel'); await ph.waitForFunction(() => window.P5 && P5.ready, null, { timeout: 120000 });
    for (const [id, what] of [['keel', 'mark'], ['needle3', 'mark'], ['segment', 'mark'], ['skyfire', 'pay']]) { await ph.evaluate(id => P5.play(id), id); const ms = await ph.evaluate(([id, w]) => P5[w](id), [id, what]); await ph.evaluate(([id, ms]) => P5.seek(id, ms), [id, ms]); const f = path.join(TMP, `phone_${id}.png`); await ph.screenshot({ path: f }); fr.push([f, `${id} ${what} at 844 x 390`]); }
    execFileSync('python3', ['-c', MONT, path.join(DIR, 'sheet_phone.png'), '2', '1', JSON.stringify(fr), '16']);
    console.log('sheet_phone.png');
  }
  if (none || has('--check')) {
    let total = 0;
    for (const it of items) { await p.evaluate(id => P5.play(id), it.id); const L = await p.evaluate(id => P5.len(id), it.id); total += L; await p.waitForTimeout(L + 150); }
    const fps = await p.evaluate(() => new Promise(r => { let n = 0, t = performance.now(); (function f() { n++; if (performance.now() - t < 2000) requestAnimationFrame(f); else r(n / 2); })(); }));
    console.log('check: played', items.length, 'items once live at 1x, total', total, 'ms; fps', fps);
  }
  console.log('page errors (P5.errors)', JSON.stringify(await p.evaluate(() => P5.errors())));
  console.log('pageerror+console-error', errs.length, JSON.stringify(errs.slice(0, 10)));
  console.log('failed requests', fails.length, JSON.stringify(fails.slice(0, 10)));
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true });
})();

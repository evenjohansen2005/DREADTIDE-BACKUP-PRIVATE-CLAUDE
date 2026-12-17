/* M2 BOSSES: strips, contact sheet, phone sheet and the check.
   cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/swarm/m2-bosses/shoot.js [ids...] [--sheet] [--phone] [--check]   (no args = everything)
   Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1
   strips/<id>.png (8 frames across the loop), sheet.png (each boss: ENTER, TELL, TRICK, BREAK), sheet_phone.png (four bosses at 844 x 390). */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/swarm/m2-bosses/index.html';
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
  await p.goto(URL + '?item=beacon'); await p.waitForFunction(() => window.M2P && M2P.ready, null, { timeout: 90000 });
  const items = await p.evaluate(() => M2P.items());
  async function shot(id, ms, name) { await p.evaluate(([id, ms]) => M2P.seek(id, ms), [id, ms]); const f = path.join(TMP, name); const data = await p.evaluate(() => document.getElementById('lab').toDataURL('image/png')); fs.writeFileSync(f, Buffer.from(data.split(',')[1], 'base64')); return f; }
  const ids = want.length ? want : items.map(i => i.id);
  if (all || want.length) for (const id of ids) { const it = items.find(i => i.id === id), fr = [];
    for (let k = 0; k < 8; k++) { const ms = Math.round(it.dur * (k + .5) / 8); fr.push([await shot(id, ms, `${id}_${ms}.png`), `${ms} ms`]); }
    execFileSync('python3', ['-c', MONT, path.join(OUT, `${id}.png`), '4', '0.5', JSON.stringify(fr)]); console.log('strip', id, it.dur, 'ms'); }
  if (all || args.includes('--sheet')) { const fr = [];
    items.forEach((it, n) => it._n = n + 1);
    for (const it of items) for (const k of ['enter', 'tell', 'trick', 'brk']) fr.push([await shot(it.id, it.keys[k], `best_${it.id}_${k}.png`), `${it._n}. ${it.name}: ${{ enter: 'ENTRANCE', tell: 'TELL', trick: 'TRICK', brk: 'BREAK' }[k]}`]);
    execFileSync('python3', ['-c', MONT, path.join(DIR, 'sheet.png'), '4', '0.4', JSON.stringify(fr), '16']); console.log('sheet.png', items.length, 'bosses x 4'); }
  if (all || args.includes('--phone')) { const ph = await b.newPage({ viewport: { width: 844, height: 390 } }), fr = []; ph.on('pageerror', e => errs.push('phone: ' + String(e)));
    await ph.goto(URL + '?item=beacon'); await ph.waitForFunction(() => window.M2P && M2P.ready, null, { timeout: 90000 });
    for (const [id, k] of [['beacon', 'trick'], ['atoll', 'trick'], ['hoard', 'enter'], ['hourglass', 'trick']]) { const ms = items.find(i => i.id === id).keys[k]; await ph.evaluate(([id, ms]) => M2P.seek(id, ms), [id, ms]); const f = path.join(TMP, `phone_${id}.png`); await ph.screenshot({ path: f }); fr.push([f, `${id} ${k} at 844 x 390`]); }
    execFileSync('python3', ['-c', MONT, path.join(DIR, 'sheet_phone.png'), '2', '1', JSON.stringify(fr), '16']); console.log('sheet_phone.png'); }
  if (all || args.includes('--check')) { const c = await b.newPage({ viewport: { width: 1600, height: 900 } }); const cerr = []; c.on('pageerror', e => cerr.push(String(e))); c.on('console', m => { if (m.type() === 'error') cerr.push('console: ' + m.text()); });
    await c.goto(URL); await c.waitForFunction(() => window.M2P && M2P.ready, null, { timeout: 90000 }); let total = 0, fpsList = [];
    for (const it of items) { await c.evaluate(id => M2P.play(id), it.id); const fps = await c.evaluate(d => new Promise(r => { let n = 0, t = performance.now(); (function f() { n++; if (performance.now() - t < d) requestAnimationFrame(f); else r(n / (d / 1000)); })(); }), Math.min(it.dur, 9000)); fpsList.push([it.id, Math.round(fps)]); total += it.dur; }
    errs.push(...cerr); console.log('check: played', items.length, 'bosses live at 1x, each its full loop (', total, 'ms ); fps per boss', JSON.stringify(fpsList), 'page errors while cycling', cerr.length); }
  console.log('app errors', JSON.stringify(await p.evaluate(() => M2P.errors())));
  console.log('pageerrors', errs.length, JSON.stringify(errs.slice(0, 10)));
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true });
})();

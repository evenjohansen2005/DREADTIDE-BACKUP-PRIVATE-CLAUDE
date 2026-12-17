/* P7 ENEMY KINDS: contact sheet, phone sheet, film strips and the live check (pattern from ../../swarm/m1-enemies/shoot.js).
   cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/parts/p7-enemy-kinds/shoot.js [--sheet] [--phone] [--strips] [--check] [--secs=8]
   no flags = all. Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1 */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp_p7');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p7-enemy-kinds/index.html';
const MONT = `
import sys, json
from PIL import Image, ImageDraw, ImageFont
out, cols, scale = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); items = json.loads(sys.argv[4]); fs = int(sys.argv[5]) if len(sys.argv) > 5 else 14
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', fs)
ims = [Image.open(f).convert('RGB') for f, _ in items]; w, h = ims[0].size; w2, h2 = int(w*scale), int(h*scale); rows = (len(ims)+cols-1)//cols; th = fs + 10
m = Image.new('RGB', (cols*w2+(cols+1)*6, rows*(h2+th)+(rows+1)*6), (13,10,20)); d = ImageDraw.Draw(m)
for i, (im, (f, lab)) in enumerate(zip(ims, items)):
    x, y = 6+(i%cols)*(w2+6), 6+(i//cols)*(h2+th+6)
    m.paste(im.resize((w2, h2), Image.NEAREST if scale >= 1 else Image.BOX), (x, y+th)); d.text((x+2, y+2), lab, fill=(255,210,60), font=F)
m.save(out)`;
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const flags = process.argv.slice(2), all = !flags.filter(f => !f.startsWith('--secs')).length, secs = +((flags.find(f => f.startsWith('--secs=')) || '--secs=8').split('=')[1]);
  const b = await chromium.launch(), errs = { page: [], console: [], request: [] };
  function watch(p, tag) { p.on('pageerror', e => errs.page.push(tag + String(e))); p.on('console', m => { if (m.type() === 'error') errs.console.push(tag + m.text()); }); p.on('requestfailed', r => errs.request.push(tag + r.url())); p.on('response', r => { if (r.status() >= 400) errs.request.push(tag + r.status() + ' ' + r.url()); }); }
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); watch(p, '');
  await p.goto(URL + '?item=runners'); await p.waitForFunction(() => window.P7 && P7.ready, null, { timeout: 240000 });
  const items = await p.evaluate(() => P7.items());
  async function grab(id, ms, name) { await p.evaluate(([id, ms]) => P7.seek(id, ms), [id, ms]); const f = path.join(TMP, name); const d = await p.evaluate(() => document.getElementById('stage').toDataURL('image/png')); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); return f; }
  const best = {}; for (const it of items) best[it.id] = await p.evaluate(id => P7.best(id), it.id);
  if (all || flags.includes('--sheet')) { const fr = []; for (const [i, it] of items.entries()) fr.push([await grab(it.id, best[it.id], `best_${it.id}.png`), `${i + 1}. ${it.name}`]);
    execFileSync('python3', ['-c', MONT, path.join(DIR, 'sheet.png'), '4', '0.375', JSON.stringify(fr), '17']); console.log('sheet.png', fr.length, 'items', JSON.stringify(best)); }
  if (all || flags.includes('--strips')) { for (const it of items) { const B = best[it.id], ts = [...new Set([1200, Math.max(300, B - 1500), Math.max(300, B - 500), B, B + 350, B + 1200])].sort((a, c) => a - c), fr = [];
      for (const ms of ts) fr.push([await grab(it.id, ms, `${it.id}_${ms}.png`), `${ms} ms`]); execFileSync('python3', ['-c', MONT, path.join(OUT, `${it.id}.png`), '3', '0.5', JSON.stringify(fr)]); } console.log('strips', items.length); }
  if (all || flags.includes('--phone')) { const ph = await b.newPage({ viewport: { width: 844, height: 390 } }); watch(ph, 'phone: '); const fr = [];
    await ph.goto(URL + '?item=bomber'); await ph.waitForFunction(() => window.P7 && P7.ready, null, { timeout: 240000 });
    for (const id of ['shieldwall', 'bomber', 'guardcap', 'mix']) { const ms = await ph.evaluate(id => P7.best(id), id); await ph.evaluate(([id, ms]) => P7.seek(id, ms), [id, ms]); const f = path.join(TMP, `phone_${id}.png`); await ph.screenshot({ path: f }); fr.push([f, `${id} at 844 x 390`]); }
    execFileSync('python3', ['-c', MONT, path.join(DIR, 'sheet_phone.png'), '2', '1', JSON.stringify(fr), '16']); await ph.close(); console.log('sheet_phone.png'); }
  if (all || flags.includes('--check')) { const res = [];
    for (const [i, it] of items.entries()) { await p.evaluate(([id, man]) => { P7.play(id); P7.manual(man); }, [it.id, i % 4 === 3]);
      const t0 = Date.now(); let taps = 0; while (Date.now() - t0 < secs * 1000) { await p.waitForTimeout(700); const box = await p.evaluate(() => { const w = P7.world(), f = w.alive().filter(x => !x.untarget)[0], r = document.getElementById('stage').getBoundingClientRect(); return f ? { x: r.left + (f.x - 4) * 3 * r.width / 1280, y: r.top + (f.y - f.top / 2) * 3 * r.height / 720 } : null; }); if (box && taps < 3) { await p.mouse.click(box.x, box.y); taps++; } }
      const s = await p.evaluate(() => P7.state()); res.push([it.id, s.wave, s.kills, s.hero, s.taken, Object.keys(s.marks).join('+')]); }
    await p.evaluate(() => P7.manual(false)); console.log('check: played', items.length, 'items live for', secs, 's each (every 4th in MANUAL, 3 taps on enemies each)'); res.forEach(r => console.log('  ', r.join(' | '))); }
  console.log('errors: pageerror', errs.page.length, 'console-error', errs.console.length, 'failed-request', errs.request.length, JSON.stringify(errs).slice(0, 600));
  console.log('people errors', JSON.stringify(await p.evaluate(() => P7.errors())));
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true });
})();

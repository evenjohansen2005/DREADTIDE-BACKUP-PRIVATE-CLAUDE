/* P11: the check run, the sheet and the phone sheet.
   cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/parts/p11-numbers-model/shoot.js [--check] [--sheet] [--phone]   (no args = all)
   check: plays every scenario live for 5 s with pageerror / console-error / failed-request listeners and prints the counts.
   sheet.png: every scenario fast-forwarded to its telling moment (P11.snap), numbered, name under it. sheet_phone.png: four scenarios at 844 x 390. */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, TMP = path.join(DIR, 'tmp'), URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p11-numbers-model/index.html';
const MONT = `
import sys, json
from PIL import Image, ImageDraw, ImageFont
out, cols, scale = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); items = json.loads(sys.argv[4]); fs = int(sys.argv[5])
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', fs)
ims = [Image.open(f).convert('RGB') for f, _ in items]; w, h = ims[0].size; w2, h2 = int(w*scale), int(h*scale); rows = (len(ims)+cols-1)//cols; th = fs + 12
m = Image.new('RGB', (cols*w2+(cols+1)*8, rows*(h2+th)+(rows+1)*8), (13,10,20)); d = ImageDraw.Draw(m)
for i, (im, (f, lab)) in enumerate(zip(ims, items)):
    x, y = 8+(i%cols)*(w2+8), 8+(i//cols)*(h2+th+8)
    m.paste(im.resize((w2, h2), Image.NEAREST if scale >= 1 else Image.BOX), (x, y)); d.text((x+2, y+h2+4), lab, fill=(255,210,60), font=F)
m.save(out)`;
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const a = process.argv.slice(2), all = !a.length, b = await chromium.launch(), errs = { page: 0, console: 0, failed: 0, list: [] };
  function watch(p, tag) { p.on('pageerror', e => { errs.page++; errs.list.push(tag + ' page: ' + e); }); p.on('console', m => { if (m.type() === 'error') { errs.console++; errs.list.push(tag + ' console: ' + m.text()); } }); p.on('requestfailed', r => { errs.failed++; errs.list.push(tag + ' failed: ' + r.url()); }); }
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); watch(p, 'desk');
  await p.goto(URL); await p.waitForFunction(() => window.P11 && P11.ready, null, { timeout: 120000 });
  const items = await p.evaluate(() => P11.items());
  if (all || a.includes('--check')) {
    const rows = [];
    for (const it of items) { await p.evaluate(id => P11.play(id), it.id); await p.waitForTimeout(5000); rows.push(await p.evaluate(() => P11.state())); }
    const fps = await p.evaluate(() => new Promise(r => { let n = 0, t = performance.now(); (function f() { n++; if (performance.now() - t < 2000) requestAnimationFrame(f); else r(n / 2); })(); }));
    rows.forEach(s => console.log(s.id.padEnd(9), 'wave', s.wave, s.phase, 'hero', s.hero.hp + '/' + s.hero.max, 'foes', s.foes.length, s.verdict, 'deaths', s.deaths));
    console.log('check: played', items.length, 'scenarios live 5 s each; fps', fps, '; people errors', JSON.stringify(await p.evaluate(() => P11.errors())));
  }
  if (all || a.includes('--sheet')) {
    const fr = [];
    for (const [i, it] of items.entries()) { const r = await p.evaluate(id => P11.snap(id), it.id); const f = path.join(TMP, 's' + i + '.png'); const data = await p.evaluate(() => document.getElementById('lab').toDataURL('image/png')); fs.writeFileSync(f, Buffer.from(data.split(',')[1], 'base64')); fr.push([f, `${i + 1}. ${it.name}`]); console.log(it.id, 'snap', JSON.stringify(r)); }
    execFileSync('python3', ['-c', MONT, path.join(DIR, 'sheet.png'), '3', '0.5', JSON.stringify(fr), '20']); console.log('sheet.png', fr.length);
    await p.evaluate(() => P11.resume());
  }
  if (all || a.includes('--phone')) {
    const ph = await b.newPage({ viewport: { width: 844, height: 390 } }); watch(ph, 'phone'); const fr = [];
    await ph.goto(URL + '?item=calm'); await ph.waitForFunction(() => window.P11 && P11.ready, null, { timeout: 120000 });
    for (const id of ['calm', 'tense', 'brutal', 'crew']) { await ph.evaluate(id => P11.snap(id), id); const f = path.join(TMP, 'ph_' + id + '.png'); await ph.screenshot({ path: f }); fr.push([f, id + ' at 844 x 390']); }
    execFileSync('python3', ['-c', MONT, path.join(DIR, 'sheet_phone.png'), '2', '1', JSON.stringify(fr), '18']); console.log('sheet_phone.png');
  }
  console.log('ERRORS pageerror', errs.page, 'console-error', errs.console, 'failed-request', errs.failed, JSON.stringify(errs.list.slice(0, 8)));
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true });
})();

/* P10 STATES: strips, sheets and the check.
   cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/parts/p10-states/shoot.js [--strips [ids]] [--sheet] [--phone] [--check]
   strips/<id>.png (16 frames, one per second of fight time), sheet.png (every item at its best ms), sheet_phone.png (6 items at 844 x 390). */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p10-states/index.html';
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
  const args = process.argv.slice(2), want = args.filter(a => !a.startsWith('--')), b = await chromium.launch(), errs = { page: 0, console: 0, failed: 0, list: [] };
  function listen(p, tag) { p.on('pageerror', e => { errs.page++; errs.list.push(tag + ' pageerror ' + e); }); p.on('console', m => { if (m.type() === 'error') { errs.console++; errs.list.push(tag + ' console ' + m.text()); } }); p.on('requestfailed', r => { errs.failed++; errs.list.push(tag + ' failed ' + r.url()); }); p.on('response', r => { if (r.status() >= 400) { errs.failed++; errs.list.push(tag + ' http ' + r.status() + ' ' + r.url()); } }); }
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); listen(p, 'desk');
  await p.goto(URL + '?clean=1'); await p.waitForFunction(() => window.P10STATES && P10STATES.ready, null, { timeout: 120000 });
  const items = await p.evaluate(() => P10STATES.items());
  async function shot(page, id, ms, name) { await page.evaluate(([id, ms]) => P10STATES.seek(id, ms), [id, ms]); const f = path.join(TMP, name); await page.screenshot({ path: f }); return f; }
  if (args.includes('--strips')) for (const it of items.filter(i => !want.length || want.includes(i.id))) {
    const fr = []; for (let s = 1; s <= 16; s++) fr.push([await shot(p, it.id, s * 1000 - 300, `${it.id}_${s}.png`), `${s * 1000 - 300} ms`]);
    execFileSync('python3', ['-c', MONT, path.join(OUT, `${it.id}.png`), '4', '0.4', JSON.stringify(fr)]); console.log('strip', it.id);
  }
  if (args.includes('--sheet')) {
    const fr = []; for (const it of items) fr.push([await shot(p, it.id, await p.evaluate(id => P10STATES.best(id), it.id), `best_${it.id}.png`), `${it.n}. ${it.name}${it.tag === 'wild' ? ' (wild)' : ''}`]);
    execFileSync('python3', ['-c', MONT, path.join(DIR, 'sheet.png'), '4', '0.4', JSON.stringify(fr), '16']); console.log('sheet.png', fr.length);
  }
  if (args.includes('--phone')) {
    const ph = await b.newPage({ viewport: { width: 844, height: 390 } }); listen(ph, 'phone');
    await ph.goto(URL + '?clean=1'); await ph.waitForFunction(() => window.P10STATES && P10STATES.ready, null, { timeout: 120000 });
    const fr = []; for (const it of items) fr.push([await shot(ph, it.id, await ph.evaluate(id => P10STATES.best(id), it.id), `phone_${it.id}.png`), `${it.n}. ${it.name} @844x390`]);
    execFileSync('python3', ['-c', MONT, path.join(DIR, 'sheet_phone.png'), '4', '0.5', JSON.stringify(fr), '13']); console.log('sheet_phone.png'); await ph.close();
  }
  if (args.includes('--check')) {
    const res = [];
    if (args.includes('--sim')) { const sim = await p.evaluate(() => P10STATES.items().map(it => { const m = P10ITEMS.list.find(x => x.id === it.id); P10K.start(m); P10K.step(60000); const F = P10K.F; const st = F.log.filter(x => x.e === 'state'), first = st[0], rx = F.log.filter(x => x.e === 'react'); return `${it.n} ${it.id}: 60 s waves ${F.wave} kills ${F.kills} hurt ${F.log.filter(x => x.e === 'hurt' && x.v > 0).length} taken ${Math.round(F.taken)} heroHp ${Math.round(F.hero.hp)} tickDmg ${Math.round(F.tickDmg)} states ${st.length} firstState ${first ? first.t + 's ' + first.v : '-'} reacts ${JSON.stringify(F.reacts)} firstReact ${rx[0] ? rx[0].t + 's' : '-'}`; })); console.log(sim.join('\n')); await p.evaluate(() => P10STATES.play(P10STATES.items()[0].id)); }
    for (const vp of [[1280, 720], [844, 390]]) {
      const c = await b.newPage({ viewport: { width: vp[0], height: vp[1] } }); listen(c, vp.join('x'));
      await c.goto(URL); await c.waitForFunction(() => window.P10STATES && P10STATES.ready, null, { timeout: 120000 });
      for (const it of items) { await c.evaluate(id => P10STATES.play(id), it.id); await c.waitForTimeout(vp[0] === 1280 ? 6000 : 2500); const lg = await c.evaluate(() => P10STATES.log()); const st = await c.evaluate(() => P10STATES.state());
        const cnt = e => lg.filter(x => x.e === e).length, sp = lg.filter(x => x.e === 'special').map(x => x.v);
        if (vp[0] === 1280) res.push(`${it.n} ${it.id}: kills ${cnt('kill')} states ${cnt('state')} reacts ${JSON.stringify(st.reacts)} taken ${st.taken} heroHp ${st.hero.hp}`); }
      const fps = await c.evaluate(() => new Promise(r => { let n = 0, t = performance.now(); (function f() { n++; if (performance.now() - t < 2000) requestAnimationFrame(f); else r(n / 2); })(); }));
      res.push(`viewport ${vp.join('x')} fps ${fps}`); await c.close();
    }
    console.log(res.join('\n'));
  }
  console.log('people errors', JSON.stringify(await p.evaluate(() => P10STATES.errors())));
  console.log('pageerror', errs.page, 'console-error', errs.console, 'failed-request', errs.failed, JSON.stringify(errs.list.slice(0, 8)));
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true });
})();

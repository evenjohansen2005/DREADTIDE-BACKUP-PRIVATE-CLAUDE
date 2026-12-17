/* strips + contact sheet + phone sheet + check for M4 WEAPONS.
   cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/swarm/m4-weapons/shoot.js [--strips] [--sheet] [--phone] [--check] [ids...]
   strips/<id>.png: every key frame. sheet.png: every item at its best frame, 6 columns, labelled. sheet_phone.png: four items at 844 x 390. */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp'), URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/swarm/m4-weapons/index.html';
const args = process.argv.slice(2), want = args.filter(a => !a.startsWith('--')), has = f => args.includes(f);
function py(code, a) { fs.writeFileSync(path.join(TMP, 'm.py'), code); execFileSync('python3', [path.join(TMP, 'm.py'), ...a], { stdio: 'inherit' }); }
const STRIP = `
import sys, json
from PIL import Image, ImageDraw, ImageFont
out, items = sys.argv[1], json.loads(sys.argv[2]); title = sys.argv[3]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14); FT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
ims = [Image.open(f).convert('RGB').resize((256,144), Image.NEAREST).resize((512,288), Image.NEAREST) for f,_ in items]; cols = min(5, len(ims)); rows = (len(ims)+cols-1)//cols
m = Image.new('RGB', (cols*518+6, 34+rows*312), (13,10,20)); d = ImageDraw.Draw(m); d.text((8,6), title, fill=(255,226,122), font=FT)
for i,(im,(f,lab)) in enumerate(zip(ims, items)):
    x, y = 6+(i%cols)*518, 34+(i//cols)*312; m.paste(im, (x, y+20)); d.text((x+2, y+2), lab, fill=(255,210,60), font=F)
m.save(out)`;
const SHEET = `
import sys, json, textwrap
from PIL import Image, ImageDraw, ImageFont
out, items = sys.argv[1], json.loads(sys.argv[2]); cols = int(sys.argv[3])
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22); FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16); FT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 40)
TW, TH = 768, 432; rows = (len(items)+cols-1)//cols; CH = 84
m = Image.new('RGB', (cols*(TW+12)+12, 70+rows*(TH+CH+16)), (13,10,20)); d = ImageDraw.Draw(m); d.text((14,12), 'M4 WEAPONS  (swarm lane, brief 039)  36 weapons, each at its best frame, in the hero\\'s hand on the deck', fill=(255,226,122), font=FT)
RC = {'common':(142,156,188),'rare':(62,139,255),'epic':(166,77,255),'legendary':(255,154,31),'mythical':(255,46,99),'calamity':(244,240,255)}
for i,it in enumerate(items):
    x, y = 12+(i%cols)*(TW+12), 70+(i//cols)*(TH+CH+16)
    im = Image.open(it['f']).convert('RGB').resize((256,144), Image.NEAREST).resize((TW,TH), Image.NEAREST); m.paste(im, (x, y+CH))
    d.rectangle([x, y, x+10, y+CH-6], fill=RC[it['r']]); d.text((x+18, y+2), '%d. %s  (%s, %s)' % (i+1, it['n'], it['r'], it['k']), fill=(255,226,122), font=F)
    for j, line in enumerate(textwrap.wrap(it['i'], 84)[:3]): d.text((x+18, y+30+j*18), line, fill=(214,222,240), font=FS)
m.save(out)`;
const PHONE = `
import sys, json
from PIL import Image, ImageDraw, ImageFont
out, items = sys.argv[1], json.loads(sys.argv[2])
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
m = Image.new('RGB', (2*844+18, 2*(390+28)+6), (13,10,20)); d = ImageDraw.Draw(m)
for i,(f,lab) in enumerate(items):
    x, y = 6+(i%2)*850, 6+(i//2)*418; m.paste(Image.open(f).convert('RGB'), (x, y+24)); d.text((x+2, y+2), lab, fill=(255,210,60), font=F)
m.save(out)`;
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(URL); await p.waitForFunction(() => window.M4P && M4P.ready, null, { timeout: 180000 });
  const items = await p.evaluate(() => M4P.items().map(m => ({ id: m.id, name: m.name, rarity: m.rarity, kind: m.kind, idea: m.idea })));
  const sel = want.length ? items.filter(i => want.includes(i.id)) : items;
  async function grab(id, ms, file) { await p.evaluate(([id, ms]) => M4P.seek(id, 'f', ms), [id, ms]); const d = await p.evaluate(() => document.getElementById('lab').toDataURL('image/png')); fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64')); }
  if (has('--strips') || (!has('--sheet') && !has('--phone') && !has('--check'))) for (const it of sel) {
    const ks = await p.evaluate(([id]) => M4P.keys(id, 'f'), [it.id]), info = await p.evaluate(([id]) => M4P.info(id, 'f'), [it.id]), list = [];
    for (let k = 0; k < ks.length; k++) { const f = path.join(TMP, `${it.id}_${k}.png`); await grab(it.id, ks[k], f); list.push([f, `${ks[k]} ms`]); }
    py(STRIP, [path.join(OUT, `${it.id}.png`), JSON.stringify(list), `${it.name} (${it.rarity})  ${info.real} ms real  best ${info.best}`]);
    console.log(it.id, 'real', info.real, 'keys', ks.length, 'best', info.best);
  }
  if (has('--sheet')) { const list = []; for (const it of sel) { const info = await p.evaluate(([id]) => M4P.info(id, 'f'), [it.id]); const f = path.join(TMP, `best_${it.id}.png`); await grab(it.id, info.best || 300, f); list.push({ f, n: it.name, r: it.rarity, k: it.kind, i: it.idea }); }
    py(SHEET, [path.resolve(DIR, process.env.SHEET || 'sheet.png'), JSON.stringify(list), process.env.COLS || '6']); console.log('sheet', list.length); }
  if (has('--phone')) { const ph = await b.newPage({ viewport: { width: 844, height: 390 } }); ph.on('pageerror', e => errs.push(String(e)));
    await ph.goto(URL); await ph.waitForFunction(() => window.M4P && M4P.ready, null, { timeout: 180000 }); const pick = (process.env.PHONE || 'rustcut,lodestone,watcher,mainmast').split(','), list = [];
    for (const id of pick) { const info = await ph.evaluate(([id]) => M4P.info(id, 'f'), [id]); await ph.evaluate(([id, ms]) => M4P.seek(id, 'f', ms), [id, info.best || 300]); const f = path.join(TMP, `phone_${id}.png`); await ph.screenshot({ path: f }); list.push([f, id + ' at 844 x 390']); }
    py(PHONE, [path.join(DIR, 'sheet_phone.png'), JSON.stringify(list)]); console.log('phone ok'); }
  if (has('--check')) { const res = []; await p.waitForTimeout(2500); for (const it of sel) { await p.evaluate(([id]) => { M4P.play(id, 'f'); }, [it.id]); const info = await p.evaluate(([id]) => M4P.info(id, 'f'), [it.id]); await p.waitForTimeout(Math.min(4000, info.real + 300)); const fps = await p.evaluate(() => M4P.fps()); res.push([it.id, fps]); }
    await p.evaluate(() => M4P.all('f')); await p.waitForTimeout(8000); const allFps = await p.evaluate(() => M4P.fps());
    const e2 = await p.evaluate(() => M4P.errors()); console.log(JSON.stringify({ items: res.length, fpsMin: Math.min(...res.map(r => r[1])), fpsAll: allFps, slow: res.filter(r => r[1] < 50), engineErrors: e2.length, e2: e2.slice(0, 5) })); }
  console.log('page errors', errs.length, errs.slice(0, 8)); await b.close();
})();

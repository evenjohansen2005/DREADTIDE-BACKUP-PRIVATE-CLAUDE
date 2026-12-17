// stills: node cap/stills.js out.png "query" t1 t2 ... (from f1/) -> a 4-column montage at 320x180 + console errors; first arg 'full' = full-size single frames
const { chromium } = require('playwright'); const path = require('path'); const { execSync } = require('child_process'); const fs = require('fs');
(async () => {
  const out = process.argv[2], q = process.argv[3] || '', ts = process.argv.slice(4).map(Number);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('requestfailed', r => errs.push('failed ' + r.url()));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/army/f1/index.html' + q);
  try { await p.waitForFunction(() => window.PIECEAPI && window.PIECEAPI.ready(), null, { timeout: 60000 }); } catch (e) { console.log('not ready', errs, await p.evaluate(() => window.F1 && window.F1.err)); await b.close(); return; }
  const dir = '/tmp/claude-0/s/856526756403/scratchpad/st'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  let i = 0; for (const t of ts) { await p.evaluate(ms => window.PIECEAPI.seek(ms), t); await p.screenshot({ path: path.join(dir, String(i++).padStart(3, '0') + '-' + t + '.png') }); }
  console.log(JSON.stringify({ errs, T: await p.evaluate(() => window.F1.T) }));
  await b.close();
  execSync(`python3 -c "
import glob
from PIL import Image, ImageDraw
fs=sorted(glob.glob('${dir}/*.png'));tw,th=(640,360) if len(fs)<=4 else (320,180);cols=2 if len(fs)<=4 else 4
o=Image.new('RGB',(tw*cols,(th+12)*((len(fs)+cols-1)//cols)),(20,10,30));g=ImageDraw.Draw(o)
for i,f in enumerate(fs):
  x,y=(i%cols)*tw,(i//cols)*(th+12);o.paste(Image.open(f).convert('RGB').resize((tw,th)),(x,y+12));g.text((x+2,y),f.split('-')[-1],fill=(255,220,120))
o.save('${out}')"`);
})();

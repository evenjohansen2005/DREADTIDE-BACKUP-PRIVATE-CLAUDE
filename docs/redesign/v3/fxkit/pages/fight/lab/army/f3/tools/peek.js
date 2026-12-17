// peek.js <url relative to army/> <ms,ms,...> <out.png>: seek a piece page at those times, write a contact sheet into f3/tmp/
const { chromium } = require('playwright'); const path = require('path'); const { execSync } = require('child_process'); const fs = require('fs');
(async () => {
  const [u, list, out] = process.argv.slice(2); const ms = list.split(',').map(Number); const T = path.join(__dirname, '..', 'tmp');
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('requestfailed', r => errs.push('failed ' + r.url()));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/army/' + u);
  await p.waitForFunction(() => window.PIECEAPI && window.PIECEAPI.ready(), null, { timeout: 180000 });
  const fs2 = [];
  for (const t of ms) { await p.evaluate(x => window.PIECEAPI.seek(x), t); const f = path.join(T, 'pk-' + t + '.png'); await p.screenshot({ path: f }); fs2.push(f); }
  console.log('dur', await p.evaluate(() => PIECEAPI.dur()), 'errors', JSON.stringify(errs.slice(0, 5)));
  await b.close();
  execSync(`python3 -c "
import sys
from PIL import Image, ImageDraw
fs=sys.argv[2:]; n=len(fs); c=min(4,n); r=(n+c-1)//c; o=Image.new('RGB',(c*480,r*284),(20,20,30)); d=ImageDraw.Draw(o)
for i,f in enumerate(fs):
  im=Image.open(f).convert('RGB').resize((480,270)); o.paste(im,((i%c)*480,(i//c)*284+14)); d.text(((i%c)*480+4,(i//c)*284),f.split('pk-')[1],fill=(255,220,120))
o.save(sys.argv[1])" '${path.join(T, out)}' ${fs2.map(f => "'" + f + "'").join(' ')}`);
  fs2.forEach(f => fs.unlinkSync(f));
})();

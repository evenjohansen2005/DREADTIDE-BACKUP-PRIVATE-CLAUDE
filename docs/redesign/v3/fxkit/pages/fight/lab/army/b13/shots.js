// shots.js <query> <ms,ms,...> : a contact sheet (probe.png in this folder) of single frames of index.html?<query>
const { chromium } = require('playwright'); const { execSync } = require('child_process');
(async () => { const q = process.argv[2], ms = process.argv[3].split(',').map(Number); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/army/b13/index.html?' + q); await p.waitForFunction(() => window.PIECEAPI && window.PIECEAPI.ready() && window.B13, null, { timeout: 30000 });
  const files = []; for (const t of ms) { await p.evaluate(x => window.PIECEAPI.seek(x), t); const f = __dirname + '/shot-' + t + '.png'; await p.screenshot({ path: f }); files.push(f); }
  console.log(JSON.stringify(await p.evaluate(() => ({ T: window.B13.T.res, size: window.B13.size() })))); await b.close();
  execSync(`python3 -c "
from PIL import Image
import sys
fs=sys.argv[1:]; n=len(fs); c=3; r=(n+c-1)//c; o=Image.new('RGB',(c*640,r*360))
for i,f in enumerate(fs): o.paste(Image.open(f).convert('RGB').resize((640,360)),((i%c)*640,(i//c)*360))
o.save('${__dirname}/probe.png')
" ${files.map(f => "'" + f + "'").join(' ')}`); files.forEach(f => require('fs').unlinkSync(f)); })();

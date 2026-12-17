/* dev: node shot.js <id> <ms,ms,...> out.png  (montage of frames at 1280x720 scaled 0.5) */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
(async () => { const [id, list, out] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/swarm/m2-bosses/index.html?item=' + id); await p.waitForFunction(() => window.M2P && M2P.ready, null, { timeout: 60000 });
  const fr = []; for (const ms of list.split(',').map(Number)) { await p.evaluate(([id, ms]) => M2P.seek(id, ms), [id, ms]); const d = await p.evaluate(() => document.getElementById('lab').toDataURL()); const f = '/tmp/claude-0/s/856526756403/scratchpad/f_' + ms + '.png'; fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); fr.push(f); }
  execFileSync('python3', ['-c', `
import sys
from PIL import Image
fs=sys.argv[2:]; ims=[Image.open(f) for f in fs]; w,h=640,360; cols=2; rows=(len(ims)+1)//2
m=Image.new('RGB',(cols*w,rows*h))
for i,im in enumerate(ims): m.paste(im.resize((w,h),Image.NEAREST),((i%cols)*w,(i//cols)*h))
m.save(sys.argv[1])`, out, ...fr]);
  console.log('errors', JSON.stringify(errs.concat(await p.evaluate(() => M2P.errors())))); await b.close(); })();

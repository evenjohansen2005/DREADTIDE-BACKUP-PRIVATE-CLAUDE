// node inpage.js [zones...] : secrets.js INSIDE the real built page (out/index.html, which the lead has wired: SECRETS.draw before deepArt and the scenery; a tap goes through secretTap).
// The page's own out/secrets.js is replaced on the fly by the CURRENT ../../secrets.js (nothing on disk is changed). The camera is put on each zone, a picture is taken,
// the secret is tapped with a REAL pointer click, and a second picture is taken 2.6 s later. Writes inpage.png (rows: zone; left not found, right found) and prints what the tap did.
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs'), { execSync } = require('child_process');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/out/secrets.js*', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync('../../secrets.js', 'utf8') }));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY', null, { timeout: 20000 }); await p.click('#start').catch(() => {}); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => { const r = document.getElementById('world').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; });
  const CAM = [0, 670, 1210, 1750, 2490, 3330, 4410, 5170, 5750, 6400], zs = process.argv.length > 2 ? process.argv.slice(2).map(Number) : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], out = [];
  for (const z of zs) { if (CAM[z]) await p.evaluate(v => { SEA.cam.ty = v; SEA.cam.y = v; SEA.S.state = 'x'; }, CAM[z]); await p.waitForTimeout(1300); await p.screenshot({ path: 'ip_' + z + 'a.png', clip: r });
    const pos = await p.evaluate(z => { const s = SECRETS.list[z]; return [s.x, s.y - Math.round(SEA.cam.y) + 232, SEA.S.pearls]; }, z);
    await p.mouse.click(r.x + (pos[0] + 12) * r.width / 1280, r.y + (pos[1] + 8) * r.height / 720); await p.waitForTimeout(2600); await p.screenshot({ path: 'ip_' + z + 'b.png', clip: r });
    out.push(await p.evaluate(a => 'zone ' + a[0] + ': found ' + (SEA.S.secrets[a[0]] !== undefined) + ', pearls +' + (SEA.S.pearls - a[1]), [z, pos[2]])); }
  console.log(out.join('\n')); console.log('page errors:', JSON.stringify(errs.slice(0, 3))); await b.close();
  execSync(`python3 - <<'PY'
from PIL import Image
zs=${JSON.stringify(zs)}
s=Image.new('RGB',(1280,360*len(zs)))
for i,z in enumerate(zs):
    for j,k in enumerate('ab'):
        s.paste(Image.open('ip_%d%s.png'%(z,k)).convert('RGB').resize((640,360),Image.LANCZOS),(j*640,i*360))
s.save('inpage.png')
PY`); if (!process.env.KEEP) zs.forEach(z => { fs.unlinkSync('ip_' + z + 'a.png'); fs.unlinkSync('ip_' + z + 'b.png'); }); })();

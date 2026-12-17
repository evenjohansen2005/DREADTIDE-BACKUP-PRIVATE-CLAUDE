// node qa/film.js <out.png> <moment> [tier=4] [zone=1]: a FILM STRIP of one core animation, to judge it as motion.
// moments: throw (from the tap to the float settling), bite (the ring), pull (the haul), breach (surface to the name). Frames are stamped with their real time.
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs'), os = require('os'), path = require('path');
(async () => { const out = process.argv[2], m = process.argv[3], tier = +(process.argv[4] || 4), zone = +(process.argv[5] || 1); const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'film')); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e)));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(700);
  const spec = { throw: [18, 0], bite: [12, 0], pull: [12, 60], breach: [18, 0] }[m]; await p.evaluate(a => { SEA.S.casts = 20; SEA.cast({ t: a[0], z: a[1] }); }, [tier, zone]);
  if (m !== 'throw') { await p.waitForFunction("SEA.S.state==='bite'", null, { timeout: 40000 }); }
  if (m === 'pull' || m === 'breach') { await p.waitForTimeout(650); await p.evaluate(() => { SEA.hook(); }); await p.waitForFunction("SEA.S.state==='haul'"); }
  let iv = null; if (m === 'pull' || m === 'breach') iv = setInterval(() => p.evaluate(() => { SEA.reel(); }).catch(() => {}), 130);
  if (m === 'breach') await p.waitForFunction("SEA.S.state==='show'", null, { timeout: 40000 });
  const t0 = Date.now(), stamps = []; for (let i = 0; i < spec[0]; i++) { await p.screenshot({ path: path.join(dir, i + '.png'), clip: { x: 0, y: 0, width: 1280, height: 720 } }); stamps.push(Date.now() - t0); if (spec[1]) await p.waitForTimeout(spec[1]); }
  if (iv) clearInterval(iv); await b.close();
  execFileSync('python3', ['-c', `
import sys
from PIL import Image, ImageDraw
d, out, st = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
n = len(st); cols = 6; rows = (n + cols - 1) // cols; W, H = 426, 240
sh = Image.new('RGB', (cols * W, rows * H))
for i in range(n):
    im = Image.open('%s/%d.png' % (d, i)).resize((W, H)); dr = ImageDraw.Draw(im); dr.rectangle([0, 0, 70, 14], fill=(0, 0, 0)); dr.text((3, 2), st[i] + ' ms', fill=(255, 255, 0)); sh.paste(im, ((i % cols) * W, (i // cols) * H))
sh.save(out)
`, dir, out, stamps.join(',')]); console.log(m, 'frames', stamps.length, 'span', stamps[stamps.length - 1], 'ms', JSON.stringify(errs).slice(0, 200)); })();

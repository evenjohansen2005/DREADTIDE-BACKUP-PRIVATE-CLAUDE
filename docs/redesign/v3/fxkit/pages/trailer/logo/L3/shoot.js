// Films L3 (THE ANCHOR-T): node shoot.js  -> logo PNGs, reveal mp4s (3.3 s, 30 fps), sheet.png
// Needs playwright + ffmpeg + python3 PIL. Frames go to a temp dir, never into this folder.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), os = require('os'), { execSync } = require('child_process');
const HERE = __dirname, PAGE = 'file://' + path.join(HERE, 'index.html');
const TMP = fs.mkdtempSync(path.join(process.env.SCRATCH || os.tmpdir(), 'l3-'));
const DUR = 3300, FPS = 30;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  const grab = async file => { const d = await p.evaluate(() => document.getElementById('c').toDataURL('image/png'));
    fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64')); };
  const open = async q => { await p.goto(PAGE + '?' + q); await p.waitForFunction('window.READY'); };
  await open('t=4000'); await grab(path.join(HERE, 'logo-16x9.png'));
  await open('t=4000&v=1'); await grab(path.join(HERE, 'logo-9x16.png'));
  await open('t=4000&alpha=1'); await grab(path.join(HERE, 'logo-alpha.png'));
  for (const [tag, q] of [['16x9', 't=0'], ['9x16', 't=0&v=1']]) {
    const dir = path.join(TMP, tag); fs.mkdirSync(dir);
    await open(q);
    const n = Math.round(DUR / 1000 * FPS);
    for (let i = 0; i < n; i++) { await p.evaluate(t => window.renderAt(t), i * 1000 / FPS); await grab(path.join(dir, 'f' + String(i).padStart(4, '0') + '.png')); }
    execSync(`ffmpeg -y -loglevel error -framerate ${FPS} -pattern_type glob -i '${dir}/f*.png' -vf format=yuv420p -c:v libx264 -crf 18 '${path.join(HERE, 'reveal-' + tag + '.mp4')}'`);
    if (tag === '16x9') { const sd = path.join(TMP, 'sheet'); fs.mkdirSync(sd);
      for (let t = 0; t <= 3250; t += 250) { await p.evaluate(t => window.renderAt(t), t); await grab(path.join(sd, 's' + String(t).padStart(5, '0') + '.png')); }
      execSync(`python3 - '${sd}' '${path.join(HERE, 'sheet.png')}' <<'PY'
import sys, os
from PIL import Image, ImageDraw
sd, out = sys.argv[1], sys.argv[2]
fs = sorted(f for f in os.listdir(sd) if f.endswith('.png'))
cols, w, h, lab = 4, 640, 360, 34
rows = (len(fs) + cols - 1) // cols
S = Image.new('RGB', (cols * w, rows * (h + lab)), (8, 10, 20)); d = ImageDraw.Draw(S)
for i, f in enumerate(fs):
    im = Image.open(os.path.join(sd, f)).convert('RGB').resize((w, h), Image.NEAREST)
    x, y = (i % cols) * w, (i // cols) * (h + lab); S.paste(im, (x, y))
    d.text((x + 10, y + h + 8), '%d ms' % int(f[1:6]), fill=(232, 255, 249))
S.save(out)
PY`);
    }
  }
  await b.close();
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log('done');
})();

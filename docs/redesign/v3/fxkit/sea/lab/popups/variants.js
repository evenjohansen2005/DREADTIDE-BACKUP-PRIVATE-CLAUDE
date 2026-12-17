// node lab/popups/variants.js : the four layouts of the rod pop-up as stills (A, C, D from variants.html; B is the built page), then rod_variants.png
const { chromium } = require('playwright'); const { execSync } = require('child_process');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 644 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  for (const v of ['A', 'C', 'D']) { await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/popups/variants.html?v=' + v); await p.waitForSelector('body[data-done]'); await p.waitForTimeout(500); await p.screenshot({ path: 'lab/popups/var_' + v + '.png' }); }
  await p.setViewportSize({ width: 1280, height: 720 }); await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForFunction(() => window.SEA_READY); await p.waitForTimeout(600); await p.mouse.click(640, 300); await p.waitForTimeout(400);
  await p.evaluate(() => { SEA.S.wallet = 600000; SEA.S.eye = 10; SEA.S.hookLv = 15; SEA.open('rod'); }); await p.waitForTimeout(900); await p.screenshot({ path: 'lab/popups/var_B.png', clip: { x: 0, y: 0, width: 1280, height: 644 } });
  console.log('errs', JSON.stringify(errs)); await b.close();
  execSync(`python3 - <<'PY'
from PIL import Image, ImageDraw, ImageFont
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
names = {'A': 'A  TRAY OF COMPARTMENTS (the tackle box again), pier small in the counter', 'B': 'B  THE SHED WALL AND THE PIER IN ONE WINDOW (picked)', 'C': 'C  LADDER OF RUNGS, pier big on the left', 'D': 'D  ONE ROD AT A TIME, huge, ladder strip under it'}
im = Image.new('RGB', (2560, 2 * (644 + 50)), '#101420'); d = ImageDraw.Draw(im)
for i, v in enumerate('ABCD'):
    x, y = (i % 2) * 1280, (i // 2) * 694
    d.text((x + 16, y + 8), names[v], font=f, fill='#FFE27A'); im.paste(Image.open('lab/popups/var_%s.png' % v).convert('RGB'), (x, y + 50))
im.save('lab/popups/rod_variants.png')
PY`, { shell: '/bin/bash' });
})();

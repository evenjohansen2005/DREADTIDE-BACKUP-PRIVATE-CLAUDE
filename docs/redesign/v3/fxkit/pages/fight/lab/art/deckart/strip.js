/* Strips for brief 036 (deck art directions). Run from the repo root:
     node docs/redesign/v3/fxkit/pages/fight/lab/art/deckart/strip.js [ms]
   strips/dir1.png .. dir4.png: one still each at 1600 x 900, the same fight moment (toy paused, advanced by TOY.advance in 16 ms steps, so repeatable);
   strips/phone.png: the four directions at 844 x 390 (switcher visible), 2 x 2; strips/scenes.png: the four scenes alone (no fighters), 4x pixels. */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp'), MS = +(process.argv[2] || 14500);
const URL = d => `http://127.0.0.1:8765/fxkit/pages/fight/lab/art/deckart/index.html?d=${d}`;
const NAMES = ['1 GOLDEN HOUR', '2 STORM NIGHT', '3 TROPICAL NOON', '4 GHOST FOG'];
const MONT = `
import sys, json
from PIL import Image, ImageDraw
out, cols = sys.argv[1], int(sys.argv[2]); items = json.loads(sys.argv[3])
ims = [Image.open(f).convert('RGB') for f, _ in items]; w, h = ims[0].size; rows = (len(ims)+cols-1)//cols
m = Image.new('RGB', (cols*w+(cols+1)*6, rows*(h+24)+6), (13,10,20)); d = ImageDraw.Draw(m)
for i, (im, (f, lab)) in enumerate(zip(ims, items)):
    x, y = 6+(i%cols)*(w+6), 6+(i//cols)*(h+24); m.paste(im, (x, y+18)); d.text((x+2, y+3), lab, fill=(255,210,60))
m.save(out)`;
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const b = await chromium.launch(), errs = [];
  async function still(d, w, h, q, file) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(String(e)));
    await p.goto(URL(d) + q); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
    await p.evaluate(m => { TOY.pause(true); TOY.test.mute(true); TOY.advance(m); }, MS);
    await p.screenshot({ path: file }); await p.close(); return file;
  }
  const ph = [];
  for (let d = 1; d <= 4; d++) {
    await still(d, 1600, 900, '&clean=1', path.join(OUT, `dir${d}.png`)); console.log('wrote', `dir${d}.png`);
    ph.push([await still(d, 844, 390, '', path.join(TMP, `phone${d}.png`)), `${NAMES[d - 1]}  844 x 390, ${MS / 1000}s into the fight`]);
  }
  execFileSync('python3', ['-c', MONT, path.join(OUT, 'phone.png'), '2', JSON.stringify(ph)]); console.log('wrote phone.png');
  const p = await b.newPage({ viewport: { width: 256 * 4, height: 144 * 4 * 4 } }); p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://127.0.0.1:8765/fxkit/pages/fight/lab/art/deckart/scene.html?w=256&k=4&t=${MS}`); await p.waitForFunction(() => document.title === 'ok');
  await p.screenshot({ path: path.join(OUT, 'scenes.png'), fullPage: true }); console.log('wrote scenes.png');
  console.log('page errors', errs.length, errs.slice(0, 3)); await b.close();
})();

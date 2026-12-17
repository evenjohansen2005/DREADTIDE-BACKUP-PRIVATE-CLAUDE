/* film strips of every clip at its key beats (seek = exact frames; the page runs at 0.25x while shooting).
   Run from inside the repo:  cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/animlab/strip.js [clip ...]
   Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1 */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/animlab/index.html';
const MONT = `
import sys, json
from PIL import Image, ImageDraw
out, cols, scale = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); items = json.loads(sys.argv[4])
ims = [Image.open(f).convert('RGB') for f, _ in items]; w, h = ims[0].size; w2, h2 = int(w*scale), int(h*scale); rows = (len(ims)+cols-1)//cols
m = Image.new('RGB', (cols*w2+(cols+1)*6, rows*(h2+18)+(rows+1)*6), (13,10,20)); d = ImageDraw.Draw(m)
for i, (im, (f, lab)) in enumerate(zip(ims, items)):
    x, y = 6+(i%cols)*(w2+6), 6+(i//cols)*(h2+24)
    m.paste(im.resize((w2, h2), Image.NEAREST if scale >= 1 else Image.BOX), (x, y+18)); d.text((x+2, y+3), lab, fill=(255,210,60))
m.save(out)`;
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const want = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(URL); await p.waitForFunction(() => window.LAB && LAB.ready, null, { timeout: 60000 });
  await p.evaluate(() => LAB.speed(0.25));
  const clips = ['light', 'sword', 'fruit', 'ult', 'ultshort', 'assist', 'farm', 'old'].filter(c => !want.length || want.includes(c)), made = {};
  for (const c of clips) {
    const keys = await p.evaluate(c => LAB.keys(c), c), info = await p.evaluate(c => LAB.info(c), c), items = [];
    for (const r of keys) { await p.evaluate(([c, r]) => LAB.seek(c, r), [c, r]); const f = path.join(TMP, `${c}_${r}.png`); await p.locator('#lab').screenshot({ path: f }); items.push([f, `${c} ${r} ms`]); }
    const name = c === 'ultshort' ? 'ult_short' : c, out = path.join(OUT, name + '.png');
    execFileSync('python3', ['-c', MONT, out, '4', '0.5', JSON.stringify(items)]); made[c] = out;
    console.log(c, 'frames', keys.length, 'real ms', info.real, 'stops', JSON.stringify(info.stops));
  }
  // all.png: every strip stacked, smaller
  if (!want.length) { const items = []; for (const c of clips) { const keys = await p.evaluate(c => LAB.keys(c), c); for (const r of keys.filter((_, i) => i % 2 === 0).slice(0, 6)) items.push([path.join(TMP, `${c}_${r}.png`), `${c} ${r}`]); }
    execFileSync('python3', ['-c', MONT, path.join(OUT, 'all.png'), '6', '0.25', JSON.stringify(items)]); }
  // live: play the farm clip at 1x and count kills as they pass
  await p.evaluate(() => { LAB.speed(1); LAB.play('farm'); }); const t0 = Date.now(); await p.waitForTimeout(500);
  const ms = await p.evaluate(() => LAB.info('farm').real); await p.waitForTimeout(Math.max(0, ms - 700));
  const st = await p.evaluate(() => LAB.stats()), wall = (Date.now() - t0) / 1000;
  console.log('farm kills (data)', st.farmKills, 'in', st.farmRealMs, 'ms =', st.killsPerSec, 'kills/s; live counted', st.farmKillsLive, 'in', wall.toFixed(1), 's wall');
  const fps = await p.evaluate(() => new Promise(r => { let n = 0, t = performance.now(); (function f() { n++; if (performance.now() - t < 1000) requestAnimationFrame(f); else r(n); })(); }));
  console.log('fps', fps, 'engine errors', JSON.stringify(await p.evaluate(() => LAB.errors())));
  console.log('pageerrors', JSON.stringify(errs));
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true });
})();

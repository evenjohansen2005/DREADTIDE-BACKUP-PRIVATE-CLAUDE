/* film strips for the dojo tournament (frames are exact seeks; the page is set to 0.25x while shooting).
   cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/dojo/strip.js <clip|clip/variant ...> [--farm] [--final] [--lib]
   Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1
   Writes strips/<clip>_<variant>.png (every key frame, real ms) and strips/<clip>_all.png (one row per variant, rows lettered in a fixed
   shuffled order so the judges do not know which is which; the letter -> variant key is in strips/key_<clip>.json). */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/dojo/index.html';
const MONT = `
import sys, json
from PIL import Image, ImageDraw, ImageFont
out, cols, scale = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); items = json.loads(sys.argv[4]); rowlab = json.loads(sys.argv[5]) if len(sys.argv) > 5 else None
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 40)
except Exception: F = FB = None
ims = [Image.open(f).convert('RGB') if f else None for f, _ in items]; w, h = next(i for i in ims if i).size; w2, h2 = int(w*scale), int(h*scale); rows = (len(ims)+cols-1)//cols; lw = 60 if rowlab else 0
m = Image.new('RGB', (lw + cols*w2+(cols+1)*6, rows*(h2+24)+(rows+1)*6), (13,10,20)); d = ImageDraw.Draw(m)
for i, (im, (f, lab)) in enumerate(zip(ims, items)):
    x, y = lw + 6+(i%cols)*(w2+6), 6+(i//cols)*(h2+30)
    if im is None: continue
    m.paste(im.resize((w2, h2), Image.NEAREST if scale >= 1 else Image.BOX), (x, y+20)); d.text((x+2, y+3), lab, fill=(255,210,60), font=F)
if rowlab:
    for r, t in enumerate(rowlab): d.text((10, 6 + r*(h2+30) + h2//2), t, fill=(255,210,60), font=FB)
m.save(out)`;
function letters(vs, clip) { // fixed shuffle by the clip name
  let s = 0; for (const ch of clip) s = (s * 31 + ch.charCodeAt(0)) >>> 0; const a = vs.slice(); for (let i = a.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const args = process.argv.slice(2), want = args.filter(a => !a.startsWith('--')), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(URL); await p.waitForFunction(() => window.DOJO && DOJO.ready, null, { timeout: 90000 });
  await p.evaluate(() => DOJO.speed(0.25));
  async function shot(clip, v, ms) { await p.evaluate(([c, v, ms]) => DOJO.seek(c, v, ms), [clip, v, ms]); const f = path.join(TMP, `${clip}_${v}_${ms}.png`); const data = await p.evaluate(() => document.getElementById('lab').toDataURL('image/png')); fs.writeFileSync(f, Buffer.from(data.split(',')[1], 'base64')); return f; }
  for (const w of want) {
    const [clip, only] = w.split('/'); let vs = await p.evaluate(c => DOJO.variants(c), clip); if (only) vs = [only];
    const rows = [], rowlab = [], order = letters(vs, clip), keymap = {};
    for (const v of order) {
      const keys = await p.evaluate(([c, v]) => DOJO.keys(c, v), [clip, v]), info = await p.evaluate(([c, v]) => DOJO.info(c, v), [clip, v]), items = [];
      for (const r of keys) items.push([await shot(clip, v, r), `${r} ms`]);
      execFileSync('python3', ['-c', MONT, path.join(OUT, `${clip}_${v}.png`), '4', '0.5', JSON.stringify(items)]);
      console.log(clip + '/' + v, 'frames', keys.length, 'real ms', info.real, 'segs', JSON.stringify(info.segs), 'kills', info.kills);
      const L = String.fromCharCode(65 + rows.length / 1 | 0); keymap[String.fromCharCode(65 + rowlab.length)] = v; rowlab.push(String.fromCharCode(65 + rowlab.length));
      const pick = []; const n = Math.min(8, items.length); for (let i = 0; i < n; i++) pick.push(items[Math.round(i * (items.length - 1) / Math.max(1, n - 1))]);
      while (pick.length < 8) pick.push([null, '']); rows.push(...pick);
    }
    if (!only) { execFileSync('python3', ['-c', MONT, path.join(OUT, `${clip}_all.png`), '8', '0.25', JSON.stringify(rows), JSON.stringify(rowlab)]); fs.writeFileSync(path.join(OUT, `key_${clip}.json`), JSON.stringify(keymap)); console.log('sheet', clip, JSON.stringify(keymap)); }
  }
  if (args.includes('--final') || args.includes('--lib')) {   // final_all.png / library_all.png: the winners (or the skills), one row each
    const keys = args.includes('--lib') ? await p.evaluate(() => (window.SKILL_ORDER || []).map(s => 'skill/' + s)) : Object.values(await p.evaluate(() => DOJO.winners())).filter(Boolean);
    const rows = [], rowlab = [];
    for (const k of keys) { const [c, v] = k.split('/'); const ks = await p.evaluate(([c, v]) => DOJO.keys(c, v), [c, v]); const n = Math.min(8, ks.length); for (let i = 0; i < n; i++) { const r = ks[Math.round(i * (ks.length - 1) / Math.max(1, n - 1))]; rows.push([await shot(c, v, r), `${c} ${r}`]); } for (let i = n; i < 8; i++) rows.push([null, '']); rowlab.push(String(rowlab.length + 1));
      if (args.includes('--lib')) { const items = []; for (const r of ks) items.push([await shot(c, v, r), `${r} ms`]); execFileSync('python3', ['-c', MONT, path.join(OUT, `skill_${v}.png`), '4', '0.5', JSON.stringify(items)]); const info = await p.evaluate(([c, v]) => DOJO.info(c, v), [c, v]); console.log(k, 'real ms', info.real); } }
    execFileSync('python3', ['-c', MONT, path.join(OUT, args.includes('--lib') ? 'library_all.png' : 'final_all.png'), '8', '0.25', JSON.stringify(rows), JSON.stringify(rowlab)]);
  }
  if (args.includes('--farm')) {
    await p.evaluate(() => { DOJO.speed(1); DOJO.play('farm'); }); const t0 = Date.now(); await p.waitForTimeout(500);
    const st0 = await p.evaluate(() => DOJO.stats()); await p.waitForTimeout(Math.max(0, st0.farmRealMs - 700));
    const st = await p.evaluate(() => DOJO.stats()), wall = (Date.now() - t0) / 1000;
    console.log('farm kills (data)', st.farmKills, 'in', st.farmRealMs, 'ms =', st.killsPerSec, 'kills/s; live counted', st.farmKillsLive, 'in', wall.toFixed(1), 's wall');
    const fps = await p.evaluate(() => new Promise(r => { let n = 0, t = performance.now(); (function f() { n++; if (performance.now() - t < 1000) requestAnimationFrame(f); else r(n); })(); }));
    console.log('fps', fps);
  }
  console.log('engine errors', JSON.stringify(await p.evaluate(() => DOJO.errors())));
  console.log('pageerrors', JSON.stringify(errs));
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true });
})();

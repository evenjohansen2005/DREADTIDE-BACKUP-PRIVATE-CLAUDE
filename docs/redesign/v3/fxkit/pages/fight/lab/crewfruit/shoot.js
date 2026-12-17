/* CREW + FRUIT: strips, films, contact sheet, reel, checks.
   cd /home/user/pirategame123 && node docs/redesign/v3/fxkit/pages/fight/lab/crewfruit/shoot.js [ids...] [--strips] [--films] [--sheet] [--reel] [--check] [--grid]
   no flags = everything. Server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1   (PORT=8791 to use another port)
   strips/<id>.png (16 frames evenly over the real length, real ms printed), films/<id>.mp4 (1280x720, 30 fps, two plays),
   sheet.png (one key frame each, labelled name + rarity), reel.mp4 (all 13 in rarity order, labelled), --check (clicks, SPLIT.analyze, errors),
   --grid (tools/pixelgrid.py on 3 frames of each clip's main object, grid 5 = the lab's 5 screen px per art px). */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, ROOT = path.resolve(DIR, '../../../../../../../..'), TMP = path.join(DIR, 'tmp'), PORT = process.env.PORT || 8765;
const URL = `http://127.0.0.1:${PORT}/fxkit/pages/fight/lab/crewfruit/index.html`;
const FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
const STRIP = `
import sys, json
from PIL import Image, ImageDraw, ImageFont
out, items = sys.argv[1], json.loads(sys.argv[2]); F = ImageFont.truetype('${FONT}', 18)
w2, h2, cols = 480, 270, 4; rows = (len(items) + cols - 1) // cols; th = 26
m = Image.new('RGB', (cols * w2 + (cols + 1) * 6, rows * (h2 + th) + (rows + 1) * 6), (13, 10, 20)); d = ImageDraw.Draw(m)
for i, (f, lab) in enumerate(items):
    x, y = 6 + (i % cols) * (w2 + 6), 6 + (i // cols) * (h2 + th + 6)
    m.paste(Image.open(f).convert('RGB').resize((w2, h2), Image.NEAREST), (x, y + th)); d.text((x + 2, y + 3), lab, fill=(255, 210, 60), font=F)
m.save(out)`;
const SHEET = `
import sys, json
from PIL import Image, ImageDraw, ImageFont
out, items = sys.argv[1], json.loads(sys.argv[2]); F = ImageFont.truetype('${FONT}', 24); F2 = ImageFont.truetype('${FONT}', 17)
w2, h2, cols, pad, th, fr = 512, 288, 3, 14, 64, 6; rows = (len(items) + cols - 1) // cols
m = Image.new('RGB', (cols * (w2 + 2 * fr) + (cols + 1) * pad, rows * (h2 + 2 * fr + th) + (rows + 1) * pad), (11, 16, 38)); d = ImageDraw.Draw(m)
for i, it in enumerate(items):
    x, y = pad + (i % cols) * (w2 + 2 * fr + pad), pad + (i // cols) * (h2 + 2 * fr + th + pad); col = tuple(int(it['col'][k:k + 2], 16) for k in (1, 3, 5))
    d.rectangle([x, y, x + w2 + 2 * fr - 1, y + h2 + 2 * fr + th - 1], fill=col); d.rectangle([x + fr, y + fr, x + fr + w2 - 1, y + fr + h2 - 1], fill=(0, 0, 0))
    m.paste(Image.open(it['f']).convert('RGB').resize((w2, h2), Image.NEAREST), (x + fr, y + fr))
    d.rectangle([x + fr, y + fr + h2, x + fr + w2 - 1, y + fr + h2 + th - fr - 1], fill=(10, 18, 38))
    d.text((x + fr + 8, y + fr + h2 + 4), str(i + 1) + '. ' + it['name'], fill=col, font=F)
    d.text((x + fr + 8, y + fr + h2 + 33), it['sub'], fill=(200, 214, 240), font=F2)
m.save(out)`;
const LABEL = `
import sys, json, os
from PIL import Image, ImageDraw, ImageFont
src, dst, name, sub, col = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]; F = ImageFont.truetype('${FONT}', 34); F2 = ImageFont.truetype('${FONT}', 22)
c = tuple(int(col[k:k + 2], 16) for k in (1, 3, 5))
for fn in sorted(os.listdir(src)):
    im = Image.open(os.path.join(src, fn)).convert('RGB'); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 1280, 52], fill=(10, 14, 32)); d.rectangle([0, 52, 1280, 56], fill=c)
    d.text((20, 8), name, fill=c, font=F); d.text((20 + d.textlength(name, font=F) + 24, 17), sub, fill=(200, 214, 240), font=F2)
    im.save(os.path.join(dst, fn))`;
(async () => {
  fs.mkdirSync(TMP, { recursive: true }); ['strips', 'films', 'shots'].forEach(d => fs.mkdirSync(path.join(DIR, d), { recursive: true }));
  const args = process.argv.slice(2), want = args.filter(a => !a.startsWith('--')), flags = args.filter(a => a.startsWith('--')), all = !flags.length, on = f => all || flags.includes(f);
  const b = await chromium.launch(), errs = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); }); p.on('requestfailed', r => errs.push('failed: ' + r.url()));
  await p.goto(URL); await p.waitForFunction(() => window.CFP && CFP.ready, null, { timeout: 120000 });
  const items = await p.evaluate(() => CFP.items());
  const ids = want.length ? want : items.map(i => i.id), byId = {}; items.forEach(i => byId[i.id] = i);
  async function snap(id, ms) { await p.evaluate(([id, ms]) => CFP.seek(id, ms), [id, ms]); const d = await p.evaluate(() => document.getElementById('lab').toDataURL('image/png')); return Buffer.from(d.split(',')[1], 'base64'); }
  async function grab(id, ms, name) { const f = path.join(TMP, name); fs.writeFileSync(f, await snap(id, ms)); return f; }
  async function frames(id, dir, plays, tail) { const info = await p.evaluate(id => CFP.info(id), id); fs.mkdirSync(dir, { recursive: true }); const n = Math.ceil((info.real + (tail || 0)) / (1000 / 30)); let k = 0;
    for (let rep = 0; rep < plays; rep++) for (let i = 0; i < n; i++) { const ms = Math.min(info.real - 1, i * 1000 / 30); fs.writeFileSync(path.join(dir, String(k++).padStart(4, '0') + '.png'), await snap(id, ms)); } return k; }
  for (const id of ids) {
    const info = await p.evaluate(id => CFP.info(id), id);
    if (on('--strips')) { const fr = []; for (let i = 0; i < 16; i++) { const ms = Math.round(i * (info.real - 1) / 15); fr.push([await grab(id, ms, `${id}_${ms}.png`), `${ms} ms`]); }
      execFileSync('python3', ['-c', STRIP, path.join(DIR, 'strips', id + '.png'), JSON.stringify(fr)]); console.log('strip', id, '16 frames, real', info.real, 'ms'); }
    if (on('--films')) { const fd = path.join(TMP, 'film_' + id); const k = await frames(id, fd, 2, 350);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(fd, '%04d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', path.join(DIR, 'films', id + '.mp4')]); console.log('film', id, k, 'frames'); }
  }
  const order = items.slice().sort((a, b2) => a.t - b2.t || (a.slot === 'FRUIT' ? -1 : 1));
  if (on('--sheet')) { const sh = [];
    for (const it of order) { const ms = await p.evaluate(id => CFP.best(id), it.id); sh.push({ f: await grab(it.id, ms, 'sheet_' + it.id + '.png'), name: it.name, col: it.col, sub: it.rarity.toUpperCase() + ' . ' + it.slot + ' . ' + it.who }); }
    execFileSync('python3', ['-c', SHEET, path.join(DIR, 'sheet.png'), JSON.stringify(sh)]); console.log('sheet.png', sh.length); }
  if (on('--reel')) { const rd = path.join(TMP, 'reel'); fs.mkdirSync(rd, { recursive: true }); let k = 0;
    for (const it of order) { const raw = path.join(TMP, 'reelraw_' + it.id), lab = path.join(TMP, 'reellab_' + it.id); fs.mkdirSync(lab, { recursive: true }); await frames(it.id, raw, 1, 500);
      execFileSync('python3', ['-c', LABEL, raw, lab, it.name, it.rarity.toUpperCase() + '  .  ' + it.slot + '  .  ' + it.who, it.col]);
      for (const fn of fs.readdirSync(lab).sort()) fs.renameSync(path.join(lab, fn), path.join(rd, String(k++).padStart(5, '0') + '.png')); }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(rd, '%05d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', path.join(DIR, 'reel.mp4')]); console.log('reel.mp4', k, 'frames', (k / 30).toFixed(1), 's'); }
  if (on('--grid')) { for (const id of ids) { const it = byId[id], info = await p.evaluate(id => CFP.info(id), id), bx = it.main.box.map(v => v * 5), ms = it.main.ms || [0.35, 0.55, 0.75].map(q => Math.round(info.real * q)), out = [];
      for (const m of ms) { const f = await grab(id, m, `grid_${id}_${m}.png`); const r = execFileSync('python3', [path.join(ROOT, 'tools/pixelgrid.py'), f, ...bx.map(String), '5']).toString(); const pc = (r.match(/(\d+)%/) || [])[1], cols = (r.match(/(\d+) colou?rs/) || [])[1]; out.push(`${m}ms ${pc}% ${cols}c`); }
      const pc = await p.evaluate(([id, ms]) => CFP.paintColours(id, ms), [id, ms]); console.log('grid', id, out.join(' | '), '| painter colours (3 frames):', pc); } }
  if (on('--check')) {
    for (const id of ids) console.log('analyze', id, JSON.stringify(await p.evaluate(id => CFP.analyze(id), id)), 'real', (await p.evaluate(id => CFP.info(id), id)).real);
    const btns = await p.$$('#list button'); for (const bt of btns) { await bt.click(); const cur = await p.evaluate(() => CFP.current()); const r = await p.evaluate(id => CFP.info(id).real, cur.id); await p.waitForTimeout(Math.min(r + 100, 3300)); }
    for (const m of ['hit', 'kill']) for (const id of ids) { await p.evaluate(([id, m]) => CFP.play(id, m), [id, m]); await p.waitForTimeout(300); }
    await p.evaluate(() => CFP.play(CFP.items()[0].id, 'clip')); await p.click('#bAll'); await p.waitForTimeout(2500); const c2 = await p.evaluate(() => CFP.current());
    const fps = await p.evaluate(() => new Promise(r => { let n = 0, t = performance.now(); (function f() { n++; if (performance.now() - t < 2000) requestAnimationFrame(f); else r(n / 2); })(); }));
    await p.screenshot({ path: path.join(DIR, 'shots', 'page.png') });
    console.log('check: clicked', btns.length, 'buttons + hit/kill on each; play all ->', JSON.stringify(c2), 'fps', fps); }
  console.log('people/page errors', JSON.stringify(await p.evaluate(() => CFP.errors())));
  console.log('page errors', errs.length, JSON.stringify(errs.slice(0, 10)));
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true });
})();

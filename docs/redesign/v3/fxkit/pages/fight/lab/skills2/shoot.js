/* SKILLS 2: strips, films, contact sheet, check.
   cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/skills2/shoot.js [ids...] [--strips] [--films] [--sheet] [--check]
   no flags = everything. Server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1   (PORT=8791 to use another port)
   strips/<id>.png (16 frames, real ms printed), films/<id>.mp4 (1280x720, 30 fps, two plays), sheet.png (one key frame each, rarity frame). */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, TMP = path.join(DIR, 'tmp'), PORT = process.env.PORT || 8765;
const URL = `http://127.0.0.1:${PORT}/fxkit/pages/fight/lab/skills2/index.html`;
const FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
const STRIP = `
import sys, json
from PIL import Image, ImageDraw, ImageFont
out, items = sys.argv[1], json.loads(sys.argv[2]); F = ImageFont.truetype('${FONT}', 18)
w2, h2, cols = 480, 270, 4; rows = (len(items) + cols - 1) // cols; th = 26
m = Image.new('RGB', (cols * w2 + (cols + 1) * 6, rows * (h2 + th) + (rows + 1) * 6), (13, 10, 20)); d = ImageDraw.Draw(m)
for i, (f, lab) in enumerate(items):
    x, y = 6 + (i % cols) * (w2 + 6), 6 + (i // cols) * (h2 + th + 6)
    m.paste(Image.open(f).convert('RGB').resize((w2, h2), Image.BOX), (x, y + th)); d.text((x + 2, y + 3), lab, fill=(255, 210, 60), font=F)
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
    m.paste(Image.open(it['f']).convert('RGB').resize((w2, h2), Image.BOX), (x + fr, y + fr))
    d.rectangle([x + fr, y + fr + h2, x + fr + w2 - 1, y + fr + h2 + th - fr - 1], fill=(10, 18, 38))
    d.text((x + fr + 8, y + fr + h2 + 4), str(i + 1) + '. ' + it['name'], fill=col, font=F)
    d.text((x + fr + 8, y + fr + h2 + 33), it['sub'], fill=(200, 214, 240), font=F2)
m.save(out)`;
(async () => {
  fs.mkdirSync(TMP, { recursive: true }); fs.mkdirSync(path.join(DIR, 'strips'), { recursive: true }); fs.mkdirSync(path.join(DIR, 'films'), { recursive: true });
  const args = process.argv.slice(2), want = args.filter(a => !a.startsWith('--')), flags = args.filter(a => a.startsWith('--')), all = !flags.length;
  const b = await chromium.launch(), errs = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); }); p.on('requestfailed', r => errs.push('failed: ' + r.url()));
  await p.goto(URL); await p.waitForFunction(() => window.K2P && K2P.ready, null, { timeout: 120000 });
  const items = await p.evaluate(() => K2P.items()), RAR = await p.evaluate(() => { var o = {}; for (var k in K2.RAR) o[k] = K2.RAR[k].col; return o; });
  const ids = want.length ? want : items.map(i => i.id);
  async function grab(id, ms, name) { await p.evaluate(([id, ms]) => K2P.seek(id, ms), [id, ms]); const d = await p.evaluate(() => document.getElementById('lab').toDataURL('image/png')); const f = path.join(TMP, name); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); return f; }
  for (const id of ids) {
    const info = await p.evaluate(id => K2P.info(id), id);
    if (all || flags.includes('--strips')) { const keys = await p.evaluate(id => K2P.keysOf(id), id), fr = [];
      for (const ms of keys) fr.push([await grab(id, ms, `${id}_${ms}.png`), `${ms} ms`]);
      execFileSync('python3', ['-c', STRIP, path.join(DIR, 'strips', id + '.png'), JSON.stringify(fr)]); console.log('strip', id, keys.length, 'frames, real', info.real, 'ms'); }
    if (all || flags.includes('--films')) { const fd = path.join(TMP, 'film_' + id); fs.mkdirSync(fd, { recursive: true }); const n = Math.ceil((info.real + 350) / (1000 / 30));
      let k = 0; for (let rep = 0; rep < 2; rep++) for (let i = 0; i < n; i++) { const ms = Math.min(info.real - 1, i * 1000 / 30); const d = await (async () => { await p.evaluate(([id, ms]) => K2P.seek(id, ms), [id, ms]); return p.evaluate(() => document.getElementById('lab').toDataURL('image/png')); })(); fs.writeFileSync(path.join(fd, String(k++).padStart(4, '0') + '.png'), Buffer.from(d.split(',')[1], 'base64')); }
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(fd, '%04d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', path.join(DIR, 'films', id + '.mp4')]); console.log('film', id, k, 'frames'); }
  }
  if (all || flags.includes('--sheet')) { const sh = [];
    for (const it of items) { const ms = await p.evaluate(id => K2P.best(id), it.id); sh.push({ f: await grab(it.id, ms, 'sheet_' + it.id + '.png'), name: it.name, col: RAR[it.rarity], sub: it.rarity.toUpperCase() + ' . ' + it.slot + ' . ' + it.kind }); }
    execFileSync('python3', ['-c', SHEET, path.join(DIR, 'sheet.png'), JSON.stringify(sh)]); console.log('sheet.png', sh.length); }
  if (all || flags.includes('--check')) {   // real clicks on every list button, each plays live for its length; then PLAY ALL
    const btns = await p.$$('#list button'); for (const bt of btns) { await bt.click(); const cur = await p.evaluate(() => K2P.current()); const r = await p.evaluate(id => K2P.info(id).real, cur.id); await p.waitForTimeout(Math.min(r + 100, 3000)); }
    await p.click('#bAll'); await p.waitForTimeout(2500); const c2 = await p.evaluate(() => K2P.current());
    const fps = await p.evaluate(() => new Promise(r => { let n = 0, t = performance.now(); (function f() { n++; if (performance.now() - t < 2000) requestAnimationFrame(f); else r(n / 2); })(); }));
    const small = await p.evaluate(() => { let m = 99; document.querySelectorAll('body *').forEach(e => { if (e.children.length === 0 && e.textContent.trim() && e.offsetParent) m = Math.min(m, parseFloat(getComputedStyle(e).fontSize)); }); return m; });
    await p.screenshot({ path: path.join(DIR, 'shots', 'page.png') });
    console.log('check: clicked', btns.length, 'buttons; play all ->', JSON.stringify(c2), 'fps', fps, 'smallest text', small); }
  console.log('people errors', JSON.stringify(await p.evaluate(() => K2P.errors())));
  console.log('page errors', errs.length, JSON.stringify(errs.slice(0, 10)));
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true });
})();

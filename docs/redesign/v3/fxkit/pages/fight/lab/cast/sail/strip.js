// STRIPS (brief 029): node docs/redesign/v3/fxkit/pages/fight/lab/cast/sail/strip.js [first60|drop|raid|phone ...]   (from the project root; server on 8765)
// The toy is paused and stepped (TOY.advance) so every frame is an exact moment. Frames are the 844 x 390 phone canvas (2x); sheets are built with PIL.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/cast/sail/index.html';
const DIR = path.join(__dirname, 'strips'), TMP = path.join(DIR, '_tmp');
const want = process.argv.slice(2).length ? process.argv.slice(2) : ['first60', 'drop', 'raid', 'phone'];
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const b = await chromium.launch();
  async function fresh() {
    const p = await b.newPage({ viewport: { width: 844, height: 390 } });
    p.errs = []; p.on('pageerror', e => p.errs.push(String(e)));
    await p.goto(URL); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
    await p.evaluate(() => TOY.pause(true)); return p;
  }
  const M = p => p.evaluate(() => TOY.state().M);
  async function toM(p, m) { let cur = await M(p); while (cur < m - 0.001) { await p.evaluate(ms => TOY.advance(ms), Math.min(2000, (m - cur) * 1000)); cur = await M(p); } }
  async function until(p, fn, arg, stepMs = 16, max = 40000) { for (let t = 0; t < max; t += stepMs) { if (await p.evaluate(fn, arg)) return true; await p.evaluate(ms => TOY.advance(ms), stepMs); } return false; }
  async function grab(p, name) { const f = path.join(TMP, name + '.png'); await p.screenshot({ path: f }); return f; }
  function sheet(out, frames, cols) { execFileSync('python3', ['-I', '-c', `
import sys, json
from PIL import Image, ImageDraw, ImageFont
fr = json.loads(sys.argv[1]); cols = int(sys.argv[2]); out = sys.argv[3]
ims = [Image.open(f) for f, _ in fr]; w, h = ims[0].size; cap = 30
rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (cols * w + (cols + 1) * 6, rows * (h + cap) + (rows + 1) * 6), (12, 12, 24))
try: font = ImageFont.truetype('DejaVuSans-Bold.ttf', 18)
except Exception: font = ImageFont.load_default()
d = ImageDraw.Draw(S)
for i, (im, (_, c)) in enumerate(zip(ims, fr)):
  x = 6 + (i % cols) * (w + 6); y = 6 + (i // cols) * (h + cap + 6)
  d.text((x + 4, y + 5), c, fill=(255, 210, 60), font=font); S.paste(im, (x, y + cap))
S.save(out)
`, JSON.stringify(frames), String(cols), out]); console.log('wrote', out); }

  if (want.includes('first60')) {   // a frame every 5 s of an untouched cold start
    const p = await fresh(), fr = [];
    for (let s = 5; s <= 60; s += 5) { await toM(p, s); const st = await p.evaluate(() => { const s = TOY.state(); return { k: s.kills, m: s.mode, rv: s.rv && s.rv.rar }; }); fr.push([await grab(p, 'f' + s), `${s}s  kills ${st.k}  ${st.m}${st.rv != null ? '  drop:' + ['', 'uncommon', 'rare', 'epic', 'legendary', 'mythical'][st.rv] : ''}`]); }
    sheet(path.join(DIR, 'first60.png'), fr, 3); if (p.errs.length) console.log('errors', p.errs); await p.close();
  }
  if (want.includes('drop')) {   // one rare drop: the EPIC (with a GOLDEN second luck) at about 0:27
    const p = await fresh(), fr = [];
    await toM(p, 26);
    await until(p, () => { const r = TOY.state().rv; return r && r.rar === 3; });
    const ph = (await p.evaluate(() => TOY.state().rv)).ph;
    const shots = [[150, 'the clam pops out of the wreck'], [ph.land + 300, 'COLOUR FIRST: purple in the water'], [ph.cue + 260, 'the net drops from the yard'], [ph.cue + 620, 'hauled up, tossed'], [ph.haul + 200, 'it opens: EPIC'], [ph.tell + 150, 'second luck: the neutral tell'], [ph.tell + 520, 'GOLDEN!'], [ph.luck + 260, 'into the book']];
    for (const [a, c] of shots) { await until(p, x => { const r = TOY.state().rv; return !r || r.a >= x; }, a, 16); fr.push([await grab(p, 'd' + a), `+${a} ms  ${c}`]); }
    sheet(path.join(DIR, 'drop.png'), fr, 4); if (p.errs.length) console.log('errors', p.errs); await p.close();
  }
  if (want.includes('raid')) {
    const p = await fresh(), fr = [];
    const at = async (m, c) => { await toM(p, m); fr.push([await grab(p, 'r' + m), c]); };
    await at(78.6, '1:18 the sea darkens, the King\'s shadow, five ships alongside');
    await at(80.45, '1:20 the SEA KING erupts');
    await at(81.25, 'five server heroes leap onto our deck');
    await at(83.2, 'every tap: a crescent, +1 on the chain');
    await until(p, () => TOY.state().log.some(x => x.kind === 'chain'));
    await p.evaluate(() => TOY.advance(260)); fr.push([await grab(p, 'rc1'), 'x5 CHAIN: the crew cut-in']);
    await p.evaluate(() => TOY.advance(700)); fr.push([await grab(p, 'rc2'), 'all six strike at once']);
    await until(p, () => TOY.state().log.some(x => x.kind === 'raidwin')); await p.evaluate(() => TOY.advance(500)); fr.push([await grab(p, 'rw'), 'the King goes down']);
    await until(p, () => TOY.state().log.some(x => x.kind === 'raidchest')); await p.evaluate(() => TOY.advance(900)); fr.push([await grab(p, 'rch'), 'a chest for all: one beam each']);
    sheet(path.join(DIR, 'raid.png'), fr, 4); if (p.errs.length) console.log('errors', p.errs); await p.close();
  }
  if (want.includes('phone')) {   // four moments at 844 x 390 (the whole viewport)
    const p = await fresh(), fr = [];
    for (const [m, c] of [[12.2, '0:12 farming, a drop flies to the book'], [42.0, '0:42 the ROLL: the third lock bursts'], [49.4, '0:49 MYTHICAL: the screen stops'], [61.5, '1:01 the sea boss']]) { await toM(p, m); fr.push([await grab(p, 'p' + m), c + '  (844 x 390)']); }
    sheet(path.join(DIR, 'phone.png'), fr, 2); if (p.errs.length) console.log('errors', p.errs); await p.close();
  }
  await b.close();
  fs.rmSync(TMP, { recursive: true, force: true });
})();

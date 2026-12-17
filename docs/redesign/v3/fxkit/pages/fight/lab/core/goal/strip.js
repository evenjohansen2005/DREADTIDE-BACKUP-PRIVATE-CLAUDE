/* Strips for THE GOAL (brief 046). Run from the repo root:
     node docs/redesign/v3/fxkit/pages/fight/lab/core/goal/strip.js [g] [still] [phone]
   Every frame is taken with the toy paused and moved on by TOY.advance (16 ms steps); the run is the same for every variant
   (the variant only changes drawing), so g1..g4 show the same six moments. NO captions inside or outside the frames.
   g:     strips/g1.png..g4.png, 6 frames at 844 x 390 (?bare=1: the switcher bar hidden): 0:01 YOU, first TAP, a ship sinking,
          the next ship in (goal moved), the boss alongside, the boss ship sinking.
   still: strips/still_g1.png..still_g4.png, 1600 x 900, the moment ship 5 sinks.
   phone: strips/phone.png, the four variants at 844 x 390 side by side (2 x 2), 1.6 s after ship 5 sank. */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core/goal/index.html';
const MONT = `
import sys, json
from PIL import Image
out, cols = sys.argv[1], int(sys.argv[2]); files = json.loads(sys.argv[3])
ims = [Image.open(f).convert('RGB') for f in files]; w, h = ims[0].size; rows = (len(ims)+cols-1)//cols
m = Image.new('RGB', (cols*w+(cols+1)*6, rows*h+(rows+1)*6), (13,10,20))
for i, im in enumerate(ims): m.paste(im, (6+(i%cols)*(w+6), 6+(i//cols)*(h+6)))
m.save(out)`;
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const want = process.argv.slice(2), on = k => !want.length || want.includes(k);
  const b = await chromium.launch(), errs = [];
  async function fresh(w, h, g) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(URL + '?bare=1&motion=on&g=' + g); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
    await p.evaluate(() => { TOY.pause(true); TOY.test.mute(true); }); return p;
  }
  const adv = (p, ms) => p.evaluate(m => TOY.advance(m), ms);
  const st = p => p.evaluate(() => TOY.state());
  async function shot(p, name) { const f = path.join(TMP, name + '.png'); await p.screenshot({ path: f }); return f; }
  function montage(out, cols, files) { execFileSync('python3', ['-c', MONT, path.join(OUT, out), String(cols), JSON.stringify(files)]); console.log('wrote', out); }
  async function untilLog(p, test, step) { let s = await st(p); while (!s.log.some(test) && s.T < 130000) { await adv(p, step || 50); s = await st(p); } return s.log.find(test).T; }
  async function to(p, T) { const s = await st(p); if (T > s.T) await adv(p, T - s.T); }
  if (on('g')) for (const g of [1, 2, 3, 4]) {
    const p = await fresh(844, 390, g), files = [];
    await to(p, 1000); files.push(await shot(p, `g${g}_a`));
    await to(p, 3300); files.push(await shot(p, `g${g}_b`));
    const s4 = await untilLog(p, l => l.kind === 'sink' && l.n === 4); await to(p, s4 + 420); files.push(await shot(p, `g${g}_c`));
    await to(p, s4 + 1900); files.push(await shot(p, `g${g}_d`));
    const bo = await untilLog(p, l => l.kind === 'boss', 100); await to(p, bo + 2600); files.push(await shot(p, `g${g}_e`));
    const bw = await untilLog(p, l => l.kind === 'bosswin', 100); await to(p, bw + 1100); files.push(await shot(p, `g${g}_f`));
    montage(`g${g}.png`, 3, files); await p.close();
  }
  if (on('still')) for (const g of [1, 2, 3, 4]) {
    const p = await fresh(1600, 900, g); const s5 = await untilLog(p, l => l.kind === 'sink' && l.n === 5); await to(p, s5 + 420);
    fs.copyFileSync(await shot(p, 'still' + g), path.join(OUT, `still_g${g}.png`)); console.log('wrote still_g' + g); await p.close();
  }
  if (on('phone')) {
    const files = [];
    for (const g of [1, 2, 3, 4]) { const p = await fresh(844, 390, g); const s5 = await untilLog(p, l => l.kind === 'sink' && l.n === 5); await to(p, s5 + 1600); files.push(await shot(p, 'phone' + g)); await p.close(); }
    montage('phone.png', 2, files);
  }
  console.log('page errors', errs.length, errs.slice(0, 3));
  await b.close();
})();

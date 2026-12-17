/* Strips for SECOND FIVE (brief 032). Run from the repo root:  node docs/redesign/v3/fxkit/pages/fight/lab/core/second5/strip.js [main] [phone]
   The toy is paused and moved on by TOY.advance (16 ms ticks), so frames are repeatable. Whatever the hand points at (barrel, fruit) is TAPPED with a real mouse click 0.5 s after the hand appears; the rest plays by itself.
   main: 12 beats of the first minute at 1280 x 720 (half size). phone: 6 beats at 844 x 390 (1:1, the phone-first layout). */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core/second5/index.html';
const MONT = `
import sys, json
from PIL import Image, ImageDraw
out, cols, scale = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); items = json.loads(sys.argv[4])
ims = [Image.open(f).convert('RGB') for f, _ in items]; w, h = ims[0].size; w2, h2 = int(w*scale), int(h*scale); rows = (len(ims)+cols-1)//cols
m = Image.new('RGB', (cols*w2+(cols+1)*6, rows*(h2+24)+6), (13,10,20)); d = ImageDraw.Draw(m)
for i, (im, (f, lab)) in enumerate(zip(ims, items)):
    x, y = 6+(i%cols)*(w2+6), 6+(i//cols)*(h2+24)
    m.paste(im.resize((w2, h2), Image.NEAREST if scale >= 1 else Image.BOX), (x, y+18)); d.text((x+2, y+3), lab, fill=(255,210,60))
m.save(out)`;
const BEATS = [   // [label, log kind to wait for (null = absolute time, '=' = the same event as the beat before), ms after it]
  ['0:00 the hero alone, marked YOU', null, 500], ['0:01 a glowing barrel: TAP', 'barrelready', 400],
  ['tapped: the colour climbs', 'barrel', 700], ['it stops at GOLD: a LEGENDARY fruit', '=', 2500], ['the fruit flies into the skill bar', '=', 3050],
  ['0:06 boarders surround him: TAP the fruit', 'surround', 1200], ['STORM CALL: one bolt each', 'skill:storm', 650], ['the deck is clear, coins fly to the counter', 'cleared', 50],
  ['an elite CARRIES a glowing sack', 'elite', 250], ['the pile kicked: sacks climb, right of the hero', 'haul', 1150], ['items fly into the bag, +1', '=', 3350],
  ['0:50 the King bar: his eye at the end, his shadow under us', 'kingbar', 1300]];
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const want = process.argv.slice(2), on = k => !want.length || want.includes(k);
  const b = await chromium.launch(), errs = [];
  async function run(w, h, beats, name, cols, scale) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(String(e)));
    await p.goto(URL); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
    await p.evaluate(() => { TOY.pause(true); TOY.test.mute(true); });
    const st = () => p.evaluate(() => TOY.state()); const tapped = {}, hintAt = {}; const items = [];
    async function to(kind) { // advance in 50 ms steps until the log has a line of this kind (kind 'a:b' matches kind a with n b); tap what the hand points at
      for (let i = 0; i < 2400; i++) { const s = await st();
        if (s.hint && !tapped[s.hint]) { hintAt[s.hint] = hintAt[s.hint] || s.T; if (s.T - hintAt[s.hint] >= 500) { const t = await p.evaluate(() => TOY.targets()); await p.mouse.click(t[s.hint][0], t[s.hint][1]); tapped[s.hint] = 1; } }
        const [k, n] = kind.split(':'); const hit = s.log.find(l => l.kind === k && (n === undefined || String(l.n) === n) && !used.has(l.T + k)); if (hit) { used.add(hit.T + k); return hit.T; }
        await p.evaluate(() => TOY.advance(50)); } throw new Error('never: ' + kind); }
    const used = new Set(); let lastT0 = 0;
    for (const [lab, kind, after] of beats) {
      let T0 = 0; if (kind === '=') T0 = lastT0; else if (kind) T0 = await to(kind); lastT0 = T0;
      const s = await st(); let need = T0 + after - s.T; if (need > 0) await p.evaluate(m => TOY.advance(m), need);
      const s2 = await st(), f = path.join(TMP, name + items.length + '.png'); await p.screenshot({ path: f }); items.push([f, `${(s2.T / 1000).toFixed(1)}s ${lab}`]);
    }
    execFileSync('python3', ['-c', MONT, path.join(OUT, name + '.png'), String(cols), String(scale), JSON.stringify(items)]); console.log('wrote', name + '.png');
    await p.close();
  }
  if (on('main')) await run(1280, 720, BEATS, 'main', 3, 0.5);
  if (on('phone')) await run(844, 390, [BEATS[1], ['it stops at GOLD: a LEGENDARY fruit', 'barrel', 2500], BEATS[5], BEATS[7], ['items fly into the bag, +1', 'haul', 3350], BEATS[11]], 'phone', 2, 1);
  console.log('page errors', errs.length, errs.slice(0, 3));
  await b.close();
})();

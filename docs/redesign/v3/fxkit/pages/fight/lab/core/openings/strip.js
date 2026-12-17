// STRIPS (brief 035): node docs/redesign/v3/fxkit/pages/fight/lab/core/openings/strip.js [o1 o2 o3 o4 o5 phone]   (from the project root; server on 8765)
// Each opening untouched, paused and stepped (TOY.advance) so every frame is an exact moment. 8 frames of its first 20 s, 844 x 390 (2x).
// COMMON 23: NO captions inside the sheets (the times are listed in NOTES.md and printed here). The lab switcher is hidden while filming.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core/openings/index.html';
const DIR = path.join(__dirname, 'strips'), TMP = path.join(DIR, '_tmp');
const TIMES = {   // seconds of the opening (untouched run)
  o1: [0.5, 1.4, 3.45, 4.2, 5.7, 8.7, 13, 19],
  o2: [0.5, 1.5, 3.15, 4.2, 5.25, 6.2, 8.6, 16],
  o3: [0.5, 1.5, 3.3, 4.6, 5.6, 6.95, 9, 16],
  o4: [0.5, 1.5, 2.75, 4.2, 6.2, 10, 14, 18.5],
  o5: [0.4, 1.5, 2.9, 3.75, 4.5, 6, 10, 16]
};
const PHONE = [[1, 1.4], [2, 6.2], [3, 4.6], [4, 1.5], [5, 1.5], [1, 30]];   // [opening, second]
const want = process.argv.slice(2).length ? process.argv.slice(2) : ['o1', 'o2', 'o3', 'o4', 'o5', 'phone'];
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const b = await chromium.launch();
  async function fresh(op) {
    const p = await b.newPage({ viewport: { width: 844, height: 390 } });
    p.errs = []; p.on('pageerror', e => p.errs.push(String(e)));
    await p.goto(URL + '?o=' + op); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
    await p.evaluate(() => { TOY.pause(true); document.getElementById('bar').style.display = 'none'; TOY.op(TOY.op()); }); return p;
  }
  async function toM(p, m) { await p.evaluate(m => { const s = TOY.state().M; if (m > s) TOY.advance((m - s) * 1000); }, m); }
  async function grab(p, name) { const f = path.join(TMP, name + '.png'); await p.screenshot({ path: f }); return f; }
  function sheet(out, frames, cols) { execFileSync('python3', ['-I', '-c', `
import sys, json
from PIL import Image
fr = json.loads(sys.argv[1]); cols = int(sys.argv[2]); out = sys.argv[3]
ims = [Image.open(f) for f in fr]; w, h = ims[0].size; g = 6
rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (cols * w + (cols + 1) * g, rows * h + (rows + 1) * g), (12, 12, 24))
for i, im in enumerate(ims): S.paste(im, (g + (i % cols) * (w + g), g + (i // cols) * (h + g)))
S.save(out)
`, JSON.stringify(frames), String(cols), out]); console.log('wrote', out); }
  for (const k of Object.keys(TIMES)) {
    if (!want.includes(k)) continue;
    const op = +k[1], p = await fresh(op), fr = [];
    for (const t of TIMES[k]) { await toM(p, t); fr.push(await grab(p, k + '_' + t)); }
    console.log(k, 'frames at', TIMES[k].join(', '), 's');
    sheet(path.join(DIR, k + '.png'), fr, 2); if (p.errs.length) console.log('errors', p.errs); await p.close();
  }
  if (want.includes('phone')) {
    const fr = [];
    for (const [op, t] of PHONE) { const p = await fresh(op); await toM(p, t); fr.push(await grab(p, 'ph' + op + '_' + t)); if (p.errs.length) console.log('errors', p.errs); await p.close(); }
    console.log('phone: O' + PHONE.map(x => x[0] + '@' + x[1] + 's').join(', O'));
    sheet(path.join(DIR, 'phone.png'), fr, 2);
  }
  await b.close();
  fs.rmSync(TMP, { recursive: true, force: true });
})();

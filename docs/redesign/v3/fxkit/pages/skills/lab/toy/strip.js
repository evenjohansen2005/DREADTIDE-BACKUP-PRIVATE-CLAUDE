/* Proof for the skills toy: page_A/B/C.png, evolve.png (one slot through its evolutions), master.png (locked, unlock, fusion), and numbers.
   Run from inside the repo:  cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/skills/lab/toy/strip.js
   Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1 */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = path.join(OUT, 'tmp');
const BASE = 'http://127.0.0.1:8765/fxkit/pages/skills/lab/toy/index.html';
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
const mont = (out, cols, scale, items) => execFileSync('python3', ['-c', MONT, out, String(cols), String(scale), JSON.stringify(items)]);
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  const shot = async f => { await p.locator('#c').screenshot({ path: f }); return f; };
  const open = async v => { await p.goto(BASE + '?auto=0&v=' + v); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 }); await p.waitForTimeout(300); };
  // 1. the page in each variant: a mid-game state (some mastery), at rest
  for (const v of ['A', 'B', 'C']) {
    await open(v); await p.evaluate(() => { TOY.pause(); TOY.set({ m: [2, 1, 3, 0], masterOn: false }); TOY.at(1600); });
    fs.copyFileSync(await shot(path.join(TMP, 'p.png')), path.join(OUT, `page_${v}.png`));
  }
  // ghost silhouettes (A) for the comparison
  await open('A'); await p.evaluate(() => { TOY.pause(); TOY.sil('ghost'); TOY.set({ m: [2, 1, 3, 0] }); TOY.at(1600); }); await shot(path.join(OUT, 'page_A_ghost.png'));
  // 2. evolve.png: the weapon slot (cutlass) through base + three evolutions, key frames of each
  await open('A'); const ev = [];
  for (let L = 0; L < 4; L++) { const keys = await p.evaluate(L => TOY.keys(1, L), L); const info = await p.evaluate(L => TOY.info(1, L), L);
    console.log('weapon L' + L, info.name, 'real ms', info.real, 'hits', info.hits);
    const pick = [keys[1], keys[3], keys[5], keys[6], keys[8], keys[keys.length - 2]];
    for (const r of pick) { await p.evaluate(([L, r]) => { TOY.set({ m: [0, L, 0, 0] }); TOY.seek(1, L, r); }, [L, r]); ev.push([await shot(path.join(TMP, `ev${L}_${r}.png`)), `L${L} ${info.name} ${r} ms`]); } }
  mont(path.join(OUT, 'evolve.png'), 6, 0.33, ev);
  // other slots, top evolution, for a look (not asked: evolve_all.png)
  const ea = [];
  for (const s of [0, 2, 3]) for (const L of [0, 3]) { const keys = await p.evaluate(([s, L]) => TOY.keys(s, L), [s, L]); const info = await p.evaluate(([s, L]) => TOY.info(s, L), [s, L]);
    console.log('slot', s, 'L' + L, info.name, 'real ms', info.real, 'hits', info.hits);
    for (const r of keys.filter((_, i) => i % 2 === 1).slice(0, 6)) { await p.evaluate(([s, L, r]) => { TOY.set({ m: [3, 3, 3, 3] }); TOY.seek(s, L, r); }, [s, L, r]); ea.push([await shot(path.join(TMP, `ea${s}${L}_${r}.png`)), `${info.name} L${L} ${r}`]); } }
  mont(path.join(OUT, 'evolve_all.png'), 6, 0.25, ea);
  // 3. master.png: locked (needs shown), the chains rattling and breaking, the fusion
  const ms = [];
  await p.evaluate(() => { TOY.set({ m: [1, 2, 1, 0], masterOn: false }); TOY.at(2000); }); ms.push([await shot(path.join(TMP, 'm0.png')), 'locked: needs fruit + cutlass']);
  await p.evaluate(() => { TOY.set({ m: [1, 2, 1, 0], masterOn: false }); TOY.state.paused = false; TOY.state.T = 5000; TOY.unlockMaster(); TOY.state.paused = true; });
  for (const dt of [200, 560, 860, 1000]) { await p.evaluate(dt => TOY.at(5000 + dt), dt); ms.push([await shot(path.join(TMP, `mu${dt}.png`)), `unlock +${dt} ms`]); }
  const mk = await p.evaluate(() => { TOY.set({ m: [1, 3, 3, 0], masterOn: true }); return TOY.keys(4, 3); });
  console.log('master real ms', (await p.evaluate(() => TOY.info(4, 3))).real);
  for (const r of mk) { await p.evaluate(r => TOY.seek(4, 3, r), r); ms.push([await shot(path.join(TMP, `mm_${r}.png`)), `fusion ${r} ms`]); }
  await p.evaluate(() => { TOY.set({ m: [1, 3, 3, 0], masterOn: true }); TOY.at(9000); }); ms.push([await shot(path.join(TMP, 'mz.png')), 'after: the slot stays alive']);
  mont(path.join(OUT, 'master.png'), 5, 0.33, ms);
  // 4. live numbers: ms from touch to first frame, words on screen, figures animating at once
  const live = {};
  for (const v of ['A', 'B', 'C']) {
    await open(v); await p.evaluate(() => TOY.auto(false));
    const box = await p.locator('#c').boundingBox();
    let maxW = 0, maxF = 0; const lat = [];
    for (let s = 0; s < 4; s++) {
      await p.evaluate(s => { TOY.state.lat = []; }, s);
      const pt = await p.evaluate(s => { const r = TOY.rects().filter(x => x.slot === s)[0]; return { x: (r.x + r.w / 2) * 3, y: (r.y + Math.min(r.h, 30) / 2) * 3 }; }, s);
      await p.mouse.click(box.x + pt.x * box.width / 1272, box.y + pt.y * box.height / 636);
      const dur = await p.evaluate(s => TOY.info(s, TOY.state.m[s]).real, s);
      const t0 = Date.now(); while (Date.now() - t0 < dur + 300) { const st = await p.evaluate(() => ({ w: TOY.state.words, f: TOY.state.figs })); maxW = Math.max(maxW, st.w); maxF = Math.max(maxF, st.f); await p.waitForTimeout(40); }
      lat.push((await p.evaluate(() => TOY.state.lat.slice()))[0]);
    }
    await p.evaluate(() => { TOY.set({ m: [3, 3, 3, 3], masterOn: true }); TOY.play(4); }); const t1 = Date.now(); while (Date.now() - t1 < 3600) { const st = await p.evaluate(() => ({ w: TOY.state.words, f: TOY.state.figs })); maxW = Math.max(maxW, st.w); maxF = Math.max(maxF, st.f); await p.waitForTimeout(40); }
    const fps = await p.evaluate(() => new Promise(r => { let n = 0, t = performance.now(); (function f() { n++; if (performance.now() - t < 1000) requestAnimationFrame(f); else r(n); })(); }));
    live[v] = { touchToFirstFrameMs: lat, maxWordsOnScreen: maxW, maxFiguresAnimating: maxF, fps };
  }
  console.log('live', JSON.stringify(live));
  console.log('people errors', JSON.stringify(await p.evaluate(() => TOY.errorsPeople())), 'toy errors', JSON.stringify(await p.evaluate(() => TOY.errors)));
  console.log('pageerrors', JSON.stringify(errs));
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true });
})();

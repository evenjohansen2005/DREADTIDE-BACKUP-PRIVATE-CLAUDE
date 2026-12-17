/* Strips for FIGHT v4 (brief 048, brief 054). Run from the repo root:
     node docs/redesign/v3/fxkit/pages/fight/lab/v4/strip.js [still] [first60] [opening] [maw] [chest] [stronger] [sea2] [deep] [phone]
   Every frame is taken with the toy paused and moved on by TOY.advance (16 ms steps of the real logic), so the strips repeat exactly.
   NO captions anywhere (COMMON 23): the montages are plain grids.
   still:   strips/still_ship.png, still_deck.png, still_split.png at 1600 x 900 (one moment each, chosen by the FROZEN FRAME rule, COMMON 30).
   first60: 12 frames, one every 5 s, untouched, 1280 x 720 shown at half size.
   sink:    6 frames of one sinking (SHIP view).   phone: 844 x 390, six moments in the views a phone player sees. */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, OUT = path.join(DIR, 'strips'), TMP = '/tmp/claude-0/s/856526756403/scratchpad/v4strip';
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/v4/index.html';
const MONT = `
import sys, json
from PIL import Image
out, cols, scale = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); items = json.loads(sys.argv[4])
ims = [Image.open(f).convert('RGB') for f in items]; w, h = ims[0].size; w2, h2 = int(w*scale), int(h*scale); rows = (len(ims)+cols-1)//cols
m = Image.new('RGB', (cols*w2+(cols+1)*6, rows*(h2+6)+6), (13,10,20))
for i, im in enumerate(ims):
    m.paste(im.resize((w2, h2), Image.NEAREST if scale >= 1 else Image.BOX), (6+(i%cols)*(w2+6), 6+(i//cols)*(h2+6)))
m.save(out)`;
(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const want = process.argv.slice(2), on = k => !want.length || want.includes(k);
  const b = await chromium.launch(), errs = [];
  async function fresh(w, h, q) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(URL + (q || '')); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 });
    await p.evaluate(() => { TOY.pause(true); TOY.test.mute(true); }); return p;
  }
  const adv = (p, ms) => p.evaluate(m => TOY.advance(m), ms);
  const st = p => p.evaluate(() => TOY.state());
  async function shot(p, name) { const f = path.join(TMP, name + '.png'); await p.screenshot({ path: f }); return f; }
  function montage(out, cols, scale, items) { execFileSync('python3', ['-c', MONT, path.join(OUT, out), String(cols), String(scale), JSON.stringify(items)]); console.log('wrote', out); }
  async function until(p, fn, step, max) { let s = await st(p), n = 0; while (!fn(s) && n++ < (max || 2000)) { await adv(p, step || 50); s = await st(p); } return s; }

  if (on('still')) {
    let p = await fresh(1600, 900); await adv(p, +(process.env.T_SHIP || 7300)); fs.copyFileSync(await shot(p, 'ship'), path.join(OUT, 'still_ship.png')); await p.close();
    p = await fresh(1600, 900); await p.evaluate(() => TOY.view('deck')); await adv(p, +(process.env.T_DECK || 21000)); fs.copyFileSync(await shot(p, 'deck'), path.join(OUT, 'still_deck.png')); await p.close();
    console.log('wrote still_ship.png still_deck.png');
  }
  if (on('first60')) {
    const p = await fresh(1280, 720), items = []; let cur = 0;
    for (let t = 0; t < 60000; t += 5000) { await adv(p, t - cur + (t === 0 ? 600 : 0)); cur = t + (t === 0 ? 600 : 0); items.push(await shot(p, 'f60_' + t)); }
    montage('first60.png', 3, 0.5, items); await p.close();
  }
  if (on('opening')) {   // brief 054: the first 12 s, untouched (barrel, climb, LEGENDARY, the fruit to its button, TAP FRUIT, HOURGLASS, the normal voyage)
    const p = await fresh(1280, 720), items = []; let cur = 0;
    for (const t of [700, 1600, 3500, 4300, 5000, 6200, 7000, 7600, 8000, 8400, 10000, 12000]) { await adv(p, t - cur); cur = t; if (t === 6200) await p.evaluate(() => TOY.test.force('fruit')); items.push(await shot(p, 'op_' + t)); }   // the player's one tap: FRUIT at 6.2 s (the barrel opens by itself at 3.2 s)
    montage('opening.png', 3, 0.5, items); await p.close();
  }
  if (on('maw')) {   // brief 054: from the pull-back to the defeat and VOYAGE 1 DONE (untouched: the hero takes the lure's hit)
    const p = await fresh(1280, 720), items = [];
    await until(p, s => s.finale, 250, 2000); const marks = [200, 1300, 2700, 4200, 6000, 8000, 8350, 12000, 30000, 64100, 67600, 70500]; let cur = 0;
    for (const m of marks) { await adv(p, m - cur); cur = m; items.push(await shot(p, 'maw_' + m)); }
    montage('maw.png', 3, 0.5, items); await p.close();
  }
  async function toCond(p, fn) { let s = await st(p), n = 0; while (!fn(s) && n++ < 1500) { await adv(p, 250); s = await st(p); } return s; }
  if (on('chest')) {   // brief 057: the chest lands on the deck, TAP OPEN (untouched: opens itself), the climb, the sky tears, the beam, the new skill, the choice plate
    const p = await fresh(1280, 720), items = []; await toCond(p, s => s.chest === 'deck');
    let cur = 0; for (const t of [100, 2000, 6300, 7000, 8200, 8800, 9400, 10400, 11400]) { await adv(p, t - cur); cur = t; items.push(await shot(p, 'ch_' + t)); }
    montage('chest.png', 3, 0.5, items); await p.close();
  }
  if (on('stronger')) {   // the summary plate, after a swap by a real-like tap (the second button takes LANTERN SNUFF)
    const p = await fresh(1280, 720); await toCond(p, s => s.choice); await p.evaluate(() => { const t = TOY.targets(); return t; });
    const tg = await p.evaluate(() => TOY.targets()); await p.mouse.click(tg.weapon[0], tg.weapon[1]); await adv(p, 3800);
    fs.copyFileSync(await shot(p, 'stronger'), path.join(OUT, 'stronger.png')); await p.close(); console.log('wrote stronger.png');
  }
  if (on('sea2')) {   // SEA 2: noon, Powder Monkeys and Boiler Golems, "SEA 2 SHIP n/6", the swapped skill playing its own big hit
    const p = await fresh(1280, 720), items = []; await toCond(p, s => s.choice); const tg = await p.evaluate(() => TOY.targets()); await p.mouse.click(tg.weapon[0], tg.weapon[1]);
    await toCond(p, s => s.voyage >= 2); await adv(p, 1500); items.push(await shot(p, 's2_a'));
    await adv(p, 6000); items.push(await shot(p, 's2_b'));
    await p.evaluate(() => TOY.test.force('weapon')); await adv(p, 650); items.push(await shot(p, 's2_snuff1')); await adv(p, 250); items.push(await shot(p, 's2_snuff2'));
    await adv(p, 9000); items.push(await shot(p, 's2_c')); await adv(p, 12000); items.push(await shot(p, 's2_d'));
    montage('sea2.png', 3, 0.5, items); await p.close();
  }
  if (on('deep')) {   // THE HORNED DEEP: rise, bar + name, the tail sweep telegraph (red band, JUMP: tap here), the sweep, its death
    const p = await fresh(1280, 720), items = []; await toCond(p, s => s.voyage >= 2 && s.finale);
    let cur = 0; for (const t of [300, 2200, 4400, 5200, 7000, 9400, 10200, 10500]) { await adv(p, t - cur); cur = t; items.push(await shot(p, 'dp_' + t)); }
    await toCond(p, s => s.maw && s.maw.dead); await adv(p, 400); items.push(await shot(p, 'dp_dead'));
    montage('deep.png', 3, 0.5, items); await p.close();
  }
  if (on('sea3')) {   // round 7: SEA 3 (storm), its sea-change plate, the chart on a tap of the goal plate, THE LANTERN MAW, AWAKENED
    const p = await fresh(1280, 720), items = []; await toCond(p, s => s.voyage >= 3); await adv(p, 900); items.push(await shot(p, 's3_plate'));
    await adv(p, 6000); const tg = await p.evaluate(() => TOY.targets()); await p.mouse.click(tg.goal[0], tg.goal[1]); await adv(p, 300); items.push(await shot(p, 's3_chart'));
    await toCond(p, s => s.maw && s.maw.live); await adv(p, 300); items.push(await shot(p, 's3_maw'));
    await toCond(p, s => s.maw && s.maw.atk); await adv(p, 1000); items.push(await shot(p, 's3_bite'));
    montage('sea3.png', 2, 0.5, items); await p.close();
  }
  if (on('phone')) {   // 844 x 390: the barrel, the chest on the deck, the choice plate, the summary, SEA 2, the Horned Deep's sweep
    const p = await fresh(844, 390), items = [];
    await adv(p, 1500); items.push(await shot(p, 'ph_open'));
    await toCond(p, s => s.chest === 'deck'); await adv(p, 600); items.push(await shot(p, 'ph_chest'));
    await toCond(p, s => s.choice); await adv(p, 400); items.push(await shot(p, 'ph_choice'));
    await toCond(p, s => s.stronger); await adv(p, 1500); items.push(await shot(p, 'ph_stronger'));
    await toCond(p, s => s.voyage >= 2); await adv(p, 9000); items.push(await shot(p, 'ph_sea2'));
    await toCond(p, s => s.voyage >= 2 && s.maw && s.maw.atk); await adv(p, 1300); items.push(await shot(p, 'ph_deep'));
    montage('phone.png', 2, 1, items); await p.close();
  }
  console.log('page errors', errs.length, errs.slice(0, 3));
  await b.close();
})();

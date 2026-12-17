// node lab/popups/sheets.js : after-stills of every pop-up on the built page, then before_after.png and states.png (the before-stills are lab/popups/before_*.png, taken from the old build)
const { chromium } = require('playwright'); const { execSync } = require('child_process');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForFunction(() => window.SEA_READY); await p.waitForTimeout(600); await p.mouse.click(640, 300); await p.waitForTimeout(400);
  const shot = async (n, st, w, after) => { await p.evaluate(a => { SEA.close(); Object.assign(SEA.S, a[0]); SEA.open(a[1]); }, [st, w]); await p.waitForTimeout(600); if (after) { await p.evaluate(after); await p.waitForTimeout(300); } await p.screenshot({ path: 'lab/popups/' + n + '.png' }); };
  const base = { wallet: 3000000, pearls: 40 };
  for (const w of ['rod', 'pearl', 'bait', 'sky', 'auto']) await shot('after_' + w, base, w);
  await shot('st_pearl_need', { pearls: 3, pbMore: 3, pbSlow: 2 }, 'pearl');
  await shot('st_pearl_done', { pearls: 60, pbMore: 3, pbSlow: 2 }, 'pearl', () => PEARLSHOP.test && PEARLSHOP.test.pick && PEARLSHOP.test.pick('pbMore'));
  await shot('st_bait_hook', { pearls: 30, bait: { sinker: 4, worm: 2 }, baitOn: 'sinker' }, 'bait');
  await shot('st_bait_poor', { pearls: 2, bait: {}, baitOn: null }, 'bait');
  const mf = await p.evaluate(() => { const o = {}; SEA.close(); SEA.open('rod'); o.rod = RODRACK.test.minFont(); SEA.open('pearl'); o.pearl = PEARLSHOP.test.minFont(); SEA.open('bait'); o.bait = TACKLE.test.minFont(); SEA.open('sky'); o.sky = SKYSHOP.test.minFont(); SEA.open('auto'); o.auto = SKYSHOP.test.minFont(); SEA.close();
    const bot = {}; for (const w of ['rod', 'pearl', 'bait', 'sky', 'auto']) { SEA.open(w); const e = document.querySelector('.rr-board,.ps-board,.tk-board,.sk-board'), s = document.getElementById('stage').getBoundingClientRect(); bot[w] = Math.round((e.getBoundingClientRect().bottom - s.top) / (s.width / 1280)); SEA.close(); } o.boardBottom = bot; return o; });
  console.log(JSON.stringify({ minFont: mf, errs })); await b.close();
  execSync(`python3 - <<'PY'
from PIL import Image, ImageDraw, ImageFont
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
rows = [('rod', 'THE ROD POP-UP'), ('pearl', 'PEARL / BUBBLE UPGRADES (the pearl counter)'), ('bait', 'THE BAIT STORE'), ('sky', 'CHANGE THE SKY (the weather chip)'), ('auto', 'AUTO FISH')]
im = Image.new('RGB', (2560, len(rows) * 770), '#101420'); d = ImageDraw.Draw(im)
for i, (k, n) in enumerate(rows):
    y = i * 770; d.text((16, y + 8), 'BEFORE  ' + n, font=f, fill='#FF9A8A'); d.text((1296, y + 8), 'AFTER  ' + n, font=f, fill='#7CF29A')
    im.paste(Image.open('lab/popups/before_%s.png' % k).convert('RGB'), (0, y + 50)); im.paste(Image.open('lab/popups/after_%s.png' % k).convert('RGB'), (1280, y + 50))
im.save('lab/popups/before_after.png')
tiles = [('rs_canbuy', 'CAN BUY: green price, NEXT note, gold BUY'), ('rs_dear', 'TOO DEAR: red NEED on the plank and on the button'), ('rs_owned', 'OWNED: tick + USE THIS ROD; the hero tries it'), ('rs_locked', 'LOCKED: dark shape, ???, padlock, the reason'), ('rs_bought', 'JUST BOUGHT: flash, sparks, the hero cheers, IN HAND'), ('rs_new', 'NOTHING AFFORDABLE: NEXT GOAL with what is missing'), ('rs_all', 'ALL OWNED: only the Robux rod is left (never NEXT)'), ('rs_charm', 'A CHARM chosen: level, before > after'), ('st_pearl_need', 'BUBBLE WORKS: too dear (red) and finished (gold)'), ('st_pearl_done', 'BUBBLE WORKS: a finished part'), ('st_bait_hook', 'TACKLE BOX: ON HOOK, owned counts'), ('st_bait_poor', 'TACKLE BOX: too dear (red tags), NEXT')]
src = Image.open('lab/popups/rs_all.png').convert('RGB'); top = Image.new('RGB', (1280, 644), '#101420')
for j, sl in enumerate([0, 4, 5, 6]): top.paste(src.crop((92 + 4 + sl * 112, 92, 92 + 4 + sl * 112 + 112, 364)).resize((224, 544), Image.NEAREST), (150 + j * 250, 50))
top.save('lab/popups/top3.png'); tiles = [('top3', 'THE COMMON ROD (left) AND THE TOP THREE, ENLARGED x2: DEEP SEA, SEA KING, PRISM')] + tiles + [('rs_top', 'A TOP ROD CHOSEN: its story on the plaque, its light on the wall')]
im = Image.new('RGB', (2560, 7 * 694), '#101420'); d = ImageDraw.Draw(im)
for i, (k, n) in enumerate(tiles):
    x, y = (i % 2) * 1280, (i // 2) * 694; d.text((x + 16, y + 8), n, font=f, fill='#FFE27A'); im.paste(Image.open('lab/popups/%s.png' % k).convert('RGB').crop((0, 0, 1280, 644)), (x, y + 50))
im.save('lab/popups/states.png')
PY`, { shell: '/bin/bash' });
})();

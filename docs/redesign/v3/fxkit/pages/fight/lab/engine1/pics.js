/* FIGHT ENGINE v1 pictures (brief 066): first5.png (12 frames of the first 5 s), boss.png (6 frames across the boss),
   frames.png (bare | full | theirs at the same moment), phone.png (844x390). The fight is held and stepped (FIGHT.hold / FIGHT.step),
   so every frame is an exact game time. Usage (from "/home/user/Ny mappe"): node docs/redesign/v3/fxkit/pages/fight/lab/engine1/pics.js
   Needs python3 + PIL for the contact sheets. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/engine1/index.html?dev=0';
const DIR = __dirname, TMP = fs.mkdtempSync('/tmp/e1pics-');

async function open(browser, W, H, q) {
  const page = await browser.newPage({ viewport: { width: W, height: H } }); const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto(URL + (q || ''));
  await page.waitForFunction('window.FIGHT && FIGHT.ready', null, { timeout: 60000 });
  await page.evaluate(() => FIGHT.hold(true));
  await page.waitForFunction('FIGHT.state().lanes', null, { timeout: 60000 });
  await page.waitForTimeout(400);   // icons are made in the first frames
  page.errs = errs; return page;
}
const t = p => p.evaluate(() => FIGHT.state().time);
async function stepTo(p, s) { await p.evaluate(s => { while (FIGHT.state().time < s - 0.001) FIGHT.step(Math.min(100, (s - FIGHT.state().time) * 1000)); }, s); }
function sheet(files, cols, w, h, out) {
  execFileSync('python3', ['-c', `
import sys
from PIL import Image
fs=sys.argv[1].split(',');cols=int(sys.argv[2]);w=int(sys.argv[3]);h=int(sys.argv[4])
rows=(len(fs)+cols-1)//cols;o=Image.new('RGB',(cols*w+(cols-1)*6,rows*h+(rows-1)*6),(20,12,28))
for i,f in enumerate(fs):
  im=Image.open(f).convert('RGB'); im=im if im.size==(w,h) else im.resize((w,h),Image.LANCZOS)
  o.paste(im,((i%cols)*(w+6),(i//cols)*(h+6)))
o.save(sys.argv[5])`, files.join(','), String(cols), String(w), String(h), out]);
}

(async () => {
  const b = await chromium.launch();
  // first5: 12 frames, 0.2 s to 4.8 s
  let p = await open(b, 1280, 720), files = [];
  for (let i = 0; i < 12; i++) { await stepTo(p, 0.2 + i * 0.42); const f = path.join(TMP, 'f5_' + i + '.png'); await p.screenshot({ path: f }); files.push(f); }
  sheet(files, 4, 640, 360, path.join(DIR, 'first5.png')); console.log('first5', p.errs); await p.close();

  // boss: entrance, tell, slam, break, a card on him, boss down + reward
  p = await open(b, 1280, 720); files = [];
  const want = [['boss_in', 1.4], ['boss_tell', 0.9], ['boss_tell', 1.62], ['break', 0.25], ['card_boss', 0.9], ['boss_dead', 1.6]], got = {};
  for (let guard = 0; guard < 3000 && files.length < 6; guard++) {
    await p.evaluate(() => FIGHT.step(100));
    const L = await p.evaluate(() => FIGHT.log().filter(e => ['boss_in', 'special', 'card', 'boss_dead'].includes(e.e)));
    const bi = L.find(e => e.e === 'boss_in'); if (!bi) continue;
    const ev = { boss_in: bi.t, boss_tell: (L.find(e => e.v === 'boss_tell') || {}).t, break: (L.find(e => e.v === 'break') || {}).t, card_boss: (L.find(e => e.e === 'card' && e.t > bi.t + 2) || {}).t, boss_dead: (L.find(e => e.e === 'boss_dead') || {}).t };
    const now = await t(p);
    for (let i = 0; i < want.length; i++) { const [k, d] = want[i]; if (got[i] || ev[k] === undefined) continue; if (now >= ev[k] + d - 0.05) { await stepTo(p, ev[k] + d); const f = path.join(TMP, 'boss_' + i + '.png'); await p.screenshot({ path: f }); got[i] = f; } }
    files = Object.keys(got).sort().map(k => got[k]);
  }
  sheet(files, 3, 853, 480, path.join(DIR, 'boss.png')); console.log('boss', files.length, p.errs); await p.close();

  // frames: bare | full | theirs at the same game moment
  files = [];
  for (const fr of ['bare', 'full', 'theirs']) { p = await open(b, 1280, 720, '&frame=' + fr); await stepTo(p, 9.4); const f = path.join(TMP, 'fr_' + fr + '.png'); await p.screenshot({ path: f }); files.push(f); await p.close(); }
  sheet(files, 3, 853, 480, path.join(DIR, 'frames.png')); console.log('frames');

  // phone: 844x390
  p = await open(b, 844, 390); files = [];
  for (const s of [1.2, 3.4, 9.4, 17]) { await stepTo(p, s); const f = path.join(TMP, 'ph_' + s + '.png'); await p.screenshot({ path: f }); files.push(f); }
  for (let guard = 0; guard < 1500; guard++) { await p.evaluate(() => FIGHT.step(100)); const st = await p.evaluate(() => FIGHT.state()); if (st.boss && st.boss.state === 'tell') { await p.evaluate(() => FIGHT.step(700)); const f = path.join(TMP, 'ph_boss.png'); await p.screenshot({ path: f }); files.push(f); break; } }
  for (let guard = 0; guard < 800; guard++) { await p.evaluate(() => FIGHT.step(100)); const st = await p.evaluate(() => FIGHT.state()); if (st.boss && st.clip) { await p.evaluate(() => FIGHT.step(800)); const f = path.join(TMP, 'ph_card.png'); await p.screenshot({ path: f }); files.push(f); break; } }
  sheet(files, 2, 844, 390, path.join(DIR, 'phone.png')); console.log('phone', files.length, p.errs); await p.close();
  await b.close();
})();

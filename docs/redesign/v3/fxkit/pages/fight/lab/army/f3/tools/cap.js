// cap.js: capture the REAL game (slice2, read-only) for the f3 flow. Writes ONLY into f3/game/.
// part A: the boss's last seconds (full screenshots = 1:1 game, HUD included), part B: the kill and death (world canvas only + one HUD-only shot),
// part C: back in the game with the new weapon (MAELSTROM EDGE from army/w1) in the captain's hand and on the WEAPON card: world-only frames + HUD-only shots.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, '..', 'game'); const FPS = 30, DT = 1000 / FPS;
const part = process.argv[2] || 'AB';
function save(dataUrl, f) { fs.writeFileSync(path.join(OUT, f), Buffer.from(dataUrl.split(',')[1], 'base64')); }
async function hudOnly(p, f) {
  await p.evaluate(() => { const c = document.getElementById('fight'); c.style.visibility = 'hidden'; document.body.style.background = 'transparent'; document.documentElement.style.background = 'transparent'; });
  await p.screenshot({ path: path.join(OUT, f), omitBackground: true });
  await p.evaluate(() => { document.getElementById('fight').style.visibility = ''; document.body.style.background = ''; document.documentElement.style.background = ''; });
}
async function rects(p) { return p.evaluate(() => { const o = []; document.querySelectorAll('#hud > *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width > 0 && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden') o.push({ cls: String(e.className), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }); }); return o; }); }
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(); const errs = [];
  if (part.includes('A')) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html?boss=1');
    await p.waitForTimeout(2500); await p.evaluate(() => SLICE.pause(true));
    let st = null;
    for (let i = 0; i < 900; i++) { st = await p.evaluate(() => { SLICE.test.adv(100); const s = SLICE.state(); return s.boss ? { seg: s.boss.seg, hp: s.boss.hp, max: s.boss.max, ph: s.phase } : { ph: s.phase }; }); if (st.seg >= 2 && st.hp < st.max * 0.30) break; }
    console.log('pre', JSON.stringify(st));
    let kill = -1, n = 0;
    for (let i = 0; i < 400; i++) {
      await p.evaluate(ms => SLICE.test.adv(ms), DT);
      const s = await p.evaluate(() => { const s = SLICE.state(); return { ph: s.phase, hp: s.boss ? s.boss.hp : -1 }; });
      await p.screenshot({ path: path.join(OUT, 'a' + String(i).padStart(3, '0') + '.png') });
      save(await p.evaluate(() => document.getElementById('fight').toDataURL('image/png')), 'w' + String(i).padStart(3, '0') + '.png');
      if (kill < 0 && (s.hp <= 0 || s.ph !== 'boss')) { kill = i; console.log('kill at frame', i, JSON.stringify(s)); await hudOnly(p, 'hud-a.png'); fs.writeFileSync(path.join(OUT, 'rects-a.json'), JSON.stringify(await rects(p))); }
      if (kill >= 0 && i - kill >= 100) break;
      if (kill < 0 && i === 200) { console.log('forcing kill'); for (let j = 0; j < 60 && !(await p.evaluate(() => SLICE.test.bossKill())); j++) await p.evaluate(() => SLICE.test.adv(33)); }
    }
    console.log(JSON.stringify(await p.evaluate(() => ({ ph: SLICE.state().phase, w: SLICE.test.warden() }))));
  }
  if (part.includes('C')) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
    await p.addInitScript(fs.readFileSync(path.join(__dirname, 'equip.js'), 'utf8'));
    await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html?wpn=starforge');
    await p.waitForTimeout(1200);
    /* continuity with part A (capture-time cosmetics only): the player is still LV 2 with the boss's XP, has the boss's coins, and BEST is wave 5 */
    await p.evaluate(() => { const st0 = SLICE.state; SLICE.state = function () { const s = st0(); s.lv = 2; s.xp = 93; s.xpMax = 96; s.best = Math.max(5, s.best); return s; }; SLICE.addCoins(175 - SLICE.state().coins + 25 + 80); SLICE.pause(true); });
    /* jump to the next sea only when no one holds the attack token (test.jump does not release it: the new wave would stand idle) */
    const jw = await p.evaluate(() => { for (let i = 0; i < 400; i++) { const w = SLICE.test.whyNot(); if (!/^tok|clip/.test(w || '')) break; SLICE.test.adv(33); } const w0 = SLICE.test.whyNot(); SLICE.test.jump(6); SLICE.test.adv(150); return w0; }); console.log('jump when', jw);
    await hudOnly(p, 'hud-c.png'); fs.writeFileSync(path.join(OUT, 'rects-c.json'), JSON.stringify(await rects(p)));
    for (let i = 0; i < 110; i++) { await p.evaluate(ms => SLICE.test.adv(ms), DT); save(await p.evaluate(() => document.getElementById('fight').toDataURL('image/png')), 'c' + String(i).padStart(3, '0') + '.png'); }
    for (let i = 0; i < 75; i++) { await p.evaluate(ms => SLICE.test.adv(ms), DT); await p.screenshot({ path: path.join(OUT, 'd' + String(i).padStart(3, '0') + '.png') }); }
    await hudOnly(p, 'hud-d.png');
    console.log(JSON.stringify(await p.evaluate(() => { const s = SLICE.state(); return { wave: s.wave, sea: s.sea, cards: s.cards.map(c => c.name), w: window.WPN && WPN.name, st: WPN && WPN.stat }; })));
  }
  console.log('errors', JSON.stringify(errs.slice(0, 10)));
  await b.close();
})();

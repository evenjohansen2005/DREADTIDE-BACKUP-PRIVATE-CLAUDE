// f1 capture: the REAL game (slice2, read-only) filmed frame by frame under Playwright's fake clock.
// Writes into f1/cap/raw/: w-NNNN.png (world layers: #fight + #lab, HUD hidden) and h-NNNN.png (HUD only, transparent), 30 fps game time.
// usage (from /home/user/Ny mappe): node docs/redesign/v3/fxkit/pages/fight/lab/army/f1/cap/cap.js [preMs=9000] [recMs=9000] [killAtMs=3000]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const WPN = process.env.F1WPN || '', OUT = process.env.F1OUT || 'raw', HSC = +(process.env.F1HSC || 1);
  const pre = +(process.argv[2] || 9000), rec = +(process.argv[3] || 9000), killAt = +(process.argv[4] || 3000);
  const out = path.join(__dirname, OUT); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  // OUR clock: rAF + performance.now are driven only by __tick (so a screenshot never advances the game); CSS animations are paused and stepped too.
  await p.addInitScript(() => { let T = 0; let q = []; const pn = performance.now.bind(performance); window.__real = pn;
    window.requestAnimationFrame = cb => { q.push(cb); return q.length; }; window.cancelAnimationFrame = () => {}; performance.now = () => T;
    window.__tick = (ms, sub) => { sub = sub || 16.667; let left = ms; while (left > 0.001) { const d = Math.min(sub, left); left -= d; T += d; const cbs = q; q = []; cbs.forEach(cb => { try { cb(T); } catch (e) { console.error(e); } });
        document.getAnimations().forEach(a => { try { if (a.playState !== 'finished') { a.pause(); a.currentTime = (a.currentTime || 0) + d; } } catch (e) {} }); } return T; }; });
  if (WPN) { const b64 = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, '..', 'art', 'harpoon.png')).toString('base64');
    await p.addInitScript(([src, sc]) => { window.__HARPOON_SRC = src; window.__HARPOON_SCALE = sc; }, [b64, HSC]); await p.addInitScript({ path: path.join(__dirname, 'hook.js') }); }
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html?boss=1' + (WPN ? '&wpn=' + WPN : ''));
  await p.waitForTimeout(2500); await p.evaluate(() => window.__tick(100));
  await p.addStyleTag({ content: 'html,body,#stage{background:transparent!important} .f1hideW #fight,.f1hideW #lab{visibility:hidden!important} .f1hideH #hud{visibility:hidden!important}' });
  await p.evaluate(ms => window.__tick(ms), pre);
  // the boss's LAST moments: let the real fight run (unfilmed) until the Warden is low in his last stage
  const target = +(process.argv[5] || 420); let guard = 0, st0;
  while (guard++ < 400) { st0 = await p.evaluate(() => { const s = SLICE.state(); return { hp: s.boss ? s.boss.hp : -1, seg: s.boss ? s.boss.seg : -1, phase: s.phase, hero: s.hero.hp }; }); if (st0.phase !== 'boss' || st0.hp <= target) break; await p.evaluate(() => window.__tick(100)); }
  console.log('pre-roll', guard, JSON.stringify(st0));
  const step = 1000 / 30; let n = 0, killed = false, log = [];
  let deadAt = -1;
  const MAXN = +(process.env.F1MAXN || 900);
  for (let t = 0; n < MAXN; t += step) {
    if (deadAt < 0) { const ph = await p.evaluate(() => SLICE.state().phase); if (ph !== 'boss') { deadAt = n; log.push({ deadFrame: n, phase: ph }); } }
    if (deadAt >= 0 && n - deadAt > rec / step) break;
    await p.evaluate(ms => window.__tick(ms), step); n++;
    const id = String(n).padStart(4, '0');
    await p.evaluate(() => { document.body.className = document.body.className.replace(/ ?f1hide[WH]/g, '') + ' f1hideH'; });
    await p.screenshot({ path: path.join(out, 'w-' + id + '.png') });
    await p.evaluate(() => { document.body.className = document.body.className.replace(/ ?f1hide[WH]/g, '') + ' f1hideW'; });
    await p.screenshot({ path: path.join(out, 'h-' + id + '.png'), omitBackground: true });
    if (n % 30 === 0) log.push(await p.evaluate(() => { const s = SLICE.state(); return { n: performance.now() | 0, phase: s.phase, wave: s.wave, boss: s.boss && s.boss.hp, foes: (SLICE.state().clip || '') + '' }; }));
  }
  await p.evaluate(() => { document.body.className = document.body.className.replace(/ ?f1hide[WH]/g, ''); });
  await p.screenshot({ path: path.join(out, 'full-last.png') });
  console.log(JSON.stringify({ frames: n, log, errs }));
  await b.close();
})();

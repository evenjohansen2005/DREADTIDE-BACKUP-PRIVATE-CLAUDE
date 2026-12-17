// node deck-capture.js : grabs the REAL fight page (slice2, read-only) into cap/: clean backdrop, crew sprite frames, HUD overlays.
// Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1
const { chromium } = require('playwright'); const fs = require('fs');
const W = (f, d) => fs.writeFileSync('cap/' + f, Buffer.from(d.split(',')[1], 'base64'));
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html', { waitUntil: 'load' });
  await pg.waitForFunction(() => window.SLICE && SLICE.ready, null, { timeout: 90000 });
  await pg.evaluate(() => { SLICE.setAuto(false); });
  await pg.waitForTimeout(2500);
  const grab = (mode) => pg.evaluate(mode => { const P = CanvasRenderingContext2D.prototype, od = P.drawImage, ot = P.fillText, os = P.strokeText;
    if (mode === 'spr') P.drawImage = function (img) { if (img && img.width === 640 && img.height === 360 && arguments.length === 9 && arguments[3] === 640 && arguments[4] === 360) { this.save(); this.fillStyle = '#FF00FF'; this.fillRect(arguments[5], arguments[6], arguments[7], arguments[8]); this.restore(); return; } return od.apply(this, arguments); };
    var ofr = P.fillRect, osr = P.strokeRect; if (mode === 'bg') { P.drawImage = function (img) { if (img && img.width === 640 && img.height === 360) return od.apply(this, arguments); }; P.fillText = function () {}; P.strokeText = function () {}; P.fillRect = function () {}; P.strokeRect = function () {}; }
    SLICE.test.adv(mode === 'step' ? 50 : 0); const d = document.getElementById('fight').toDataURL(); P.drawImage = od; P.fillText = ot; P.strokeText = os; P.fillRect = ofr; P.strokeRect = osr; return d; }, mode);
  // 1) a calm deck between waves: crew idle frames
  await pg.evaluate(() => { SLICE.test.hold(true); SLICE.test.calm(); });
  W('full0.png', await grab('none')); W('bg.png', await grab('bg'));
  for (let i = 0; i < 24; i++) { await pg.evaluate(() => SLICE.test.adv(50)); W('spr' + String(i).padStart(2, '0') + '.png', await grab('spr')); }
  // 2) the HUD (DOM) over a transparent page, normal wave
  const hud = async (f) => { await pg.evaluate(() => { document.getElementById('fight').style.visibility = 'hidden'; document.getElementById('lab').style.visibility = 'hidden'; document.body.style.background = 'transparent'; document.documentElement.style.background = 'transparent'; });
    await pg.screenshot({ path: 'cap/' + f, omitBackground: true }); await pg.evaluate(() => { document.getElementById('fight').style.visibility = ''; }); };
  await hud('hud-wave.png');
  // 3) the boss HUD: jump to wave 5, wait for the game's own BOSS banner, rename it (in this tab only) per boss
  await pg.evaluate(() => { document.getElementById('fight').style.visibility = ''; SLICE.test.hold(false); window.__bin = 0; SLICE.on('boss_in', () => { window.__bin = performance.now(); }); SLICE.test.jump(5); });
  await pg.waitForFunction(() => window.__bin > 0, null, { timeout: 90000 }); await pg.waitForTimeout(450);
  await pg.evaluate(() => SLICE.test.hold(true));
  for (const [k, nm] of [['lamp', 'THE LAMPLIGHTER'], ['veil', 'THE VEIL WITCH']]) {
    await pg.evaluate(nm => { document.querySelector('.h-warn span').textContent = 'BOSS: ' + nm; const b = document.querySelector('.h-bname'); b.textContent = nm; b.classList.toggle('long', nm.length > 13); document.querySelector('.h-bstage').textContent = 'STAGE I'; }, nm);
    await hud('hud-' + k + '-in.png');
    await pg.evaluate(() => { document.querySelector('.h-warn').style.display = 'none'; document.querySelector('.h-bstage').textContent = 'STAGE II'; });
    await hud('hud-' + k + '-2.png'); await pg.evaluate(() => { document.querySelector('.h-warn').style.display = ''; });
  }
  await b.close(); })();

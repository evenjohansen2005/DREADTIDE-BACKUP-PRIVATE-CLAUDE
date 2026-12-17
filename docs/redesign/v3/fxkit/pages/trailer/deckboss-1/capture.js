// capture.js (DB1): cuts world.png from the live fight page (read-only): holds the fight at frame 0 right after SLICE.test.jump(1) (no enemies on deck), then redraws #fight with the people, texts, crew HP bars and crew shadows suppressed -> W.png (1280x720); world.png = every 2nd pixel (640x360 art). rail.png = the deck bitmap (one of the four 640x360 backdrop layers) rows 196-228. Run from a scratch dir: NODE_PATH=$(npm root -g) node capture.js (server on 8765).
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html', { waitUntil: 'load' });
  await pg.waitForFunction(() => window.SLICE && SLICE.ready, null, { timeout: 60000 });
  await pg.waitForTimeout(300);
  await pg.evaluate(() => { SLICE.test.hold(true); });
  await pg.evaluate(() => { SLICE.test.jump(1); });
  const info = await pg.evaluate(() => ({ rig: typeof window.RIG, rd: window.RIG && typeof RIG.draw, foes: SLICE.test.foes ? JSON.stringify(SLICE.test.foes()).slice(0,200) : '' }));
  console.log(info);
  const A = await pg.evaluate(() => { SLICE.test.adv(0); return document.getElementById('fight').toDataURL(); });
  const W = await pg.evaluate(() => { const P = CanvasRenderingContext2D.prototype, ofr = P.fillRect, ot = P.fillText, os = P.strokeText; const odi = P.drawImage; P.drawImage = function (img) { if (img && !(img.width === 640 && img.height === 360) && arguments.length >= 5) { const m = this.getTransform(); const n = arguments.length; const dx = n === 9 ? arguments[5] : arguments[1], dy = n === 9 ? arguments[6] : arguments[2], dw = n === 9 ? arguments[7] : (n === 5 ? arguments[3] : img.width), dh = n === 9 ? arguments[8] : (n === 5 ? arguments[4] : img.height); const cx = m.a * (dx + dw / 2) + m.e, cy = m.d * (dy + dh / 2) + m.f; if (cx < 470 && cy > 330 && cy < 540) return; } else if (img && img.width !== 640 && arguments.length === 3) { const m = this.getTransform(); const cx = m.a * (arguments[1] + img.width / 2) + m.e, cy = m.d * (arguments[2] + img.height / 2) + m.f; if (cx < 470 && cy > 330 && cy < 540) return; } return odi.apply(this, arguments); }; const pd = PEOPLE.draw, rd = RIG.draw;
    PEOPLE.draw = function () { return null; }; RIG.draw = function () { return null; }; P.fillText = function () {}; P.strokeText = function () {};
    P.fillRect = function (x, y, w, h) { if (this.fillStyle === 'rgba(10, 6, 14, 0.42)' || this.fillStyle === 'rgba(10,6,14,0.42)') return; const m = this.getTransform(); const X = m.a * x + m.e, Y = m.d * y + m.f; if (Y > 335 && Y < 385 && X < 470 && m.d * h <= 16) return; return ofr.apply(this, arguments); };
    SLICE.test.adv(0); const d = document.getElementById('fight').toDataURL(); PEOPLE.draw = pd; RIG.draw = rd; P.fillRect = ofr; P.drawImage = odi; P.fillText = ot; P.strokeText = os; return d; });
  fs.writeFileSync('A.png', Buffer.from(A.split(',')[1], 'base64')); fs.writeFileSync('W.png', Buffer.from(W.split(',')[1], 'base64'));
  await b.close(); })();

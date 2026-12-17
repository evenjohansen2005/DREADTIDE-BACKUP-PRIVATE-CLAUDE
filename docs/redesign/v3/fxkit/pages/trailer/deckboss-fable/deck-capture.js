const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html', { waitUntil: 'load' });
  await pg.waitForFunction(() => window.SLICE && SLICE.ready, null, { timeout: 60000 });
  await pg.waitForTimeout(300);
  await pg.evaluate(() => { SLICE.test.hold(true); });
  await pg.waitForTimeout(100);
  const save = (n, d) => fs.writeFileSync(n, Buffer.from(d.split(',')[1], 'base64'));
  // each 640x360 backdrop bitmap itself, at art resolution (read straight from the source bitmap the page draws; the page is not changed)
  const layers = await pg.evaluate(() => { const P = CanvasRenderingContext2D.prototype, od = P.drawImage; const got = []; const cv = document.getElementById('fight');
    P.drawImage = function (img) { if (this.canvas === cv && img && img.width === 640 && img.height === 360) { const c = document.createElement('canvas'); c.width = 640; c.height = 360; od.call(c.getContext('2d'), img, 0, 0); got.push(c.toDataURL()); } return od.apply(this, arguments); };
    SLICE.test.adv(0); P.drawImage = od; return got; });
  layers.forEach((d, i) => save('layer' + i + '.png', d));
  await pg.evaluate(() => { SLICE.test.jump(1); SLICE.test.calm(); });
  for (let f = 0; f < 12; f++) { const ds = await pg.evaluate(() => { const P = CanvasRenderingContext2D.prototype, od = P.drawImage, ot = P.fillText, os = P.strokeText; const cv = document.getElementById('fight');
      SLICE.test.adv(100); const out = [];
      for (const bg of ['#000000', '#FFFFFF']) {
        P.drawImage = function (img) { if (this.canvas === cv && img && img.width === 640 && img.height === 360) { this.save(); this.setTransform(1, 0, 0, 1, 0, 0); this.globalAlpha = 1; this.globalCompositeOperation = 'source-over'; this.fillStyle = bg; this.fillRect(0, 0, 1280, 720); this.restore(); return; } return od.apply(this, arguments); };
        P.fillText = function () {}; P.strokeText = function () {};
        SLICE.test.adv(0); out.push(cv.toDataURL()); P.drawImage = od; P.fillText = ot; P.strokeText = os; }
      return out; }); save('K' + String(f).padStart(2, '0') + '.png', ds[0]); save('W' + String(f).padStart(2, '0') + '.png', ds[1]); }
  await b.close(); })();

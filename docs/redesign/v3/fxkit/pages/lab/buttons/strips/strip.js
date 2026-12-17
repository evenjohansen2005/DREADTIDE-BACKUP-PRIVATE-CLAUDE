// BUTTON LAB proof, round 2: node docs/redesign/v3/fxkit/pages/lab/buttons/strips/strip.js  (from inside "/home/user/Ny mappe"; preview server on 127.0.0.1:8765)
// each.png: 8 takes x idle, hover, press, ceremony PEAK, ceremony END (each frame 480 x 510).  small.png: 8 small buttons x idle, hover, press, ceremony 1.2 s.
// full_*.png: the whole stage at chosen moments.  live_*.png: a real mouse.  Prints page errors.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const OUT = __dirname;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/lab/buttons/index.html'); await p.waitForFunction('window.BL_READY', null, { timeout: 15000 });
  const data = await p.evaluate(() => {
    const T0 = 100000, cv = document.getElementById('cv'), g = cv.getContext('2d'), out = {};
    const PEAK = [400, 440, 480, 520, 380, 300, 760, 620];
    function sheet(rows, cols) {
      const r0 = BL.rect(rows[0].id), cw = r0.w, ch = r0.h, top = 30;
      const o = document.createElement('canvas'); o.width = cols.length * cw; o.height = top + rows.length * ch; const og = o.getContext('2d');
      og.fillStyle = '#05070F'; og.fillRect(0, 0, o.width, o.height); og.font = '26px "Jersey 25"'; og.fillStyle = '#FFE9B8'; og.textBaseline = 'middle'; og.textAlign = 'center';
      cols.forEach((c, j) => og.fillText(c.label, j * cw + cw / 2, 15));
      rows.forEach((row, i) => cols.forEach((c, j) => {
        BL.view(row.view, row.take); BL.freeze(T0 + (c.t || 0)); const cc = c.fn ? c.fn(row) : c; BL.set(row.id, cc.mode, cc.ms, cc.extra); BL.draw();
        const r = BL.rect(row.id); og.putImageData(g.getImageData(r.x, r.y, cw, ch), j * cw, top + i * ch);
        og.fillStyle = '#FFFFFF'; og.fillRect(j * cw, top + i * ch, 2, ch);
      }));
      return o.toDataURL('image/png');
    }
    const big = [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ id: 'c' + i, view: 'big', take: i }));
    out.each = sheet(big, [{ label: 'IDLE', mode: 'idle', ms: 0, t: 1200 }, { label: 'HOVER', mode: 'hover', ms: 400, t: 400 }, { label: 'PRESS', mode: 'press', ms: 110 },
      { label: 'CEREMONY PEAK', fn: row => ({ mode: row.take === 4 ? 'trial' : 'cer', ms: PEAK[row.take] }) }, { label: 'CEREMONY END (1.8 S)', fn: row => ({ mode: row.take === 4 ? 'trial' : 'cer', ms: 1800 }) }]);
    const small = [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ id: 's' + i, view: 'small', take: 0 }));
    out.small = sheet(small, [{ label: 'IDLE', mode: 'idle', ms: 0, t: 1200 }, { label: 'HOVER', mode: 'hover', ms: 400, t: 400 }, { label: 'PRESS', mode: 'press', ms: 110 }, { label: 'CEREMONY 1.2 S', mode: 'cer', ms: 1200 }]);
    function full(take, mode, ms, extra) { BL.view('big', take); BL.freeze(T0 + 1200); if (mode) BL.set('c' + take, mode, ms, extra); BL.draw(); return cv.toDataURL('image/png'); }
    out.f1 = full(0); out.f6h = full(5, 'hover', 900); out.f6c = full(5, 'cer', 400); out.f7c = full(6, 'cer', 1500); out.f8c = full(7, 'cer', 700); out.f3c = full(2, 'cer', 500);
    out.f5b = full(4, 'cer', 260, { tried: true }); out.f5t = full(4, 'idle', 0, { tried: true, triedAt: T0 });
    BL.view('small'); BL.draw(); out.fs = cv.toDataURL('image/png');
    BL.view('big', 0); BL.freeze(null); return out;
  });
  const save = (n, d) => fs.writeFileSync(path.join(OUT, n), Buffer.from(d.split(',')[1], 'base64'));
  save('each.png', data.each); save('small.png', data.small); save('full_1_idle.png', data.f1); save('full_6_hover.png', data.f6h); save('full_6_ceremony.png', data.f6c);
  save('full_7_ceremony.png', data.f7c); save('full_8_ceremony.png', data.f8c); save('full_3_ceremony.png', data.f3c); save('full_5_buy.png', data.f5b); save('full_5_after_try.png', data.f5t); save('full_small.png', data.fs);
  // a real mouse: open tab 8, press and release on the card; then CALM, tab 6 hover
  await p.mouse.click(6 + 7 * 116 + 50, 24); await p.waitForTimeout(200);
  await p.mouse.move(640, 400); await p.waitForTimeout(150); await p.mouse.down(); await p.waitForTimeout(120); await p.mouse.up(); await p.waitForTimeout(700);
  await p.screenshot({ path: path.join(OUT, 'live_8_ceremony.png') });
  await p.waitForTimeout(2000); await p.mouse.click(1100, 24); await p.mouse.click(6 + 5 * 116 + 50, 24); await p.mouse.move(640, 300); await p.waitForTimeout(600);
  await p.screenshot({ path: path.join(OUT, 'live_6_hover_calm.png') });
  console.log('page errors:', errs.length ? errs.join('\n') : 'none');
  await b.close();
})();

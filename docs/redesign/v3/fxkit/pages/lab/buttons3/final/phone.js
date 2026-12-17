/* strips/phone.png: each finalist on a 390x844 phone-size window (portrait), the page as it is, to show what breaks on a phone.
   A robot hand casts a few times first, so the counter is alive. Run from the project root:
     node docs/redesign/v3/fxkit/pages/lab/buttons3/final/phone.js */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }), errs = [], shots = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/lab/buttons3/final/index.html');
  await p.waitForFunction(() => window.FIN && FIN.ready(), null, { timeout: 20000 });
  for (let take = 1; take <= 5; take++) {
    await p.evaluate(tk => { FIN.setTake(tk); FIN.pause(); const s = FIN.TAKES[tk - 1].strip; FIN.seek({ T: s.base, casts: FIN.demoCasts(60000, 700) }); }, take);
    shots.push((await p.screenshot()).toString('base64'));
  }
  const tapTarget = await p.evaluate(() => { FIN.setTake(5); FIN.seek({ T: 30000, casts: [] }); const r = document.getElementById('st').getBoundingClientRect(), k = r.width / 1280, h = FIN.rect('buy'), t = FIN.rect('try'); return { canvasW: Math.round(r.width), canvasH: Math.round(r.height), priceH: +(h.h * k).toFixed(1), tryH: +(t.h * k).toFixed(1), smallTextPx: +(24 * k).toFixed(1) }; });
  const sheet = await p.evaluate(async (shots) => { const ims = await Promise.all(shots.map(s => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + s; })));
    const c = document.createElement('canvas'); c.width = 5 * 398 + 8; c.height = 844 + 48; const g = c.getContext('2d'); g.fillStyle = '#0b0d1a'; g.fillRect(0, 0, c.width, c.height); g.font = '26px J'; g.fillStyle = '#ffe08a';
    ims.forEach((im, i) => { g.fillText((i + 1) + ' ' + FIN.TAKES[i].name, 8 + i * 398, 32); g.drawImage(im, 8 + i * 398, 44); }); return c.toDataURL('image/png'); }, shots);
  fs.writeFileSync(path.join(__dirname, 'strips', 'phone.png'), Buffer.from(sheet.split(',')[1], 'base64'));
  console.log(JSON.stringify({ errs, phone: tapTarget }));
  await b.close();
})();

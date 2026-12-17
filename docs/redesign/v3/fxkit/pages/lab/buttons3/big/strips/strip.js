/* Strips for brief 025. Run from the project root:  node docs/redesign/v3/fxkit/pages/lab/buttons3/big/strips/strip.js
   before.png: one row per take: idle, 1 s later, 2 s later, hover (a real mouse move onto the buy button, then 0.6 s). Cells are the 640x360 art buffer 1:1.
   buy.png: one row per take: a real mouse click on the buy button, then 0.08 s (press), 0.7 s (thank-you), 2.6 s (after: AUTO ON, fishing by itself). */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/lab/buttons3/big/index.html'); await p.waitForFunction(() => window.BB_READY, null, { timeout: 15000 });
  await p.evaluate(() => {
    window.SHEET = (cols, rows, heads, names) => { const c = document.createElement('canvas'), LW = 0, TH = 30, RH = 34; c.width = cols * 644 + 4; c.height = TH + rows * (360 + RH + 4); const x = c.getContext('2d');
      x.fillStyle = '#05070F'; x.fillRect(0, 0, c.width, c.height); x.font = '24px "Jersey 25"'; x.fillStyle = '#9fb0ff'; heads.forEach((h, i) => x.fillText(h, 8 + i * 644, 24));
      window.SH = { c, x, TH, RH, names }; };
    window.CELL = (r, col) => { const s = window.SH, y = s.TH + r * (360 + s.RH + 4); if (col === 0) { s.x.font = '26px "Jersey 25"'; s.x.fillStyle = '#ffffff'; s.x.fillText(s.names[r], 8, y + 26); }
      s.x.imageSmoothingEnabled = false; s.x.drawImage(BB.canvas(), 4 + col * 644, y + s.RH, 640, 360); };
  });
  const n = await p.evaluate(() => BB.TAKES.length), names = await p.evaluate(() => BB.TAKES.map((t, i) => (i + 1) + '. ' + t.name + '   (' + t.size + ')'));
  /* BEFORE */
  await p.evaluate(a => SHEET(4, a[0], ['IDLE', '1 S LATER', '2 S LATER', 'HOVER (real mouse on the button, +0.6 s)'], a[1]), [n, names]);
  for (let i = 0; i < n; i++) {
    await p.mouse.move(2, 880); await p.evaluate(i => { BB.pause(true); BB.take(i); BB.advance(400); CELL(i, 0); BB.advance(1000); CELL(i, 1); BB.advance(1000); CELL(i, 2); }, i);
    const r = await p.evaluate(() => BB.rect('buy')); if (!r) { errs.push('no buy rect on take ' + (i + 1)); continue; }
    await p.mouse.move(r.x, r.y, { steps: 4 }); await p.evaluate(i => { BB.advance(600); CELL(i, 3); }, i);
    const st = await p.evaluate(() => BB.state()); if (st.hov !== 'buy') errs.push('hover not seen on take ' + (i + 1));
  }
  fs.writeFileSync(path.join(__dirname, 'before.png'), Buffer.from((await p.evaluate(() => SH.c.toDataURL('image/png'))).split(',')[1], 'base64'));
  /* BUY */
  await p.evaluate(a => SHEET(3, a[0], ['PRESS (real click, +0.08 s)', 'THANK YOU (+0.7 s)', 'AFTER (+2.6 s): AUTO ON'], a[1]), [n, names]);
  for (let i = 0; i < n; i++) {
    await p.mouse.move(2, 880); await p.evaluate(i => { BB.pause(true); BB.take(i); BB.advance(1000); }, i);
    const r = await p.evaluate(() => BB.rect('buy')); await p.mouse.move(r.x, r.y, { steps: 3 }); await p.evaluate(() => BB.advance(100));
    await p.mouse.click(r.x, r.y); await p.evaluate(i => { BB.advance(80); CELL(i, 0); BB.advance(620); CELL(i, 1); BB.advance(1900); CELL(i, 2); }, i);
    const st = await p.evaluate(() => BB.state()); if (!st.owned) errs.push('buy not registered on take ' + (i + 1));
  }
  fs.writeFileSync(path.join(__dirname, 'buy.png'), Buffer.from((await p.evaluate(() => SH.c.toDataURL('image/png'))).split(',')[1], 'base64'));
  console.log('errors', JSON.stringify(errs)); await b.close();
})();

/* Check for brief 025 / big. node docs/redesign/v3/fxkit/pages/lab/buttons3/big/strips/check.js  (from the project root)
   Live page (not paused), real mouse: tab click, 2.5 s idle (fps counted), hover, click the buy button, the thank-you, AUTO ON.
   Plus: take 4 X, take 5 GOOD NIGHT, take 6 X then the AUTO chip then TRY FREE (a real free try runs). At 1600x900 and 1100x700. Ends "errors [] fails 0". */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), errs = []; let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  for (const [w, h] of [[1600, 900], [1100, 700]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }), tag = w + 'x' + h;
    p.on('pageerror', e => errs.push(tag + ' ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(tag + ' console ' + m.text()); });
    p.on('response', r => { if (r.status() >= 400) errs.push(tag + ' ' + r.status() + ' ' + r.url()); });
    await p.goto('http://127.0.0.1:8765/fxkit/pages/lab/buttons3/big/index.html'); await p.waitForFunction(() => window.BB_READY, null, { timeout: 15000 });
    const n = await p.evaluate(() => BB.TAKES.length);
    const scale = await p.evaluate(() => document.getElementById('cv').getBoundingClientRect().width / 640);
    ok(true, tag + ' art px on screen = ' + scale.toFixed(2) + ' css px; smallest font 13 art px = ' + (13 * scale).toFixed(0) + ' px');
    for (let i = 0; i < n; i++) {
      await p.mouse.move(3, h - 3); await p.click('#tabs button[data-i="' + i + '"]');
      const fps = await p.evaluate(() => new Promise(ok => { let f = 0; const t0 = performance.now(); (function c() { f++; if (performance.now() - t0 < 2500) requestAnimationFrame(c); else ok(f / 2.5); })(); }));
      const r = await p.evaluate(() => BB.rect('buy')); if (!r) { ok(false, tag + ' take ' + (i + 1) + ' no buy button'); continue; }
      await p.mouse.move(r.x, r.y, { steps: 5 }); await p.waitForTimeout(400); const hv = await p.evaluate(() => BB.state());
      await p.mouse.click(r.x, r.y); await p.waitForTimeout(700); const th = await p.evaluate(() => BB.state());
      if (i === 0 || i === 5) await p.screenshot({ path: path.join(__dirname, 'live_' + (i + 1) + '_thanks_' + tag + '.png') });
      await p.waitForTimeout(2000); const af = await p.evaluate(() => BB.state());
      ok(hv.hov === 'buy' && th.owned && th.thanks && af.owned && !af.thanks && af.rects.indexOf('buy') < 0 && fps > 50, tag + ' take ' + (i + 1) + ' ' + af.key + ': fps ' + fps.toFixed(0) + ', hover ' + hv.hov + ' h ' + hv.h + ', thanks ' + th.thanks + ', owned ' + af.owned + ', fish ' + af.count);
    }
    const closeTest = async (i, id) => { await p.mouse.move(3, h - 3); await p.click('#tabs button[data-i="' + i + '"]'); await p.waitForTimeout(1200); const r = await p.evaluate(id => BB.rect(id), id); await p.mouse.click(r.x, r.y); await p.waitForTimeout(200); return p.evaluate(() => BB.state()); };
    let s = await closeTest(3, 'close'); ok(s.closed && s.lastClick === 'close', tag + ' take 4: X closes the card');
    s = await closeTest(4, 'night'); ok(s.closed && s.lastClick === 'night', tag + ' take 5: GOOD NIGHT closes the sheet, nothing bought: owned ' + s.owned);
    s = await closeTest(5, 'close'); ok(s.closed, tag + ' take 6: X works');
    let r = await p.evaluate(() => BB.rect('chip')); await p.mouse.click(r.x, r.y); await p.waitForTimeout(1000); s = await p.evaluate(() => BB.state()); ok(!s.closed && s.lastClick === 'chip', tag + ' take 6: the AUTO chip reopens the moment');
    r = await p.evaluate(() => BB.rect('try')); await p.mouse.click(r.x, r.y); await p.waitForTimeout(4000); s = await p.evaluate(() => BB.state());
    await p.screenshot({ path: path.join(__dirname, 'live_6_try_' + tag + '.png') });
    ok(s.tryOn && !s.owned && s.count > 128, tag + ' take 6: TRY FREE runs auto for free: tryOn ' + s.tryOn + ', owned ' + s.owned + ', fish ' + s.count);
    await p.close();
  }
  console.log('errors', JSON.stringify(errs), 'fails', fails); await b.close();
})();

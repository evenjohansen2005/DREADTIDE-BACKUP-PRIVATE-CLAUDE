/* Real-click check (brief 025). Run from "/home/user/Ny mappe": node docs/redesign/v3/fxkit/pages/lab/buttons3/object/check.js
   Per take: real click on the tab, real mouse move onto the object (hover must start), real click (buy must start), frames counted for 2 s, RESET by a real click.
   Window 1600x948 (stage about 1600x900 under the 48 px bar) so the 22 px text rule is checked at that size. */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 948 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/lab/buttons3/object/index.html'); await p.waitForFunction('window.LAB_READY'); await p.waitForTimeout(600);
  const n = await p.evaluate(() => LAB.takes().length), rows = [];
  for (let i = 0; i < n; i++) {
    await p.click(`#bar button[data-take="${i}"]`); await p.waitForTimeout(i === 4 ? 1900 : 400);
    const box = await p.locator('#cv').boundingBox(), hot = await p.evaluate(() => LAB.hot()[0]), sc = box.width / 1280;
    // aim at the object's centre (the thank-you centre), which lies inside its hot area
    const c = await p.evaluate(() => LAB.center());
    const x = box.x + c[0] * sc, y = box.y + c[1] * sc;
    await p.mouse.move(x - 300, y + 200); await p.mouse.move(x, y, { steps: 8 }); await p.waitForTimeout(500);
    const hov = await p.evaluate(() => LAB.state().hoverAt != null);
    const fps = await p.evaluate(() => new Promise(ok => { let k = 0, t0 = performance.now(); (function f() { k++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else ok(Math.round(k / 2)); })(); }));
    await p.mouse.click(x, y); await p.waitForTimeout(120);
    const bought = await p.evaluate(() => LAB.state().buyAt != null);
    if (i === 0) await p.screenshot({ path: __dirname + '/strips/live_1_after_click.png' });
    await p.waitForTimeout(2400);
    await p.click('#reset'); await p.waitForTimeout(150);
    const reset = await p.evaluate(() => LAB.state().buyAt == null);
    rows.push({ take: i + 1, hot: hot.map(Math.round).join(','), hover: hov, bought, reset, fps });
  }
  console.table(rows); console.log('page errors:', errs.length, errs.slice(0, 5));
  await b.close();
})();

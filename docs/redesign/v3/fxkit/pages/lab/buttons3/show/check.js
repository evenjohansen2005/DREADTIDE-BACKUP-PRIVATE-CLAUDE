/* Real-click check of all six takes at 1600x900. Run from the project root:
     node docs/redesign/v3/fxkit/pages/lab/buttons3/show/check.js
   Per take: real mouse hover on the target (page reports S.hover), real click on TRY where there is one (free try starts, the counter
   rises during it), real click on the price (buyAt set, AUTO on). Take 5 first opens the night with a real click on the deck plate.
   Also: page errors, draw errors, frame time, the smallest font size drawn (stage px and screen px at this window). Prints a JSON verdict. */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/lab/buttons3/show/index.html');
  await p.waitForFunction(() => window.SHOW && SHOW.ready(), null, { timeout: 20000 });
  // smallest font: wrap the canvas font setter
  await p.evaluate(() => { window.__minFont = 999; const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font'); Object.defineProperty(CanvasRenderingContext2D.prototype, 'font', { set(v) { const n = parseFloat(v); if (this.canvas.id === 'st' && n < window.__minFont) window.__minFont = n; d.set.call(this, v); }, get() { return d.get.call(this); } }); });
  async function to(name) { const r = await p.evaluate(n => { const h = SHOW.rect(n); if (!h) return null; const c = document.getElementById('st').getBoundingClientRect(), k = c.width / 1280; return { x: c.left + (h.x + h.w / 2) * k, y: c.top + (h.y + h.h / 2) * k }; }, name); return r; }
  async function waitT(ms) { await p.waitForFunction(ms => SHOW.S.T >= ms, ms, { timeout: 60000 }); }
  const out = [];
  for (let take = 1; take <= 6; take++) {
    const r = { take, steps: [] };
    await p.click('#bar button:nth-child(' + take + ')');
    await p.evaluate(() => { SHOW.S.speed = 4; });                        // fast-forward the clock; clicks stay real
    const f0 = await p.evaluate(() => [SHOW.S.frames, SHOW.S.slow]);
    if (take === 1) await waitT(25000);                                     // the deckhand's free 20 s, then the ask
    else await waitT(4000);
    await p.evaluate(() => { SHOW.S.speed = 1; });
    if (take === 5) { const o = await to('open'); await p.mouse.move(o.x, o.y); await p.waitForTimeout(400); r.steps.push('hover open: ' + (await p.evaluate(() => SHOW.S.hover)));
      await p.mouse.click(o.x, o.y); await p.waitForTimeout(300); r.steps.push('night opened: ' + (await p.evaluate(() => SHOW.S.openAt > -1e8))); await p.evaluate(() => { SHOW.S.speed = 4; }); await waitT(await p.evaluate(() => SHOW.S.openAt + 9500)); await p.evaluate(() => { SHOW.S.speed = 1; }); }
    const hn = { 1: 'buy', 2: 'ghost', 3: 'buy', 4: 'sign', 5: 'buy', 6: 'buy' }[take], hp = await to(hn);
    await p.mouse.move(hp.x, hp.y); await p.waitForTimeout(500); r.steps.push('hover ' + hn + ': ' + (await p.evaluate(() => SHOW.S.hover)));
    const tp = await to('try');
    if (tp && take !== 5) { const n0 = await p.evaluate(() => SHOW.S.T); await p.mouse.move(tp.x, tp.y); await p.mouse.click(tp.x, tp.y); await p.waitForTimeout(200);
      const tryOn = await p.evaluate(() => SHOW.S.tryAt > -1e8); r.steps.push('try started: ' + tryOn); await p.evaluate(() => { SHOW.S.speed = 4; }); await waitT(n0 + 21000); await p.evaluate(() => { SHOW.S.speed = 1; });
      if (take === 2 || take === 4) { const h2 = await to(hn); await p.mouse.move(h2.x, h2.y); await p.waitForTimeout(400); } }
    const bp = await to('buy'); if (!bp) { r.steps.push('NO BUY BUTTON'); out.push(r); continue; }
    await p.mouse.move(bp.x, bp.y); await p.mouse.click(bp.x, bp.y); await p.waitForTimeout(2600);
    r.steps.push('bought: ' + (await p.evaluate(() => SHOW.S.buyAt > -1e8 && SHOW.S.lastClick === 'buy')));
    const f1 = await p.evaluate(() => [SHOW.S.frames, SHOW.S.slow]); r.frames = f1[0] - f0[0]; r.slowFrames = f1[1] - f0[1];
    out.push(r);
  }
  // the other ways out: NOT NOW on take 1, the X and the free try on take 5
  const more = [];
  await p.click('#bar button:nth-child(1)'); await p.evaluate(() => { SHOW.S.speed = 4; }); await waitT(25000); await p.evaluate(() => { SHOW.S.speed = 1; });
  let q = await to('no'); await p.mouse.click(q.x, q.y); await p.waitForTimeout(300); more.push('take 1 NOT NOW: ' + (await p.evaluate(() => SHOW.S.noAt > -1e8 && SHOW.S.buyAt < -1e8)) + ', price still there: ' + !!(await to('buy')));
  await p.click('#bar button:nth-child(5)'); await p.waitForTimeout(500);
  q = await to('open'); await p.mouse.click(q.x, q.y); await p.waitForTimeout(800); q = await to('no'); await p.mouse.click(q.x, q.y); await p.waitForTimeout(300); more.push('take 5 X closes: ' + !!(await to('open')));
  q = await to('open'); await p.mouse.click(q.x, q.y); await p.waitForTimeout(800); q = await to('try'); await p.mouse.click(q.x, q.y); await p.waitForTimeout(300); more.push('take 5 try from the night: ' + (await p.evaluate(() => SHOW.S.tryAt > -1e8)) + ', back in the scene: ' + !!(await to('open')));
  const minFont = await p.evaluate(() => window.__minFont), scale = await p.evaluate(() => document.getElementById('st').getBoundingClientRect().width / 1280);
  const draw = await p.evaluate(() => SHOW.S.errors.slice(0, 5));
  console.log(JSON.stringify({ pageErrors: errs, drawErrors: draw, minFontStagePx: minFont, minFontScreenPx: +(minFont * scale).toFixed(1), takes: out, more }, null, 1));
  await b.close();
})();

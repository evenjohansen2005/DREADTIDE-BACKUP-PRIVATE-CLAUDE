/* Real-mouse check of the five finalists at 1600x900 and 1100x700, each with price size S, M and L. Run from the project root:
     node docs/redesign/v3/fxkit/pages/lab/buttons3/final/check.js
   Per take: real clicks on CAST until the page measures a pace; real hover on the price; real click on TRY FREE (take 1: his free 20 s starts
   by itself); the clock is fast-forwarded through the try (clicks stay real); the RARE fish must be in the bag; real click on the price; AUTO on,
   gold rod (takes 2-5) or gold-rod deckhand (take 1), badge. Extra paths: take 1 NOT NOW (he leaves, his crate stops, the price stays),
   take 4 moon opens the night, X closes it, TRY FREE from the night starts the try on the pier. Also page errors, draw errors, smallest font. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(), report = { pageErrors: [], runs: [] };
  for (const vp of [{ width: 1600, height: 900 }, { width: 1100, height: 700 }]) for (const size of ['S', 'M', 'L']) {
    const p = await b.newPage({ viewport: vp });
    p.on('pageerror', e => report.pageErrors.push(e.message)); p.on('console', m => { if (m.type() === 'error') report.pageErrors.push(m.text()); });
    await p.goto('http://127.0.0.1:8765/fxkit/pages/lab/buttons3/final/index.html');
    await p.waitForFunction(() => window.FIN && FIN.ready(), null, { timeout: 20000 });
    await p.evaluate(() => { window.__minFont = 999; const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font'); Object.defineProperty(CanvasRenderingContext2D.prototype, 'font', { set(v) { const n = parseFloat(v); if (this.canvas.id === 'st' && n < window.__minFont) window.__minFont = n; d.set.call(this, v); }, get() { return d.get.call(this); } }); });
    await p.keyboard.press(size.toLowerCase());
    const to = n => p.evaluate(n => { const h = FIN.rect(n); if (!h) return null; const c = document.getElementById('st').getBoundingClientRect(), k = c.width / 1280; return { x: c.left + (h.x + h.w / 2) * k, y: c.top + (h.y + h.h / 2) * k, h: h.h * k }; }, n);
    const ev = f => p.evaluate(f);
    const fast = async (ms) => { const t0 = await ev(() => FIN.S.T); await ev(() => { FIN.S.speed = 8; }); await p.waitForFunction(t => FIN.S.T >= t, t0 + ms, { timeout: 60000 }); await ev(() => { FIN.S.speed = 1; }); };
    const click = async n => { const r = await to(n); if (!r) return false; await p.mouse.move(r.x, r.y); await p.waitForTimeout(80); await p.mouse.click(r.x, r.y); await p.waitForTimeout(80); return (await ev(() => FIN.S.lastClick)) === n; };
    const run = { vp: vp.width + 'x' + vp.height, size, takes: [], more: [] };
    for (let take = 1; take <= 5; take++) {
      await p.click('#bar button:nth-child(' + take + ')'); await p.waitForTimeout(100);
      const r = { take, fails: [] }, f0 = await ev(() => [FIN.S.frames, FIN.S.slow]);
      // the player fishes by hand: click CAST, wait, click again (real clicks), until the pace is measured
      let ok = 0; for (let i = 0; i < 6; i++) { if (await click('cast')) ok++; await fast(3800); }
      const m1 = await ev(() => { const m = FIN.model(FIN.S.T); return { n: m.n, rate: m.rate }; }); r.handCatches = m1.n; r.pace = m1.rate == null ? null : Math.round(m1.rate);
      if (!(m1.rate > 0)) r.fails.push('no pace measured');
      if (take === 1) await fast(Math.max(0, 23900 - await ev(() => FIN.S.T)));            // his free 20 s ran by itself
      const priceH = (await to('buy') || {}).h; r.priceScreenH = priceH ? Math.round(priceH) : null; if (!priceH) r.fails.push('no price before any press'); else if (priceH < 44) r.fails.push('price under 44 px on screen');
      if (take !== 1 && !(await to('try'))) r.fails.push('no TRY FREE in idle');
      if (take === 4) { if (!(await to('moon'))) r.fails.push('no moon'); }
      const hp = await to('buy'); await p.mouse.move(hp.x, hp.y); await p.waitForTimeout(300); r.hover = await ev(() => FIN.S.hover); if (r.hover !== 'buy') r.fails.push('hover not seen');
      if (take !== 1) { if (!(await click('try'))) r.fails.push('try click missed'); }
      await fast(take === 1 ? 500 : 21500);
      const bag = await ev(() => { const m = FIN.model(FIN.S.T); return { bagged: !!m.bagged, tryAt: FIN.S.tryAt }; }); r.rareInBag = bag.bagged; if (!bag.bagged) r.fails.push('rare fish not in the bag');
      const n0 = await ev(() => FIN.model(FIN.S.T).n);
      if (!(await click('buy'))) r.fails.push('buy click missed');
      await fast(4000);
      const after = await ev(() => { const m = FIN.model(FIN.S.T); return { owned: FIN.S.buyAt > -1e8, n: m.n, auto: m.auto || m.deckOn, buyRect: !!FIN.rect('buy') }; });
      r.owned = after.owned; r.autoOn = after.auto; r.fishDuring4s = after.n - n0; if (!after.owned || !after.auto) r.fails.push('AUTO not on after buying'); if (after.buyRect) r.fails.push('price still shown after buying');
      const f1 = await ev(() => [FIN.S.frames, FIN.S.slow]); r.frames = f1[0] - f0[0]; r.slow = f1[1] - f0[1];
      run.takes.push(r);
    }
    // take 1: NOT NOW
    await p.click('#bar button:nth-child(1)'); await fast(23900);
    let okNo = await click('no'); await fast(5000);
    const t1 = await ev(() => { const m = FIN.model(FIN.S.T); return { deckOn: m.deckOn, deck: m.deck, price: !!FIN.rect('buy') }; }); await fast(5000); const deck2 = await ev(() => FIN.model(FIN.S.T).deck);
    run.more.push('take 1 NOT NOW click ' + okNo + ', he stops fishing ' + !t1.deckOn + ', crate stays at ' + t1.deck + ' -> ' + deck2 + ', price still there ' + t1.price);
    // take 4: moon, X, reopen, try from the night
    await p.click('#bar button:nth-child(4)'); await p.waitForTimeout(200);
    const m1 = await click('moon'); await p.waitForTimeout(300); const xs = await to('x'); const xok = await click('x'); await p.waitForTimeout(200); const closed = !(await to('x')) && !!(await to('moon'));
    await click('moon'); await fast(9800); const morning = await ev(() => FIN.S.T - FIN.S.openAt); const tr = await click('try'); await p.waitForTimeout(200);
    const tstate = await ev(() => ({ tryOn: FIN.S.tryAt > -1e8, onPier: !FIN.rect('x') }));
    run.more.push('take 4 moon opens ' + m1 + ', X visible ' + !!xs + (xs ? ' (' + Math.round(xs.h) + ' px)' : '') + ', X closes ' + (xok && closed) + ', try from the night ' + (tr && tstate.tryOn) + ', back on the pier ' + tstate.onPier);
    run.minFontStage = await ev(() => window.__minFont); run.minFontScreen = +(run.minFontStage * await ev(() => document.getElementById('st').getBoundingClientRect().width / 1280)).toFixed(1);
    run.drawErrors = await ev(() => FIN.S.errors.slice(0, 3));
    report.runs.push(run); await p.close();
  }
  const fails = report.runs.reduce((a, r) => a + r.takes.reduce((x, t) => x + t.fails.length, 0) + r.drawErrors.length, 0);
  report.summary = { pageErrors: report.pageErrors.length, fails, minFontScreenPx: Math.min(...report.runs.map(r => r.minFontScreen)), minFontStagePx: Math.min(...report.runs.map(r => r.minFontStage)) };
  fs.writeFileSync(path.join(__dirname, 'strips', 'check-result.json'), JSON.stringify(report, null, 1));
  console.log(JSON.stringify(report.summary), '\n', report.runs.map(r => r.vp + ' ' + r.size + ': ' + r.takes.map(t => t.take + (t.fails.length ? ' FAIL ' + t.fails.join('/') : ' ok') + ' pace ' + t.pace + ' price ' + t.priceScreenH + 'px').join(' | ') + '\n   ' + r.more.join('\n   ')).join('\n '));
  await b.close();
})();

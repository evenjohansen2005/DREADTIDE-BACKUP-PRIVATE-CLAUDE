// entry 53: streak fire, double hook, chest by tapping (and its auto-open), the bag. Run from fxkit/sea: node qa/e53.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [], out = {};
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForTimeout(1500); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(900);
  await p.screenshot({ path: 'qa/e53_idle.png' });
  async function play(q, o) { o = o || {}; await p.evaluate((q) => { SEA.S.casts = Math.max(SEA.S.casts, 10); SEA.S.next = 0; SEA.cast(q); }, q); let shot = false, taps = 0;
    for (let i = 0; i < 300; i++) { await p.waitForTimeout(60); const st = await p.evaluate(() => SEA.S.state);
      if (st === 'bite') { const bp = await p.evaluate(() => SEA.biteP()); if (bp > (o.at || .84)) await p.evaluate(() => { SEA.hook(); }); }
      if (st === 'haul') await p.evaluate(() => { SEA.reel(); });
      if (st === 'show') { if (!shot) { await p.waitForTimeout(o.wait || 900); if (o.shot) await p.screenshot({ path: o.shot }); shot = true; } if (o.chest && taps < 4) { await p.mouse.click(640, 300); taps++; await p.waitForTimeout(220); if (taps === 2 && o.shot) await p.screenshot({ path: o.shot.replace('.png', '_mid.png') }); } else if (!o.noSkip) await p.mouse.click(640, 300); }
      if (st === 'idle' && i > 10) break; } return p.evaluate(() => ({ fire: SEA.S.fire, grade: SEA.S.grade, bag: SEA.S.bag.length, wallet: Math.round(SEA.S.wallet), state: SEA.S.state })); }
  await p.evaluate(() => { SEA.S.fire = 4; });
  out.perfect = await play({ t: 1, z: 1 }, { at: .84 });          // a PERFECT: the fifth in a row lights the rod
  await p.waitForTimeout(500); await p.screenshot({ path: 'qa/e53_fire.png' });
  out.fireTxt = await p.evaluate(() => (f => 'FIRE ' + f.getAttribute('data-n') + ' · LEVEL ' + f.getAttribute('data-lv') + ' · PIPS ' + f.getAttribute('data-pips'))(document.getElementById('fire')));
  out.twin = await play({ t: 2, z: 2, twin: 1 }, { shot: 'qa/e53_twin.png', at: .6 });
  out.afterGood = await p.evaluate(() => SEA.S.fire);
  out.chest = await play({ kind: 'chest' }, { shot: 'qa/e53_chest.png', chest: 1, at: .6 });
  const t0 = Date.now(); out.chestAuto = await play({ kind: 'chest' }, { noSkip: 1, at: .6 }); out.chestAutoMs = Date.now() - t0;
  console.log(JSON.stringify({ out, errs })); await b.close();
})();

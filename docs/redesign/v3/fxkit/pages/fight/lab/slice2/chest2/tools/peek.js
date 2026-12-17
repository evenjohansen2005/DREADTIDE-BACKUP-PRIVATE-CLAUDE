/* chest2 peek: runs the flow on the virtual clock without filming and takes a picture every <every> ms of reveal time while <predicate(S, ui)> is true (at most <max>).
   node tools/peek.js <outdir> <type> <rarity> <grade> "<js predicate on S, ui>" [every=300] [max=12] [extra query] */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const [out, type, rarity, grade, pred, every = '300', max = '12', extra = ''] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const src = fs.readFileSync(path.join(__dirname, 'film.js'), 'utf8'), clockSrc = src.slice(src.indexOf('function clock()'), src.indexOf('(async () =>'));
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push('PAGE ' + e)); p.on('console', m => { if (m.type() === 'error') errs.push('CON ' + m.text()); });
  await p.addInitScript(clockSrc + '; clock();'); await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html?chest=2&c2var=none&c2seed=7&c2type=' + type + '&c2rarity=' + rarity + '&c2grade=' + grade + extra);
  const tick = n => p.evaluate(([n]) => { for (var i = 0; i < n; i++) window.__tick(1000 / 30); return window.__now(); }, [n]);
  for (let i = 0; i < 4000; i++) { await tick(2); if (await p.evaluate(() => !!(window.SLICE && SLICE.ready && window.HUD && HUD.ready && window.CHEST2 && CHEST2.state().ready))) break; await p.waitForTimeout(15); }
  await p.evaluate(() => SLICE.test.jump(5)); for (let i = 0; i < 40; i++) { await tick(5); if (await p.evaluate(() => !!SLICE.state().boss)) break; } await tick(120);
  for (let i = 0; i < 60; i++) { if (await p.evaluate(() => SLICE.test.bossKill())) break; await tick(2); }
  let n = 0, last = -1e9, claimed = false, chose = false;
  for (let i = 0; i < 30 * 120 && n < +max; i++) { await tick(1);
    const st = await p.evaluate((pred) => { const s = CHEST2.state(), S = window.REVEAL._S && REVEAL._S(); let ok = false; try { ok = !!(s.active && S && new Function('S', 'ui', 'return ' + pred)(S, S.ui)); } catch (e) { ok = false; } return { ph: s.phase, landed: s.landed, t: s.t, ok, idle: !s.active && CHEST2.times.length > 0, btn: !!(S && S.ui && S.ui.end && S.ui.end.on && S.t - S.ui.end.t0 > S.ui.end.btnAt + 400) }; }, pred);
    if (st.landed && !claimed) { claimed = true; await p.mouse.click(322, 676); }
    if (st.btn && !chose) { chose = true; await p.mouse.click(852, 652); }
    if (st.ok && st.t - last >= +every) { last = st.t; await p.screenshot({ path: path.join(out, 'f' + String(n).padStart(3, '0') + '.png') }); n++; }
    if (st.idle) break; }
  console.log(JSON.stringify({ shots: n, errs, c2: await p.evaluate(() => CHEST2.errors), sl: await p.evaluate(() => SLICE.test.errors()) })); await b.close();
})();

// node paths.js : every chest type x every reachable rarity x grades, events, variants, honest rolls; then the real page with real clicks
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal4v2/reveal.html';
(async () => { const b = await chromium.launch(); const errs = []; const hook = p => { p.on('pageerror', e => errs.push('page ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); }); p.on('requestfailed', r => errs.push('request ' + r.url())); p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); }); };
  const p = await b.newPage({ viewport: { width: 1280, height: 806 } }); hook(p); await p.goto(BASE + '?noauto'); await p.waitForFunction('window.REVEAL && window.REVEAL.ready');
  const res = await p.evaluate(() => { const out = { n: 0, durs: {}, bad: [] }; const run = (o, tag) => { try { const pl = REVEAL.play(o); const d = REVEAL.dur(); for (let t = 0; t <= d + 3000; t += 500) REVEAL.seek(t); const st = REVEAL.state(); out.n++; if (!st.end) out.bad.push(tag + ' no end'); if (o.rarity != null && pl.rarity !== o.rarity) out.bad.push(tag + ' rarity ' + pl.rarity); if (o.grade != null && pl.grade !== o.grade) out.bad.push(tag + ' grade ' + pl.grade); return [d, pl]; } catch (e) { out.bad.push(tag + ' THROW ' + e.message); return [0, {}]; } };
    for (let ty = 0; ty < 6; ty++) for (let r = 0; r < 7; r++) { const g = (ty * 3 + r) % 7; const [d] = run({ type: ty, rarity: r, grade: g }, 't' + ty + 'r' + r + 'g' + g); out.durs[ty + '-' + r] = Math.round(d / 100) / 10; }
    for (let ty = 0; ty < 6; ty++) run({ type: ty, rarity: (ty + 2) % 7, grade: 6, event: 'thunder' }, 'thunder' + ty);
    for (let ty = 0; ty < 6; ty++) run({ type: ty, rarity: (ty + 3) % 7, grade: 0, flood: false }, 'inworld' + ty);
    ['shiny', 'gilded', 'abyssal'].forEach((vk, i) => { run({ type: i * 2, rarity: i * 2 + 1, grade: 3, variantKind: vk }, 'var-' + vk); run({ type: 5, rarity: 6, grade: 6, variantKind: vk }, 'varcal-' + vk); }); [0, 100, 300, 1000].forEach(stg => { for (let ty = 0; ty < 6; ty += 1) run({ type: ty, stage: stg, seed: 5 + ty }, 'stage' + stg + 't' + ty); });
    const seen = {}; for (let s = 1; s <= 60; s++) { const [d, pl] = run({ seed: s * 37 }, 'roll' + s); const k = pl.type + ':' + pl.rarity; seen[k] = (seen[k] || 0) + 1; } out.rolls = seen; return out; });
  console.log(JSON.stringify(res));
  // TAP variant in real time on a short path, then the end buttons by real mouse clicks
  const q = await b.newPage({ viewport: { width: 1280, height: 806 } }); hook(q); await q.goto(BASE); await q.waitForFunction('window.REVEAL && window.REVEAL.ready');
  const btn = async (txt) => { await q.locator('button', { hasText: new RegExp('^' + txt + '$') }).first().click(); };
  await btn('REGULAR'); await btn('TAP'); await btn('UNCOMMON'); let taps = 0, t0 = Date.now(), ended = false;
  while (Date.now() - t0 < 40000) { const st = await q.evaluate(() => REVEAL.state()); if (st.end) { ended = true; break; } if (st.waiting) { await q.mouse.click(640, 300); taps++; } await q.waitForTimeout(120); }
  console.log('TAP variant: taps', taps, 'ended', ended, 'realtime s', ((Date.now() - t0) / 1000).toFixed(1));
  await q.waitForTimeout(3200); const box = await q.locator('#view').boundingBox(); const k = box.width / 1280; const picks = [];
  await q.evaluate(() => { window.__c = []; REVEAL.onChoice = function (c) { window.__c.push(c); }; });
  await q.mouse.move(box.x + 852 * k, box.y + 652 * k); await q.waitForTimeout(100); const cur = await q.evaluate(() => document.getElementById('view').style.cursor);
  await q.mouse.click(box.x + 852 * k, box.y + 652 * k); await q.waitForTimeout(600); await q.screenshot({ path: require('path').join(require('os').tmpdir(), 'reveal4-click-equip.png') });
  console.log('cursor over EQUIP NOW:', cur, 'choice:', await q.evaluate(() => JSON.stringify(window.__c) + ' ' + JSON.stringify(REVEAL._S ? REVEAL._S().ui.end.choice : null)));
  await btn('REPLAY'); await q.waitForTimeout(1500); await q.mouse.click(640, 300); await q.waitForFunction(() => { const e = REVEAL._S().ui.end; return e && e.on && REVEAL.t() - e.t0 > e.btnAt + 200; }, null, { timeout: 20000 }); await q.mouse.click(box.x + 1132 * k, box.y + 656 * k); await q.waitForTimeout(500);
  console.log('after skip + COLLECT:', await q.evaluate(() => JSON.stringify(window.__c) + ' ' + JSON.stringify(REVEAL._S ? REVEAL._S().ui.end.choice : null)));
  await btn('HONEST ROLL'); await q.waitForTimeout(1500); console.log('honest roll info:', await q.evaluate(() => document.getElementById('info').textContent));
  console.log('errors', JSON.stringify(errs)); await b.close(); })();

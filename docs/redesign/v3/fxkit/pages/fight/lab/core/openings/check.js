// CHECK (brief 035): every opening O1..O5 at 844 x 390, (1) untouched for 40 s of real time, (2) with real mouse clicks; then 1600 x 900.
// Run from the project root: node docs/redesign/v3/fxkit/pages/fight/lab/core/openings/check.js [seconds=40] [ops=12345]
// Needs the preview server: cd "docs/redesign/v3" && python3 -m http.server 8765 --bind 127.0.0.1
const { chromium } = require('playwright');
const path = require('path');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core/openings/index.html';
const secs = +process.argv[2] || 40, OPS = (process.argv[3] || '12345').split('').map(Number);
function firsts(log) {
  const at = k => { const e = log.find(x => x.kind === k); return e ? e.M : null; };
  return { askedAt: at('ask'), answeredAt: (log.find(x => x.kind === 'answer') || {}).M || null, firstKillAt: at('kill'), firstRewardAt: at('reward'), rewardWas: (log.find(x => x.kind === 'reward') || {}).n || null, fightAt: at('fight') };
}
(async () => {
  const b = await chromium.launch();
  const out = { untouched: {}, clicked: {} };
  async function open(op, vw, vh) {
    const p = await b.newPage({ viewport: { width: vw || 844, height: vh || 390 } });
    p.errs = []; p.on('pageerror', e => p.errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
    await p.goto(URL + '?o=' + op); await p.waitForFunction(() => window.TOY && TOY.ready, null, { timeout: 60000 }); return p;
  }
  // ------------------------------------------------ 1. untouched, real time
  for (const op of OPS) {
    const p = await open(op), fps = [], words = new Set(), maxFrame = { n: 0 }, sizes = [];
    const t0 = Date.now(); let lastF = 0;
    while (Date.now() - t0 < secs * 1000) {
      await p.waitForTimeout(200);
      const r = await p.evaluate(() => ({ M: TOY.state().M, w: TOY.words(), s: TOY.textSizes(), f: TOY.fps() }));
      if (r.M < 20) r.w.forEach(w => words.add(w));
      if (r.w.length > maxFrame.n) { maxFrame.n = r.w.length; maxFrame.at = r.M; maxFrame.w = r.w.join(' '); }
      r.s.forEach(x => sizes.push(x));
      if (Date.now() - lastF > 2000) { fps.push(r.f); lastF = Date.now(); }
    }
    const st = await p.evaluate(() => TOY.state()), L = st.log;
    const kills = L.filter(x => x.kind === 'kill'), k20 = kills.filter(x => x.M >= 20 && x.M < 40).length;
    fps.sort((a, c) => a - c);
    out.untouched['O' + op] = Object.assign(firsts(L), {
      kills0to20: kills.filter(x => x.M < 20).length, kills20to40: k20, killsPerSec20to40: +(k20 / 20).toFixed(2), coins: st.coins,
      drops: st.drops.map(d => d.M + 's r' + d.rar), wordsInOpening: [...words], wordCount: words.size, mostWordsOneFrame: maxFrame,
      smallestTextCssPx: sizes.length ? Math.min(...sizes.map(x => x.cssPx)) : null, smallestDigitsCssPx: await p.evaluate(() => TOY.digitCssPx()),
      fpsMin: fps[0], fpsMedian: fps[Math.floor(fps.length / 2)], pageErrors: p.errs.length, errors: p.errs.slice(0, 3), engineErrors: (await p.evaluate(() => TOY.errors())).length
    });
    await p.close();
  }
  // ------------------------------------------------ 2. real mouse clicks: answer every ask by clicking it, then the skills in the fight, then the switcher
  for (const op of OPS) {
    const p = await open(op), clicks = []; let dead = 0;
    async function click(name) {
      const t = await p.evaluate(() => TOY.targets()); if (!t[name]) { clicks.push(name + ':no target'); return; }
      const n0 = await p.evaluate(() => TOY.state().log.filter(x => x.kind === 'tap').length);
      await p.mouse.click(t[name][0], t[name][1]); await p.waitForTimeout(100);
      const taps = await p.evaluate(() => TOY.state().log.filter(x => x.kind === 'tap'));
      const res = taps.length > n0 ? taps[taps.length - 1].n : null; if (!res) dead++; clicks.push(res || name + ':DEAD');
    }
    const t0 = Date.now();
    while (Date.now() - t0 < 26000) {
      const s = await p.evaluate(() => ({ ask: TOY.state().ask, M: TOY.state().M }));
      if (s.ask) { await p.waitForTimeout(250); await click('ask'); }
      else if (s.M > 21 && s.M < 25) { for (const n of ['style', 'weapon', 'fruit', 'ult']) await click(n); await p.waitForTimeout(600); }
      else await p.waitForTimeout(80);
    }
    const L = await p.evaluate(() => TOY.state().log);
    // the switcher: real clicks on the five numbered buttons
    for (const k of [3, 1, 5, 2, 4, op]) { await p.click(`#bar button[data-o="${k}"]`); await p.waitForTimeout(400); clicks.push('switch:' + (await p.evaluate(() => TOY.state().op))); }
    out.clicked['O' + op] = Object.assign(firsts(L), { clicks: clicks.length, dead, results: clicks.reduce((o, c) => { const k = c.replace(/:\d+$/, ':n'); o[k] = (o[k] || 0) + 1; return o; }, {}), pageErrors: p.errs.length, errors: p.errs.slice(0, 3) });
    await p.close();
  }
  // ------------------------------------------------ 3. 1600 x 900: scale, the switcher, a screenshot
  {
    const p = await open(2, 1600, 900); await p.waitForTimeout(7000);
    const r = await p.evaluate(() => { const c = document.getElementById('toy').getBoundingClientRect(), bar = document.getElementById('bar').getBoundingClientRect(); return { K: TOY.state().K, canvas: [Math.round(c.left), Math.round(c.top), Math.round(c.width), Math.round(c.height)], bar: [Math.round(bar.left), Math.round(bar.top), Math.round(bar.width), Math.round(bar.height)], overlap: bar.bottom > c.top, sizes: TOY.textSizes() }; });
    await p.screenshot({ path: path.join(__dirname, 'strips', 'wide.png') });
    out.wide1600x900 = Object.assign(r, { pageErrors: p.errs.length });
    await p.close();
  }
  out.sail = await (async () => { const p = await open(1); const s = await p.evaluate(() => TOY.sail()); await p.close(); return s; })();
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();

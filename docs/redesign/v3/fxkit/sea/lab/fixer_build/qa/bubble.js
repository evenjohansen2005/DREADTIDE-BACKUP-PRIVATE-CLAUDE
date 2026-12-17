// node qa/bubble.js <prefix>: plays by hand (no Auto): cast 1, then cast 2 where the golden bubble comes; pictures of the bubble, the pop, and the end
const { chromium } = require('playwright');
(async () => { const pre = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e)));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(800);
  const log = [];
  async function one(n, tapBubble) {
    await p.evaluate(() => { SEA.cast(); }); let sawBubble = false;
    for (let i = 0; i < 400; i++) { const st = await p.evaluate(() => ({ s: SEA.S.state, b: !!SEA.bubble(), t: document.getElementById('castT').textContent }));
      if (st.b && !sawBubble) { sawBubble = true; await p.waitForTimeout(500); await p.screenshot({ path: pre + '_c' + n + '_bubble.png', clip: { x: 0, y: 0, width: 1280, height: 720 } });
        if (tapBubble) { const pos = await p.evaluate(() => { const l = SEA.bubble(); const r = document.getElementById('world').getBoundingClientRect(); return { x: r.left + l.x / 1280 * r.width, y: r.top + (l.y - Math.round(SEA.cam.y / 4) * 4 + 232) / 720 * r.height }; }); await p.mouse.click(pos.x, pos.y); await p.waitForTimeout(250); await p.screenshot({ path: pre + '_c' + n + '_pop.png', clip: { x: 0, y: 0, width: 1280, height: 720 } }); } }
      if (st.s === 'bite') { await p.waitForTimeout(650); await p.evaluate(() => SEA.hook()); }
      if (st.s === 'ice') { await p.mouse.click(640, 300); }
      if (st.s === 'show' && !log[n]) { await p.waitForTimeout(1700); await p.screenshot({ path: pre + '_c' + n + '_show.png', clip: { x: 0, y: 0, width: 1280, height: 720 } }); log[n] = await p.evaluate(() => document.getElementById('sub').textContent); }
      if (st.s === 'idle' && i > 5) break; await p.waitForTimeout(100); }
    return sawBubble; }
  const r = []; r.push(await one(1, false)); await p.waitForTimeout(5200); r.push(await one(2, true)); await p.waitForTimeout(5200); r.push(await one(3, false));
  console.log(JSON.stringify({ errs, bubbleSeen: r, subs: log, S: await p.evaluate(() => ({ bubbles: SEA.S.bubbles, streak: SEA.S.streak, wallet: Math.round(SEA.S.wallet) })) })); await b.close(); })();

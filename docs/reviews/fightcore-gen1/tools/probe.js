const { chromium } = require('playwright');
(async () => {
  const letters = process.argv.slice(2);
  const browser = await chromium.launch();
  for (const l of letters) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await page.goto(`http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/${l}/index.html`);
    await page.waitForTimeout(6000);
    const r = await page.evaluate(() => {
      const C = window.CORE2; if (!C) return 'no CORE2';
      let st; try { st = C.state(); } catch (e) { st = 'ERR ' + e.message; }
      const lg = C.log ? C.log() : null;
      const keys = Object.keys(C);
      const trim = (o, d = 0) => { if (o == null || typeof o !== 'object') return o; if (d > 2) return Array.isArray(o) ? `[arr ${o.length}]` : '{obj}'; const out = Array.isArray(o) ? [] : {}; for (const k of Object.keys(o).slice(0, 40)) out[k] = trim(o[k], d + 1); return out; };
      return { keys, ready: C.ready, st: trim(st), loglen: lg && lg.length, logHead: lg && lg.slice(0, 6), logTail: lg && lg.slice(-3), now: performance.now() };
    });
    console.log('=====', l, JSON.stringify(r));
    await page.close();
  }
  await browser.close();
})();

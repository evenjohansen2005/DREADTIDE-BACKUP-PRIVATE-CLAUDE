/* PICTURES (brief 061): first5.png (12 frames, fight seconds 0-5), sizes.png (same moment at sizes 1/2/3), boss.png, phone.png.
   node pics.js [first5|sizes|boss|phone]... (default all). Frames are taken by the GAME clock (CORE2.state().gt). */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const HERE = __dirname, URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/e/index.html';
async function open(b, w, h) { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto(URL); await p.waitForFunction(() => window.CORE2 && CORE2.ready, null, { timeout: 120000 }); return p; }
async function until(p, g) { while ((await p.evaluate(() => CORE2.state().gt)) < g) await p.waitForTimeout(15); }
async function sheet(b, files, cols, w, h, out, labels) { const p = await b.newPage({ viewport: { width: cols * w, height: Math.ceil(files.length / cols) * h } });
  const imgs = files.map((f, i) => `<div style="position:absolute;left:${(i % cols) * w}px;top:${Math.floor(i / cols) * h}px;width:${w}px;height:${h}px"><img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}" style="width:${w - 4}px;height:${h - 4}px;image-rendering:pixelated">${labels ? `<div style="position:absolute;left:6px;top:4px;font:bold 18px monospace;color:#fff;background:#000a;padding:2px 6px">${labels[i]}</div>` : ''}</div>`).join('');
  await p.setContent(`<body style="margin:0;background:#000">${imgs}</body>`); await p.waitForTimeout(300); await p.screenshot({ path: path.join(HERE, out) }); await p.close(); }
(async () => { const want = process.argv.slice(2); const all = !want.length; const b = await chromium.launch(); const tmp = '/tmp/claude-0/s/856526756403/scratchpad/';
  if (all || want.includes('first5')) { const p = await open(b, 1280, 720); const fs5 = []; for (let i = 0; i < 12; i++) { const g = i * 5 / 11; await until(p, g); const f = tmp + 'f5_' + i + '.png'; await p.screenshot({ path: f }); fs5.push(f); } await sheet(b, fs5, 4, 640, 360, 'first5.png', fs5.map((f, i) => (i * 5 / 11).toFixed(2) + ' s')); await p.close(); }
  if (all || want.includes('sizes')) { const p = await open(b, 1280, 720); await until(p, 6); const fz = []; await p.evaluate(() => CORE2.speed(0)); await p.waitForTimeout(200);
    for (const n of [1, 2, 3]) { await p.evaluate(n => CORE2.size(n), n); await p.waitForTimeout(400); const f = tmp + 'sz' + n + '.png'; await p.screenshot({ path: f }); fz.push(f); }
    const pct = [1, 2, 3].map(n => (58 / (720 / [2, 3, 4][n - 1]) * 100).toFixed(1)); await sheet(b, fz, 3, 640, 360, 'sizes.png', pct.map((x, i) => 'SIZE ' + (i + 1) + ': hero ' + x + '%')); await p.close(); }
  if (all || want.includes('boss')) { const p = await open(b, 1280, 720); await p.evaluate(() => CORE2.speed(3)); await p.waitForFunction(() => CORE2.state().mode === 'boss', null, { timeout: 600000 }); await p.evaluate(() => CORE2.speed(1));
    const st = await p.evaluate(() => CORE2.state().gt); const fb = []; for (const d of [1, 4.2, 6]) { await until(p, st + d); const f = tmp + 'boss' + d + '.png'; await p.screenshot({ path: f }); fb.push(f); }
    await sheet(b, fb, 3, 640, 360, 'boss.png', ['boss +1 s', 'tell/trick', 'hit']); await p.close(); }
  if (all || want.includes('phone')) { const p = await open(b, 844, 390); await until(p, 4.6); await p.screenshot({ path: path.join(HERE, 'phone.png') }); await p.close(); }
  await b.close(); })();

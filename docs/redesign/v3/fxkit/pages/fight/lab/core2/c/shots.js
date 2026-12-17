// Pictures for brief 061: first5.png (12 frames, 0-5 s), sizes.png (one moment, SIZE 1/2/3), boss.png, phone.png. Paused toy + CORE2.advance(ms).
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/c/index.html', D = __dirname;
async function open(b, w, h) { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto(URL); await p.waitForFunction(() => window.CORE2 && CORE2.ready, null, { timeout: 90000 }); await p.evaluate(() => CORE2.pause(true)); return p; }
async function sheet(b, bufs, cols, cw, ch, out) { const p = await b.newPage({ viewport: { width: cols * cw, height: Math.ceil(bufs.length / cols) * ch } });
  await p.setContent('<body style="margin:0;background:#000"><canvas id=c></canvas></body>');
  await p.evaluate(async ({ imgs, cols, cw, ch }) => { const c = document.getElementById('c'); c.width = cols * cw; c.height = Math.ceil(imgs.length / cols) * ch; const g = c.getContext('2d');
    for (let i = 0; i < imgs.length; i++) { const im = new Image(); im.src = 'data:image/png;base64,' + imgs[i]; await im.decode(); g.drawImage(im, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch); g.fillStyle = '#000'; g.fillRect((i % cols) * cw, Math.floor(i / cols) * ch, cw, 2); g.fillRect((i % cols) * cw, Math.floor(i / cols) * ch, 2, ch); } }, { imgs: bufs.map(x => x.toString('base64')), cols, cw, ch });
  await (await p.$('#c')).screenshot({ path: path.join(D, out) }); await p.close(); }
(async () => { const b = await chromium.launch(); const errs = [];
  let p = await open(b, 1280, 720); p.on('pageerror', e => errs.push(e.message));
  const fr = []; for (let k = 0; k < 12; k++) { if (k) await p.evaluate(() => CORE2.advance(417)); else await p.evaluate(() => CORE2.advance(0)); fr.push(await p.screenshot()); }
  await sheet(b, fr, 4, 640, 360, 'first5.png');
  await p.evaluate(() => CORE2.advance(1700));   // about 6.7 s: the first LINK
  const sz = []; for (const s of [0, 1, 2]) { await p.evaluate(s => { CORE2.size(s); CORE2.advance(0); }, s); sz.push(await p.screenshot()); }
  await p.evaluate(() => CORE2.size(1)); await sheet(b, sz, 3, 640, 360, 'sizes.png');
  await p.evaluate(() => { let n = 0; while (n++ < 4000 && !(CORE2.state().phase === 'boss' && CORE2.state().boss.t >= 4600)) CORE2.advance(16); });
  await p.screenshot({ path: path.join(D, 'boss.png') });
  await p.evaluate(() => { let n = 0; while (n++ < 4000 && !(CORE2.state().phase === 'boss' && CORE2.state().boss.t >= 6750)) CORE2.advance(16); });
  await p.screenshot({ path: path.join(D, 'boss_break.png') });
  const ph = await open(b, 844, 390); ph.on('pageerror', e => errs.push(e.message)); await ph.evaluate(() => CORE2.advance(9300)); await ph.screenshot({ path: path.join(D, 'phone.png') });
  console.log('errors', errs.length, errs.slice(0, 3)); await b.close(); })();

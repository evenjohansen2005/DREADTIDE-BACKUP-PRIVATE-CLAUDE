/* Film strips for the OBJECT family (brief 025). Run from "/home/user/Ny mappe": node docs/redesign/v3/fxkit/pages/lab/buttons3/object/strips/strip.js
   before.png: one row per take: idle, 1 s later, 2 s later, hover (1 s into the hover). buy.png: press 0.05 s, 0.3 s, 0.8 s, 1.5 s, 4 s (owned, fish fly to YOUR counter).
   Also hover_N.png at full size. Every frame is seeked with LAB.freeze + LAB.set (pure function of time). */
const { chromium } = require('playwright');
const path = require('path');
const OUTD = __dirname, URL = 'http://127.0.0.1:8765/fxkit/pages/lab/buttons3/object/index.html';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 768 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.waitForFunction('window.LAB_READY'); await p.waitForTimeout(500);
  const sheet = async (name, cols, cellW, plan) => {
    const n = await p.evaluate(() => LAB.takes().length);
    const urls = [];
    for (let i = 0; i < n; i++) for (const c of plan) {
      urls.push(await p.evaluate(([i, c]) => { LAB.set({ take: i, takeAt: c.takeAt, hoverAt: c.hoverAt, buyAt: c.buyAt }); LAB.freeze(c.t); return document.getElementById('cv').toDataURL(); }, [i, c]));
    }
    const png = await p.evaluate(async ([urls, cols, cellW, labels, names]) => {
      const cellH = Math.round(cellW * 720 / 1280), head = 40, rows = urls.length / cols, side = 0;
      const c = document.createElement('canvas'); c.width = cols * cellW + (cols - 1) * 6; c.height = head + rows * (cellH + 6); const g = c.getContext('2d');
      g.fillStyle = '#05070F'; g.fillRect(0, 0, c.width, c.height); g.font = '28px "Jersey 25"'; g.fillStyle = '#C8D0F0'; g.textBaseline = 'middle';
      labels.forEach((l, k) => g.fillText(l, k * (cellW + 6) + 10, 20));
      for (let k = 0; k < urls.length; k++) { const im = new Image(); im.src = urls[k]; await im.decode(); const x = (k % cols) * (cellW + 6), y = head + Math.floor(k / cols) * (cellH + 6); g.imageSmoothingEnabled = true; g.drawImage(im, x, y, cellW, cellH);
        if (k % cols === 0) { g.fillStyle = 'rgba(5,7,15,0.8)'; g.fillRect(x, y + cellH - 40, 330, 40); g.fillStyle = '#FFFFFF'; g.fillText(names[Math.floor(k / cols)], x + 8, y + cellH - 20); } }
      return c.toDataURL('image/png');
    }, [urls, cols, cellW, plan.map(c => c.label), await p.evaluate(() => LAB.takes().map((x, i) => (i + 1) + ' ' + x.name + ': ' + x.size))]);
    require('fs').writeFileSync(path.join(OUTD, name), Buffer.from(png.split(',')[1], 'base64'));
  };
  const T = 30.3;
  await sheet('before.png', 4, 800, [
    { label: 'IDLE', t: T, takeAt: 0, hoverAt: null, buyAt: null },
    { label: '1 S LATER', t: T + 1, takeAt: 0, hoverAt: null, buyAt: null },
    { label: '2 S LATER', t: T + 2, takeAt: 0, hoverAt: null, buyAt: null },
    { label: 'HOVER (1 S IN)', t: T + 3, takeAt: 0, hoverAt: T + 2, buyAt: null }]);
  await sheet('buy.png', 5, 640, [
    { label: 'PRESS +0.05 S', t: T + 0.05, takeAt: 0, hoverAt: T - 1, buyAt: T },
    { label: '+0.3 S', t: T + 0.3, takeAt: 0, hoverAt: T - 1, buyAt: T },
    { label: '+0.8 S', t: T + 0.8, takeAt: 0, hoverAt: T - 1, buyAt: T },
    { label: '+1.5 S', t: T + 1.5, takeAt: 0, hoverAt: T - 1, buyAt: T },
    { label: 'OWNED +4.3 S', t: T + 4.3, takeAt: 0, hoverAt: null, buyAt: T }]);
  const n = await p.evaluate(() => LAB.takes().length);
  for (let i = 0; i < n; i++) {
    await p.evaluate(([i, T]) => { LAB.set({ take: i, takeAt: 0, hoverAt: T - 1, buyAt: null }); LAB.freeze(T); }, [i, T]);
    await p.locator('#cv').screenshot({ path: path.join(OUTD, 'hover_' + (i + 1) + '.png') });
    await p.evaluate(([i, T]) => { LAB.set({ take: i, takeAt: 0, hoverAt: null, buyAt: null }); LAB.freeze(T); }, [i, T]);
    await p.locator('#cv').screenshot({ path: path.join(OUTD, 'idle_' + (i + 1) + '.png') });
  }
  console.log('page errors:', errs.length, errs.slice(0, 5));
  await b.close();
})();

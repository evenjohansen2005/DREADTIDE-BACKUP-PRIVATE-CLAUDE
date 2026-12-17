/* Builds strips/before.png (one row per take: idle, 1 s later, 2 s later, hover) and strips/buy.png (hover, press, thank-you, after).
   Run from the project root:  node docs/redesign/v3/fxkit/pages/lab/buttons3/show/strip.js   (preview server on 127.0.0.1:8765)
   Every frame is seeked (SHOW.seek), so the strip shows exact moments; the cells are drawn in the browser and saved as one PNG each. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'strips');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 944 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/lab/buttons3/show/index.html');
  await p.waitForFunction(() => window.SHOW && SHOW.ready(), null, { timeout: 20000 });
  const res = await p.evaluate(() => {
    SHOW.pause();
    const CW = 640, CH = 360, LW = 230, TOP = 40, cv = document.getElementById('st');
    function sheet(rows, cols, heads) { const c = document.createElement('canvas'); c.width = LW + cols * (CW + 8); c.height = TOP + rows.length * (CH + 8); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#0b0d1a'; g.fillRect(0, 0, c.width, c.height);
      g.font = '26px J'; g.fillStyle = '#ffe08a'; heads.forEach((h, i) => g.fillText(h, LW + i * (CW + 8) + 8, 28));
      rows.forEach((r, ri) => { SHOW.setTake(r.take); SHOW.pause(); const y = TOP + ri * (CH + 8); g.fillStyle = '#ffffff'; g.font = '30px J'; g.fillText(r.label, 10, y + 40); g.font = '22px J'; g.fillStyle = '#aeb8e8'; (r.sub || '').split('|').forEach((s, k) => g.fillText(s, 10, y + 76 + k * 26));
        r.cells.forEach((cel, ci) => { SHOW.seek(cel); g.drawImage(cv, LW + ci * (CW + 8), y, CW, CH); g.font = '20px J'; g.fillStyle = '#ffe08a'; g.fillText(cel.note || '', LW + ci * (CW + 8) + 8, y + CH - 8); }); });
      return c.toDataURL('image/png'); }
    const T = SHOW.TAKES, before = [], buy = [];
    T.forEach((tk, i) => { const s = tk.strip, o = s.open != null ? { openAt: s.open } : {};
      before.push({ take: i + 1, label: (i + 1) + ' ' + tk.name, sub: tk.size.replace(/ \(/, '|('), cells: [0, 1000, 2000].map(d => Object.assign({ T: s.base + d, note: 't ' + ((s.base + d) / 1000).toFixed(1) + ' s' }, o)).concat([Object.assign({ T: s.hoverT, hover: s.hover, hoverAt: s.hoverT - (s.hoverLen || 700), note: 'hover ' + s.hover }, o)]) });
      if (tk.stripPre) { const q = tk.stripPre; before.push({ take: i + 1, label: (i + 1) + ' before it opens', sub: 'the deck plate|that opens the night', cells: [0, 1000, 2000].map(d => ({ T: q.base + d, note: 't ' + ((q.base + d) / 1000).toFixed(1) + ' s' })).concat([{ T: q.hoverT, hover: q.hover, hoverAt: q.hoverT - 700, note: 'hover ' + q.hover }]) }); }
      const B = tk.buyStrip;
      buy.push({ take: i + 1, label: (i + 1) + ' ' + tk.name, sub: 'press, thank-you', cells: [
        Object.assign({ T: B - 10, hover: 'buy', hoverAt: B - 700, note: 'hover the price' }, o),
        Object.assign({ T: B + 60, hover: 'buy', hoverAt: B - 700, buyAt: B, note: 'press' }, o),
        Object.assign({ T: B + 500, buyAt: B, note: '+0.5 s' }, o),
        Object.assign({ T: B + 1300, buyAt: B, note: '+1.3 s' }, o),
        Object.assign({ T: B + 3200, buyAt: B, note: 'after: AUTO is on' }, o)] }); });
    return { before: sheet(before, 4, ['IDLE', '1 s LATER', '2 s LATER', 'HOVER / NEAR']), buy: sheet(buy, 5, ['JUST BEFORE', 'PRESS', 'THANK-YOU', 'THANK-YOU', 'AFTER']), errors: SHOW.S.errors.slice() };
  });
  for (const k of ['before', 'buy']) fs.writeFileSync(path.join(OUT, k + '.png'), Buffer.from(res[k].split(',')[1], 'base64'));
  console.log('strips written', OUT, 'page errors', JSON.stringify(errs), 'draw errors', JSON.stringify(res.errors));
  await b.close();
})();

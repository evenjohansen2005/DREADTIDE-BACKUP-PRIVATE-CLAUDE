/* Builds strips/before.png (5 rows: idle, +1 s, +2 s, hover), strips/try.png (the free try and its rare fish) and strips/owned.png (after buying:
   gold rod, badge), each for the price size given (default L; `node strip.js M` writes before_M.png etc.). Every frame is seeked (FIN.seek) with
   a robot hand's casts (FIN.demoCasts), so the counter and the measured pace are the same as a player who casts the moment the line is free.
   Run from the project root:  node docs/redesign/v3/fxkit/pages/lab/buttons3/final/strip.js [S|M|L]   (preview server on 127.0.0.1:8765) */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'strips'), SIZE = (process.argv[2] || 'L').toUpperCase(), SUF = SIZE === 'L' ? '' : '_' + SIZE;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 944 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/lab/buttons3/final/index.html');
  await p.waitForFunction(() => window.FIN && FIN.ready(), null, { timeout: 20000 });
  const res = await p.evaluate((SIZE) => {
    FIN.pause(); FIN.setSize(SIZE);
    const CW = 640, CH = 360, LW = 230, TOP = 40, cv = document.getElementById('st');
    function sheet(rows, heads) { const cols = Math.max(...rows.map(r => r.cells.length)); const c = document.createElement('canvas'); c.width = LW + cols * (CW + 8); c.height = TOP + rows.length * (CH + 8); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#0b0d1a'; g.fillRect(0, 0, c.width, c.height);
      g.font = '26px J'; g.fillStyle = '#ffe08a'; heads.forEach((h, i) => g.fillText(h, LW + i * (CW + 8) + 8, 28));
      rows.forEach((r, ri) => { FIN.setTake(r.take); FIN.setSize(SIZE); FIN.pause(); const y = TOP + ri * (CH + 8); g.fillStyle = '#ffffff'; g.font = '30px J'; g.fillText(r.label, 10, y + 40); g.font = '22px J'; g.fillStyle = '#aeb8e8'; (r.sub || '').split('|').forEach((s, k) => g.fillText(s, 10, y + 76 + k * 26));
        r.cells.forEach((cel, ci) => { FIN.seek(cel); if (cel.crop) { const k = cel.crop; g.drawImage(cv, k[0], k[1], k[2], k[3], LW + ci * (CW + 8), y, CW, CH); } else g.drawImage(cv, LW + ci * (CW + 8), y, CW, CH); g.font = '20px J'; g.fillStyle = '#ffe08a'; g.fillText(cel.note || '', LW + ci * (CW + 8) + 8, y + CH - 8); }); });
      return c.toDataURL('image/png'); }
    const T = FIN.TAKES, before = [], tri = [], own = [];
    T.forEach((tk, i) => {
      const take = i + 1, s = tk.strip, casts = FIN.demoCasts(60000, 700);
      const o = Object.assign({ casts }, tk.nightStrip && take === 4 ? {} : {});
      const sub = tk.what.replace(/, /, ',|');
      before.push({ take, label: take + ' ' + tk.name, sub, cells: [0, 1000, 2000].map(d => Object.assign({ T: s.base + d, note: 't ' + ((s.base + d) / 1000).toFixed(1) + ' s' }, o))
        .concat([Object.assign({ T: s.hoverT, hover: s.hover, hoverAt: s.hoverT - 700, note: 'hover ' + s.hover }, o)]) });
      // the free try: start, the rarity colour, the rare fish named, into the bag (and the bag after)
      const ta = tk.tryStrip.base, RA = ta + FIN.KN.RARE_AT_S * 1000, tc = take === 1 ? casts : casts;
      tri.push({ take, label: take + ' ' + tk.name, sub: 'the free try|and its rare fish', cells: [
        { T: take === 1 ? ta + 2000 : ta + 1500, tryAt: ta, casts: tc, note: 'try +' + (take === 1 ? 2 : 1.5) + ' s' },
        { T: RA + 250, tryAt: ta, casts: tc, note: 'rare: the colour first' },
        { T: RA + 1500, tryAt: ta, casts: tc, note: 'rare: the fish, named' },
        { T: ta + 24000, tryAt: ta, casts: tc, hover: 'bag', hoverAt: ta + 23000, note: 'after: in the bag (hover)' }] });
      // after buying (no try first): press, thank-you, after, and a close look at the rod and the badge
      const B = tk.ownStrip, ex = take === 1 ? { tryAt: FIN.KN.DECK_TRY_AT } : {};
      const pre = take === 4 ? { openAt: 31000 } : {};
      own.push({ take, label: take + ' ' + tk.name, sub: 'after buying:|gold rod, badge', cells: [
        Object.assign({ T: B + 60, casts, buyAt: B, hover: 'buy', hoverAt: B - 600, note: 'press' }, ex, pre),
        Object.assign({ T: B + 900, casts, buyAt: B, note: 'thank-you' }, ex, pre),
        Object.assign({ T: B + 6000, casts, buyAt: B, note: 'after: AUTO on, gold rod, badge' }, ex, pre),
        Object.assign({ T: B + 6900, casts, buyAt: B, crop: take === 1 ? [0, 10, 960, 540] : [0, 10, 720, 405], note: 'close: rod glint + badge' }, ex, pre)] });
      if (take === 4) before.push({ take, label: '4 the night', sub: 'after a press|on the moon', cells: [800, 3500, 6500, 9800].map(d => ({ T: 31000 + d, openAt: 31000, casts, hover: d === 9800 ? 'buy' : null, hoverAt: 31000 + d - 600, note: 'night +' + (d / 1000).toFixed(1) + ' s' + (d === 9800 ? ', hover buy' : '') })) });
    });
    return { before: sheet(before, ['IDLE', '+1 s', '+2 s', 'HOVER']), try: sheet(tri, ['TRY STARTS', 'RARE: COLOUR', 'RARE: NAMED', 'IN THE BAG']), owned: sheet(own, ['PRESS', 'THANK-YOU', 'AFTER', 'CLOSE (1.8x)']), errors: FIN.S.errors.slice() };
  }, SIZE);
  for (const k of ['before', 'try', 'owned']) fs.writeFileSync(path.join(OUT, k + SUF + '.png'), Buffer.from(res[k].split(',')[1], 'base64'));
  console.log('strips written', OUT, SIZE, 'page errors', JSON.stringify(errs), 'draw errors', JSON.stringify(res.errors.slice(0, 3)));
  await b.close();
})();

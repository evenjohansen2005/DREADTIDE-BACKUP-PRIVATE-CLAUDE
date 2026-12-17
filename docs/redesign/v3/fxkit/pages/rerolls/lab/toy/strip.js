/* PROOF for the reroll toy: film strips at the key beats (exact frames: the page is paused and seeked), the catalogue sheet,
   page errors, each rarity's ceremony length measured in real time, and the word count on screen.
   Run from inside the repo:  cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/rerolls/lab/toy/strip.js
   Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1 */
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const OUT = path.join(__dirname, 'strips'); fs.mkdirSync(OUT, { recursive: true });
const URL = 'http://127.0.0.1:8765/fxkit/pages/rerolls/lab/toy/index.html';
const SHOTS = {   // which roll each strip forces, and its key moments (beat name, fraction of that beat; 'reveal+ms' = ms after the item shows)
  common: { r: 'common', fin: 'none', wid: 'plankclub', keys: [['haul', .4], ['haul', 1], ['rattle', .4, 0], ['rattle', .95, 0], ['clunk', .5], ['open', .5], ['reveal', 30], ['reveal', 140], ['reveal', 500], ['spin', .5], ['spin', 1], ['end', 0]] },
  legendary: { r: 'legendary', fin: 'EMBERFORGED', wid: 'tidecleaver', keys: [['rattle', .6, 0], ['burst', .2, 0], ['burst', .2, 1], ['rattle', .7, 2], ['burst', .3, 2], ['rattle', .9, 3], ['clunk', .5], ['open', .6], ['reveal', 60], ['reveal', 450], ['spin', .7], ['skin', .45], ['stamp', .45], ['end', 0]] },
  mythical: { r: 'mythical', fin: 'STARLIT', wid: 'openeye', keys: [['burst', .2, 0], ['burst', .2, 1], ['burst', .25, 2], ['rattle', .85, 3], ['black', .6], ['burst', .3, 3], ['rise', .45], ['rise', .95], ['open', .6], ['reveal', 30], ['reveal', 120], ['reveal', 420], ['skin', .45], ['stamp', .45]] },
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForFunction(() => window.TOY && window.PEOPLE && PEOPLE.loaded); await p.waitForTimeout(800);
  for (const [name, s] of Object.entries(SHOTS)) {
    const png = await p.evaluate(s => {
      TOY.test.pause(false); TOY.test.roll(s.r, s.fin, s.wid); TOY.test.pause(true); const P = TOY.test.plan();
      const times = s.keys.map(k => { if (k[0] === 'reveal') return [P.reveal + k[1], 'reveal+' + k[1]]; if (k[0] === 'end') return [P.end - 1, 'end'];
        const bt = P.beats.find(b => b.n === k[0] && (k[2] === undefined || b.i === k[2])); return bt ? [bt.t0 + (bt.t1 - bt.t0) * k[1], k[0] + (k[2] !== undefined ? k[2] : '')] : null; }).filter(Boolean);
      const cols = 4, rows = Math.ceil(times.length / cols), cv = document.createElement('canvas'); cv.width = cols * 640; cv.height = rows * 360; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      times.forEach(([t, lab], i) => { TOY.test.seek(t); g.drawImage(document.getElementById('c'), (i % cols) * 640, Math.floor(i / cols) * 360, 640, 360);
        g.fillStyle = '#000'; g.fillRect((i % cols) * 640, Math.floor(i / cols) * 360, 230, 30); g.fillStyle = '#fff'; g.font = '24px monospace'; g.fillText(Math.round(t) + ' ms ' + lab, (i % cols) * 640 + 6, Math.floor(i / cols) * 360 + 22); });
      return cv.toDataURL('image/png');
    }, s);
    fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(png.split(',')[1], 'base64')); console.log('wrote strips/' + name + '.png');
  }
  const cat = await p.evaluate(() => TOY.test.catalog()); fs.writeFileSync(path.join(OUT, 'all.png'), Buffer.from(cat.split(',')[1], 'base64')); console.log('wrote strips/all.png (12 weapons x plain + 5 finishes)');
  // words on screen: idle, and the busiest moment (mythical after the serial stamp)
  const w = await p.evaluate(() => { const n = a => a.join(' ').split(/\s+/).filter(x => /[A-Za-z0-9]/.test(x)).length; TOY.test.clear(); TOY.test.seek(0); const idle = TOY.words();
    TOY.test.roll('mythical', 'STARLIT', 'openeye'); TOY.test.pause(true); const P = TOY.test.plan(); const most = TOY.test.seek(P.end - 1); return { idle: n(idle), idleWords: idle, most: n(most), mostWords: most }; });
  console.log('words on screen: idle ' + w.idle + ' ' + JSON.stringify(w.idleWords) + '; most ' + w.most + ' ' + JSON.stringify(w.mostWords));
  // real-time ceremony lengths (press -> item shown, press -> ready again), normal and fast
  for (const fast of [false, true]) { const row = [];
    for (const r of ['common', 'rare', 'epic', 'legendary', 'mythical']) {
      await p.evaluate(([r, f]) => { TOY.test.pause(false); TOY.fast(f); TOY.test.roll(r, r === 'common' ? 'none' : 'DROWNED'); }, [r, fast]);
      await p.waitForFunction(() => TOY.last.endReal, null, { timeout: 30000 }); const l = await p.evaluate(() => TOY.last); row.push(`${r} ${l.revealReal} / ${l.endReal} ms`); }
    console.log((fast ? 'FAST ' : 'NORMAL ') + 'press->reveal / press->done: ' + row.join(', ')); }
  const te = await p.evaluate(() => TOY.errors); console.log('page errors: ' + JSON.stringify(errs.concat(te)));
  await b.close();
})();

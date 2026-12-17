/* D1 checks (brief 140 section 12). Run from the d1 folder: NODE_PATH=$(npm root -g) node tools/checks.js [what]
   what = all | black | symmetry | flash | images
   black     path 6: frames every 33 ms around the black screen; the longest run where EVERY pixel is near black (max channel <= 10)
   symmetry  two films that differ ONLY in one seal's outcome; pixel difference of every frame of that seal's strain until the resolve
             (REGULAR S1: [0,0,0] vs [1,0,0]; KRAKEN'S S6: path 5 vs path 6)
   flash     every path at 30 fps: count big brightness flips (mean luminance change > 40/255 between frames) in any 1 s window
   images    reveal5-ladder.png, reveal5-LvsM.png, reveal5-gap.png, reveal5-black.png, reveal5-end.png (+ hit frames for salience) */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d1/reveal.html?nostart=1';
const OUT = path.resolve(__dirname, '..'), TMP = '/tmp/claude-0/s/856526756403/scratchpad/d1/checks';
fs.mkdirSync(TMP, { recursive: true });
(async () => {
  const what = process.argv[2] || 'all';
  const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1280, height: 812 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(URL); await pg.waitForFunction(() => window.REVEAL && REVEAL.ready, null, { timeout: 120000 });
  /* a frame's pixels, read in the page (the canvas itself) */
  const stats = () => pg.evaluate(() => { const c = document.getElementById('view'), d = c.getContext('2d').getImageData(0, 0, 1280, 720).data; let mx = 0, sum = 0; for (let i = 0; i < d.length; i += 4) { const m = Math.max(d[i], d[i + 1], d[i + 2]); if (m > mx) mx = m; sum += 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; } return { max: mx, mean: sum / (d.length / 4) }; });
  const grab = () => pg.evaluate(() => document.getElementById('view').toDataURL('image/png'));
  const save = async (file) => { const el = await pg.$('#view'); await el.screenshot({ path: file }); };
  const res = {};
  if (what === 'all' || what === 'black') {
    const m = await pg.evaluate(() => { REVEAL.play({ path: 6 }); return REVEAL.plan().marks; });
    let run = 0, best = 0, bestFrom = 0, from = 0;
    for (let t = m.blackStart - 300; t < m.eyelid + 300; t += 33) { await pg.evaluate(t => REVEAL.seek(t), t); const s = await stats(); if (s.max <= 10) { if (!run) from = t; run += 33; if (run > best) { best = run; bestFrom = from; } } else run = 0; }
    res.black = { ms: best, from: bestFrom, marks: { blackStart: m.blackStart, lamp: m.lamp, eyelid: m.eyelid } };
    console.log('BLACK: longest all-black run', best, 'ms from', bestFrom, '(blackStart', m.blackStart, 'lamp', m.lamp, ')');
  }
  if (what === 'all' || what === 'symmetry') {
    const cases = [['REGULAR S1', { type: 'REGULAR', seals: [0, 0, 0], grade: 'C' }, { type: 'REGULAR', seals: [1, 0, 0], grade: 'C' }, 0], ["KRAKEN'S S6", { path: 5 }, { path: 6 }, 5]];
    res.symmetry = [];
    for (const [name, A, B, k] of cases) {
      const mA = await pg.evaluate(o => { REVEAL.play(o); return REVEAL.plan().marks; }, A), mB = await pg.evaluate(o => { REVEAL.play(o); return REVEAL.plan().marks; }, B);
      const t0 = mA['strain' + k], t1 = mA['resolve' + k]; let maxDiff = 0, frames = 0, sameTimes = t0 === mB['strain' + k] && t1 === mB['resolve' + k];
      for (let t = t0 - 300; t < t1; t += 33) {
        const a = await pg.evaluate(([o, t]) => { REVEAL.play(o); REVEAL.seek(t); const d = document.getElementById('view').getContext('2d').getImageData(0, 0, 1280, 720).data; let h = 0; for (let i = 0; i < d.length; i += 4) h = (h * 31 + d[i] * 3 + d[i + 1] * 5 + d[i + 2] * 7) >>> 0; return h; }, [A, t]);
        const b = await pg.evaluate(([o, t]) => { REVEAL.play(o); REVEAL.seek(t); const d = document.getElementById('view').getContext('2d').getImageData(0, 0, 1280, 720).data; let h = 0; for (let i = 0; i < d.length; i += 4) h = (h * 31 + d[i] * 3 + d[i + 1] * 5 + d[i + 2] * 7) >>> 0; return h; }, [B, t]);
        frames++; if (a !== b) maxDiff++;
      }
      /* and the first frame after the resolve must differ */
      const after = await pg.evaluate(([A, B, t]) => { const h = (o) => { REVEAL.play(o); REVEAL.seek(t); const d = document.getElementById('view').getContext('2d').getImageData(0, 0, 1280, 720).data; let x = 0; for (let i = 0; i < d.length; i += 4) x = (x * 31 + d[i] * 3 + d[i + 1] * 5 + d[i + 2] * 7) >>> 0; return x; }; return h(A) !== h(B); }, [A, B, t1 + 66]);
      res.symmetry.push({ name, strain: [t0, t1], sameTimes, framesCompared: frames, framesDifferent: maxDiff, differsAfterResolve: after });
      console.log('SYMMETRY', name, 'strain', t0, '-', t1, 'same times', sameTimes, 'frames', frames, 'different', maxDiff, 'differs after resolve', after);
    }
  }
  if (what === 'all' || what === 'flash') {
    res.flash = {};
    for (let p = 1; p <= 7; p++) {
      const T = await pg.evaluate(p => { REVEAL.play({ path: p }); return REVEAL.plan().marks.endHeld; }, p);
      let prev = null; const flips = [];
      for (let t = 0; t < T; t += 33) { await pg.evaluate(t => REVEAL.seek(t), t); const s = await stats(); if (prev !== null && Math.abs(s.mean - prev) > 40) flips.push(t); prev = s.mean; }
      let worst = 0; for (const f of flips) { const n = flips.filter(x => x >= f && x < f + 1000).length; worst = Math.max(worst, n); }
      res.flash['path' + p] = { flips: flips.length, maxPerSecond: worst, at: flips };
      console.log('FLASH path', p, 'big flips', flips.length, 'max in any 1 s', worst);
    }
  }
  if (what === 'all' || what === 'images') {
    const sheet = async (shots, file, cols, labels) => {   /* shots: [[opts, t, label]] -> one PNG via the page */
      const urls = []; for (const [o, t] of shots) { await pg.evaluate(([o, t]) => { REVEAL.play(o); REVEAL.seek(t); }, [o, t]); urls.push(await grab()); }
      const png = await pg.evaluate(async ([urls, cols, labels]) => { const W = 640, H = 360, rows = Math.ceil(urls.length / cols), c = document.createElement('canvas'); c.width = W * cols; c.height = (H + 26) * rows; const g = c.getContext('2d'); g.fillStyle = '#0B0A14'; g.fillRect(0, 0, c.width, c.height);
        for (let i = 0; i < urls.length; i++) { const im = new Image(); im.src = urls[i]; await im.decode(); const x = (i % cols) * W, y = Math.floor(i / cols) * (H + 26); g.drawImage(im, x, y + 26, W, H); g.fillStyle = '#FFE070'; g.font = '18px monospace'; g.fillText(labels[i], x + 6, y + 19); }
        return c.toDataURL('image/png'); }, [urls, cols, shots.map(s => s[2])]);
      fs.writeFileSync(path.join(OUT, file), Buffer.from(png.split(',')[1], 'base64')); console.log('wrote', file);
    };
    /* the ladder: one chest (KRAKEN'S, every seal +1) at each tier's peak */
    const L = { type: 'KRAKEN', seals: [1, 1, 1, 1, 1, 1], grade: 'S' };
    const stamps = await pg.evaluate(o => { REVEAL.play(o); return REVEAL.plan().all('WORDS', 'stamp').map(b => [b.params.tier, b.t]); }, L);
    const lm = await pg.evaluate(o => { REVEAL.play(o); return REVEAL.plan().marks; }, L);
    const lad = [[L, lm.seals - 200, 'COMMON (the seals, before the climb)']].concat(stamps.map(s => [L, s[1] + (s[0] >= 4 ? 500 : 350), ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY'][s[0]] + ' @ ' + (s[1] + (s[0] >= 4 ? 500 : 350)) + ' ms']));
    await sheet(lad, 'reveal5-ladder.png', 4);
    /* LEGENDARY vs MYTHICAL peaks, path 5 */
    const m5 = await pg.evaluate(() => { REVEAL.play({ path: 5 }); return REVEAL.plan().marks; });
    await sheet([[{ path: 5 }, m5.legHit + 300, 'LEGENDARY peak (path 5, ' + (m5.legHit + 300) + ' ms)'], [{ path: 5 }, m5.mythHit + 700, 'MYTHICAL peak (path 5, ' + (m5.mythHit + 700) + ' ms)'], [{ path: 5 }, m5.legHit + 1400, 'LEGENDARY comic page'], [{ path: 5 }, m5.mythHit + 1200, 'MYTHICAL faces (red from above)']], 'reveal5-LvsM.png', 2);
    /* the gap: REGULAR vs KRAKEN'S at matching moments */
    const m1 = await pg.evaluate(() => { REVEAL.play({ path: 1 }); return REVEAL.plan().marks; }), m6 = await pg.evaluate(() => { REVEAL.play({ path: 6 }); return REVEAL.plan().marks; });
    await sheet([[{ path: 1 }, m1.luck - 300, 'REGULAR: arrival'], [{ path: 6 }, m6.luck - 300, "KRAKEN'S: arrival"], [{ path: 1 }, m1.luck + 700, 'REGULAR: luck x1'], [{ path: 6 }, m6.luck + 1300, "KRAKEN'S: luck x10,000"], [{ path: 1 }, m1.strain2 + 100, 'REGULAR: the last seal'], [{ path: 6 }, m6.strain5 + 100, "KRAKEN'S: the last seal"], [{ path: 1 }, m1.endHeld - 100, 'REGULAR: the end'], [{ path: 6 }, m6.endHeld - 100, "KRAKEN'S: the end"]], 'reveal5-gap.png', 2);
    /* the black screen: 12 frames */
    const bl = [m6.freeze + 300, m6.blackStart - 66, m6.blackStart + 33, m6.blackStart + 100, m6.blackStart + 600, m6.lamp - 33, m6.lamp + 33, m6.lamp + 330, m6.eyelid + 100, m6.eyelid + 300, m6.eyelid + 700, m6.calHit + 400];
    await sheet(bl.map(t => [{ path: 6 }, t, t + ' ms']), 'reveal5-black.png', 4);
    await sheet([[{ path: 6 }, m6.endHeld, 'CALAMITY S end (trophy on)'], [{ path: 4 }, (await pg.evaluate(() => { REVEAL.play({ path: 4 }); return REVEAL.plan().marks.endHeld; })), 'LEGENDARY A end'], [{ path: 1 }, m1.endHeld, 'COMMON C end'], [{ path: 5 }, m5.endHeld, 'MYTHICAL A end']], 'reveal5-end.png', 2);
    /* hit frames for the salience check */
    const hits = [[{ path: 2 }, 'resolve1', 700, 'UNC'], [{ path: 2 }, 'resolve3', 1000, 'RARE'], [{ path: 3 }, 'resolve2', 900, 'EPIC'], [{ path: 5 }, 'legHit', 200, 'LEG'], [{ path: 5 }, 'mythHit', 600, 'MYTH'], [{ path: 6 }, 'calHit', 600, 'CAL']];
    for (const [o, mk, dt, nm] of hits) { const tm = await pg.evaluate(([o, mk]) => { REVEAL.play(o); return REVEAL.plan().marks[mk]; }, [o, mk]); await pg.evaluate(t => REVEAL.seek(t), tm + dt); await save(path.join(TMP, 'hit-' + nm + '.png')); }
    console.log('hit frames in', TMP);
  }
  fs.writeFileSync(path.join(TMP, 'checks-' + what + '.json'), JSON.stringify(res, null, 1));
  console.log('page errors', errs.length, errs.slice(0, 3).join(' | '));
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });

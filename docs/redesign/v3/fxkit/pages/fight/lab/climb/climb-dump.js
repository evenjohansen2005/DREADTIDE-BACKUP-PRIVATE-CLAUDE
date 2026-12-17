// brief 130 (Opus 5.5 helper): the 30 fps frame dump of one variant x case. Run from this folder with the 8765 server up:
//   NODE_PATH=$(npm root -g) node climb-dump.js <v 1-3> <case> <outdir> [speed]      (V3 is dumped with a scripted tap 600 ms after each TAP! prompt)
const { chromium } = require('playwright'); const fs = require('fs');
const V = process.argv[2], C = process.argv[3], OUT = process.argv[4], SP = process.argv[5] || '1';
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [], cons = [], fails = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') cons.push(m.text()); }); p.on('requestfailed', r => fails.push(r.url())); p.on('response', r => { if (r.status() >= 400) fails.push(r.status() + ' ' + r.url()); });
  await p.goto(`http://127.0.0.1:8765/fxkit/pages/fight/lab/climb/climb.html?clean=1&v=${V}&case=${C}&speed=${SP}${V === '3' ? '&tap=600' : ''}`); await p.waitForFunction(() => window.CLIMB && CLIMB.ready, null, { timeout: 20000 });
  await p.waitForTimeout(1500);
  const meta = await p.evaluate(() => ({ len: CLIMB.len, beats: CLIMB.beats(), freezes: CLIMB.freezes(), err: CLIMB.errors }));
  fs.mkdirSync(OUT, { recursive: true }); for (const f of fs.readdirSync(OUT)) if (f.endsWith('.png')) fs.unlinkSync(OUT + '/' + f);
  const n = Math.ceil(meta.len / (1000 / 30)) + 1;
  for (let i = 0; i < n; i++) { const ms = Math.round(i * 1000 / 30); const url = await p.evaluate(ms => { CLIMB.seek(ms); return document.getElementById('view').toDataURL('image/png'); }, ms);
    fs.writeFileSync(`${OUT}/f${String(i + 1).padStart(4, '0')}-${ms}ms.png`, Buffer.from(url.split(',')[1], 'base64')); }
  meta.pageErrors = errs; meta.consoleErrors = cons; meta.failed = fails; meta.frames = n; fs.writeFileSync(`${OUT}/meta.json`, JSON.stringify(meta, null, 1));
  console.log(V, C, 'len', meta.len, 'frames', n, 'errs', errs.length, cons.length, fails.length, JSON.stringify(errs.concat(cons, fails)).slice(0, 300)); await b.close(); })();

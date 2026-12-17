/* P1 NUMBERS: check + sheets. Run from "/home/user/Ny mappe":
   node docs/redesign/v3/fxkit/pages/fight/lab/parts/p1-numbers/shoot.js            (check + all sheets)
   ... shoot.js --check | --sheet | --phone | --shots <id,id>   (shots go to strips/<id>_<n>.png) */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = __dirname, URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p1-numbers/index.html';
const arg = process.argv.slice(2), all = !arg.length, has = a => all || arg.includes(a);
(async () => {
  const br = await chromium.launch(); const errs = { pageerror: [], console: [], failed: [] };
  const page = await br.newPage({ viewport: { width: 1600, height: 900 } });
  page.on('pageerror', e => errs.pageerror.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.console.push(m.text()); }); page.on('requestfailed', r => errs.failed.push(r.url()));
  page.on('response', r => { if (r.status() >= 400) errs.failed.push(r.status() + ' ' + r.url()); });
  await page.goto(URL); await page.waitForFunction(() => window.P1 && window.P1.ready, null, { timeout: 120000 });
  const items = await page.evaluate(() => P1.items());
  if (has('--check')) {
    const rows = [];
    for (const it of items) for (const n of [1, 10]) {
      await page.evaluate(([id, n]) => P1.play(id, n), [it.id, n]); await page.waitForTimeout(2500);
      const s = await page.evaluate(() => P1.state()); rows.push(`${it.id} n=${n}: t=${s.t} hits=${s.log.hits} kills=${s.kills} heroHp=${s.heroHp} pops=${s.log.pops} maxPopsOnScreen=${s.log.maxPops} dealt=${s.dealt} taken=${s.taken}`);
    }
    // a longer sim per item (not real time): 60 s of fight, 10 foes, to see hero HP and pop load
    for (const it of items) { const r = await page.evaluate((id) => { const K = P1K; K.reset(P1ITEMS.find(m => m.id === id), 10, 7); const S = K.API.S(); let minHp = 1e9; while (S.t < 60000) { K.step(); minHp = Math.min(minHp, S.hero.hp); } K.LOOP.paused = false; return { kills: S.kills, minHp, maxPops: S.log.maxPops, pops: S.log.pops, dealt: S.dmgDealt, taken: S.dmgTaken }; }, it.id); rows.push(`SIM60 ${it.id}: ${JSON.stringify(r)}`); }
    const fps = await page.evaluate(() => new Promise(res => { let n = 0, t0 = performance.now(); P1.play('merge', 10); (function f() { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(Math.round(n / 3 * 10) / 10); })(); }));
    rows.push('fps (merge, 10 foes, 1600x900): ' + fps);
    rows.push(`ERRORS pageerror=${errs.pageerror.length} console=${errs.console.length} failed=${errs.failed.length} PEOPLE=${(await page.evaluate(() => P1.errors())).length}`);
    fs.writeFileSync(path.join(DIR, 'check.txt'), rows.join('\n') + '\n' + JSON.stringify(errs, null, 1)); console.log(rows.slice(-3).join('\n'));
  }
  const shotIds = arg.includes('--shots') ? arg[arg.indexOf('--shots') + 1].split(',') : null;
  async function still(id, n) { const ms = await page.evaluate(([id, n]) => P1.best(id, n), [id, n]); await page.evaluate(([id, n, ms]) => P1.seek(id, ms, n), [id, n, ms]); const b = await page.$('#lab'); return { buf: await b.screenshot(), ms }; }
  if (shotIds) { fs.mkdirSync(path.join(DIR, 'strips'), { recursive: true }); for (const id of shotIds) for (const n of [1, 10]) { const s = await still(id, n); fs.writeFileSync(path.join(DIR, 'strips', `${id}_${n}.png`), s.buf); console.log(id, n, s.ms); } }
  if (has('--sheet')) for (const n of [1, 10]) {
    const cells = []; for (const it of items) { const s = await still(it.id, n); cells.push({ name: it.n + '. ' + it.name + ' (' + s.ms + ' ms)', src: 'data:image/png;base64,' + s.buf.toString('base64') }); }
    const p2 = await br.newPage({ viewport: { width: 1960, height: 400 } });
    const out = await p2.evaluate(async ([cells, n]) => { const cw = 480, ch = 270, cols = 4, rows = Math.ceil(cells.length / cols), c = document.createElement('canvas'); c.width = cols * (cw + 10) + 10; c.height = rows * (ch + 40) + 50; const g = c.getContext('2d'); g.fillStyle = '#05070F'; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = '#FFD23C'; g.font = 'bold 26px monospace'; g.fillText('P1 NUMBERS . ' + (n > 1 ? '10 FOES' : '1 FOE') + ' . busiest frame 1.5-12 s', 10, 32);
      for (let i = 0; i < cells.length; i++) { const im = new Image(); im.src = cells[i].src; await im.decode(); const x = 10 + (i % cols) * (cw + 10), y = 50 + Math.floor(i / cols) * (ch + 40); g.imageSmoothingEnabled = true; g.drawImage(im, x, y, cw, ch); g.fillStyle = '#DCE6FF'; g.font = 'bold 22px monospace'; g.fillText(cells[i].name, x, y + ch + 26); }
      return c.toDataURL('image/png'); }, [cells, n]);
    fs.writeFileSync(path.join(DIR, n > 1 ? 'sheet_10.png' : 'sheet.png'), Buffer.from(out.split(',')[1], 'base64')); await p2.close(); console.log('sheet', n);
  }
  if (has('--phone')) {
    const ph = await br.newPage({ viewport: { width: 844, height: 390 } }); ph.on('pageerror', e => errs.pageerror.push(String(e)));
    await ph.goto(URL); await ph.waitForFunction(() => window.P1 && window.P1.ready, null, { timeout: 120000 });
    const pick = [['ladder', 10], ['finish', 1], ['counter', 1], ['merge', 10]], bufs = [];
    for (const [id, n] of pick) { const ms = await ph.evaluate(([id, n]) => P1.best(id, n), [id, n]); await ph.evaluate(([id, n, ms]) => P1.seek(id, ms, n), [id, n, ms]); bufs.push('data:image/png;base64,' + (await ph.screenshot()).toString('base64')); }
    const out = await ph.evaluate(async (bufs) => { const c = document.createElement('canvas'); c.width = 844 * 2 + 10; c.height = 390 * 2 + 10; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); for (let i = 0; i < 4; i++) { const im = new Image(); im.src = bufs[i]; await im.decode(); g.drawImage(im, (i % 2) * 854, Math.floor(i / 2) * 400); } return c.toDataURL('image/png'); }, bufs);
    fs.writeFileSync(path.join(DIR, 'sheet_phone.png'), Buffer.from(out.split(',')[1], 'base64')); console.log('phone'); await ph.close();
  }
  console.log(`final ERRORS pageerror=${errs.pageerror.length} console=${errs.console.length} failed=${errs.failed.length}`); if (errs.pageerror.length) console.log(errs.pageerror.slice(0, 5).join('\n'));
  await br.close();
})();

// run-crewlife.js (brief 080, lane G): loads crewlife-demo.html at 1280x720, presses every key live (real keyboard), counts errors,
// checks the cadence of the signatures (due() over 75 s of simulated fight time), the brightness of the extras, and writes
// g-strip-between.png, g-strip-broadside.png, g-strip-bottle.png, g-strip-bossland.png (16 frames, 50 ms apart, tiled 4x4).
// Run from /home/user/Ny mappe with the preview server on 8765:  node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-crewlife.js
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = __dirname, URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/crewlife-demo.html';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const err = { page: [], console: [], request: [] };
  p.on('pageerror', e => err.page.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') err.console.push(m.text()); });
  p.on('requestfailed', r => err.request.push(r.url() + ' ' + (r.failure() || {}).errorText));
  p.on('response', r => { if (r.status() >= 400) err.request.push(r.status() + ' ' + r.url()); });
  await p.goto(URL);
  await p.waitForFunction(() => window.DEMO && DEMO.ready, null, { timeout: 20000 });
  for (const k of ['1', '2', '3', 'c', 'c', 'c', 'k', 'k', 'd', 'l', 'w', 's', 'l', 'b']) { await p.keyboard.press(k); await p.waitForTimeout(1100); }
  await p.screenshot({ path: path.join(DIR, 'g-live.png') });
  // cadence: due() polled every 10 ms over 75 s of fight time (wave phase, captain at 80% then 22% HP), signatures started when due
  const cad = await p.evaluate(() => { const CL = EXT.crewlife; CL.reset(); const starts = []; let busyTo = 0, last = null;
    for (let t = 0; t <= 75000; t += 10) { const s = { phase: 'wave', capHp: t < 40000 ? 0.8 : 0.22, ours: [{ alive: true }, { alive: true }, { alive: true }], band: t >= 29000 && t < 31500, bossMove: false };
      for (const w of ['wren', 'sorrel']) if (CL.due(w, t, s)) { const o = CL.signature(w, t); starts.push({ who: w, at: t, ms: o.ms }); busyTo = t + o.ms; } }
    let overlap = 0; for (let i = 1; i < starts.length; i++) if (starts[i].at < starts[i - 1].at + starts[i - 1].ms) overlap++;
    const r = { starts, overlap, wrenSig: CL.signature('wren', 0), sorrelSig: CL.signature('sorrel', 0) }; CL.reset();
    return { starts: r.starts, overlap: r.overlap, wrenHits: r.wrenSig.hits.map(h => h.atMs), heal: r.sorrelSig.heal }; });
  // pump rule: crit kills every 1 s for 13 s -> pumps
  const pumps = await p.evaluate(() => { const CL = EXT.crewlife; CL.reset(); let n = 0; for (let t = 0; t < 13000; t += 1000) { CL.clock(t); CL.event('kill', { cause: 'crit' }); const st = CL._state(); if (st.pump && st.pump.t0 === t) n++; } CL.reset(); return n; });
  const bright = await p.evaluate(() => DEMO.bright());
  const notes = {};
  for (const nm of ['between', 'broadside', 'bottle', 'bossland']) { const r = await p.evaluate(n => DEMO.strip(n), nm); notes[nm] = r.note; fs.writeFileSync(path.join(DIR, 'g-strip-' + nm + '.png'), Buffer.from(r.url.split(',')[1], 'base64')); }
  await p.waitForTimeout(1500);
  const demoErr = await p.evaluate(() => DEMO.err.slice()), log = await p.evaluate(() => DEMO.log.length);
  const out = { when: new Date().toISOString(), errors: { page: err.page, console: err.console, request: err.request, demo: demoErr }, keysLogged: log, cadence: cad, pumpsIn13sOfCrits: pumps, bright, notes };
  fs.writeFileSync(path.join(DIR, 'run-crewlife.json'), JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();

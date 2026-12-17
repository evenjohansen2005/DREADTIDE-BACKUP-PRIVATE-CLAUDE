#!/usr/bin/env node
/* film-real.js (BUILDER G, 2026-12-16): films the REAL, unmodified fight page (fight/lab/slice2) frame-exact for vertical cuts.
   Nothing in slice2/ or src/ is touched: the page is loaded as it is, with
     - a seeded Math.random (init script; ?seed via scenario.seed) so every run is the same run,
     - Playwright's fake clock (rAF, timers, Date, performance.now), advanced exactly 1000/fps ms per frame,
     - CSS animations/transitions pinned to the fake clock each frame (document.getAnimations(): paused, currentTime = virtual age),
   so the HUD's pops and the canvas fight stay in step.
   Per frame it writes:  c0001.png  the fight canvas (#fight via toDataURL, native 1280x720, 1 art px = 2x2 px; no DOM HUD on it)
                         h0001.png  the page at deviceScaleFactor 2 (2560x1440): the real HUD pieces at 2x, for the composer
                         state.jsonl one line per frame: SLICE.state(), test.foes(), test.boss(), the virtual time
   usage: node film-real.js <scenario.json> <outdir>
   scenario: { "url": "...slice2/index.html?loot=1", "seed": 7, "pre": 2000, "dur": 8000, "fps": 30,
               "acts": [[msFromStart, "js"]],   // run once when the film clock passes ms (negative = during the pre-roll, from its start)
               "preActs": [[ms, "js"]] }        // run during the fast pre-roll (ms from page ready)
   The film starts after `pre` ms of game time (fast-forwarded on the same fake clock, so it is deterministic too). */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [scnFile, out] = process.argv.slice(2); const S = JSON.parse(fs.readFileSync(scnFile, 'utf8'));
const fps = S.fps || 30, step = 1000 / fps, n = Math.round(S.dur / step), dsf = S.dsf || 2;
(async () => {
  fs.mkdirSync(out, { recursive: true }); for (const f of fs.readdirSync(out)) if (/^[ch]\d+\.png$/.test(f)) fs.unlinkSync(path.join(out, f));
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: dsf }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 200)); });
  await p.addInitScript(seed => { let a = seed; Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }, S.seed || 7);
  await p.clock.install({ time: 0 }); await p.clock.pauseAt(1000);   // paused from the start: only runFor moves time, so every run is the same run
  await p.goto(S.url, { waitUntil: 'load' });
  let ok = false; for (let i = 0; i < 400; i++) { await p.clock.runFor(50); if (await p.evaluate(() => !!(window.SLICE && SLICE.ready && document.fonts.status === 'loaded'))) { ok = true; break; } }
  if (!ok) errs.push('never ready');
  await p.clock.runFor(300);   // fonts, sprite warm-up
  const ev = js => p.evaluate(`(async()=>{${js}})()`).catch(e => errs.push('act ' + e.message));
  // pre-roll: fast-forward game time, running the preActs on time
  const pre = S.pre || 0, preActs = (S.preActs || []).slice().sort((a, b) => a[0] - b[0]); let tp = 0;
  for (const [ms, js] of preActs) { if (ms > tp) { await p.clock.runFor(ms - tp); tp = ms; } await ev(js); }
  if (pre > tp) await p.clock.runFor(pre - tp);
  const acts = (S.acts || []).map(a => ({ ms: a[0], js: a[1], done: false }));
  const pin = `(function(){var v=performance.now();document.getAnimations().forEach(function(a){if(a.__v0===undefined)a.__v0=v-${(step / 2).toFixed(2)};try{a.pause();a.currentTime=Math.max(0,v-a.__v0);}catch(e){}});})()`;
  const lines = []; let tv = 0;
  for (let i = 0; i < n; i++) {
    for (const a of acts) if (!a.done && tv >= a.ms) { a.done = true; await ev(a.js); }
    await p.evaluate(pin);
    const st = await p.evaluate(() => { const s = SLICE.state(); const R = {};   // rects (stage px) of the real HUD pieces the composer may show
      ['.h-plate', '.h-hp', '.x-crew', '.h-card', '.h-rib', '.h-warn', '.x-intent', '#pl-bag'].forEach(q => { R[q] = [...document.querySelectorAll(q)].map(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height), cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.02 ? 1 : 0]; }); });
      return { s, foes: SLICE.test.foes(), boss: SLICE.test.boss(), clip: SLICE.test.clipInfo(), rects: R, v: performance.now() }; });
    st.i = i + 1; st.t = Math.round(tv); lines.push(JSON.stringify(st));
    const d = await p.evaluate(() => document.getElementById('fight').toDataURL('image/png'));
    fs.writeFileSync(path.join(out, 'c' + String(i + 1).padStart(4, '0') + '.png'), Buffer.from(d.split(',')[1], 'base64'));
    if (!S.noHud) await p.screenshot({ path: path.join(out, 'h' + String(i + 1).padStart(4, '0') + '.png') });
    // advance exactly one frame of virtual time (fractional steps accumulate exactly: frame i ends at round((i+1)*step))
    const next = Math.round((i + 1) * step * 1000) / 1000; await p.clock.runFor(next - tv); tv = next;
    if (i % 60 === 0) process.stdout.write(`${i}/${n} `);
  }
  fs.writeFileSync(path.join(out, 'state.jsonl'), lines.join('\n') + '\n');
  fs.writeFileSync(path.join(out, 'film.json'), JSON.stringify({ scenario: S, frames: n, fps, dsf, errors: errs.slice(0, 20) }, null, 1));
  console.log('\n' + JSON.stringify({ frames: n, out, errors: errs.slice(0, 5) })); await b.close();
})().catch(e => { console.error(e); process.exit(1); });

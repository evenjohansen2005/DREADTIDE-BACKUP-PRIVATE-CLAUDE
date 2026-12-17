// Brief 064 MEASURE, manual part (v2, replaces run 3 of measure.js).
// Fresh load at 1280x720, CORE2.auto(false), 40 page seconds. A card that reads full on two polls in a row
// is tapped with CORE2.tap(i) (API, not a mouse click). A tap "did something" if within 1.0 s the card's
// charge dropped (fired) or the page reports it queued. Otherwise it is a DEAD tap, and the card may be
// tapped again 1 s later (a player keeps tapping). Also records tap()'s return value.
// usage: node docs/reviews/fightcore-gen1/tools/manual.js <letter>   (merges `manual` into raw/<l>.json)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const L = process.argv[2];
const OUT = path.join(__dirname, '..', 'raw');
const URL = `http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/${L}/index.html`;
const raw = JSON.parse(fs.readFileSync(path.join(OUT, `${L}.json`)));
const CFG = raw.cfg;
const snapFn = `(() => { const C = window.CORE2; if (!C || !C.ready) return null; let s; try { s = C.state(); } catch (e) { return null; }
  const lg = C.log ? C.log() : [];
  const cards = (s.cards || []).map(c => ({ full: c.ready === true || (c.fill ?? c.charge ?? c.ch ?? c.v ?? 0) >= 0.999, q: !!c.queued }));
  const boss = !!(s.boss) || /boss/i.test(String(s.mode || '')) || /boss/i.test(String(s.phase || ''));
  return { clock: ${CFG.clock}, n: lg.length, cards, boss, auto: s.auto, mode: s.mode || s.phase || s.seg || null };
})()`;
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const errors = [];
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => errors.push({ run: 'manual', kind: 'pageerror', msg: String(e.message || e).slice(0, 300) }));
  page.on('console', m => { if (m.type() === 'error') errors.push({ run: 'manual', kind: 'console', msg: m.text().slice(0, 300) }); });
  page.on('requestfailed', r => errors.push({ run: 'manual', kind: 'requestfailed', msg: r.url() }));
  const t0 = Date.now();
  await page.goto(URL, { waitUntil: 'commit' });
  let s = null;
  while (!(s = await page.evaluate(snapFn).catch(() => null)) && Date.now() - t0 < 60000) await sleep(100);
  await page.evaluate('window.CORE2.auto(false)');
  const startC = s.clock; const taps = []; const pend = {}; const nextOk = {}; let prevFull = [];
  while (true) {
    s = await page.evaluate(snapFn).catch(() => null);
    if (!s) { await sleep(150); continue; }
    const now = Date.now();
    // resolve pending taps
    for (const i of Object.keys(pend)) {
      const p = pend[i]; const c = s.cards[i];
      if (!p.done && c && (!c.full || c.q)) { p.rec.effect = c.q ? 'queued' : 'fired'; p.rec.latencyS = (now - p.at) / 1000; p.done = true; }
      if (!p.done && now - p.at >= 1000) { p.rec.effect = 'DEAD'; p.done = true; nextOk[i] = now + 0; }
      if (p.done && (p.rec.effect === 'DEAD' || !c.full)) delete pend[i];
      else if (p.done && now - p.at > 6000) delete pend[i];
    }
    if (s.clock - startC >= 40) break;
    for (let i = 0; i < s.cards.length; i++) {
      if (!s.cards[i].full || !prevFull[i] || pend[i] || s.cards[i].q) continue;
      if (nextOk[i] && now < nextOk[i]) continue;
      const ret = await page.evaluate(`window.CORE2.tap(${i})`).catch(e => 'ERR ' + e.message);
      const rec = { card: i, at: +(s.clock - startC).toFixed(2), ret: ret === undefined ? 'undefined' : ret, mode: s.mode, boss: s.boss, effect: null };
      taps.push(rec); pend[i] = { at: Date.now(), rec, done: false };
    }
    prevFull = s.cards.map(c => c.full);
    await sleep(150);
  }
  await sleep(1200);
  const lg = await page.evaluate('window.CORE2.log()');
  for (const r of taps) if (!r.effect) r.effect = 'unresolved (run ended)';
  await browser.close();
  raw.manual = { version: 2, startClock: startC, taps, autoStateAfter: s && s.auto, log: lg,
    cardEvents: lg.filter(e => (e[CFG.tf] ?? e.t) >= startC && e.e === 'card').length };
  raw.errors = raw.errors.filter(e => e.run !== 'manual').concat(errors);
  fs.writeFileSync(path.join(OUT, `${L}.json`), JSON.stringify(raw, null, 1));
  const dead = taps.filter(t => t.effect === 'DEAD').length;
  console.log(L, 'manual done', taps.length, 'taps', dead, 'dead', errors.length, 'errors');
})().catch(e => { console.error(L, 'FAILED', e); process.exit(1); });
